const SalesOrder = require('./salesOrder.model');
const Generator = require('./generator.model');
const Quotation = require('../quotations/quotation.model');
const QuotationItem = require('../quotations/quotationItem.model');
const Customer = require('../crm/customer.model');
const StockBalance = require('../inventory/stockBalance.model');
const StockTransaction = require('../inventory/stockTransaction.model');
const { generateEditionId } = require('../../utils/idGenerator');
const { buildPaginationOptions, buildPaginationMeta } = require('../../utils/pagination');

class GeneratorSalesService {
  async listOrders(query = {}, editionFilter = {}) {
    const { page, limit, skip, sort } = buildPaginationOptions(query);
    const filter = { isDeleted: false, ...editionFilter };

    if (query.status) filter.status = query.status;
    if (query.customer) filter.customer = query.customer;

    if (query.search) {
      filter.$or = [
        { orderNumber: new RegExp(query.search.trim(), 'i') },
      ];
    }

    const [items, total] = await Promise.all([
      SalesOrder.find(filter)
        .populate('customer', 'customerId firstName lastName companyName mobile email')
        .populate('quotation', 'quotationNumber grandTotal')
        .populate('installedBy', 'firstName lastName')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      SalesOrder.countDocuments(filter),
    ]);

    return {
      items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getOrderById(id) {
    const order = await SalesOrder.findOne({ _id: id, isDeleted: false })
      .populate('customer')
      .populate('quotation')
      .populate('installedBy', 'firstName lastName email mobile')
      .lean();

    if (!order) {
      const err = new Error('Sales order not found');
      err.statusCode = 404;
      err.code = 'SALES_ORDER_NOT_FOUND';
      throw err;
    }

    const generators = await Generator.find({ salesOrder: id, isDeleted: false }).lean();

    return {
      ...order,
      generators,
    };
  }

  async createFromQuotation({ quotationId, deliveryAddress, expectedDeliveryDate, notes }, userId) {
    const quotation = await Quotation.findOne({ _id: quotationId, isDeleted: false });
    if (!quotation) {
      const err = new Error('Quotation not found');
      err.statusCode = 404;
      throw err;
    }

    // Business check: must be accepted or approved
    if (quotation.status !== 'ACCEPTED' && quotation.status !== 'APPROVED') {
      const err = new Error(`Quotation must be APPROVED or ACCEPTED before converting (Current: ${quotation.status})`);
      err.statusCode = 400;
      throw err;
    }

    const quotationItems = await QuotationItem.find({ quotation: quotationId }).lean();

    // Verify inventory availability for all product-linked line items before confirming order
    for (const item of quotationItems) {
      if (!item.product) continue;
      const balances = await StockBalance.find({ product: item.product }).sort({ quantity: -1 });
      const totalAvailable = balances.reduce(
        (sum, b) => sum + Math.max(0, (b.quantity || 0) - (b.reservedQty || 0)),
        0
      );
      if (totalAvailable < item.quantity) {
        const err = new Error(
          `Insufficient stock for "${item.description}": Available ${totalAvailable}, Ordered ${item.quantity}`
        );
        err.statusCode = 400;
        err.code = 'INSUFFICIENT_STOCK';
        throw err;
      }
    }

    const orderedItems = quotationItems.map((item) => ({
      product: item.product,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    }));

    const orderNumber = await generateEditionId(
      SalesOrder,
      'SO',
      quotation.businessEdition,
      'orderNumber'
    );

    const order = new SalesOrder({
      orderNumber,
      quotation: quotationId,
      customer: quotation.customer,
      businessEdition: quotation.businessEdition,
      status: 'CONFIRMED',
      orderedItems,
      totalAmount: quotation.grandTotal,
      deliveryAddress,
      expectedDeliveryDate,
      notes,
      createdBy: userId,
      updatedBy: userId,
    });

    await order.save();

    // Deduct ordered stock quantities from available warehouse balances
    for (const item of quotationItems) {
      if (!item.product) continue;
      let remaining = item.quantity;
      const balances = await StockBalance.find({ product: item.product }).sort({ quantity: -1 });
      for (const bal of balances) {
        if (remaining <= 0) break;
        const avail = Math.max(0, (bal.quantity || 0) - (bal.reservedQty || 0));
        if (avail <= 0) continue;
        const deduct = Math.min(avail, remaining);
        bal.quantity -= deduct;
        await bal.save();
        remaining -= deduct;

        await StockTransaction.create({
          product: item.product,
          warehouse: bal.warehouse,
          transactionType: 'OUTWARD',
          quantity: deduct,
          referenceType: 'SALES_ORDER',
          referenceId: order._id,
          reason: `Auto-deducted for confirmed Sales Order ${orderNumber}`,
          performedBy: userId,
        });
      }
    }

    // Mark quotation converted
    quotation.status = 'CONVERTED';
    quotation.convertedOrder = order._id;
    await quotation.save();

    return order;
  }

  async allocateGenerator(salesOrderId, generatorData, userId) {
    const order = await SalesOrder.findOne({ _id: salesOrderId, isDeleted: false });
    if (!order) {
      const err = new Error('Sales order not found');
      err.statusCode = 404;
      throw err;
    }

    // Check serial uniqueness
    const existing = await Generator.findOne({ serialNumber: generatorData.serialNumber.trim() });
    if (existing) {
      const err = new Error(`Generator serial number ${generatorData.serialNumber} is already registered`);
      err.statusCode = 409;
      throw err;
    }

    const equipmentId = await generateEditionId(
      Generator,
      'GEN',
      order.businessEdition,
      'equipmentId'
    );

    const generator = new Generator({
      ...generatorData,
      equipmentId,
      salesOrder: salesOrderId,
      customer: order.customer,
      businessEdition: order.businessEdition,
      installationAddress: order.deliveryAddress,
      createdBy: userId,
      updatedBy: userId,
    });

    await generator.save();

    order.status = 'ALLOCATED';
    order.updatedBy = userId;
    await order.save();

    // Increment customer generator counter
    await Customer.findByIdAndUpdate(order.customer, {
      $inc: { totalGenerators: 1 },
    });

    return generator;
  }

  async updateDelivery(salesOrderId, { actualDeliveryDate, deliveryNotes }, userId) {
    const order = await SalesOrder.findOne({ _id: salesOrderId, isDeleted: false });
    if (!order) {
      const err = new Error('Sales order not found');
      err.statusCode = 404;
      throw err;
    }

    order.actualDeliveryDate = actualDeliveryDate;
    order.status = 'DELIVERED';
    if (deliveryNotes) order.notes = (order.notes || '') + '\n' + deliveryNotes;
    order.updatedBy = userId;
    await order.save();

    return order;
  }

  async completeCommissioning(salesOrderId, { installedBy, installationDate, remarks }, userId) {
    const order = await SalesOrder.findOne({ _id: salesOrderId, isDeleted: false });
    if (!order) {
      const err = new Error('Sales order not found');
      err.statusCode = 404;
      throw err;
    }

    order.installedBy = installedBy;
    order.installationDate = installationDate;
    order.status = 'COMMISSIONING';
    order.updatedBy = userId;
    await order.save();

    await Generator.updateMany(
      { salesOrder: salesOrderId },
      { installationDate, updatedBy: userId }
    );

    return order;
  }

  async confirmHandover(salesOrderId, { handoverDate, handoverSignatureKey, notes }, userId) {
    const order = await SalesOrder.findOne({ _id: salesOrderId, isDeleted: false });
    if (!order) {
      const err = new Error('Sales order not found');
      err.statusCode = 404;
      throw err;
    }

    order.handoverDate = handoverDate;
    order.handoverSignatureKey = handoverSignatureKey;
    order.status = 'HANDED_OVER';
    if (notes) order.notes = (order.notes || '') + '\nHandover Notes: ' + notes;
    order.updatedBy = userId;
    await order.save();

    return order;
  }

  // ── Generators Directory ──
  async listGenerators(query = {}, editionFilter = {}) {
    const { page, limit, skip, sort } = buildPaginationOptions(query);
    const filter = { isDeleted: false, ...editionFilter };

    if (query.status) filter.status = query.status;
    if (query.customer) filter.customer = query.customer;

    if (query.search) {
      const term = query.search.trim();
      filter.$or = [
        { equipmentId: new RegExp(term, 'i') },
        { serialNumber: new RegExp(term, 'i') },
        { model: new RegExp(term, 'i') },
      ];
    }

    const [items, total] = await Promise.all([
      Generator.find(filter)
        .populate('customer', 'customerId firstName lastName companyName mobile email')
        .populate('salesOrder', 'orderNumber status handoverDate')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Generator.countDocuments(filter),
    ]);

    return {
      items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getGeneratorById(id) {
    const generator = await Generator.findOne({ _id: id, isDeleted: false })
      .populate('customer')
      .populate('salesOrder')
      .lean();

    if (!generator) {
      const err = new Error('Generator not found');
      err.statusCode = 404;
      throw err;
    }

    return generator;
  }
}

module.exports = new GeneratorSalesService();

