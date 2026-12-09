const cron = require('node-cron');
const logger = require('../config/logger');
const config = require('../config/env');
const JobLock = require('./jobLock.model');
const { usersForRoles, fallbackAdmins, notifyMany } = require('./notify');
const componentService = require('../modules/component-lifecycle/component.service');
const amcWarrantyService = require('../modules/amc-warranty/amcWarranty.service');
const inventoryService = require('../modules/inventory/inventory.service');
const Notification = require('../modules/users/notification.model');
const FollowUp = require('../modules/crm/followUp.model');

const LOCK_KEY = 'daily-maintenance';
const LOCK_TTL_MS = 20 * 60 * 1000;

class BackgroundScheduler {
  startScheduler() {
    if (process.env.ENABLE_SCHEDULER === 'false' || config.env === 'test') {
      logger.info('Background scheduler skipped (ENABLE_SCHEDULER=false or test environment).');
      return;
    }

    const expression = config.isProduction ? '0 8 * * *' : '0 * * * *';
    cron.schedule(expression, () => {
      this.runWithLock().catch((err) => {
        logger.error(`Background job error: ${err.message}`);
      });
    }, { timezone: 'Asia/Kolkata' });

    logger.info(`Background scheduler active (${expression} Asia/Kolkata).`);
  }

  async acquireLock() {
    const until = new Date(Date.now() + LOCK_TTL_MS);
    const owner = String(process.pid);
    const updated = await JobLock.findOneAndUpdate(
      { key: LOCK_KEY, lockedUntil: { $lte: new Date() } },
      { $set: { lockedUntil: until, owner } },
      { new: true }
    );
    if (updated) return true;

    try {
      await JobLock.create({ key: LOCK_KEY, lockedUntil: until, owner });
      return true;
    } catch (err) {
      if (err.code === 11000) return false;
      throw err;
    }
  }

  async releaseLock() {
    await JobLock.updateOne({ key: LOCK_KEY, owner: String(process.pid) }, { $set: { lockedUntil: new Date() } });
  }

  async runWithLock() {
    const acquired = await this.acquireLock();
    if (!acquired) {
      logger.info('[Scheduler] Another process holds the maintenance lock. Skipping this run.');
      return;
    }
    try {
      await this.runDailyMaintenanceChecks();
    } finally {
      await this.releaseLock();
    }
  }

  async alreadyNotified(relatedId, type, windowMs) {
    const existing = await Notification.findOne({
      relatedId,
      type,
      createdAt: { $gte: new Date(Date.now() - windowMs) },
    }).select('_id').lean();
    return Boolean(existing);
  }

