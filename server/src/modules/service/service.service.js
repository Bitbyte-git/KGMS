const ServiceRequest = require('./serviceRequest.model');
const ServiceAssignment = require('./serviceAssignment.model');
const ServiceVisit = require('./serviceVisit.model');
const ServiceReport = require('./serviceReport.model');
const ServicePart = require('./servicePart.model');
const Generator = require('../generator-sales/generator.model');
const WarrantyRecord = require('../amc-warranty/warrantyRecord.model');
const AmcContract = require('../amc-warranty/amcContract.model');
const inventoryService = require('../inventory/inventory.service');
const componentService = require('../component-lifecycle/component.service');
const { generateEditionId } = require('../../utils/idGenerator');
const { buildPaginationOptions, buildPaginationMeta } = require('../../utils/pagination');

class ServiceService {
  async verifyCoverage(generatorId) {
    const now = new Date();
    const [warranty, amc] = await Promise.all([
      WarrantyRecord.findOne({
        generator: generatorId,
        status: 'ACTIVE',
        startDate: { $lte: now },
        endDate: { $gte: now },
      }).lean(),
      AmcContract.findOne({
        generator: generatorId,
        status: 'ACTIVE',
        startDate: { $lte: now },
        endDate: { $gte: now },
      }).lean(),
    ]);

    if (warranty) return { coverageType: 'WARRANTY_ACTIVE', record: warranty };
    if (amc) return { coverageType: 'AMC_ACTIVE', record: amc };
    return { coverageType: 'PAID_SERVICE', record: null };
  }

  async listRequests(query = {}, editionFilter = {}) {
    const { page, limit, skip, sort } = buildPaginationOptions(query);
    const filter = { isDeleted: false, ...editionFilter };

    if (query.status) filter.status = query.status;
    if (query.serviceType) filter.serviceType = query.serviceType;
    if (query.assignedTechnician) filter.assignedTechnician = query.assignedTechnician;
    if (query.generator) filter.generator = query.generator;
    if (query.customer) filter.customer = query.customer;

    if (query.search) {
      filter.$or = [
        { serviceNumber: new RegExp(query.search.trim(), 'i') },
        { reportedIssue: new RegExp(query.search.trim(), 'i') },
      ];
    }

    const [items, total] = await Promise.all([
      ServiceRequest.find(filter)
        .populate('customer', 'customerId firstName lastName companyName mobile')
        .populate('generator', 'equipmentId serialNumber model brand')
        .populate('assignedTechnician', 'firstName lastName mobile email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      ServiceRequest.countDocuments(filter),
    ]);

    return {
      items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getRequestById(id) {
    const request = await ServiceRequest.findOne({ _id: id, isDeleted: false })
      .populate('customer')
      .populate('generator')
      .populate('assignedTechnician')
      .lean();

    if (!request) {
      const err = new Error('Service request not found');
      err.statusCode = 404;
      throw err;
    }

    const [report, partsConsumed, visits] = await Promise.all([
      ServiceReport.findOne({ serviceRequest: id }).lean(),
      ServicePart.find({ serviceRequest: id }).populate('product').lean(),
      ServiceVisit.find({ serviceRequest: id }).populate('technician').lean(),
    ]);

    return {
      ...request,
      report,
      partsConsumed,
      visits,
    };
  }

  async createRequest(data, userId) {
    const coverage = await this.verifyCoverage(data.generator);

    const serviceNumber = await generateEditionId(
      ServiceRequest,
      'SR',
      data.businessEdition,
      'serviceNumber'
    );

    const request = new ServiceRequest({
      ...data,
      serviceNumber,
      notes: (data.notes || '') + `\n[Coverage Verified]: ${coverage.coverageType}`,
      status: data.assignedTechnician ? 'ASSIGNED' : 'NEW',
      createdBy: userId,
      updatedBy: userId,
    });

    await request.save();

    if (data.assignedTechnician) {
      await ServiceAssignment.create({
        serviceRequest: request._id,
        technician: data.assignedTechnician,
        assignedBy: userId,
        scheduledDate: data.scheduledDate,
      });
    }

    return request;
  }

  async assignTechnician(id, { assignedTechnician, scheduledDate, notes }, userId) {
    const request = await ServiceRequest.findOne({ _id: id, isDeleted: false });
    if (!request) {
      const err = new Error('Service request not found');
      err.statusCode = 404;
      throw err;
    }

    request.assignedTechnician = assignedTechnician;
    request.scheduledDate = scheduledDate;
    request.status = 'SCHEDULED';
    if (notes) request.notes = (request.notes || '') + '\n' + notes;
    request.updatedBy = userId;
    await request.save();

    await ServiceAssignment.create({
      serviceRequest: id,
      technician: assignedTechnician,
      assignedBy: userId,
      scheduledDate,
      notes,
    });

    return request;
  }

  async completeService(id, completeData, userId) {
    const request = await ServiceRequest.findOne({ _id: id, isDeleted: false });
    if (!request) {
      const err = new Error('Service request not found');
      err.statusCode = 404;
      throw err;
    }

    const {
      diagnosis,
      workPerformed,
      runningHours,
      partsConsumed,
      labourCharges,
      customerSignatureKey,
      recommendations,
    } = completeData;

    let partsTotal = 0;
    // Consume parts from inventory and log them
    if (Array.isArray(partsConsumed) && partsConsumed.length > 0) {
      for (const item of partsConsumed) {
        const lineTotal = item.quantity * item.unitPrice;
        partsTotal += lineTotal;

        // Inventory Stock Outward
        await inventoryService.stockOutward(
          {
            product: item.product,
            warehouse: item.warehouse,
            quantity: item.quantity,
            referenceType: 'SERVICE_REQUEST',
            referenceId: request._id,
            reason: `Parts consumed for Service Ticket ${request.serviceNumber}`,
          },
          userId
        );

        await ServicePart.create({
          serviceRequest: id,
          product: item.product,
          warehouse: item.warehouse,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: lineTotal,
        });
      }
    }

    const totalCharges = partsTotal + (Number(labourCharges) || 0);

    // Create Service Report with digital signature
    const report = await ServiceReport.create({
      serviceRequest: id,
      diagnosis,
      workPerformed,
      runningHoursAtService: runningHours,
      partsTotal,
      labourCharges: Number(labourCharges) || 0,
      totalAmount: totalCharges,
      customerSignatureKey,
      recommendations,
      completedAt: new Date(),
      verifiedBy: userId,
    });

    request.status = 'COMPLETED';
    request.completedAt = new Date();
    request.totalCharges = totalCharges;
    request.updatedBy = userId;
    await request.save();

    if (request.generator && runningHours !== undefined && runningHours !== null && runningHours !== '') {
      await componentService.applyHourReading(request.generator, runningHours, userId);
    }

    return { request, report };
  }

  async updateStatus(id, { status, notes }, userId) {
    const { SERVICE_STATUSES } = require('../../config/constants');
    if (!SERVICE_STATUSES.includes(status)) {
      const err = new Error(`Invalid status: ${status}`);
      err.statusCode = 400;
      throw err;
    }
    const request = await ServiceRequest.findOne({ _id: id, isDeleted: false });
    if (!request) {
      const err = new Error('Service request not found');
      err.statusCode = 404;
      throw err;
    }
    request.status = status;
    if (status === 'COMPLETED' && !request.completedAt) {
      request.completedAt = new Date();
    }
    if (notes) request.notes = notes;
    request.updatedBy = userId;
    await request.save();
    return request;
  }
}

module.exports = new ServiceService();

