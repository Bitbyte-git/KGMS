const Product = require('./product.model');
const Category = require('./category.model');
const Warehouse = require('./warehouse.model');
const StockBalance = require('./stockBalance.model');
const StockTransaction = require('./stockTransaction.model');
const PurchaseRecord = require('./purchaseRecord.model');
const { generateHumanId } = require('../../utils/idGenerator');
const { buildPaginationOptions, buildPaginationMeta } = require('../../utils/pagination');

class InventoryService {
  async listProducts(query = {}, editionFilter = {}) {
    const { page, limit, skip, sort } = buildPaginationOptions(query);
    const filter = { isDeleted: false };

    if (editionFilter.businessEdition) {
      filter.businessEditions = editionFilter.businessEdition;
    } else if (editionFilter.businessEdition?.$in) {
      filter.businessEditions = { $in: editionFilter.businessEdition.$in };
    }

    if (query.category) filter.category = query.category;
    if (query.search) {
      const term = query.search.trim();
      filter.$or = [
        { sku: new RegExp(term, 'i') },
        { name: new RegExp(term, 'i') },
        { brand: new RegExp(term, 'i') },
        { hsnCode: new RegExp(term, 'i') },
      ];
    }

    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name code')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    // Attach aggregated stock balances for each product
    const productIds = items.map((p) => p._id);
    const balances = await StockBalance.aggregate([
      { $match: { product: { $in: productIds } } },
      {
        $group: {
          _id: '$product',
          totalStock: { $sum: '$quantity' },
          totalReserved: { $sum: '$reservedQty' },
        },
      },
    ]);

    const balanceMap = new Map(balances.map((b) => [b._id.toString(), b]));
    const itemsWithStock = items.map((p) => {
      const b = balanceMap.get(p._id.toString()) || { totalStock: 0, totalReserved: 0 };
      const availableStock = Math.max(0, b.totalStock - b.totalReserved);
      return {
        ...p,
        totalStock: b.totalStock,
        totalReserved: b.totalReserved,
        availableStock,
        isLowStock: availableStock <= (p.minimumStock || 0),
      };
    });

    return {
      items: itemsWithStock,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getProductById(id) {
    const product = await Product.findOne({ _id: id, isDeleted: false })
      .populate('category')
      .lean();

    if (!product) {
      const err = new Error('Product not found');
      err.statusCode = 404;
      err.code = 'PRODUCT_NOT_FOUND';
      throw err;
    }

    const [stockBalances, recentTransactions] = await Promise.all([
      StockBalance.find({ product: id }).populate('warehouse', 'name code').lean(),
      StockTransaction.find({ product: id })
        .sort({ createdAt: -1 })
        .limit(20)
        .populate('warehouse', 'name code')
        .populate('createdBy', 'firstName lastName')
        .lean(),
    ]);

    return {
      ...product,
      stockBalances,
      recentTransactions,
    };
  }

  async createProduct(data, userId) {
    const existing = await Product.findOne({ sku: data.sku.trim().toUpperCase() });
    if (existing) {
      const err = new Error(`SKU ${data.sku} is already registered`);
      err.statusCode = 409;
      throw err;
    }

    const product = new Product({
      ...data,
      createdBy: userId,
      updatedBy: userId,
    });
    return product.save();
  }

  async updateProduct(id, data, userId) {
    const product = await Product.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { ...data, updatedBy: userId },
      { new: true, runValidators: true }
    );
    if (!product) {
      const err = new Error('Product not found');
      err.statusCode = 404;
      throw err;
    }
    return product;
  }

  async deleteProduct(id, userId) {
    const product = await Product.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { isDeleted: true, updatedBy: userId },
      { new: true }
    );
    if (!product) {
      const err = new Error('Product not found');
      err.statusCode = 404;
      throw err;
    }
    return { deleted: true, _id: product._id };
  }

  // ── Stock Operations ──
  async stockInward({ product, warehouse, quantity, referenceType, referenceId, reason, expiryDate }, userId) {
    let balance = await StockBalance.findOne({ product, warehouse });
    if (!balance) {
      balance = new StockBalance({ product, warehouse, quantity: 0, reservedQty: 0, expiryDate });
    }

    balance.quantity += quantity;
    if (expiryDate) balance.expiryDate = expiryDate;
    await balance.save();

    const transaction = await StockTransaction.create({
      product,
      warehouse,
      transactionType: 'INWARD',
      quantity,
      balanceAfter: balance.quantity,
      referenceType,
      referenceId,
      reason,
      createdBy: userId,
    });

    return { balance, transaction };
  }

