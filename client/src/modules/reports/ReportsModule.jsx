import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  BarChart3,
  FileSpreadsheet,
  Calendar,
  Filter,
  TrendingUp,
  Package,
  Wrench,
  Receipt,
  ShieldCheck,
  Search,
  RefreshCw,
  ArrowRight,
  Download,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { selectActiveEdition } from '../../store/slices/editionSlice';
import reportsService from '../../services/reports.service';
import salesOrderService from '../../services/salesOrder.service';
import inventoryService from '../../services/inventory.service';
import serviceApi from '../../services/service.service';
import amcWarrantyService from '../../services/amcWarranty.service';
import financeService from '../../services/finance.service';
import DataTable from '../../components/tables/DataTable';
import Select from '../../components/ui/Select';
import Input from '../../components/ui/Input';
import { formatCurrency, formatDate } from '../../utils/formatters';

const REPORT_TABS = [
  { id: 'overview', label: 'Overview & KPIs', icon: BarChart3 },
  { id: 'gst', label: 'GST & Tally Tax', icon: FileSpreadsheet },
  { id: 'sales', label: 'Sales Report', icon: TrendingUp },
  { id: 'stock', label: 'Stock Report', icon: Package },
  { id: 'service', label: 'Service History', icon: Wrench },
  { id: 'amc', label: 'AMC & Warranty', icon: ShieldCheck },
  { id: 'finance', label: 'Invoices & Payments', icon: Receipt },
];

const REPORT_TEMPLATES = [
  {
    id: 'sales-register',
    tab: 'sales',
    category: 'Sales',
    title: 'Generator Sales & Order Register',
    description: 'Order value, customer mapping, division breakdown, and commissioning status.',
    format: 'CSV',
  },
  {
    id: 'stock-ledger',
    tab: 'stock',
    category: 'Inventory',
    title: 'Inventory Stock & Reorder Report',
    description: 'Available stock, reserved units, reorder threshold, and valuation.',
    format: 'CSV',
  },
  {
    id: 'service-history',
    tab: 'service',
    category: 'Service',
    title: 'Service Requests & Technician Visit Log',
    description: 'Complaint tracking, technician assignments, resolution status, and dates.',
    format: 'CSV',
  },
  {
    id: 'amc-warranty',
    tab: 'amc',
    category: 'AMC',
    title: 'AMC Contracts & Warranty Expiry Report',
    description: 'Active contracts, coverage periods, renewal status, and warranty expiries.',
    format: 'CSV',
  },
  {
    id: 'invoice-payment',
    tab: 'finance',
    category: 'Finance',
    title: 'Invoice Summary & Payment Collection',
    description: 'Billed amounts, paid vs balance due, payment status, and GST details.',
    format: 'CSV',
  },
  {
    id: 'gst-tax',
    tab: 'gst',
    category: 'Finance',
    title: 'Tally GST & Tax Liability Ledger',
    description: 'Billed without tax, CGST (9%) + SGST (9%), billed with tax, and net GST payable.',
    format: 'CSV',
  },
];

const toArray = (res, keys = ['items', 'records', 'orders', 'products', 'requests', 'contracts', 'invoices', 'data']) => {
  if (Array.isArray(res)) return res;
  if (!res || typeof res !== 'object') return [];
  for (const key of keys) {
    if (Array.isArray(res[key])) return res[key];
  }
  if (res.data && typeof res.data === 'object') {
    for (const key of keys) {
      if (Array.isArray(res.data[key])) return res.data[key];
    }
  }
  return [];
};

