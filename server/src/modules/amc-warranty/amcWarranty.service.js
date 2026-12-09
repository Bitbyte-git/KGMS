const WarrantyRecord = require('./warrantyRecord.model');
const WarrantyClaim = require('./warrantyClaim.model');
const AmcContract = require('./amcContract.model');
const AmcSchedule = require('./amcSchedule.model');
const RenewalRecord = require('./renewalRecord.model');
const Generator = require('../generator-sales/generator.model');
const { generateHumanId, generateEditionId } = require('../../utils/idGenerator');
const { buildPaginationOptions, buildPaginationMeta } = require('../../utils/pagination');

class AmcWarrantyService {
  // ── Warranty ──
  async listWarranties(query = {}, editionFilter = {}) {
    const { page, limit, skip, sort } = buildPaginationOptions(query);
    const filter = { ...editionFilter };

    if (query.status) filter.status = query.status;
    if (query.generator) filter.generator = query.generator;
    if (query.customer) filter.customer = query.customer;

    const [items, total] = await Promise.all([
      WarrantyRecord.find(filter)
        .populate('customer', 'customerId firstName lastName companyName mobile')
        .populate('generator', 'equipmentId serialNumber model brand')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      WarrantyRecord.countDocuments(filter),
    ]);

    return {
      items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async registerWarranty(data, userId) {
    const warrantyNumber = await generateHumanId(WarrantyRecord, 'WR', 'warrantyNumber');
    const record = new WarrantyRecord({
      ...data,
      warrantyNumber,
      status: 'ACTIVE',
      createdBy: userId,
      updatedBy: userId,
    });

    await record.save();

    await Generator.findByIdAndUpdate(data.generator, {
      warrantyRecord: record._id,
    });

    return record;
  }

  // ── AMC Contracts ──
  async listContracts(query = {}, editionFilter = {}) {
    const { page, limit, skip, sort } = buildPaginationOptions(query);
    const filter = { ...editionFilter };

    if (query.status) filter.status = query.status;
    if (query.generator) filter.generator = query.generator;
    if (query.customer) filter.customer = query.customer;

    const [items, total] = await Promise.all([
      AmcContract.find(filter)
        .populate('customer', 'customerId firstName lastName companyName mobile')
        .populate('generator', 'equipmentId serialNumber model brand')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      AmcContract.countDocuments(filter),
    ]);

    // Attach visits completed count
    const contractIds = items.map((c) => c._id);
    const schedules = await AmcSchedule.aggregate([
      { $match: { amcContract: { $in: contractIds } } },
      {
        $group: {
          _id: '$amcContract',
          totalVisits: { $sum: 1 },
          completedVisits: {
            $sum: { $cond: [{ $eq: ['$status', 'COMPLETED'] }, 1, 0] },
          },
        },
      },
    ]);

    const schedMap = new Map(schedules.map((s) => [s._id.toString(), s]));
    const itemsWithVisits = items.map((c) => {
      const s = schedMap.get(c._id.toString()) || { totalVisits: c.visitsPerYear, completedVisits: 0 };
      return {
        ...c,
        visitsCompleted: s.completedVisits,
        visitsTotal: s.totalVisits || c.visitsPerYear,
      };
    });

    return {
      items: itemsWithVisits,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getContractById(id) {
    const contract = await AmcContract.findById(id)
      .populate('customer')
      .populate('generator')
      .lean();

    if (!contract) {
      const err = new Error('AMC Contract not found');
      err.statusCode = 404;
      throw err;
    }

    const [schedules, renewals] = await Promise.all([
      AmcSchedule.find({ amcContract: id }).sort({ visitNumber: 1 }).lean(),
      RenewalRecord.find({ oldContract: id }).sort({ renewalDate: -1 }).lean(),
    ]);

    return {
      ...contract,
      schedules,
      renewals,
    };
  }

  async createContract(data, userId) {
    const contractNumber = await generateEditionId(
      AmcContract,
      'AMC',
      data.businessEdition,
      'contractNumber'
    );

    const contract = new AmcContract({
      ...data,
      contractNumber,
      status: 'ACTIVE',
      createdBy: userId,
      updatedBy: userId,
    });

    await contract.save();

    // Auto-generate preventive maintenance schedule dates across contract duration
    const start = new Date(data.startDate).getTime();
    const end = new Date(data.endDate).getTime();
    const duration = end - start;
    const count = data.visitsPerYear || 4;
    const interval = duration / count;

    const schedules = [];
    for (let i = 1; i <= count; i++) {
      const scheduledDate = new Date(start + i * interval);
      schedules.push({
        amcContract: contract._id,
        visitNumber: i,
        scheduledDate,
        status: 'SCHEDULED',
      });
    }

    await AmcSchedule.insertMany(schedules);

    await Generator.findByIdAndUpdate(data.generator, {
      amcContract: contract._id,
    });

    return contract;
  }

  async renewContract(id, { newStartDate, newEndDate, newContractValue, notes }, userId) {
    const oldContract = await AmcContract.findById(id);
    if (!oldContract) {
      const err = new Error('Old contract not found');
      err.statusCode = 404;
      throw err;
    }

    // Create renewed contract
    const contractNumber = await generateEditionId(
      AmcContract,
      'AMC',
      oldContract.businessEdition,
      'contractNumber'
    );

    const newContract = new AmcContract({
      contractNumber,
      generator: oldContract.generator,
      customer: oldContract.customer,
      businessEdition: oldContract.businessEdition,
      contractType: oldContract.contractType,
      startDate: newStartDate,
      endDate: newEndDate,
      visitsPerYear: oldContract.visitsPerYear,
      partsIncluded: oldContract.partsIncluded,
      labourIncluded: oldContract.labourIncluded,
      contractValue: newContractValue,
      status: 'ACTIVE',
      previousContract: oldContract._id,
      createdBy: userId,
      updatedBy: userId,
    });

    await newContract.save();

    // Mark old contract renewed
    oldContract.status = 'RENEWED';
    await oldContract.save();

    // Record renewal log
    await RenewalRecord.create({
      oldContract: oldContract._id,
      newContract: newContract._id,
      renewalDate: new Date(),
      renewalAmount: newContractValue,
      notes,
      processedBy: userId,
    });

    return newContract;
  }

  async getUpcomingRenewals(editionFilter = {}) {
    const now = new Date();
    const future30Days = new Date(now.getTime() + 30 * 86400000);

    return AmcContract.find({
      status: 'ACTIVE',
      endDate: { $gte: now, $lte: future30Days },
      ...editionFilter,
    })
      .populate('customer', 'customerId firstName lastName companyName mobile')
      .populate('generator', 'equipmentId serialNumber model')
      .sort({ endDate: 1 })
      .lean();
  }

  async getUpcomingWarrantyExpiries(editionFilter = {}) {
    const WarrantyRecord = require('./warrantyRecord.model');
    const now = new Date();
    const future30Days = new Date(now.getTime() + 30 * 86400000);

    return WarrantyRecord.find({
      status: 'ACTIVE',
      endDate: { $gte: now, $lte: future30Days },
      ...editionFilter,
    })
      .populate('customer', 'customerId firstName lastName companyName mobile')
      .populate('generator', 'equipmentId serialNumber model')
      .sort({ endDate: 1 })
      .lean();
  }
}

module.exports = new AmcWarrantyService();

