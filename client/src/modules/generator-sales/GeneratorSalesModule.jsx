import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  Plus,
  Zap,
  Wrench,
  CheckCircle,
  Eye,
  Cpu,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectActiveEdition } from '../../store/slices/editionSlice';
import DataTable from '../../components/tables/DataTable';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { EDITION_LABELS } from '../../utils/constants';
import EquipmentDigitalTwin3D from '../../components/visuals/EquipmentDigitalTwin3D';
import salesOrderService from '../../services/salesOrder.service';

export const GeneratorSalesModule = () => {
  const activeEdition = useSelector(selectActiveEdition);
  const [activeTab, setActiveTab] = useState('orders');
  const [search, setSearch] = useState('');
  const [orders, setOrders] = useState([]);
  const [generators, setGenerators] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (activeEdition) params.edition = activeEdition;
      const [ordRes, genRes] = await Promise.all([
        salesOrderService.getOrders(params),
        salesOrderService.getGenerators(params).catch(() => ({ data: [] })),
      ]);
      setOrders(ordRes.data || []);
      setGenerators(genRes.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load sales orders');
    } finally {
      setLoading(false);
    }
  }, [activeEdition]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredData = orders.filter((item) => {
    const custName = item.customer?.companyName || item.customer?.firstName || item.customerName || '';
    const model = item.generator?.model || item.generatorModel || '';
    const serial = item.generator?.serialNumber || item.serialNumber || '';
    const matchesSearch =
      !search ||
      custName.toLowerCase().includes(search.toLowerCase()) ||
      model.toLowerCase().includes(search.toLowerCase()) ||
      serial.toLowerCase().includes(search.toLowerCase()) ||
      (item.orderNumber || '').toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const totalSalesVal = filteredData.reduce((sum, item) => sum + (item.totalAmount || 0), 0);
  const commissioningCount = filteredData.filter((o) => o.status === 'COMMISSIONING').length;
  const handedOverCount = filteredData.filter((o) => o.status === 'HANDED_OVER' || o.status === 'CLOSED').length;

  const handleConfirmHandover = async (row) => {
    try {
      await salesOrderService.confirmHandover(row._id, {
        handoverDate: new Date().toISOString(),
        customerAcknowledgement: true,
      });
      toast.success(`Handover confirmed for ${row.orderNumber}`);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Handover action failed');
    }
  };

  const columns = [
    {
      key: 'orderNumber',
      label: 'Order ID',
      sortable: true,
      render: (val, row) => (
        <div>
          <span className="font-mono font-bold text-black block">{val}</span>
          <span className="text-2xs text-zinc-400 font-medium">{formatDate(row.deliveryDate || row.createdAt)}</span>
        </div>
      ),
    },
    {
      key: 'customer',
      label: 'Client Organization',
      render: (val, row) => (
        <span className="font-bold text-black">
          {val?.companyName || `${val?.firstName || ''} ${val?.lastName || ''}`.trim() || row.customerName || 'Client'}
        </span>
      ),
    },
    {
      key: 'generator',
      label: 'Model / Rating',
      render: (val, row) => (
        <div>
          <p className="font-bold text-black">{val?.model || row.generatorModel || 'Generator Unit'}</p>
          <span className="px-2 py-0.5 rounded text-2xs font-mono font-bold bg-zinc-100 text-black border border-zinc-200 mt-0.5 inline-block">
            {val?.kvaRating ? `${val.kvaRating} kVA` : row.kvaRating || 'Standard'}
          </span>
        </div>
      ),
    },
    {
      key: 'serialNumber',
      label: 'Assigned Serial #',
      render: (_, row) => (
        <span className="font-mono text-xs font-bold text-black bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
          {row.generator?.serialNumber || row.serialNumber || 'PENDING'}
        </span>
      ),
    },
    {
      key: 'businessEdition',
      label: 'Division',
      render: (val) => (
        <span
          className={`px-2 py-0.5 rounded text-2xs font-extrabold uppercase border ${
            val === 'HONDA'
              ? 'bg-rose-50 text-rose-800 border-rose-200'
              : val === 'CUMMINS'
              ? 'bg-blue-50 text-blue-800 border-blue-200'
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}
        >
          {EDITION_LABELS[val] || val}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Lifecycle Stage',
      render: (val) => {
        const isCompleted = val === 'HANDED_OVER' || val === 'CLOSED';
        const isLive = val === 'COMMISSIONING' || val === 'DELIVERED';
        return (
          <span
            className={`px-2 py-0.5 rounded text-2xs font-mono font-bold uppercase border ${
              isCompleted
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : isLive
                ? 'bg-blue-50 text-blue-800 border-blue-300'
                : 'bg-zinc-100 text-black border-zinc-200'
            }`}
          >
            {(val || 'CONFIRMED').replace(/_/g, ' ')}
          </span>
        );
      },
    },
    {
      key: 'totalAmount',
      label: 'Order Value',
      render: (val) => <span className="font-mono font-bold text-black">{formatCurrency(val || 0)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-1.5">
          {row.status === 'COMMISSIONING' && (
            <button
              onClick={() => handleConfirmHandover(row)}
              className="px-2 py-1 rounded-lg text-[10px] font-bold bg-black text-white hover:bg-zinc-800 cursor-pointer"
              title="Confirm Customer Handover"
            >
              Handover
            </button>
          )}
          <button
            onClick={() => toast.success(`Order ${row.orderNumber} · Status: ${row.status}`)}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-black hover:bg-zinc-100 transition-colors cursor-pointer"
            title="View Details"
          >
            <Eye size={14} />
          </button>
          <button
            onClick={() => setActiveTab('twin')}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-black hover:bg-zinc-100 transition-colors cursor-pointer"
            title="Inspect 3D Digital Twin"
          >
            <Cpu size={14} />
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
              COMMISSIONING FLEET ACTIVE
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-2xs text-zinc-400 font-medium">
              Sales Orders Billed: <strong className="text-emerald-400 font-bold">{formatCurrency(totalSalesVal)}</strong>
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
            Generator Orders & Delivery
          </h1>

          <p className="text-xs text-zinc-400 mt-1 max-w-2xl leading-relaxed">
            Track confirmed generator orders, delivery status, installation, and final customer handover.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10 shrink-0">
          <button
            onClick={fetchOrders}
            className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 cursor-pointer"
            title="Refresh Orders"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => toast('Convert an approved quotation in Quotations to create a Sales Order')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-black font-extrabold text-xs transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <Plus size={15} />
            <span>Convert From Quote</span>
          </button>
        </div>
      </div>

      {/* Simple How It Works Bar */}
      <div className="bg-zinc-50 rounded-2xl border border-zinc-200 px-4 py-3 flex flex-wrap items-center gap-2 text-xs text-zinc-600 font-medium">
        <span className="px-2 py-0.5 rounded-md bg-black text-white font-bold text-[11px]">HOW IT WORKS</span>
        <span>1. Orders appear here from Approved Quotes</span>
        <span className="text-zinc-400">→</span>
        <span>2. Deliver & Install Generator</span>
        <span className="text-zinc-400">→</span>
        <span>3. Confirm Handover (starts 2-Year Warranty)</span>
      </div>

      {/* 2. 4 EXECUTIVE METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:border-black transition-all">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            Registered Generators
          </span>
          <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block mt-2 mb-1">
            {generators.length || filteredData.length} Units
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-blue-50 text-blue-800 border border-blue-300">
            <Zap size={11} /> Serial-Tracked Assets
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:border-black transition-all">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            Sales Order Value
          </span>
          <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block mt-2 mb-1">
            {formatCurrency(totalSalesVal)}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
            <TrendingUp size={11} /> {filteredData.length} Orders
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:border-black transition-all">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            Active Commissioning
          </span>
          <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block mt-2 mb-1">
            {commissioningCount} Units
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-amber-50 text-amber-800 border border-amber-300">
            <Wrench size={11} /> On-Site Load Bank Test
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:border-black transition-all">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            OEM Warranty Handovers
          </span>
          <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block mt-2 mb-1">
            {handedOverCount} Handed Over
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
            <CheckCircle size={11} /> Digital Certificate Issued
          </span>
        </div>
      </div>

      {/* 3. TAB SWITCHER */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-2 shadow-xs inline-flex items-center gap-1">
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'orders'
              ? 'bg-black text-white shadow-xs font-black'
              : 'text-zinc-600 hover:text-black'
          }`}
        >
          Sales Orders & Allocation ({filteredData.length})
        </button>
        <button
          onClick={() => setActiveTab('twin')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'twin'
              ? 'bg-black text-white shadow-xs font-black'
              : 'text-zinc-600 hover:text-black'
          }`}
        >
          3D Equipment Handover & Commissioning Inspector
        </button>
      </div>

      {activeTab === 'twin' && (
        <EquipmentDigitalTwin3D defaultEdition={activeEdition || 'CUMMINS'} />
      )}

      {activeTab === 'orders' && (
        <DataTable
          columns={columns}
          data={filteredData}
          loading={loading}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by serial #, model, customer, or order ID..."
          emptyTitle="No generator sales orders"
          emptyDescription="Convert an accepted quotation to initiate allocation and commissioning."
        />
      )}
    </div>
  );
};

export default GeneratorSalesModule;
