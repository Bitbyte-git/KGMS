const Quotation = require('./quotation.model');
const QuotationItem = require('./quotationItem.model');
const QuotationRevision = require('./quotationRevision.model');
const QuotationApproval = require('./quotationApproval.model');
const Enquiry = require('../crm/enquiry.model');
const { generateEditionId } = require('../../utils/idGenerator');
const { buildPaginationOptions, buildPaginationMeta } = require('../../utils/pagination');

class QuotationService {
  calculateTotals(items) {
    let subtotal = 0;
    let totalDiscount = 0;
    let totalTax = 0;

    const processedItems = items.map((item, index) => {
      const quantity = Number(item.quantity) || 1;
      const unitPrice = Number(item.unitPrice) || 0;
      const discountPercent = Number(item.discountPercent) || 0;
      const taxRate = Number(item.taxRate) || 0;

      const lineSub = quantity * unitPrice;
      const discountAmount = lineSub * (discountPercent / 100);
      const taxableAmount = lineSub - discountAmount;
      const taxAmount = taxableAmount * (taxRate / 100);
      const lineTotal = taxableAmount + taxAmount;

      subtotal += lineSub;
      totalDiscount += discountAmount;
      totalTax += taxAmount;

      return {
        ...item,
        lineNumber: index + 1,
        quantity,
        unitPrice,
        discountPercent,
        discountAmount,
        taxRate,
        taxAmount,
        lineTotal,
      };
    });

    const grandTotal = Math.round((subtotal - totalDiscount + totalTax) * 100) / 100;

    return {
      processedItems,
      subtotal: Math.round(subtotal * 100) / 100,
      totalDiscount: Math.round(totalDiscount * 100) / 100,
      totalTax: Math.round(totalTax * 100) / 100,
      grandTotal,
    };
  }