const escapeCsv = (val) => {
  const str = val === null || val === undefined ? '' : String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const downloadCsvFile = (filename, headers, rows) => {
  const csvLines = [
    headers.map(escapeCsv).join(','),
    ...rows.map((row) => row.map(escapeCsv).join(',')),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const ReportsModule = () => {
  const activeEdition = useSelector(selectActiveEdition);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [divisionFilter, setDivisionFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [fromDate, setFromDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 6);
    return d.toISOString().split('T')[0];
  });
  const [toDate, setToDate] = useState(() => new Date().toISOString().split('T')[0]);

  const [loading, setLoading] = useState(true);
  const [taxSummary, setTaxSummary] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [serviceRequests, setServiceRequests] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [warranties, setWarranties] = useState([]);
  const [invoices, setInvoices] = useState([]);

  const fetchAllReportsData = async () => {
    setLoading(true);
    const effectiveEdition =
      divisionFilter !== 'ALL'
        ? divisionFilter
        : activeEdition && activeEdition !== 'ALL'
          ? activeEdition
          : undefined;
    const baseParams = {
      limit: 200,
      ...(effectiveEdition ? { edition: effectiveEdition } : {}),
    };

    try {
      const [
        taxRes,
        ordersRes,
        productsRes,
        serviceRes,
        contractsRes,
        warrantiesRes,
        invoicesRes,
      ] = await Promise.allSettled([
        reportsService.getTaxSummary({
          ...(effectiveEdition ? { edition: effectiveEdition } : {}),
          fromDate,
          toDate,
        }),
        salesOrderService.getOrders(baseParams),
        inventoryService.getProducts(baseParams),
        serviceApi.getRequests(baseParams),
        amcWarrantyService.getContracts(baseParams),
        amcWarrantyService.getWarranties(baseParams),
        financeService.getInvoices(baseParams),
      ]);

      if (taxRes.status === 'fulfilled') setTaxSummary(taxRes.value?.data || taxRes.value || null);
      if (ordersRes.status === 'fulfilled') setOrders(toArray(ordersRes.value));
      if (productsRes.status === 'fulfilled') setProducts(toArray(productsRes.value));
      if (serviceRes.status === 'fulfilled') setServiceRequests(toArray(serviceRes.value));
      if (contractsRes.status === 'fulfilled') setContracts(toArray(contractsRes.value));
      if (warrantiesRes.status === 'fulfilled') setWarranties(toArray(warrantiesRes.value));
      if (invoicesRes.status === 'fulfilled') setInvoices(toArray(invoicesRes.value));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllReportsData();
  }, [activeEdition, divisionFilter, fromDate, toDate]);

  const inDateRange = (dateVal) => {
    if (!dateVal) return true;
    const ts = new Date(dateVal).getTime();
    if (Number.isNaN(ts)) return true;
    if (fromDate) {
      const start = new Date(`${fromDate}T00:00:00`).getTime();
      if (ts < start) return false;
    }
    if (toDate) {
      const end = new Date(`${toDate}T23:59:59`).getTime();
      if (ts > end) return false;
    }
    return true;
  };

  const matchesSearch = (fields) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return fields.some((f) => String(f || '').toLowerCase().includes(q));
  };

  const getCustomerName = (r) =>
    r?.customer?.companyName ||
    `${r?.customer?.firstName || ''} ${r?.customer?.lastName || ''}`.trim() ||
    r?.customerName ||
    r?.customerId?.name ||
    '—';
  const getDivision = (r) => r?.businessEdition || r?.edition || 'CUMMINS';
  const getStockQty = (p) => Number(p?.availableStock ?? p?.totalStock ?? p?.stockQuantity ?? p?.quantity ?? 0);
  const getMinStock = (p) => Number(p?.minimumStock ?? p?.minStockLevel ?? p?.reorderLevel ?? p?.minStock ?? 5);
  const getUnitPrice = (p) => Number(p?.sellingPrice ?? p?.unitPrice ?? p?.purchasePrice ?? 0);

  const filteredOrders = useMemo(
    () =>
      orders.filter((o) => {
        if (!inDateRange(o.orderDate || o.createdAt)) return false;
        if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
        return matchesSearch([
          o.orderNumber,
          getCustomerName(o),
          getDivision(o),
          o.status,
          o.modelName,
        ]);
      }),
    [orders, fromDate, toDate, statusFilter, searchQuery]
  );

  const filteredProducts = useMemo(
    () =>
      products.filter((p) => {
        const stock = getStockQty(p);
        const minStock = getMinStock(p);
        if (statusFilter === 'LOW_STOCK' && stock > minStock) return false;
        if (statusFilter === 'IN_STOCK' && stock <= 0) return false;
        return matchesSearch([p.name, p.sku, p.category, getDivision(p), p.brand]);
      }),
    [products, statusFilter, searchQuery]
  );

  const filteredService = useMemo(
    () =>
      serviceRequests.filter((s) => {
        if (!inDateRange(s.createdAt || s.visitDate)) return false;
        if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
        const techName = s.assignedTo?.firstName
          ? `${s.assignedTo.firstName} ${s.assignedTo.lastName || ''}`.trim()
          : s.technicianName;
        return matchesSearch([
          s.serviceNumber || s.ticketNumber,
          getCustomerName(s),
          s.complaintDescription || s.issueSummary || s.complaint,
          techName,
          s.status,
        ]);
      }),
    [serviceRequests, fromDate, toDate, statusFilter, searchQuery]
  );

  const combinedAmcWarranty = useMemo(() => {
    const amcRows = contracts.map((c) => ({
      _id: `amc-${c._id}`,
      recordType: 'AMC',
      code: c.contractNumber || c.amcNumber || 'AMC',
      customer: getCustomerName(c),
      edition: getDivision(c),
      startDate: c.startDate,
      endDate: c.endDate,
      value: Number(c.contractValue ?? c.amount ?? 0),
      status: c.status || 'ACTIVE',
    }));
    const warRows = warranties.map((w) => ({
      _id: `war-${w._id}`,
      recordType: 'WARRANTY',
      code: w.warrantyNumber || w.serialNumber || 'WAR',
      customer: getCustomerName(w),
      edition: getDivision(w),
      startDate: w.startDate,
      endDate: w.endDate,
      value: 0,
      status: w.status || 'ACTIVE',
    }));
    return [...amcRows, ...warRows].filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      return matchesSearch([r.recordType, r.code, r.customer, r.edition, r.status]);
    });
  }, [contracts, warranties, statusFilter, searchQuery]);

  const filteredInvoices = useMemo(
    () =>
      invoices.filter((inv) => {
        if (!inDateRange(inv.invoiceDate || inv.createdAt)) return false;
        if (statusFilter !== 'ALL' && inv.paymentStatus !== statusFilter && inv.status !== statusFilter)
          return false;
        return matchesSearch([
          inv.invoiceNumber,
          getCustomerName(inv),
          getDivision(inv),
          inv.paymentStatus || inv.status,
        ]);
      }),
    [invoices, fromDate, toDate, statusFilter, searchQuery]
  );

  const kpis = useMemo(() => {
    const salesTotal = filteredOrders.reduce((sum, o) => sum + Number(o.grandTotal ?? o.totalAmount ?? 0), 0);
    const totalUnits = filteredProducts.reduce((sum, p) => sum + getStockQty(p), 0);
    const lowStockCount = filteredProducts.filter((p) => getStockQty(p) <= getMinStock(p)).length;
    const openServices = filteredService.filter((s) => !['COMPLETED', 'CLOSED', 'RESOLVED'].includes(s.status)).length;
    const billedTotal = filteredInvoices.reduce((sum, i) => sum + Number(i.totalAmount ?? i.grandTotal ?? 0), 0);
    const collectedTotal = filteredInvoices.reduce((sum, i) => sum + Number(i.paidAmount ?? 0), 0);
    return {
      salesTotal,
      orderCount: filteredOrders.length,
      totalUnits,
      lowStockCount,
      serviceCount: filteredService.length,
      openServices,
      billedTotal,
      collectedTotal,
      outstandingTotal: Math.max(0, billedTotal - collectedTotal),
    };
  }, [filteredOrders, filteredProducts, filteredService, filteredInvoices]);

  const divisionChartData = useMemo(() => {
    const divisions = ['CUMMINS', 'HONDA', 'SOLAR'];
    return divisions.map((div) => {
      const divSales = filteredOrders
        .filter((o) => getDivision(o) === div)
        .reduce((s, o) => s + Number(o.grandTotal ?? o.totalAmount ?? 0), 0);
      const divCollected = filteredInvoices
        .filter((i) => getDivision(i) === div)
        .reduce((s, i) => s + Number(i.paidAmount ?? 0), 0);
      const divBilled = filteredInvoices
        .filter((i) => getDivision(i) === div)
        .reduce((s, i) => s + Number(i.totalAmount ?? i.grandTotal ?? 0), 0);
      return {
        division: div === 'CUMMINS' ? 'Cummins DG' : div === 'HONDA' ? 'Honda Portable' : 'Solar Plants',
        Sales: Math.round(divSales),
        Billed: Math.round(divBilled),
        Collected: Math.round(divCollected),
      };
    });
  }, [filteredOrders, filteredInvoices]);

  // Tally GST Calculation across filtered invoices (Taxable + CGST 9% + SGST 9% = Billed With Tax)
  const tallyGst = useMemo(() => {
    const rows = filteredInvoices.map((inv) => {
      const gross = Number(inv.totalAmount ?? inv.grandTotal ?? 0);
      const rawSub = Number(inv.subtotal ?? 0);
      const rawTax = Number(inv.taxAmount ?? 0);
      const taxable = rawSub > 0 ? rawSub : gross > 0 ? Math.round((gross / 1.18) * 100) / 100 : 0;
      const gst = rawTax > 0 ? rawTax : Math.max(0, Math.round((gross - taxable) * 100) / 100);
      const cgst = Math.round((gst / 2) * 100) / 100;
      const sgst = Math.round((gst - cgst) * 100) / 100;
      const totalWithTax = gross > 0 ? gross : Math.round((taxable + gst) * 100) / 100;
      const paid = Number(inv.paidAmount ?? 0);
      const paidRatio = totalWithTax > 0 ? Math.min(1, paid / totalWithTax) : 0;
      const gstCollected = Math.round(gst * paidRatio * 100) / 100;
      const gstPending = Math.max(0, Math.round((gst - gstCollected) * 100) / 100);
      return {
        ...inv,
        division: getDivision(inv),
        customerDisplay: getCustomerName(inv),
        gstin: inv.customer?.gstin || 'Unregistered / B2C',
        taxable,
        cgst,
        sgst,
        gst,
        totalWithTax,
        paid,
        gstCollected,
        gstPending,
      };
    });

    const totalTaxable = rows.reduce((s, r) => s + r.taxable, 0);
    const totalGst = rows.reduce((s, r) => s + r.gst, 0);
    const cgstTotal = rows.reduce((s, r) => s + r.cgst, 0);
    const sgstTotal = rows.reduce((s, r) => s + r.sgst, 0);
    const totalWithTax = rows.reduce((s, r) => s + r.totalWithTax, 0);
    const totalGstCollected = rows.reduce((s, r) => s + r.gstCollected, 0);
    const totalGstPending = rows.reduce((s, r) => s + r.gstPending, 0);

    const byDivision = ['CUMMINS', 'HONDA', 'SOLAR'].map((div) => {
      const divRows = rows.filter((r) => r.division === div);
      return {
        divisionKey: div,
        divisionLabel: div === 'CUMMINS' ? 'Cummins DG' : div === 'HONDA' ? 'Honda Portable' : 'Solar Plants',
        count: divRows.length,
        taxable: divRows.reduce((s, r) => s + r.taxable, 0),
        cgst: divRows.reduce((s, r) => s + r.cgst, 0),
        sgst: divRows.reduce((s, r) => s + r.sgst, 0),
        gst: divRows.reduce((s, r) => s + r.gst, 0),
        totalWithTax: divRows.reduce((s, r) => s + r.totalWithTax, 0),
      };
    });

    return {
      rows,
      totalTaxable: Math.round(totalTaxable * 100) / 100,
      totalGst: Math.round(totalGst * 100) / 100,
      cgstTotal: Math.round(cgstTotal * 100) / 100,
      sgstTotal: Math.round(sgstTotal * 100) / 100,
      totalWithTax: Math.round(totalWithTax * 100) / 100,
      totalGstCollected: Math.round(totalGstCollected * 100) / 100,
      totalGstPending: Math.round(totalGstPending * 100) / 100,
      byDivision,
    };
  }, [filteredInvoices]);

  const handleExportReport = (reportId) => {
    const stamp = new Date().toISOString().split('T')[0];
    if (reportId === 'sales-register' || reportId === 'sales') {
      downloadCsvFile(
        `KGMS_Sales_Report_${stamp}.csv`,
        ['Order No', 'Customer', 'Division', 'Date', 'Status', 'Total Amount'],
        filteredOrders.map((o) => [
          o.orderNumber || o._id,
          getCustomerName(o),
          getDivision(o),
          formatDate(o.orderDate || o.createdAt),
          o.status || '',
          Number(o.grandTotal ?? o.totalAmount ?? 0),
        ])
      );
      return;
    }
    if (reportId === 'stock-ledger' || reportId === 'stock') {
      downloadCsvFile(
        `KGMS_Stock_Report_${stamp}.csv`,
        ['SKU', 'Product Name', 'Category', 'Division', 'Stock Qty', 'Reorder Level', 'Unit Price'],
        filteredProducts.map((p) => [
          p.sku || '',
          p.name || '',
          p.category || '',
          getDivision(p),
          getStockQty(p),
          getMinStock(p),
          getUnitPrice(p),
        ])
      );
      return;
    }
    if (reportId === 'service-history' || reportId === 'service') {
      downloadCsvFile(
        `KGMS_Service_History_${stamp}.csv`,
        ['Ticket No', 'Customer', 'Division', 'Issue', 'Technician', 'Status', 'Created Date'],
        filteredService.map((s) => [
          s.serviceNumber || s.ticketNumber || s._id,
          getCustomerName(s),
          getDivision(s),
          s.complaintDescription || s.issueSummary || s.complaint || '',
          s.assignedTo?.firstName ? `${s.assignedTo.firstName} ${s.assignedTo.lastName || ''}`.trim() : s.technicianName || 'Unassigned',
          s.status || '',
          formatDate(s.createdAt),
        ])
      );
      return;
    }
    if (reportId === 'amc-warranty' || reportId === 'amc') {
      downloadCsvFile(
        `KGMS_AMC_Warranty_${stamp}.csv`,
        ['Type', 'Contract / Serial', 'Customer', 'Division', 'Start Date', 'End Date', 'Value', 'Status'],
        combinedAmcWarranty.map((r) => [
          r.recordType,
          r.code,
          r.customer,
          r.edition,
          formatDate(r.startDate),
          formatDate(r.endDate),
          r.value,
          r.status,
        ])
      );
      return;
    }
    if (reportId === 'invoice-payment' || reportId === 'finance') {
      downloadCsvFile(
        `KGMS_Invoices_Payments_${stamp}.csv`,
        ['Invoice No', 'Customer', 'Division', 'Date', 'Grand Total', 'Paid Amount', 'Balance Due', 'Status'],
        filteredInvoices.map((i) => {
          const total = Number(i.grandTotal ?? i.totalAmount ?? 0);
          const paid = Number(i.paidAmount ?? 0);
          return [
            i.invoiceNumber || i._id,
            i.customerName || i.customerId?.name || '',
            i.edition || 'CUMMINS',
            formatDate(i.invoiceDate || i.createdAt),
            total,
            paid,
            Math.max(0, total - paid),
            i.paymentStatus || i.status || '',
          ];
        })
      );
      return;
    }
    // GST & Tally Tax Summary CSV
    downloadCsvFile(
      `KGMS_Tally_GST_Report_${stamp}.csv`,
      [
        'Invoice No',
        'Customer',
        'GSTIN',
        'Division',
        'Date',
        'Billed Without Tax',
        'CGST (9%)',
        'SGST (9%)',
        'Total GST Payable',
        'Billed With GST',
        'Status',
      ],
      [
        ...tallyGst.rows.map((r) => [
          r.invoiceNumber || r._id,
          r.customerDisplay,
          r.gstin,
          r.division,
          formatDate(r.invoiceDate || r.createdAt),
          r.taxable,
          r.cgst,
          r.sgst,
          r.gst,
          r.totalWithTax,
          r.paymentStatus || r.status || 'UNPAID',
        ]),
        [
          'TOTAL TALLY',
          `${tallyGst.rows.length} Invoices`,
          '',
          '',
          `${fromDate} to ${toDate}`,
          tallyGst.totalTaxable,
          tallyGst.cgstTotal,
          tallyGst.sgstTotal,
          tallyGst.totalGst,
          tallyGst.totalWithTax,
          'RECONCILED',
        ],
      ]
    );
  };

  const filteredTemplates = REPORT_TEMPLATES.filter(
    (t) => selectedCategory === 'ALL' || t.category === selectedCategory
  );

  const salesColumns = [
    { key: 'orderNumber', label: 'Order No', render: (_, r) => <span className="font-mono font-bold text-[#18181B] whitespace-nowrap">{r.orderNumber || '—'}</span> },
    { key: 'customer', label: 'Customer', render: (_, r) => <span className="font-medium text-[#18181B]">{getCustomerName(r)}</span> },
    { key: 'edition', label: 'Division', render: (_, r) => <span className="px-2.5 py-0.5 rounded-full bg-[#F2F3F5] text-[11px] font-bold text-[#18181B] whitespace-nowrap">{getDivision(r)}</span> },
    { key: 'date', label: 'Order Date', render: (_, r) => <span className="text-[#71717A] whitespace-nowrap">{formatDate(r.orderDate || r.createdAt)}</span> },
    { key: 'status', label: 'Status', render: (_, r) => <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-[11px] font-bold text-[#18181B] whitespace-nowrap">{r.status || 'CONFIRMED'}</span> },
    { key: 'amount', label: 'Order Value', align: 'right', render: (_, r) => <span className="font-bold text-[#18181B] tabular-nums whitespace-nowrap">{formatCurrency(r.grandTotal ?? r.totalAmount ?? 0)}</span> },
  ];

  const stockColumns = [
    { key: 'sku', label: 'SKU', render: (_, r) => <span className="font-mono font-bold text-[#18181B] whitespace-nowrap">{r.sku || '—'}</span> },
    { key: 'name', label: 'Item / Spare Part', render: (_, r) => <span className="font-medium text-[#18181B]">{r.name || '—'}</span> },
    { key: 'edition', label: 'Division', render: (_, r) => <span className="px-2.5 py-0.5 rounded-full bg-[#F2F3F5] text-[11px] font-bold whitespace-nowrap">{getDivision(r)}</span> },
    {
      key: 'stock',
      label: 'In Stock',
      align: 'right',
      render: (_, r) => {
        const qty = getStockQty(r);
        const min = getMinStock(r);
        return (
          <span className={`font-bold tabular-nums ${qty <= min ? 'text-[#EF4444]' : 'text-[#22C55E]'}`}>
            {qty}
          </span>
        );
      },
    },
    { key: 'reorder', label: 'Min Level', align: 'right', render: (_, r) => <span className="text-[#71717A] tabular-nums">{getMinStock(r)}</span> },
    { key: 'price', label: 'Unit Price', align: 'right', render: (_, r) => <span className="font-bold text-[#18181B] tabular-nums whitespace-nowrap">{formatCurrency(getUnitPrice(r))}</span> },
  ];

  const serviceColumns = [
    { key: 'ticket', label: 'Ticket No', render: (_, r) => <span className="font-mono font-bold text-[#18181B] whitespace-nowrap">{r.serviceNumber || r.ticketNumber || '—'}</span> },
    { key: 'customer', label: 'Customer', render: (_, r) => <span className="font-medium text-[#18181B]">{getCustomerName(r)}</span> },
    { key: 'issue', label: 'Complaint / Issue', render: (_, r) => <span className="text-[#71717A] truncate max-w-[240px] block">{r.complaintDescription || r.issueSummary || r.complaint || '—'}</span> },
    {
      key: 'tech',
      label: 'Technician',
      render: (_, r) => (
        <span className="font-medium text-[#18181B] whitespace-nowrap">
          {r.assignedTo?.firstName ? `${r.assignedTo.firstName} ${r.assignedTo.lastName || ''}`.trim() : r.technicianName || 'Unassigned'}
        </span>
      ),
    },
    { key: 'status', label: 'Status', render: (_, r) => <span className="px-2.5 py-0.5 rounded-full bg-[#F2F3F5] text-[11px] font-bold text-[#18181B] whitespace-nowrap">{r.status || 'OPEN'}</span> },
    { key: 'date', label: 'Logged On', render: (_, r) => <span className="text-[#71717A] whitespace-nowrap">{formatDate(r.createdAt)}</span> },
  ];

  const amcColumns = [
    { key: 'type', label: 'Type', render: (_, r) => <span className="px-2.5 py-0.5 rounded-full bg-[#1E1E1E] text-white text-[10px] font-bold whitespace-nowrap">{r.recordType}</span> },
    { key: 'code', label: 'Contract / Serial', render: (_, r) => <span className="font-mono font-bold text-[#18181B] whitespace-nowrap">{r.code}</span> },
    { key: 'customer', label: 'Customer', render: (_, r) => <span className="font-medium text-[#18181B]">{r.customer}</span> },
    { key: 'period', label: 'Coverage Period', render: (_, r) => <span className="text-[#71717A] whitespace-nowrap">{formatDate(r.startDate)} → {formatDate(r.endDate)}</span> },
    { key: 'value', label: 'Value', align: 'right', render: (_, r) => <span className="font-bold text-[#18181B] tabular-nums whitespace-nowrap">{r.value ? formatCurrency(r.value) : 'OEM'}</span> },
    { key: 'status', label: 'Status', render: (_, r) => <span className="px-2.5 py-0.5 rounded-full bg-[#F2F3F5] text-[11px] font-bold text-[#18181B] whitespace-nowrap">{r.status}</span> },
  ];

  const gstColumns = [
    { key: 'invoiceNumber', label: 'Invoice #', render: (_, r) => <span className="font-mono font-bold text-[#18181B] whitespace-nowrap">{r.invoiceNumber || '—'}</span> },
    {
      key: 'customerDisplay',
      label: 'Customer & GSTIN',
      render: (_, r) => (
        <div>
          <span className="font-semibold text-[#18181B] block">{r.customerDisplay}</span>
          <span className="text-[10px] font-mono text-[#71717A]">{r.gstin}</span>
        </div>
      ),
    },
    { key: 'division', label: 'Division', render: (_, r) => <span className="px-2.5 py-0.5 rounded-full bg-[#F2F3F5] text-[11px] font-bold text-[#18181B] whitespace-nowrap">{r.division}</span> },
    { key: 'date', label: 'Invoice Date', render: (_, r) => <span className="text-[#71717A] whitespace-nowrap">{formatDate(r.invoiceDate || r.createdAt)}</span> },
    { key: 'taxable', label: 'Without Tax', align: 'right', render: (_, r) => <span className="font-mono font-semibold text-[#18181B] tabular-nums whitespace-nowrap">{formatCurrency(r.taxable)}</span> },
    { key: 'cgst', label: 'CGST (9%)', align: 'right', render: (_, r) => <span className="font-mono text-xs text-[#71717A] tabular-nums whitespace-nowrap">{formatCurrency(r.cgst)}</span> },
    { key: 'sgst', label: 'SGST (9%)', align: 'right', render: (_, r) => <span className="font-mono text-xs text-[#71717A] tabular-nums whitespace-nowrap">{formatCurrency(r.sgst)}</span> },
    { key: 'gst', label: 'Total GST', align: 'right', render: (_, r) => <span className="font-mono font-bold text-[#F25C38] tabular-nums whitespace-nowrap">{formatCurrency(r.gst)}</span> },
    { key: 'totalWithTax', label: 'With GST', align: 'right', render: (_, r) => <span className="font-mono font-bold text-[#18181B] tabular-nums whitespace-nowrap">{formatCurrency(r.totalWithTax)}</span> },
  ];

  const financeColumns = [
    { key: 'invoiceNumber', label: 'Invoice No', render: (_, r) => <span className="font-mono font-bold text-[#18181B] whitespace-nowrap">{r.invoiceNumber || '—'}</span> },
    { key: 'customer', label: 'Customer', render: (_, r) => <span className="font-medium text-[#18181B]">{getCustomerName(r)}</span> },
    { key: 'date', label: 'Invoice Date', render: (_, r) => <span className="text-[#71717A] whitespace-nowrap">{formatDate(r.invoiceDate || r.createdAt)}</span> },
    { key: 'total', label: 'Billed', align: 'right', render: (_, r) => <span className="font-bold text-[#18181B] tabular-nums whitespace-nowrap">{formatCurrency(r.totalAmount ?? r.grandTotal ?? 0)}</span> },
    { key: 'paid', label: 'Collected', align: 'right', render: (_, r) => <span className="font-bold text-[#22C55E] tabular-nums whitespace-nowrap">{formatCurrency(r.paidAmount ?? 0)}</span> },
    {
      key: 'balance',
      label: 'Balance',
      align: 'right',
      render: (_, r) => {
        const bal = r.outstandingAmount ?? Math.max(0, Number(r.totalAmount ?? r.grandTotal ?? 0) - Number(r.paidAmount ?? 0));
        return <span className={`font-bold tabular-nums whitespace-nowrap ${bal > 0 ? 'text-[#F25C38]' : 'text-[#71717A]'}`}>{formatCurrency(bal)}</span>;
      },
    },
    { key: 'status', label: 'Status', render: (_, r) => <span className="px-2.5 py-0.5 rounded-full bg-[#F2F3F5] text-[11px] font-bold text-[#18181B] whitespace-nowrap">{r.paymentStatus || r.status || 'UNPAID'}</span> },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-[#E8E9EC] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-[#1E1E1E] text-white text-[10px] font-bold uppercase tracking-wider">
              Analytics & Exports
            </span>
            <span className="text-xs font-medium text-[#71717A]">
              Live cross-module MIS, GST & operational reporting
            </span>
          </div>
          <h1 className="font-display font-black text-2xl text-[#18181B] tracking-tight">
            Reports & Business Intelligence
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={fetchAllReportsData}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F2F3F5] hover:bg-[#E8E9EC] text-[#18181B] text-xs font-bold transition-colors cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh Data
          </button>
          {activeTab !== 'overview' && (
            <button
              onClick={() => handleExportReport(activeTab)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E1E1E] hover:bg-[#F25C38] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Download size={14} />
              Export {REPORT_TABS.find((t) => t.id === activeTab)?.label} CSV
            </button>
          )}
        </div>
      </div>

      {/* Global Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-[#E8E9EC] flex flex-wrap items-center gap-3 justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1E1E1E] text-white text-xs font-bold">
            <Filter size={13} />
            <span>Filters</span>
          </div>
          <div className="w-40">
            <Select value={divisionFilter} onChange={(e) => setDivisionFilter(e.target.value)}>
              <option value="ALL">All Divisions</option>
              <option value="CUMMINS">Cummins DG</option>
              <option value="HONDA">Honda Portable</option>
              <option value="SOLAR">Solar Plants</option>
            </Select>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#71717A] font-medium">
            <Calendar size={14} />
            <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="py-1.5 px-2.5 text-xs w-36" />
            <span>to</span>
            <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="py-1.5 px-2.5 text-xs w-36" />
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative w-56">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search customer, code, SKU..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#F2F3F5] border border-[#E8E9EC] text-xs text-[#18181B] focus:outline-none focus:border-[#1E1E1E]"
            />
          </div>
          {activeTab === 'overview' && (
            <div className="w-44">
              <Select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                <option value="ALL">All Templates</option>
                <option value="Sales">Sales</option>
                <option value="Inventory">Inventory</option>
                <option value="Service">Service</option>
                <option value="AMC">AMC & Warranty</option>
                <option value="Finance">Finance & GST</option>
              </Select>
            </div>
          )}
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div
          onClick={() => setActiveTab('sales')}
          className="rounded-3xl p-5 bg-gradient-to-br from-[#F25C38] to-[#FA8566] text-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/90">Sales Volume</span>
            <div className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center">
              <TrendingUp size={16} />
            </div>
          </div>
          <p className="font-display font-extrabold text-2xl text-white tabular-nums">{formatCurrency(kpis.salesTotal)}</p>
          <p className="text-xs text-white/85 mt-1">{kpis.orderCount} orders in selected period</p>
        </div>

        <div
          onClick={() => setActiveTab('stock')}
          className="bg-white rounded-3xl p-5 border border-[#E8E9EC] hover:border-[#1E1E1E] hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">Inventory Stock</span>
            <div className="w-8 h-8 rounded-full bg-[#F2F3F5] text-[#1E1E1E] flex items-center justify-center">
              <Package size={16} />
            </div>
          </div>
          <p className="font-display font-extrabold text-2xl text-[#18181B] tabular-nums">{kpis.totalUnits} Units</p>
          <p className="text-xs text-[#71717A] mt-1">
            {kpis.lowStockCount > 0 ? (
              <span className="text-[#EF4444] font-semibold">{kpis.lowStockCount} items at/below reorder</span>
            ) : (
              'All stock levels healthy'
            )}
          </p>
        </div>

        <div
          onClick={() => setActiveTab('service')}
          className="bg-white rounded-3xl p-5 border border-[#E8E9EC] hover:border-[#1E1E1E] hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">Service & AMC</span>
            <div className="w-8 h-8 rounded-full bg-[#F2F3F5] text-[#1E1E1E] flex items-center justify-center">
              <Wrench size={16} />
            </div>
          </div>
          <p className="font-display font-extrabold text-2xl text-[#18181B] tabular-nums">{kpis.serviceCount} Tickets</p>
          <p className="text-xs text-[#71717A] mt-1">
            {kpis.openServices} open · {combinedAmcWarranty.length} AMC/Warranty records
          </p>
        </div>

        <div
          onClick={() => setActiveTab('finance')}
          className="bg-white rounded-3xl p-5 border border-[#E8E9EC] hover:border-[#1E1E1E] hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">Collections & Due</span>
            <div className="w-8 h-8 rounded-full bg-[#22C55E]/10 text-[#22C55E] flex items-center justify-center">
              <Receipt size={16} />
            </div>
          </div>
          <p className="font-display font-extrabold text-2xl text-[#18181B] tabular-nums">{formatCurrency(kpis.collectedTotal)}</p>
          <p className="text-xs text-[#71717A] mt-1">
            Billed {formatCurrency(kpis.billedTotal)} · Due {formatCurrency(kpis.outstandingTotal)}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E8E9EC] pb-3">
        {REPORT_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setStatusFilter('ALL');
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-[#1E1E1E] text-white'
                  : 'bg-white text-[#71717A] border border-[#E8E9EC] hover:border-[#1E1E1E] hover:text-[#18181B]'
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Visualization Chart + GST Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#E8E9EC]">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display font-black text-base text-[#18181B]">
                    Division Performance Comparison
                  </h3>
                  <p className="text-xs text-[#71717A]">
                    Sales order value vs billed invoices vs collected payments
                  </p>
                </div>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={divisionChartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8E9EC" vertical={false} />
                    <XAxis dataKey="division" tick={{ fontSize: 12, fill: '#71717A' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#71717A' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => (v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${v}`)}
                    />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Sales" fill="#1E1E1E" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Billed" fill="#FA8566" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Collected" fill="#F25C38" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-[#E8E9EC] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h3 className="font-display font-black text-base text-[#18181B]">
                    GST & Tally Snapshot
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-[#22C55E]/10 text-[#15803D] text-[10px] font-bold">
                    Tally Matched
                  </span>
                </div>
                <p className="text-xs text-[#71717A] mb-4">
                  Tax calculation for {fromDate} to {toDate}
                </p>
                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl bg-[#F2F3F5] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#71717A]">Billed Without Tax</span>
                    <span className="font-mono font-bold text-sm text-[#18181B] tabular-nums">
                      {formatCurrency(tallyGst.totalTaxable)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FFF1ED] border border-[#FA8566]/30 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#9A3412] block">GST Payable (18%)</span>
                      <span className="text-[10px] text-[#9A3412]/80">
                        CGST {formatCurrency(tallyGst.cgstTotal)} + SGST {formatCurrency(tallyGst.sgstTotal)}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-sm text-[#F25C38] tabular-nums">
                      {formatCurrency(tallyGst.totalGst)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#1E1E1E] text-white flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-300">Billed With GST</span>
                    <span className="font-mono font-bold text-sm text-white tabular-nums">
                      {formatCurrency(tallyGst.totalWithTax)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F2F3F5] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#71717A]">Outstanding Balance</span>
                    <span className="font-mono font-bold text-sm text-[#18181B] tabular-nums">
                      {formatCurrency(kpis.outstandingTotal)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setActiveTab('gst')}
                  className="py-2.5 px-3 rounded-full bg-[#F2F3F5] hover:bg-[#E8E9EC] text-[#18181B] text-xs font-bold transition-colors cursor-pointer"
                >
                  Open GST Tally
                </button>
                <button
                  onClick={() => handleExportReport('gst-tax')}
                  className="py-2.5 px-3 rounded-full bg-[#1E1E1E] hover:bg-[#F25C38] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FileSpreadsheet size={13} />
                  <span>GST CSV</span>
                </button>
              </div>
            </div>
          </div>

          {/* Exportable Report Templates */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTemplates.map((report) => (
              <div
                key={report.id}
                className="bg-white rounded-2xl p-6 border border-[#E8E9EC] hover:border-[#1E1E1E] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-0.5 rounded bg-[#F2F3F5] text-[#18181B] border border-[#E8E9EC] text-[10px] font-mono font-bold uppercase">
                      {report.category}
                    </span>
                    <span className="text-[11px] font-mono text-[#71717A] font-bold">{report.format}</span>
                  </div>
                  <h3 className="font-display font-black text-sm text-[#18181B] leading-snug mb-1.5">
                    {report.title}
                  </h3>
                  <p className="text-xs text-[#71717A] mb-5">{report.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveTab(report.tab)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#F2F3F5] hover:bg-[#E8E9EC] text-[#18181B] font-bold text-xs transition-colors cursor-pointer"
                  >
                    View Report
                  </button>
                  <button
                    onClick={() => handleExportReport(report.id)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#1E1E1E] hover:bg-[#F25C38] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <FileSpreadsheet size={13} />
                    <span>CSV</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'gst' && (
        <div className="space-y-5">
          {/* 4 Tally GST Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white rounded-3xl p-5 border border-[#E8E9EC] hover:border-[#1E1E1E] transition-all">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] block">
                Billed Without Tax (Taxable)
              </span>
              <span className="font-display font-extrabold text-2xl text-[#18181B] tabular-nums block mt-2">
                {formatCurrency(tallyGst.totalTaxable)}
              </span>
              <span className="text-xs text-[#71717A] mt-1 block">
                Base value across {tallyGst.rows.length} invoices
              </span>
            </div>

            <div className="rounded-3xl p-5 bg-gradient-to-br from-[#F25C38] to-[#FA8566] text-white shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/90 block">
                Total GST Payable (18%)
              </span>
              <span className="font-display font-extrabold text-2xl text-white tabular-nums block mt-2">
                {formatCurrency(tallyGst.totalGst)}
              </span>
              <span className="text-xs text-white/90 mt-1 block font-mono">
                CGST {formatCurrency(tallyGst.cgstTotal)} · SGST {formatCurrency(tallyGst.sgstTotal)}
              </span>
            </div>

            <div className="bg-[#1E1E1E] text-white rounded-3xl p-5 border border-[#1E1E1E]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                Billed With GST Tax
              </span>
              <span className="font-display font-extrabold text-2xl text-white tabular-nums block mt-2">
                {formatCurrency(tallyGst.totalWithTax)}
              </span>
              <span className="text-xs text-[#22C55E] mt-1 block font-semibold">
                Tally: Taxable + GST = Gross
              </span>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-[#E8E9EC] hover:border-[#1E1E1E] transition-all">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] block">
                GST Collected vs Pending
              </span>
              <span className="font-display font-extrabold text-2xl text-[#22C55E] tabular-nums block mt-2">
                {formatCurrency(tallyGst.totalGstCollected)}
              </span>
              <span className="text-xs text-[#F25C38] font-semibold mt-1 block">
                Pending GST: {formatCurrency(tallyGst.totalGstPending)}
              </span>
            </div>
          </div>

          {/* Division-wise Tally Summary Table */}
          <div className="bg-white rounded-3xl p-6 border border-[#E8E9EC]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-display font-bold text-base text-[#18181B]">
                  Division-wise Tally GST Reconciliation
                </h3>
                <p className="text-xs text-[#71717A]">
                  Taxable value + CGST (9%) + SGST (9%) = Total Billed With GST
                </p>
              </div>
              <button
                onClick={() => handleExportReport('gst-tax')}
                className="px-4 py-2 rounded-full bg-[#1E1E1E] hover:bg-[#F25C38] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <FileSpreadsheet size={14} />
                Export Tally GST CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F2F3F5] text-[11px] font-bold text-[#71717A] uppercase tracking-wider">
                    <th className="py-2.5 px-4 rounded-l-xl">Division</th>
                    <th className="py-2.5 px-4 text-right">Invoices</th>
                    <th className="py-2.5 px-4 text-right">Billed Without Tax</th>
                    <th className="py-2.5 px-4 text-right">CGST (9%)</th>
                    <th className="py-2.5 px-4 text-right">SGST (9%)</th>
                    <th className="py-2.5 px-4 text-right">Total GST Payable</th>
                    <th className="py-2.5 px-4 rounded-r-xl text-right">Billed With GST</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E9EC]">
                  {tallyGst.byDivision.map((d) => (
                    <tr key={d.divisionKey} className="hover:bg-[#F7F7F7]">
                      <td className="py-3 px-4 font-bold text-[#18181B]">{d.divisionLabel}</td>
                      <td className="py-3 px-4 text-right font-mono">{d.count}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{formatCurrency(d.taxable)}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#71717A]">{formatCurrency(d.cgst)}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#71717A]">{formatCurrency(d.sgst)}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-[#F25C38]">{formatCurrency(d.gst)}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-[#18181B]">{formatCurrency(d.totalWithTax)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-[#1E1E1E] text-white font-bold">
                    <td className="py-3 px-4 rounded-l-xl">GRAND TOTAL (TALLY)</td>
                    <td className="py-3 px-4 text-right font-mono">{tallyGst.rows.length}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{formatCurrency(tallyGst.totalTaxable)}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{formatCurrency(tallyGst.cgstTotal)}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{formatCurrency(tallyGst.sgstTotal)}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#FA8566]">{formatCurrency(tallyGst.totalGst)}</td>
                    <td className="py-3 px-4 rounded-r-xl text-right font-mono tabular-nums">{formatCurrency(tallyGst.totalWithTax)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Invoice-by-Invoice GST Register */}
          <DataTable
            columns={gstColumns}
            data={tallyGst.rows}
            loading={loading}
            showSearch={false}
            emptyTitle="No GST invoice records found"
            emptyDescription="Adjust date range or division filter to view GST invoice breakdown."
          />
        </div>
      )}

      {activeTab === 'sales' && (
        <DataTable
          columns={salesColumns}
          data={filteredOrders}
          loading={loading}
          showSearch={false}
          emptyTitle="No sales orders found"
          emptyDescription="Adjust date range, division, or search filters to view matching orders."
        />
      )}

      {activeTab === 'stock' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            {['ALL', 'LOW_STOCK', 'IN_STOCK'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                  statusFilter === st ? 'bg-[#1E1E1E] text-white' : 'bg-white border border-[#E8E9EC] text-[#71717A]'
                }`}
              >
                {st === 'ALL' ? 'All Items' : st === 'LOW_STOCK' ? 'Low / Reorder Stock' : 'In Stock'}
              </button>
            ))}
          </div>
          <DataTable
            columns={stockColumns}
            data={filteredProducts}
            loading={loading}
            showSearch={false}
            emptyTitle="No inventory items found"
            emptyDescription="Adjust division or stock filter to view inventory records."
          />
        </div>
      )}

      {activeTab === 'service' && (
        <DataTable
          columns={serviceColumns}
          data={filteredService}
          loading={loading}
          showSearch={false}
          emptyTitle="No service requests found"
          emptyDescription="No service tickets match the selected period and filters."
        />
      )}

      {activeTab === 'amc' && (
        <DataTable
          columns={amcColumns}
          data={combinedAmcWarranty}
          loading={loading}
          showSearch={false}
          emptyTitle="No AMC or warranty records found"
          emptyDescription="Adjust search or division filter to view contracts and warranties."
        />
      )}

      {activeTab === 'finance' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            {['ALL', 'PAID', 'PARTIAL', 'UNPAID'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                  statusFilter === st ? 'bg-[#1E1E1E] text-white' : 'bg-white border border-[#E8E9EC] text-[#71717A]'
                }`}
              >
                {st === 'ALL' ? 'All Invoices' : st}
              </button>
            ))}
          </div>
          <DataTable
            columns={financeColumns}
            data={filteredInvoices}
            loading={loading}
            showSearch={false}
            emptyTitle="No invoices found"
            emptyDescription="No invoices match the selected date range or payment status."
          />
        </div>
      )}
    </div>
  );
};

export default ReportsModule;
