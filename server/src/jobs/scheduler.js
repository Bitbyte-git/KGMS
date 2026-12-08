const cron = require('node-cron');
const logger = require('../config/logger');
const componentService = require('../modules/component-lifecycle/component.service');
const amcWarrantyService = require('../modules/amc-warranty/amcWarranty.service');
const inventoryService = require('../modules/inventory/inventory.service');
const Notification = require('../modules/users/notification.model');
const User = require('../modules/users/user.model');
const notificationAdapter = require('../integrations/notifications');

class BackgroundScheduler {
  startScheduler() {
    logger.info('Initializing automated background jobs scheduler (node-cron)...');

    // Run every day at 08:00 AM in production, or every hour in dev
    cron.schedule('0 * * * *', async () => {
      try {
        await this.runDailyMaintenanceChecks();
      } catch (err) {
        logger.error(`Background job error: ${err.message}`);
      }
    });

    logger.info('Background scheduler active: Component wear, AMC renewal, Warranty, and Low Stock monitors running.');
  }

  async runDailyMaintenanceChecks() {
    logger.info('[Scheduler] Running automated maintenance and expiry scans...');

    const adminUser = await User.findOne({ isActive: true, isDeleted: false }).select('_id').lean();
    if (!adminUser) {
      logger.warn('[Scheduler] No active admin user found; skipping in-app notifications.');
      return;
    }

    // 1. Scan due/overdue installed generator components
    try {
      const dueComponents = await componentService.getDueAlerts();
      for (const comp of dueComponents) {
        // Prevent duplicate notification on the same component within 24 hours
        const existing = await Notification.findOne({
          relatedId: comp._id,
          createdAt: { $gte: new Date(Date.now() - 24 * 3600 * 1000) },
        });

        if (!existing) {
          const isOverdue = new Date(comp.nextServiceDueDate) < new Date();
          const title = isOverdue
            ? `OVERDUE Component Service: ${comp.componentMaster?.name || 'Component'}`
            : `Upcoming Component Service: ${comp.componentMaster?.name || 'Component'}`;
          const message = `Generator #${comp.generator?.serialNumber} for customer ${comp.customer?.companyName || comp.customer?.firstName} requires service due on ${new Date(comp.nextServiceDueDate).toLocaleDateString()}.`;

          await Notification.create({
            recipient: adminUser._id,
            type: isOverdue ? 'COMPONENT_OVERDUE' : 'COMPONENT_DUE',
            title,
            body: message,
            relatedEntity: 'InstalledComponent',
            relatedId: comp._id,
            businessEdition: comp.businessEdition,
          });

          await notificationAdapter.send({
            to: 'service@kgmsenergy.com',
            subject: title,
            body: message,
          });
        }
      }
    } catch (e) {
      logger.error(`[Scheduler] Component check failed: ${e.message}`);
    }

    // 2. Scan upcoming AMC renewals
    try {
      const renewals = await amcWarrantyService.getUpcomingRenewals();
      for (const contract of renewals) {
        const existing = await Notification.findOne({
          relatedId: contract._id,
          type: 'AMC_RENEWAL',
          createdAt: { $gte: new Date(Date.now() - 7 * 24 * 3600 * 1000) },
        });

        if (!existing) {
          const title = `AMC Contract Renewal Due: #${contract.contractNumber}`;
          const message = `Contract for ${contract.customer?.companyName || contract.customer?.firstName} expires on ${new Date(contract.endDate).toLocaleDateString()}.`;

          await Notification.create({
            recipient: adminUser._id,
            type: 'AMC_RENEWAL',
            title,
            body: message,
            relatedEntity: 'AmcContract',
            relatedId: contract._id,
            businessEdition: contract.businessEdition,
          });

          await notificationAdapter.send({
            to: 'sales@kgmsenergy.com',
            subject: title,
            body: message,
          });
        }
      }
    } catch (e) {
      logger.error(`[Scheduler] AMC renewal check failed: ${e.message}`);
    }

    // 3. Scan low stock products
    try {
      const lowStockProducts = await inventoryService.getLowStockProducts();
      for (const prod of lowStockProducts) {
        const existing = await Notification.findOne({
          relatedId: prod._id,
          type: 'LOW_STOCK',
          createdAt: { $gte: new Date(Date.now() - 24 * 3600 * 1000) },
        });

        if (!existing) {
          const title = `Low Stock Alert: ${prod.name} (${prod.sku})`;
          const message = `Available stock is ${prod.availableStock} ${prod.unit}, which is at or below minimum reorder level of ${prod.minimumStock}.`;

          await Notification.create({
            recipient: adminUser._id,
            type: 'LOW_STOCK',
            title,
            body: message,
            relatedEntity: 'Product',
            relatedId: prod._id,
          });

          await notificationAdapter.send({
            to: 'inventory@kgmsenergy.com',
            subject: title,
            body: message,
          });
        }
      }
    } catch (e) {
      logger.error(`[Scheduler] Low stock check failed: ${e.message}`);
    }
  }
}

const scheduler = new BackgroundScheduler();
module.exports = {
  startScheduler: () => scheduler.startScheduler(),
  scheduler,
};