  async runDailyMaintenanceChecks() {
    logger.info('[Scheduler] Running maintenance, renewal, follow-up, and stock scans...');
    const admins = await fallbackAdmins();

    try {
      const serviceTeam = await usersForRoles(['Service Manager', 'Service Technician']);
      const recipients = serviceTeam.length ? serviceTeam : admins;
      const dueComponents = await componentService.getDueAlerts();
      for (const comp of dueComponents) {
        const isOverdue = comp.alertReason === 'HOURS'
          ? Number(comp.generator?.currentRunningHours) >= Number(comp.nextServiceDueHours)
          : new Date(comp.nextServiceDueDate) < new Date();
        const type = isOverdue ? 'COMPONENT_OVERDUE' : 'COMPONENT_DUE';
        if (await this.alreadyNotified(comp._id, type, 24 * 3600 * 1000)) continue;

        const title = isOverdue
          ? `OVERDUE Component Service: ${comp.componentMaster?.name || 'Component'}`
          : `Upcoming Component Service: ${comp.componentMaster?.name || 'Component'}`;
        const hourNote = comp.alertReason === 'HOURS'
          ? ` Hour meter is ${comp.generator?.currentRunningHours ?? 'unknown'} and service is due at ${comp.nextServiceDueHours} hours.`
          : '';
        const message = `Generator #${comp.generator?.serialNumber || 'unknown'} for ${comp.customer?.companyName || comp.customer?.firstName || 'customer'} requires service.${hourNote}`;

        await notifyMany({
          recipients,
          type,
          title,
          body: message,
          relatedEntity: 'InstalledComponent',
          relatedId: comp._id,
          businessEdition: comp.businessEdition,
          email: 'service@kgmsenergy.com',
        });
      }
    } catch (err) {
      logger.error(`[Scheduler] Component check failed: ${err.message}`);
    }

    try {
      const salesTeam = await usersForRoles(['Sales Manager', 'Sales Executive']);
      const recipients = salesTeam.length ? salesTeam : admins;
      const renewals = await amcWarrantyService.getUpcomingRenewals();
      for (const contract of renewals) {
        if (await this.alreadyNotified(contract._id, 'AMC_RENEWAL', 7 * 24 * 3600 * 1000)) continue;
        const title = `AMC Contract Renewal Due: #${contract.contractNumber}`;
        const message = `Contract for ${contract.customer?.companyName || contract.customer?.firstName || 'customer'} expires on ${new Date(contract.endDate).toLocaleDateString('en-IN')}.`;
        await notifyMany({
          recipients,
          type: 'AMC_RENEWAL',
          title,
          body: message,
          relatedEntity: 'AmcContract',
          relatedId: contract._id,
          businessEdition: contract.businessEdition,
          email: 'sales@kgmsenergy.com',
        });
      }

      const warranties = await amcWarrantyService.getUpcomingWarrantyExpiries();
      for (const warranty of warranties) {
        if (await this.alreadyNotified(warranty._id, 'WARRANTY_EXPIRY', 7 * 24 * 3600 * 1000)) continue;
        const title = `Warranty Expiring: #${warranty.warrantyNumber || ''}`.trim();
        const message = `Warranty for ${warranty.customer?.companyName || warranty.customer?.firstName || 'customer'} ends on ${new Date(warranty.endDate).toLocaleDateString('en-IN')}.`;
        await notifyMany({
          recipients,
          type: 'WARRANTY_EXPIRY',
          title,
          body: message,
          relatedEntity: 'WarrantyRecord',
          relatedId: warranty._id,
          businessEdition: warranty.businessEdition,
          email: 'sales@kgmsenergy.com',
        });
      }
    } catch (err) {
      logger.error(`[Scheduler] AMC and warranty check failed: ${err.message}`);
    }

    try {
      const inventoryTeam = await usersForRoles(['Inventory Manager']);
      const recipients = inventoryTeam.length ? inventoryTeam : admins;
      const lowStockProducts = await inventoryService.getLowStockProducts();
      for (const prod of lowStockProducts) {
        if (await this.alreadyNotified(prod._id, 'LOW_STOCK', 24 * 3600 * 1000)) continue;
        const title = `Low Stock Alert: ${prod.name} (${prod.sku})`;
        const message = `Available stock is ${prod.availableStock} ${prod.unit}, which is at or below the reorder level of ${prod.minimumStock}.`;
        await notifyMany({
          recipients,
          type: 'LOW_STOCK',
          title,
          body: message,
          relatedEntity: 'Product',
          relatedId: prod._id,
          businessEdition: prod.businessEditions?.[0],
          email: 'inventory@kgmsenergy.com',
        });
      }

      if (admins[0]) {
        const drafts = await inventoryService.createReorderDrafts(admins[0]._id);
        if (drafts.length) {
          logger.info(`[Scheduler] Created ${drafts.length} draft purchase suggestion(s).`);
        }
      }
    } catch (err) {
      logger.error(`[Scheduler] Low stock check failed: ${err.message}`);
    }

    try {
      const endOfToday = new Date();
      endOfToday.setHours(23, 59, 59, 999);
      const followUps = await FollowUp.find({
        status: 'PENDING',
        dueDate: { $lte: endOfToday },
      })
        .populate('assignedTo', 'email firstName lastName')
        .populate('customer', 'companyName firstName')
        .lean();

      for (const followUp of followUps) {
        if (!followUp.assignedTo?._id) continue;
        if (await this.alreadyNotified(followUp._id, 'FOLLOW_UP_DUE', 24 * 3600 * 1000)) continue;
        const who = followUp.customer?.companyName || followUp.customer?.firstName || 'customer';
        await notifyMany({
          recipients: [followUp.assignedTo],
          type: 'FOLLOW_UP_DUE',
          title: `Follow-up due: ${followUp.subject || who}`,
          body: `Follow-up with ${who} is due on ${new Date(followUp.dueDate).toLocaleDateString('en-IN')}.`,
          relatedEntity: 'FollowUp',
          relatedId: followUp._id,
        });
      }
    } catch (err) {
      logger.error(`[Scheduler] Follow-up check failed: ${err.message}`);
    }
  }
}

const scheduler = new BackgroundScheduler();
module.exports = {
  startScheduler: () => scheduler.startScheduler(),
  scheduler,
};
