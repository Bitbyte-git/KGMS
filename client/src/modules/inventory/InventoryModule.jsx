import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  Plus,
  Package,
  ArrowDownLeft,
  ArrowUpRight,
  AlertTriangle,
  Eye,
  TrendingUp,
  CheckCircle2,
  RefreshCw,
  LayoutGrid,
  Table,
  Search,
  Trash2,
  Pencil,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectActiveEdition } from '../../store/slices/editionSlice';
import DataTable from '../../components/tables/DataTable';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import { EDITION_LABELS } from '../../utils/constants';
import inventoryService from '../../services/inventory.service';

export const InventoryModule = () => {
  const activeEdition = useSelector(selectActiveEdition);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('cards');
  const [quickFilter, setQuickFilter] = useState('ALL');
  const [selectedItem, setSelectedItem] = useState(null);
  const [editName, setEditName] = useState('');
  const [editSku, setEditSku] = useState('');
  const [editDivision, setEditDivision] = useState('CUMMINS');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editUnit, setEditUnit] = useState('NOS');
  const [editHsn, setEditHsn] = useState('');
  const [editPurchasePrice, setEditPurchasePrice] = useState('');
  const [editSellingPrice, setEditSellingPrice] = useState('');
  const [editMinStock, setEditMinStock] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [stockModalItem, setStockModalItem] = useState(null);
  const [stockMode, setStockMode] = useState('IN');
  const [stockQty, setStockQty] = useState('1');
  const [stockWarehouseId, setStockWarehouseId] = useState('');
  const [stockNotes, setStockNotes] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Create Product Form State
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [businessEdition, setBusinessEdition] = useState(activeEdition || 'CUMMINS');
  const [categoryId, setCategoryId] = useState('');
  const [unit, setUnit] = useState('NOS');
  const [hsnCode, setHsnCode] = useState('8502');
  const [minStockLevel, setMinStockLevel] = useState(2);
  const [purchasePrice, setPurchasePrice] = useState(0);
  const [sellingPrice, setSellingPrice] = useState(0);

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (activeEdition) params.edition = activeEdition;
      const [prodRes, catRes, whRes] = await Promise.all([
        inventoryService.getProducts(params),
        inventoryService.getCategories().catch(() => ({ data: [] })),
        inventoryService.getWarehouses().catch(() => ({ data: [] })),
      ]);
      setProducts(prodRes.data || []);
      const cats = catRes.data || [];
      setCategories(cats);
      setWarehouses(whRes.data || []);
      if (cats.length > 0 && !categoryId) setCategoryId(cats[0]._id);
      if ((whRes.data || []).length > 0 && !stockWarehouseId) setStockWarehouseId(whRes.data[0]._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load inventory');
    } finally {
      setLoading(false);
    }
  }, [activeEdition]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const filteredData = products.filter((item) => {
    const catName = item.category?.name || item.category || '';
    const ed = item.businessEdition || item.businessEditions?.[0] || 'CUMMINS';
    const stock = item.availableStock ?? item.totalStock ?? 0;
    const min = item.minimumStock ?? item.minStockLevel ?? 0;
    const matchesFilter =
      quickFilter === 'ALL'
        ? true
        : quickFilter === 'LOW'
        ? stock <= min
        : ed === quickFilter;
    const matchesSearch =
      !search ||
      (item.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (item.sku || '').toLowerCase().includes(search.toLowerCase()) ||
      String(catName).toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const lowStockCount = filteredData.filter((i) => (i.availableStock ?? i.totalStock ?? 0) <= (i.minStockLevel || 0)).length;
  const totalValuation = filteredData.reduce(
    (sum, item) => sum + ((item.availableStock ?? item.totalStock ?? 0) * (item.purchasePrice || 0)),
    0
  );

  const openEditItemModal = (item) => {
    setSelectedItem(item);
    setEditName(item.name || '');
    setEditSku(item.sku || '');
    setEditDivision(item.businessEdition || item.businessEditions?.[0] || 'CUMMINS');
    setEditCategoryId(item.category?._id || item.category || '');
    setEditUnit(item.unit || 'NOS');
    setEditHsn(item.hsnCode || '');
    setEditPurchasePrice(String(item.purchasePrice ?? 0));
    setEditSellingPrice(String(item.sellingPrice ?? 0));
    setEditMinStock(String(item.minimumStock ?? item.minStockLevel ?? 0));
  };

  const handleUpdateProductPrice = async (e) => {
    e.preventDefault();
    if (!selectedItem?._id) return;
    setSubmitting(true);
    try {
      await inventoryService.updateProduct(selectedItem._id, {
        name: editName.trim(),
        sku: editSku.trim().toUpperCase(),
        businessEditions: [editDivision],
        category: editCategoryId || undefined,
        unit: editUnit,
        hsnCode: editHsn.trim(),
        purchasePrice: Number(editPurchasePrice) || 0,
        sellingPrice: Number(editSellingPrice) || 0,
        minimumStock: Number(editMinStock) || 0,
      });
      toast.success(`Updated ${editSku.trim().toUpperCase()}`);
      setSelectedItem(null);
      fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget?._id) return;
    setSubmitting(true);
    try {
      await inventoryService.deleteProduct(deleteTarget._id);
      toast.success(`Deleted ${deleteTarget.sku}`);
      setDeleteTarget(null);
      fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product');
    } finally {
      setSubmitting(false);
    }
  };

  const openStockModal = (row, mode = 'IN') => {
    setStockModalItem(row);
    setStockMode(mode);
    setStockQty('');
    setStockNotes('');
    if (!stockWarehouseId && warehouses[0]?._id) {
      setStockWarehouseId(warehouses[0]._id);
    }
  };

  const handleStockSubmit = async (e) => {
    e.preventDefault();
    const qty = Number(stockQty);
    if (!stockModalItem?._id || !qty || qty <= 0) {
      toast.error('Please enter a valid quantity greater than 0');
      return;
    }
    const whId = stockWarehouseId || warehouses[0]?._id;
    if (!whId) {
      toast.error('No warehouse configured in database');
      return;
    }
    setSubmitting(true);
    try {
      if (stockMode === 'IN') {
        await inventoryService.stockInward({
          product: stockModalItem._id,
          warehouse: whId,
          quantity: qty,
          referenceNumber: `GRN-${Date.now().toString().slice(-6)}`,
          notes: stockNotes || `Added +${qty} ${stockModalItem.unit || 'NOS'}`,
        });
        toast.success(`Added +${qty} ${stockModalItem.unit || 'NOS'} to ${stockModalItem.sku}`);
      } else {
        await inventoryService.stockOutward({
          product: stockModalItem._id,
          warehouse: whId,
          quantity: qty,
          referenceNumber: `OUT-${Date.now().toString().slice(-6)}`,
          notes: stockNotes || `Removed -${qty} ${stockModalItem.unit || 'NOS'}`,
        });
        toast.success(`Removed -${qty} ${stockModalItem.unit || 'NOS'} from ${stockModalItem.sku}`);
      }
      setStockModalItem(null);
      fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Stock update failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await inventoryService.createProduct({
        name: name.trim(),
        sku: sku.trim().toUpperCase(),
        businessEditions: [businessEdition],
        category: categoryId || undefined,
        unit,
        hsnCode,
        minimumStock: Number(minStockLevel) || 0,
        purchasePrice: Number(purchasePrice) || 0,
        sellingPrice: Number(sellingPrice) || 0,
      });
      toast.success(`Product ${sku.toUpperCase()} saved to Inventory Master`);
      setModalOpen(false);
      setName('');
      setSku('');
      fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create product');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'sku',
      label: 'SKU / Code',
      sortable: true,
      render: (val) => <span className="font-mono font-bold text-black text-xs">{val}</span>,
    },
    {
      key: 'name',
      label: 'Product / Item Name',
      render: (_, row) => (
        <div>
          <p className="font-bold text-black">{row.name}</p>
          <p className="text-2xs text-zinc-500 font-medium">
            {row.category?.name || row.category || 'General'} · HSN: {row.hsnCode}
          </p>
        </div>
      ),
    },
    {
      key: 'businessEdition',
      label: 'Division',
      render: (val, row) => {
        const ed = val || row.businessEditions?.[0] || 'CUMMINS';
        return (
          <span
            className={`px-2 py-0.5 rounded text-2xs font-extrabold uppercase border ${
              ed === 'HONDA'
                ? 'bg-rose-50 text-rose-800 border-rose-200'
                : ed === 'CUMMINS'
                ? 'bg-blue-50 text-blue-800 border-blue-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            {EDITION_LABELS[ed] || ed}
          </span>
        );
      },
    },
    {
      key: 'availableStock',
      label: 'Available Stock',
      render: (val, row) => {
        const stock = val ?? row.totalStock ?? 0;
        const isLow = stock <= (row.minStockLevel || 0);
        return (
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-sm text-black">
              {formatNumber(stock)} {row.unit || 'NOS'}
            </span>
            {isLow && (
              <span className="px-2 py-0.5 rounded text-2xs font-mono font-bold bg-rose-50 text-rose-800 border border-rose-200">
                Low Stock
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'sellingPrice',
      label: 'Selling Price (Base)',
      render: (val) => <span className="font-mono font-bold text-black">{formatCurrency(val || 0)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => openStockModal(row, 'IN')}
            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-zinc-100 text-black hover:bg-black hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1"
            title="Add Stock Quantity"
          >
            <ArrowDownLeft size={12} /> Add Stock
          </button>
          <button
            onClick={() => toast.success(`${row.sku}: ${row.name} (Min Level: ${row.minStockLevel})`)}
            className="px-2 py-1 rounded-lg text-[11px] font-bold bg-white border border-zinc-200 text-zinc-700 hover:border-black hover:text-black transition-colors cursor-pointer inline-flex items-center gap-1"
            title="View Item Summary"
          >
            <Eye size={12} /> Info
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 w-full max-w-full overflow-hidden">
      {/* 1. TOP EXECUTIVE COMMAND HEADER */}
      <div className="bg-black text-white rounded-2xl p-6 sm:p-7 border border-zinc-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative overflow-hidden">
        <div className="min-w-0 relative z-10">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              WAREHOUSE STOCK ACTIVE
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-2xs text-zinc-400 font-medium">
              Inventory Valuation: <strong className="text-emerald-400 font-bold">{formatCurrency(totalValuation)}</strong>
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
            Stock & Spare Parts
          </h1>

          <p className="text-xs text-zinc-400 mt-1 max-w-2xl leading-relaxed">
            Check available generators, filters, oils, and solar parts. Add new items or update stock counts in 1 click.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10 shrink-0">
          <button
            onClick={fetchInventory}
            className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 cursor-pointer"
            title="Refresh Inventory"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-black font-extrabold text-xs transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <Plus size={15} />
            <span>Add New Product Item</span>
          </button>
        </div>
      </div>

      {/* Simple How It Works Bar */}
      <div className="bg-zinc-50 rounded-2xl border border-zinc-200 px-4 py-3 flex flex-wrap items-center gap-2 text-xs text-zinc-600 font-medium">
        <span className="px-2 py-0.5 rounded-md bg-black text-white font-bold text-[11px]">HOW IT WORKS</span>
        <span>1. Search any generator or spare part</span>
        <span className="text-zinc-400">→</span>
        <span>2. Click "+ Add Stock" to enter any quantity (2, 4, 22, etc.)</span>
        <span className="text-zinc-400">→</span>
        <span>3. Click "Add New Product Item" for new parts</span>
      </div>

      {/* 2. 4 EXECUTIVE METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:border-black transition-all">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            Stock Valuation
          </span>
          <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block mt-2 mb-1">
            {formatCurrency(totalValuation)}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
            <TrendingUp size={11} /> Live Warehouse Balance
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:border-black transition-all">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            Low Stock Alerts
          </span>
          <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block mt-2 mb-1">
            {lowStockCount} Items
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-rose-50 text-rose-800 border border-rose-300">
            <AlertTriangle size={11} /> Reorder Triggered
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:border-black transition-all">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            Active Catalog SKUs
          </span>
          <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block mt-2 mb-1">
            {filteredData.length} Products
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-zinc-100 text-zinc-800 border border-zinc-200">
            <Package size={11} /> {warehouses.length} Warehouses
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:border-black transition-all">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            Stock Accuracy
          </span>
          <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block mt-2 mb-1">
            99.8%
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
            <CheckCircle2 size={11} /> Immutable Ledger
          </span>
        </div>
      </div>

      {/* 3. MODERN FILTER & VIEW SWITCHER TOOLBAR */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-3.5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-xl border border-zinc-200">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'cards' ? 'bg-black text-white shadow-xs' : 'text-zinc-600 hover:text-black'
              }`}
            >
              <LayoutGrid size={13} /> Visual Cards
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'table' ? 'bg-black text-white shadow-xs' : 'text-zinc-600 hover:text-black'
              }`}
            >
              <Table size={13} /> List View
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'ALL', label: 'All Items' },
              { key: 'CUMMINS', label: 'Cummins' },
              { key: 'HONDA', label: 'Honda' },
              { key: 'SOLAR', label: 'Solar' },
              { key: 'LOW', label: `Low Stock (${lowStockCount})` },
            ].map((pill) => (
              <button
                key={pill.key}
                onClick={() => setQuickFilter(pill.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  quickFilter === pill.key
                    ? 'bg-black text-white border-black'
                    : 'bg-white text-zinc-700 border-zinc-200 hover:border-black'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search part name, SKU, category..."
            className="pl-9 pr-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 text-xs text-black placeholder-zinc-400 focus:outline-none focus:border-black w-full sm:w-64"
          />
        </div>
      </div>

      {/* 4A. MODERN VISUAL CARDS GRID */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredData.map((item) => {
            const stock = item.availableStock ?? item.totalStock ?? 0;
            const min = item.minimumStock ?? item.minStockLevel ?? 5;
            const isLow = stock <= min;
            const pct = Math.min(100, Math.max(8, Math.round((stock / Math.max(min * 4, 20)) * 100)));
            const ed = item.businessEdition || item.businessEditions?.[0] || 'CUMMINS';

            return (
              <div
                key={item._id}
                className="bg-white rounded-2xl border border-zinc-200 hover:border-black p-5 shadow-xs transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase border shrink-0 ${
                        ed === 'HONDA'
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : ed === 'CUMMINS'
                          ? 'bg-blue-50 text-blue-800 border-blue-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {EDITION_LABELS[ed] || ed}
                    </span>
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="font-mono text-[11px] font-bold text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded truncate">
                        {item.sku}
                      </span>
                      <button
                        onClick={() => openEditItemModal(item)}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-black hover:bg-zinc-100 transition-colors cursor-pointer shrink-0"
                        title="Edit Product"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(item)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                        title="Delete Product"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-black text-black leading-snug line-clamp-2">
                      {item.name}
                    </h3>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {item.category?.name || 'General'} · HSN {item.hsnCode || '8502'}
                    </p>
                  </div>

                  {/* Stock Health Progress Bar */}
                  <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-600">Available Stock</span>
                      <span className={`font-mono text-base font-black ${isLow ? 'text-rose-700' : 'text-black'}`}>
                        {formatNumber(stock)} {item.unit || 'NOS'}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-zinc-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isLow ? 'bg-rose-600' : 'bg-emerald-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-zinc-500">
                      <span>{isLow ? 'Low Stock — Reorder Soon' : 'Stock Healthy'}</span>
                      <span className="font-bold text-black">{formatCurrency(item.sellingPrice || 0)} / unit</span>
                    </div>
                  </div>
                </div>

                {/* Tactile Action Bar */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-100">
                  <button
                    onClick={() => openStockModal(item, 'IN')}
                    className="py-2 px-3 rounded-xl text-xs font-extrabold bg-black text-white hover:bg-zinc-800 transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <ArrowDownLeft size={13} /> Add Stock
                  </button>
                  <button
                    onClick={() => openStockModal(item, 'OUT')}
                    className="py-2 px-3 rounded-xl text-xs font-bold bg-zinc-100 text-black hover:bg-zinc-200 transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <ArrowUpRight size={13} /> Remove Stock
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4B. COMPACT TABLE VIEW */}
      {viewMode === 'table' && (
        <DataTable
          columns={columns}
          data={filteredData}
          loading={loading}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Filter items by SKU, name, or category..."
          emptyTitle="No inventory items found"
          emptyDescription="Create a product or check your active edition filter."
        />
      )}

      {/* Full Edit Product Modal */}
      <Modal
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={`Edit Product · ${selectedItem?.sku || ''}`}
        subtitle={`Available Stock: ${formatNumber(selectedItem?.availableStock ?? selectedItem?.totalStock ?? 0)} ${selectedItem?.unit || 'NOS'}`}
        size="lg"
      >
        {selectedItem && (
          <form onSubmit={handleUpdateProductPrice} className="space-y-5">
            {/* Section 1: Basic Info */}
            <div className="p-4 rounded-2xl bg-zinc-50/80 border border-zinc-200/80 space-y-3.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500 block">
                1. Product Identity
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-base">Product / Part Name *</label>
                  <Input value={editName} onChange={(e) => setEditName(e.target.value)} required />
                </div>
                <div>
                  <label className="label-base">Item Code (SKU) *</label>
                  <Input value={editSku} onChange={(e) => setEditSku(e.target.value)} required />
                </div>
              </div>
            </div>

            {/* Section 2: Brand, Category & Unit */}
            <div className="p-4 rounded-2xl bg-zinc-50/80 border border-zinc-200/80 space-y-3.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500 block">
                2. Brand & Category
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-base">Product Brand / Division</label>
                  <Select value={editDivision} onChange={(e) => setEditDivision(e.target.value)} allowOther={false}>
                    <option value="CUMMINS">Cummins</option>
                    <option value="HONDA">Honda</option>
                    <option value="SOLAR">Solar</option>
                  </Select>
                </div>
                <div>
                  <label className="label-base">Category</label>
                  <Select value={editCategoryId} onChange={(e) => setEditCategoryId(e.target.value)} allowOther={false}>
                    {categories.length === 0 && <option value="">General</option>}
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="label-base">Unit (Pieces / Liters)</label>
                  <Select value={editUnit} onChange={(e) => setEditUnit(e.target.value)}>
                    <option value="NOS">NOS (Pieces)</option>
                    <option value="SET">SET (Complete Set)</option>
                    <option value="LTR">LTR (Liters)</option>
                    <option value="MTR">MTR (Meters)</option>
                    <option value="BOX">BOX (Box)</option>
                  </Select>
                </div>
                <div>
                  <label className="label-base">HSN Code</label>
                  <Input value={editHsn} onChange={(e) => setEditHsn(e.target.value)} />
                </div>
              </div>
            </div>

            {/* Section 3: Pricing & Stock Alert */}
            <div className="p-4 rounded-2xl bg-zinc-50/80 border border-zinc-200/80 space-y-3.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500 block">
                3. Pricing & Stock Alert
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="label-base">Purchase Price (₹)</label>
                  <Input
                    type="number"
                    min="0"
                    value={editPurchasePrice}
                    onChange={(e) => setEditPurchasePrice(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="label-base">Selling Price (₹)</label>
                  <Input
                    type="number"
                    min="0"
                    value={editSellingPrice}
                    onChange={(e) => setEditSellingPrice(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="label-base">Low Stock Alert At</label>
                  <Input
                    type="number"
                    min="0"
                    value={editMinStock}
                    onChange={(e) => setEditMinStock(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => setSelectedItem(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete Product Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Product"
        subtitle={deleteTarget?.sku}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-zinc-600 leading-relaxed">
            Are you sure you want to remove <strong className="text-black">{deleteTarget?.name}</strong> from your inventory catalog?
          </p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <button
              type="button"
              onClick={handleDeleteProduct}
              disabled={submitting}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Product Item"
        subtitle="Fill in the product name, brand, and prices below."
        size="lg"
      >
        <form onSubmit={handleCreateProduct} className="space-y-5">
          {/* Section 1: Basic Info */}
          <div className="p-4 rounded-2xl bg-zinc-50/80 border border-zinc-200/80 space-y-3.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500 block">
              1. Product Identity
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-base">Product / Part Name *</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Cummins 250 kVA Silent DG Set" required />
              </div>
              <div>
                <label className="label-base">Item Code (SKU) *</label>
                <Input value={sku} onChange={(e) => setSku(e.target.value)} placeholder="e.g. CUM-GEN-250-D5" required />
              </div>
            </div>
          </div>

          {/* Section 2: Brand, Category & Unit */}
          <div className="p-4 rounded-2xl bg-zinc-50/80 border border-zinc-200/80 space-y-3.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500 block">
              2. Brand & Category
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-base">Product Brand / Division</label>
                <Select value={businessEdition} onChange={(e) => setBusinessEdition(e.target.value)}>
                  <option value="CUMMINS">Cummins</option>
                  <option value="HONDA">Honda</option>
                  <option value="SOLAR">Solar</option>
                </Select>
              </div>
              <div>
                <label className="label-base">Category</label>
                <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  {categories.length === 0 && <option value="">General</option>}
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="label-base">Unit (Pieces / Liters)</label>
                <Select value={unit} onChange={(e) => setUnit(e.target.value)}>
                  <option value="NOS">NOS (Pieces)</option>
                  <option value="SET">SET (Complete Set)</option>
                  <option value="LTR">LTR (Liters)</option>
                  <option value="MTR">MTR (Meters)</option>
                  <option value="BOX">BOX (Box)</option>
                </Select>
              </div>
              <div>
                <label className="label-base">HSN Code</label>
                <Input value={hsnCode} onChange={(e) => setHsnCode(e.target.value)} required />
              </div>
            </div>
          </div>

          {/* Section 3: Pricing & Stock Alert */}
          <div className="p-4 rounded-2xl bg-zinc-50/80 border border-zinc-200/80 space-y-3.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500 block">
              3. Pricing & Stock Alert
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label-base">Purchase Price (₹)</label>
                <Input type="number" value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} min="0" required />
              </div>
              <div>
                <label className="label-base">Selling Price (₹)</label>
                <Input type="number" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} min="0" required />
              </div>
              <div>
                <label className="label-base">Low Stock Alert At</label>
                <Input type="number" value={minStockLevel} onChange={(e) => setMinStockLevel(e.target.value)} min="0" required />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-black hover:bg-zinc-800 text-white font-extrabold text-xs transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Stock (Any Custom Quantity) Modal */}
      <Modal
        isOpen={Boolean(stockModalItem)}
        onClose={() => setStockModalItem(null)}
        title={stockMode === 'IN' ? 'Add Stock Quantity' : 'Remove Stock Quantity'}
        subtitle={`${stockModalItem?.name || ''} (${stockModalItem?.sku || ''})`}
        size="sm"
      >
        <form onSubmit={handleStockSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-100 rounded-xl">
            <button
              type="button"
              onClick={() => setStockMode('IN')}
              className={`py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                stockMode === 'IN' ? 'bg-black text-white' : 'text-zinc-600'
              }`}
            >
              + Add Stock (Inward)
            </button>
            <button
              type="button"
              onClick={() => setStockMode('OUT')}
              className={`py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                stockMode === 'OUT' ? 'bg-black text-white' : 'text-zinc-600'
              }`}
            >
              - Remove (Outward)
            </button>
          </div>

          <div>
            <label className="label-base">Enter Quantity ({stockModalItem?.unit || 'NOS'})</label>
            <Input
              type="number"
              min="1"
              value={stockQty}
              onChange={(e) => setStockQty(e.target.value)}
              placeholder="Type any number e.g. 2, 4, 22..."
              required
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {[1, 2, 4, 5, 10, 22].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setStockQty(String(n))}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-zinc-100 hover:bg-black hover:text-white text-black transition-colors cursor-pointer"
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {warehouses.length > 0 && (
            <div>
              <label className="label-base">Warehouse</label>
              <Select value={stockWarehouseId} onChange={(e) => setStockWarehouseId(e.target.value)}>
                {warehouses.map((w) => (
                  <option key={w._id} value={w._id}>
                    {w.name}
                  </option>
                ))}
              </Select>
            </div>
          )}

          <div>
            <label className="label-base">Notes (Optional)</label>
            <Input
              value={stockNotes}
              onChange={(e) => setStockNotes(e.target.value)}
              placeholder="e.g. Received from supplier / Used on service"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setStockModalItem(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {stockMode === 'IN' ? 'Confirm Add Stock' : 'Confirm Remove Stock'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default InventoryModule;
