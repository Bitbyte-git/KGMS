const InstalledComponent = require('./installedComponent.model');
const ComponentMaster = require('./componentMaster.model');
const ComponentServiceRecord = require('./componentServiceRecord.model');
const ComponentReplacement = require('./componentReplacement.model');
const Generator = require('../generator-sales/generator.model');
const { buildPaginationOptions, buildPaginationMeta } = require('../../utils/pagination');

class ComponentService {
  calculateNextDueDate(fromDate, intervalDays) {
    const d = new Date(fromDate);
    return new Date(d.getTime() + intervalDays * 24 * 60 * 60 * 1000);
  }

  async listInstalledComponents(query = {}, editionFilter = {}) {
    const { page, limit, skip, sort } = buildPaginationOptions(query);
    const filter = { isDeleted: false, ...editionFilter };

    if (query.generator) filter.generator = query.generator;
    if (query.customer) filter.customer = query.customer;
    if (query.status) filter.status = query.status;

    if (query.search) {
      const term = query.search.trim();
      filter.$or = [
        { serialNumber: new RegExp(term, 'i') },
        { partNumber: new RegExp(term, 'i') },
      ];
    }

    const [items, total] = await Promise.all([
      InstalledComponent.find(filter)
        .populate('componentMaster', 'name code defaultServiceIntervalDays')
        .populate('generator', 'equipmentId serialNumber model brand')
        .populate('customer', 'customerId firstName lastName companyName mobile email address')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      InstalledComponent.countDocuments(filter),
    ]);

    // Derived status calculation for UI
    const now = new Date();
    const evaluatedItems = items.map((item) => {
      let derivedStatus = item.status;
      if (item.status === 'ACTIVE') {
        if (item.nextServiceDueDate < now) {
          derivedStatus = 'OVERDUE';
        } else if (item.nextServiceDueDate.getTime() - now.getTime() < 14 * 86400000) {
          derivedStatus = 'DUE_FOR_SERVICE';
        }
      }
      return {
        ...item,
        derivedStatus,
      };
    });

    return {
      items: evaluatedItems,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getInstalledComponentById(id) {
    const component = await InstalledComponent.findOne({ _id: id, isDeleted: false })
      .populate('componentMaster')
      .populate('generator')
      .populate('customer')
      .populate('replacedBy')
      .lean();

    if (!component) {
      const err = new Error('Installed component not found');
      err.statusCode = 404;
      throw err;
    }

    const [serviceHistory, replacements] = await Promise.all([
      ComponentServiceRecord.find({ installedComponent: id })
        .sort({ serviceDate: -1 })
        .populate('servicedBy', 'firstName lastName')
        .lean(),
      ComponentReplacement.find({ oldComponent: id })
        .populate('replacedBy', 'firstName lastName')
        .lean(),
    ]);

    return {
      ...component,
      serviceHistory,
      replacements,
    };
  }

  async installComponent(data, userId) {
    const installDate = new Date(data.installationDate);
    const nextServiceDueDate = this.calculateNextDueDate(installDate, data.serviceIntervalDays);
    const expiryDate = this.calculateNextDueDate(installDate, data.lifecycleDays);

    const component = new InstalledComponent({
      ...data,
      installationDate: installDate,
      nextServiceDueDate,
      expiryDate,
      status: 'ACTIVE',
      installedBy: userId,
      createdBy: userId,
      updatedBy: userId,
    });

    return component.save();
  }

  /**
   * CRITICAL BUSINESS RULE:
   * Servicing this component updates ONLY this component.
   * Brother/sister components in the generator are NOT modified.
   */
  async serviceComponent(id, { serviceDate, workDone, notes }, userId) {
    const component = await InstalledComponent.findOne({ _id: id, isDeleted: false });
    if (!component) {
      const err = new Error('Installed component not found');
      err.statusCode = 404;
      throw err;
    }

    const sDate = new Date(serviceDate);
    component.lastServicedAt = sDate;
    component.nextServiceDueDate = this.calculateNextDueDate(sDate, component.serviceIntervalDays);
    component.status = 'ACTIVE';
    component.updatedBy = userId;
    await component.save();

    await ComponentServiceRecord.create({
      installedComponent: id,
      generator: component.generator,
      serviceDate: sDate,
      workDone,
      notes,
      servicedBy: userId,
    });

    return component;
  }

  /**
   * Replacing a component creates a successor InstalledComponent
   * and links it via replacedBy, preserving complete history.
   */
  async replaceComponent(id, { replacementDate, newSerialNumber, newPartNumber, reason, notes }, userId) {
    const oldComponent = await InstalledComponent.findOne({ _id: id, isDeleted: false });
    if (!oldComponent) {
      const err = new Error('Installed component not found');
      err.statusCode = 404;
      throw err;
    }

    const rDate = new Date(replacementDate);
    const nextServiceDueDate = this.calculateNextDueDate(rDate, oldComponent.serviceIntervalDays);
    const expiryDate = this.calculateNextDueDate(rDate, oldComponent.lifecycleDays);

    // Create new replacement component
    const newComponent = new InstalledComponent({
      componentMaster: oldComponent.componentMaster,
      generator: oldComponent.generator,
      customer: oldComponent.customer,
      businessEdition: oldComponent.businessEdition,
      serialNumber: newSerialNumber || oldComponent.serialNumber,
      partNumber: newPartNumber || oldComponent.partNumber,
      brand: oldComponent.brand,
      installationDate: rDate,
      installedBy: userId,
      serviceIntervalDays: oldComponent.serviceIntervalDays,
      lifecycleDays: oldComponent.lifecycleDays,
      nextServiceDueDate,
      expiryDate,
      status: 'ACTIVE',
      notes,
      createdBy: userId,
      updatedBy: userId,
    });

    await newComponent.save();

    // Close old component
    oldComponent.status = 'REPLACED';
    oldComponent.replacedBy = newComponent._id;
    oldComponent.updatedBy = userId;
    await oldComponent.save();

    await ComponentReplacement.create({
      oldComponent: id,
      newComponent: newComponent._id,
      generator: oldComponent.generator,
      replacementDate: rDate,
      reason,
      notes,
      replacedBy: userId,
    });

    return newComponent;
  }

  async markObsolete(id, { outcome, recommendation, notes }, userId) {
    const component = await InstalledComponent.findOne({ _id: id, isDeleted: false });
    if (!component) {
      const err = new Error('Installed component not found');
      err.statusCode = 404;
      throw err;
    }

    component.status = 'OBSOLETE';
    component.notes = (component.notes || '') + `\n[Obsolete Outcome]: ${outcome}. Recommendation: ${recommendation || 'None'}. Notes: ${notes || ''}`;
    component.updatedBy = userId;
    await component.save();

    return component;
  }

  async getDueAlerts(editionFilter = {}) {
    const now = new Date();
    const threshold = new Date(now.getTime() + 14 * 86400000); // due in 14 days or overdue

    return InstalledComponent.find({
      isDeleted: false,
      status: 'ACTIVE',
      nextServiceDueDate: { $lte: threshold },
      ...editionFilter,
    })
      .populate('componentMaster', 'name code')
      .populate('generator', 'equipmentId serialNumber model')
      .populate('customer', 'customerId firstName lastName companyName mobile')
      .sort({ nextServiceDueDate: 1 })
      .lean();
  }

  async listComponentMasters() {
    return ComponentMaster.find({ isActive: true }).sort({ name: 1 }).lean();
  }
}

module.exports = new ComponentService();