  async stockOutward({ product, warehouse, quantity, referenceType, referenceId, reason }, userId) {
    const balance = await StockBalance.findOne({ product, warehouse });
    const available = balance ? balance.quantity - balance.reservedQty : 0;

    if (!balance || available < quantity) {
      const err = new Error(`Insufficient stock in selected warehouse (Available: ${available}, Requested: ${quantity})`);
      err.statusCode = 400;
      err.code = 'INSUFFICIENT_STOCK';
      throw err;
    }

    balance.quantity -= quantity;
    await balance.save();

    const transaction = await StockTransaction.create({
      product,
      warehouse,
      transactionType: 'OUTWARD',
      quantity,
      balanceAfter: balance.quantity,
      referenceType,
      referenceId,
      reason,
      createdBy: userId,
    });

    return { balance, transaction };
  }

  async stockAdjustment({ product, warehouse, type, quantity, reason }, userId) {
    let balance = await StockBalance.findOne({ product, warehouse });
    if (!balance) {
      balance = new StockBalance({ product, warehouse, quantity: 0 });
    }

    if (type === 'ADJUSTMENT_OUT') {
      if (balance.quantity < quantity) {
        const err = new Error(`Cannot adjust out more than on-hand stock (${balance.quantity})`);
        err.statusCode = 400;
        throw err;
      }
      balance.quantity -= quantity;
    } else {
      balance.quantity += quantity;
    }

    await balance.save();

    const transaction = await StockTransaction.create({
      product,
      warehouse,
      transactionType: type,
      quantity,
      balanceAfter: balance.quantity,
      referenceType: 'ADJUSTMENT',
      reason,
      createdBy: userId,
    });

    return { balance, transaction };
  }

  async getLowStockProducts(editionFilter = {}) {
    const products = await Product.find({ isDeleted: false, ...editionFilter })
      .populate('category', 'name code')
      .lean();

    const balances = await StockBalance.aggregate([
      {
        $group: {
          _id: '$product',
          totalStock: { $sum: '$quantity' },
          totalReserved: { $sum: '$reservedQty' },
        },
      },
    ]);

    const balanceMap = new Map(balances.map((b) => [b._id.toString(), b]));
    return products
      .map((p) => {
        const b = balanceMap.get(p._id.toString()) || { totalStock: 0, totalReserved: 0 };
        const availableStock = Math.max(0, b.totalStock - b.totalReserved);
        return {
          ...p,
          availableStock,
        };
      })
      .filter((p) => p.availableStock <= p.minimumStock);
  }

  async createReorderDrafts(userId) {
    const lowStock = await this.getLowStockProducts();
    const created = [];

    for (const product of lowStock) {
      const edition = product.businessEditions?.[0];
      if (!edition) continue;
      const openDraft = await PurchaseRecord.findOne({
        status: 'DRAFT',
        isDeleted: false,
        'items.product': product._id,
      }).select('_id').lean();
      if (openDraft) continue;

      const quantity = product.reorderQuantity > 0 ? product.reorderQuantity : Math.max(product.minimumStock || 1, 1);
      const unitPrice = product.purchasePrice || 0;
      const taxRate = product.gstRate || 0;
      const taxable = quantity * unitPrice;
      const taxAmount = (taxable * taxRate) / 100;
      const purchaseNumber = await generateHumanId(PurchaseRecord, 'PUR', 'purchaseNumber');

      const draft = await PurchaseRecord.create({
        purchaseNumber,
        businessEdition: edition,
        purchaseDate: new Date(),
        status: 'DRAFT',
        paymentStatus: 'UNPAID',
        items: [{
          product: product._id,
          description: product.name,
          quantity,
          unitPrice,
          taxRate,
          taxAmount,
          lineTotal: taxable + taxAmount,
        }],
        subtotal: taxable,
        totalTax: taxAmount,
        grandTotal: taxable + taxAmount,
        notes: 'Suggested from low-stock scan. Review before recording a goods receipt.',
        createdBy: userId,
        updatedBy: userId,
      });
      created.push(draft);
    }

    return created;
  }

  // ── Categories & Warehouses ──
  async listCategories() {
    return Category.find({ isActive: true }).sort({ name: 1 }).lean();
  }

  async createCategory(data, userId) {
    const category = new Category({ ...data, createdBy: userId });
    return category.save();
  }

  async listWarehouses() {
    return Warehouse.find({ isActive: true }).sort({ name: 1 }).lean();
  }
}

module.exports = new InventoryService();

