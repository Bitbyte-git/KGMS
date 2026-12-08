const Customer = require('./customer.model');
const Enquiry = require('./enquiry.model');
const CustomerInteraction = require('./customerInteraction.model');
const FollowUp = require('./followUp.model');
const Generator = require('../generator-sales/generator.model');
const ServiceRequest = require('../service/serviceRequest.model');
const { generateHumanId } = require('../../utils/idGenerator');
const { buildPaginationOptions, buildPaginationMeta } = require('../../utils/pagination');

class CrmService {
  // ─── Customers ──────────────────────────────────────────────
  async listCustomers(query = {}, editionFilter = {}) {
    const { page, limit, skip, sort } = buildPaginationOptions(query);
    const filter = { isDeleted: false };

    // Edition isolation: if edition is filtered, customer must be associated with that edition
    if (editionFilter.businessEdition) {
      filter.businessEditions = editionFilter.businessEdition;
    } else if (editionFilter.businessEdition?.$in) {
      filter.businessEditions = { $in: editionFilter.businessEdition.$in };
    }

    if (query.search) {
      const term = query.search.trim();
      filter.$or = [
        { customerId: new RegExp(term, 'i') },
        { firstName: new RegExp(term, 'i') },
        { lastName: new RegExp(term, 'i') },
        { companyName: new RegExp(term, 'i') },
        { mobile: new RegExp(term, 'i') },
        { gstin: new RegExp(term, 'i') },
      ];
    }

    const [items, total] = await Promise.all([
      Customer.find(filter)
        .populate('assignedTo', 'firstName lastName email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Customer.countDocuments(filter),
    ]);

    return {
      items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getCustomerById(id) {
    const customer = await Customer.findOne({ _id: id, isDeleted: false })
      .populate('assignedTo', 'firstName lastName email mobile')
      .lean();

    if (!customer) {
      const err = new Error('Customer not found');
      err.statusCode = 404;
      err.code = 'CUSTOMER_NOT_FOUND';
      throw err;
    }

    // 360-Degree Profile aggregation: Enquiries, Generators, Service History, Interactions
    const [enquiries, generators, services, interactions] = await Promise.all([
      Enquiry.find({ customer: id, isDeleted: false }).sort({ createdAt: -1 }).limit(10).lean(),
      Generator.find({ currentOwner: id, isDeleted: false }).sort({ createdAt: -1 }).limit(10).lean(),
      ServiceRequest.find({ customer: id, isDeleted: false }).sort({ createdAt: -1 }).limit(10).lean(),
      CustomerInteraction.find({ customer: id }).sort({ createdAt: -1 }).limit(20).populate('recordedBy', 'firstName lastName').lean(),
    ]);

    return {
      ...customer,
      enquiries,
      generators,
      services,
      interactions,
    };
  }

  async createCustomer(data, userId) {
    const customerId = await generateHumanId(Customer, 'CUST', 'customerId');
    const customer = new Customer({
      ...data,
      customerId,
      createdBy: userId,
      updatedBy: userId,
    });
    return customer.save();
  }

  async updateCustomer(id, data, userId) {
    const customer = await Customer.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { ...data, updatedBy: userId },
      { new: true, runValidators: true }
    );
    if (!customer) {
      const err = new Error('Customer not found');
      err.statusCode = 404;
      err.code = 'CUSTOMER_NOT_FOUND';
      throw err;
    }
    return customer;
  }

  async deleteCustomer(id, userId) {
    const customer = await Customer.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { isDeleted: true, updatedBy: userId },
      { new: true }
    );
    if (!customer) {
      const err = new Error('Customer not found');
      err.statusCode = 404;
      err.code = 'CUSTOMER_NOT_FOUND';
      throw err;
    }
    return { success: true };
  }

  // ─── Enquiries ──────────────────────────────────────────────
  async listEnquiries(query = {}, editionFilter = {}) {
    const { page, limit, skip, sort } = buildPaginationOptions(query);
    const filter = { isDeleted: false, ...editionFilter };

    if (query.status) filter.status = query.status;
    if (query.enquiryType) filter.enquiryType = query.enquiryType;
    if (query.priority) filter.priority = query.priority;
    if (query.customer) filter.customer = query.customer;
    if (query.assignedTo) filter.assignedTo = query.assignedTo;

    if (query.search) {
      const term = query.search.trim();
      const matchedCustomers = await Customer.find({
        $or: [
          { firstName: new RegExp(term, 'i') },
          { lastName: new RegExp(term, 'i') },
          { companyName: new RegExp(term, 'i') },
          { mobile: new RegExp(term, 'i') },
        ],
      }).select('_id');

      filter.$or = [
        { enquiryId: new RegExp(term, 'i') },
        { requirementDescription: new RegExp(term, 'i') },
        { customer: { $in: matchedCustomers.map((c) => c._id) } },
      ];
    }

    const [items, total] = await Promise.all([
      Enquiry.find(filter)
        .populate('customer', 'customerId firstName lastName companyName mobile email gstin')
        .populate('assignedTo', 'firstName lastName email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Enquiry.countDocuments(filter),
    ]);

    return {
      items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getEnquiryById(id) {
    const enquiry = await Enquiry.findOne({ _id: id, isDeleted: false })
      .populate('customer')
      .populate('assignedTo', 'firstName lastName email mobile')
      .populate('convertedQuotation')
      .populate('convertedOrder')
      .lean();

    if (!enquiry) {
      const err = new Error('Enquiry not found');
      err.statusCode = 404;
      err.code = 'ENQUIRY_NOT_FOUND';
      throw err;
    }

    const [followUps, interactions] = await Promise.all([
      FollowUp.find({ enquiry: id }).sort({ dueDate: 1 }).populate('assignedTo', 'firstName lastName').lean(),
      CustomerInteraction.find({ enquiry: id }).sort({ createdAt: -1 }).populate('recordedBy', 'firstName lastName').lean(),
    ]);

    return {
      ...enquiry,
      followUps,
      interactions,
    };
  }

  async createEnquiry(data, userId) {
    const enquiryId = await generateHumanId(Enquiry, 'ENQ', 'enquiryId');
    const enquiry = new Enquiry({
      ...data,
      enquiryId,
      createdBy: userId,
      updatedBy: userId,
    });

    await enquiry.save();

    // Auto-update customer businessEditions list to include this edition if not already present
    await Customer.findByIdAndUpdate(data.customer, {
      $addToSet: { businessEditions: data.businessEdition },
    });

    return enquiry;
  }

  async updateEnquiry(id, data, userId) {
    const enquiry = await Enquiry.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { ...data, updatedBy: userId },
      { new: true, runValidators: true }
    );
    if (!enquiry) {
      const err = new Error('Enquiry not found');
      err.statusCode = 404;
      err.code = 'ENQUIRY_NOT_FOUND';
      throw err;
    }
    return enquiry;
  }

  async updateEnquiryStatus(id, { status, lostReason, notes }, userId) {
    const enquiry = await Enquiry.findOne({ _id: id, isDeleted: false });
    if (!enquiry) {
      const err = new Error('Enquiry not found');
      err.statusCode = 404;
      err.code = 'ENQUIRY_NOT_FOUND';
      throw err;
    }

    enquiry.status = status;
    enquiry.updatedBy = userId;
    if (status === 'QUALIFIED') {
      enquiry.qualifiedAt = new Date();
    }
    if (status === 'LOST') {
      enquiry.lostReason = lostReason;
    }

    await enquiry.save();

    // Log this status transition in customer interactions
    if (notes || status) {
      await CustomerInteraction.create({
        customer: enquiry.customer,
        enquiry: enquiry._id,
        interactionType: 'NOTE',
        subject: `Enquiry Status changed to ${status}`,
        notes: notes || `Status updated to ${status}` + (lostReason ? ` (Reason: ${lostReason})` : ''),
        recordedBy: userId,
      });
    }

    return enquiry;
  }

  async decideEnquiry(id, { decision, comments }, userId) {
    const enquiry = await Enquiry.findOne({ _id: id, isDeleted: false });
    if (!enquiry) {
      const err = new Error('Enquiry not found');
      err.statusCode = 404;
      err.code = 'ENQUIRY_NOT_FOUND';
      throw err;
    }

    enquiry.approvalStatus = decision;
    enquiry.approvalComments = comments;
    enquiry.updatedBy = userId;

    if (decision === 'APPROVED') {
      enquiry.approvedBy = userId;
      enquiry.approvedAt = new Date();
      if (enquiry.status === 'NEW') {
        enquiry.status = 'QUALIFIED';
        enquiry.qualifiedAt = new Date();
      }
    } else if (decision === 'REJECTED') {
      enquiry.rejectedBy = userId;
      enquiry.rejectedAt = new Date();
      enquiry.status = 'LOST';
      enquiry.lostReason = comments;
    }

    await enquiry.save();

    await CustomerInteraction.create({
      customer: enquiry.customer,
      enquiry: enquiry._id,
      interactionType: 'NOTE',
      subject: `Lead ${decision} by Admin`,
      notes: `Decision: ${decision} | Comments: ${comments}`,
      recordedBy: userId,
    });

    return enquiry;
  }

  async scheduleFollowUp(enquiryId, data, userId) {
    const enquiry = await Enquiry.findById(enquiryId);
    if (!enquiry) {
      const err = new Error('Enquiry not found');
      err.statusCode = 404;
      throw err;
    }

    const followUp = await FollowUp.create({
      ...data,
      customer: enquiry.customer,
      enquiry: enquiryId,
      createdBy: userId,
    });

    enquiry.nextFollowUpDate = data.dueDate;
    await enquiry.save();

    return followUp;
  }

  async logInteraction(enquiryId, data, userId) {
    const enquiry = await Enquiry.findById(enquiryId);
    if (!enquiry) {
      const err = new Error('Enquiry not found');
      err.statusCode = 404;
      throw err;
    }

    return CustomerInteraction.create({
      ...data,
      customer: enquiry.customer,
      enquiry: enquiryId,
      recordedBy: userId,
    });
  }
}

module.exports = new CrmService();