  async listQuotations(query = {}, editionFilter = {}) {
    const { page, limit, skip, sort } = buildPaginationOptions(query);
    const filter = { isDeleted: false, ...editionFilter };

    if (query.status) filter.status = query.status;
    if (query.customer) filter.customer = query.customer;

    if (query.search) {
      filter.$or = [
        { quotationNumber: new RegExp(query.search.trim(), 'i') },
      ];
    }

    const [items, total] = await Promise.all([
      Quotation.find(filter)
        .populate('customer', 'customerId firstName lastName companyName mobile email gstin')
        .populate('enquiry', 'enquiryId enquiryType')
        .populate('approvedBy', 'firstName lastName')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Quotation.countDocuments(filter),
    ]);

    return {
      items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getQuotationById(id) {
    const quotation = await Quotation.findOne({ _id: id, isDeleted: false })
      .populate('customer')
      .populate('enquiry')
      .populate('approvedBy', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email')
      .lean();

    if (!quotation) {
      const err = new Error('Quotation not found');
      err.statusCode = 404;
      err.code = 'QUOTATION_NOT_FOUND';
      throw err;
    }

    const [items, revisions, approvals] = await Promise.all([
      QuotationItem.find({ quotation: id }).sort({ lineNumber: 1 }).populate('product').lean(),
      QuotationRevision.find({ quotation: id }).sort({ version: -1 }).populate('createdBy', 'firstName lastName').lean(),
      QuotationApproval.find({ quotation: id }).sort({ createdAt: -1 }).populate('approver', 'firstName lastName').lean(),
    ]);

    return {
      ...quotation,
      items,
      revisions,
      approvals,
    };
  }

  shouldAutoApprove(grandTotal, threshold) {
    const limit = Number(threshold);
    return Number.isFinite(limit) && limit > 0 && Number(grandTotal) <= limit;
  }

  async resolveInitialStatus(grandTotal) {
    try {
      const SystemSetting = require('../users/systemSetting.model');
      const setting = await SystemSetting.findOne({ key: 'QUOTATION_APPROVAL_THRESHOLD' }).lean();
      if (this.shouldAutoApprove(grandTotal, setting?.value)) return 'APPROVED';
    } catch (_) {
      // Missing settings keep the normal approval path.
    }
    return 'SUBMITTED';
  }

  async createQuotation(data, userId) {
    const { items, ...quotationData } = data;
    const { processedItems, subtotal, totalDiscount, totalTax, grandTotal } = this.calculateTotals(items);

    const quotationNumber = await generateEditionId(
      Quotation,
      'QT',
      data.businessEdition,
      'quotationNumber'
    );
    const status = await this.resolveInitialStatus(grandTotal);

    const quotation = new Quotation({
      ...quotationData,
      quotationNumber,
      baseQuotationNumber: quotationNumber,
      subtotal,
      totalDiscount,
      totalTax,
      grandTotal,
      status,
      approvedBy: status === 'APPROVED' ? userId : undefined,
      approvedAt: status === 'APPROVED' ? new Date() : undefined,
      createdBy: userId,
      updatedBy: userId,
    });

    await quotation.save();

    // Create line items
    const lineItemDocs = processedItems.map((item) => ({
      ...item,
      quotation: quotation._id,
    }));
    await QuotationItem.insertMany(lineItemDocs);

    // Update enquiry status to QUOTATION_SENT
    await Enquiry.findByIdAndUpdate(data.enquiry, {
      status: 'QUOTATION_SENT',
      convertedQuotation: quotation._id,
      estimatedValue: grandTotal,
    });

    return quotation;
  }

  async approveQuotation(id, { decision, comments }, userId) {
    const quotation = await Quotation.findOne({ _id: id, isDeleted: false });
    if (!quotation) {
      const err = new Error('Quotation not found');
      err.statusCode = 404;
      throw err;
    }

    const status = decision === 'APPROVED' ? 'APPROVED' : 'REJECTED';
    quotation.status = status;
    if (decision === 'APPROVED') {
      quotation.approvedBy = userId;
      quotation.approvedAt = new Date();
    }
    quotation.updatedBy = userId;
    await quotation.save();

    await QuotationApproval.create({
      quotation: id,
      approver: userId,
      decision,
      comments,
    });

    return quotation;
  }

  async createRevision(id, { revisionReason, changeType, configSummary, otherChanges, items, notes }, userId) {
    const quotation = await Quotation.findOne({ _id: id, isDeleted: false });
    if (!quotation) {
      const err = new Error('Quotation not found');
      err.statusCode = 404;
      throw err;
    }

    const currentItems = await QuotationItem.find({ quotation: id }).lean();
    const { processedItems, subtotal, totalDiscount, totalTax, grandTotal } = this.calculateTotals(items);

    const previousGrandTotal = quotation.grandTotal || 0;
    const priceDelta = grandTotal - previousGrandTotal;
    const prevSpecs = currentItems.map((i) => `${i.description}x${i.quantity}`).join('|');
    const nextSpecs = processedItems.map((i) => `${i.description}x${i.quantity}`).join('|');
    const hasConfigDiff = Boolean(configSummary) || prevSpecs !== nextSpecs;
    const hasPriceReduction = priceDelta < 0;

    const resolvedChangeType =
      changeType ||
      (hasPriceReduction && hasConfigDiff
        ? 'PRICE_AND_CONFIG'
        : hasPriceReduction
        ? 'PRICE_REDUCTION'
        : hasConfigDiff
        ? 'CONFIG_CHANGE'
        : 'OTHER');

    const baseCode =
      quotation.baseQuotationNumber ||
      (quotation.quotationNumber || '').replace(/-R\d+$/, '');
    const nextVersion = (quotation.version || 1) + 1;
    const newQuotationNumber = `${baseCode}-R${nextVersion - 1}`;

    // 1. Snapshot existing quotation + items + structured diff into revisions
    await QuotationRevision.create({
      quotation: id,
      quotationNumber: quotation.quotationNumber,
      newQuotationNumber,
      version: quotation.version,
      snapshotData: {
        quotation: quotation.toObject(),
        items: currentItems,
      },
      changeType: resolvedChangeType,
      previousGrandTotal,
      newGrandTotal: grandTotal,
      priceDelta,
      configSummary: configSummary || (hasConfigDiff ? 'Product configuration / quantity updated' : ''),
      otherChanges: otherChanges || '',
      revisionReason,
      createdBy: userId,
    });

    // 2. Update quotation with new unique revision code & totals
    quotation.baseQuotationNumber = baseCode;
    quotation.quotationNumber = newQuotationNumber;
    quotation.version = nextVersion;
    quotation.subtotal = subtotal;
    quotation.totalDiscount = totalDiscount;
    quotation.totalTax = totalTax;
    quotation.grandTotal = grandTotal;
    quotation.status = 'SUBMITTED';
    quotation.approvedBy = null;
    quotation.approvedAt = null;
    quotation.latestRevisionSummary = {
      changeType: resolvedChangeType,
      previousGrandTotal,
      newGrandTotal: grandTotal,
      priceDelta,
      configSummary: configSummary || '',
      otherChanges: otherChanges || '',
      revisionReason,
      revisedAt: new Date(),
    };
    if (notes) quotation.notes = notes;
    quotation.updatedBy = userId;
    await quotation.save();

    // 3. Replace items
    await QuotationItem.deleteMany({ quotation: id });
    const lineItemDocs = processedItems.map((item) => ({
      ...item,
      quotation: id,
    }));
    await QuotationItem.insertMany(lineItemDocs);

    return quotation;
  }

  async recordCustomerResponse(id, { response, notes }, userId) {
    const quotation = await Quotation.findOne({ _id: id, isDeleted: false });
    if (!quotation) {
      const err = new Error('Quotation not found');
      err.statusCode = 404;
      throw err;
    }

    quotation.customerResponse = response;
    quotation.customerResponseAt = new Date();
    quotation.customerResponseNotes = notes;
    quotation.updatedBy = userId;

    if (response === 'ACCEPTED') {
      quotation.status = 'ACCEPTED';
    } else if (response === 'REJECTED') {
      quotation.status = 'REJECTED';
    } else if (response === 'NEGOTIATION') {
      quotation.status = 'REVISED';
    }

    await quotation.save();
    return quotation;
  }
}

module.exports = new QuotationService();

