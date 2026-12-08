import { useState, useEffect, useMemo } from 'react';
import {
  Search,
  X,
  User,
  FileText,
  Zap,
  Package,
  Wrench,
  Shield,
  ArrowRight,
  Receipt,
  GitCommitHorizontal,
  Cpu,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import crmService from '../../services/crm.service';
import quotationService from '../../services/quotation.service';
import salesOrderService from '../../services/salesOrder.service';
import inventoryService from '../../services/inventory.service';
import serviceApi from '../../services/service.service';
import financeService from '../../services/finance.service';
import { Skeleton } from '../ui/Skeleton';

const SEARCH_CATEGORIES = [
  { id: 'all', label: 'All Modules' },
  { id: 'crm', label: 'Customers & Leads' },
  { id: 'quotations', label: 'Quotations' },
  { id: 'generators', label: 'Orders & Generators' },
  { id: 'inventory', label: 'Inventory' },
  { id: 'service', label: 'Service' },
];

const QUICK_LINKS = [
  { category: 'crm', label: 'Customer Enquiries & Leads', keywords: 'customer leads crm inquiry', path: '/crm', icon: User, color: 'text-[#F25C38]' },
  { category: 'quotations', label: 'Price Quotes & Revisions', keywords: 'quotations quotes price', path: '/quotations', icon: FileText, color: 'text-[#1E1E1E]' },
  { category: 'generators', label: 'Generator Orders & Serial Numbers', keywords: 'orders generators sales serial', path: '/generator-sales', icon: Zap, color: 'text-[#F59E0B]' },
  { category: 'all', label: 'End-to-End Quote & Order Tracker', keywords: 'tracker end to end pipeline', path: '/order-tracker', icon: GitCommitHorizontal, color: 'text-[#F25C38]' },
  { category: 'inventory', label: 'Stock & Spare Parts Ledger', keywords: 'inventory stock parts warehouse', path: '/inventory', icon: Package, color: 'text-[#22C55E]' },
  { category: 'service', label: 'Repair & Service Visits', keywords: 'service repair technician ticket', path: '/service', icon: Wrench, color: 'text-[#EF4444]' },
  { category: 'service', label: 'Yearly AMC & Warranty', keywords: 'amc warranty contracts renewal', path: '/amc-warranty', icon: Shield, color: 'text-[#F25C38]' },
  { category: 'service', label: 'Parts & Oil Due (Lifecycle)', keywords: 'component lifecycle oil filter parts due', path: '/component-lifecycle', icon: Cpu, color: 'text-[#1E1E1E]' },
  { category: 'all', label: 'Invoices & Customer Payments', keywords: 'finance billing invoice payment gst', path: '/finance', icon: Receipt, color: 'text-[#22C55E]' },
];

const getCustomerName = (cust) =>
  cust?.companyName || `${cust?.firstName || ''} ${cust?.lastName || ''}`.trim() || '';

export const GlobalSearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [loadingIndex, setLoadingIndex] = useState(false);
  const [indexData, setIndexData] = useState({
    customers: [],
    enquiries: [],
    quotations: [],
    orders: [],
    generators: [],
    products: [],
    services: [],
    invoices: [],
  });
  const navigate = useNavigate();

  // Load searchable dataset once each time modal opens
  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    let cancelled = false;
    setLoadingIndex(true);
    Promise.all([
      crmService.getCustomers({ limit: 50 }).catch(() => ({ data: [] })),
      crmService.getEnquiries({ limit: 50 }).catch(() => ({ data: [] })),
      quotationService.getQuotations({ limit: 50 }).catch(() => ({ data: [] })),
      salesOrderService.getOrders({ limit: 50 }).catch(() => ({ data: [] })),
      salesOrderService.getGenerators({ limit: 50 }).catch(() => ({ data: [] })),
      inventoryService.getProducts({ limit: 50 }).catch(() => ({ data: [] })),
      serviceApi.getRequests({ limit: 50 }).catch(() => ({ data: [] })),
      financeService.getInvoices({ limit: 50 }).catch(() => ({ data: [] })),
    ])
      .then(([custRes, enqRes, qtRes, ordRes, genRes, prodRes, svcRes, invRes]) => {
        if (cancelled) return;
        setIndexData({
          customers: custRes?.data || [],
          enquiries: enqRes?.data || [],
          quotations: qtRes?.data || [],
          orders: ordRes?.data || [],
          generators: genRes?.data || [],
          products: prodRes?.data || [],
          services: svcRes?.data || [],
          invoices: invRes?.data || [],
        });
      })
      .finally(() => {
        if (!cancelled) setLoadingIndex(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (term.length < 2) return [];

    const matches = (fields) =>
      fields.some((f) => f && String(f).toLowerCase().includes(term));

    const should = (cat) => category === 'all' || category === cat;
    const list = [];

    if (should('crm')) {
      indexData.customers.forEach((c) => {
        const name = getCustomerName(c);
        if (matches([name, c.customerId, c.mobile, c.email, c.address?.city])) {
          list.push({
            id: `cust-${c._id}`,
            title: name || 'Customer',
            sub: `${c.customerId || 'Customer'} · ${c.mobile || c.address?.city || ''}`,
            badge: 'Customer',
            path: '/crm',
            icon: User,
          });
        }
      });
      indexData.enquiries.forEach((e) => {
        const name = getCustomerName(e.customer);
        if (matches([e.enquiryId, name, e.customer?.mobile, e.requirementSummary, e.status])) {
          list.push({
            id: `enq-${e._id}`,
            title: name || e.enquiryId || 'Enquiry',
            sub: `${e.enquiryId || ''} · ${(e.status || '').replace(/_/g, ' ')}`,
            badge: 'Lead',
            path: '/crm',
            icon: User,
          });
        }
      });
    }

    if (should('quotations')) {
      indexData.quotations.forEach((q) => {
        const name = getCustomerName(q.customer);
        if (matches([q.quotationNumber, q.baseQuotationNumber, name, q.customer?.mobile, q.businessEdition, q.status])) {
          list.push({
            id: `qt-${q._id}`,
            title: q.quotationNumber || 'Quotation',
            sub: `${name || 'Client'} · ₹${Number(q.grandTotal || 0).toLocaleString('en-IN')}`,
            badge: 'Quote',
            path: '/quotations',
            icon: FileText,
          });
        }
      });
    }

    if (should('generators')) {
      indexData.orders.forEach((o) => {
        const name = getCustomerName(o.customer);
        if (matches([o.orderNumber, name, o.customer?.mobile, o.businessEdition, o.status])) {
          list.push({
            id: `ord-${o._id}`,
            title: o.orderNumber || 'Sales Order',
            sub: `${name || 'Client'} · ${(o.status || '').replace(/_/g, ' ')}`,
            badge: 'Order',
            path: '/generator-sales',
            icon: Zap,
          });
        }
      });
      indexData.generators.forEach((g) => {
        const name = getCustomerName(g.customer);
        if (matches([g.serialNumber, g.equipmentId, g.model, g.brand, name, g.businessEdition])) {
          list.push({
            id: `gen-${g._id}`,
            title: `${g.serialNumber || 'Unit'} — ${g.model || ''}`,
            sub: name || g.businessEdition || 'Generator',
            badge: 'Generator',
            path: '/generator-sales',
            icon: Zap,
          });
        }
      });
    }

    if (should('inventory')) {
      indexData.products.forEach((p) => {
        if (matches([p.name, p.sku, p.category, p.brand, p.partNumber, p.businessEdition])) {
          list.push({
            id: `prod-${p._id}`,
            title: p.name || p.sku || 'Product',
            sub: `SKU: ${p.sku || 'N/A'} · ${p.businessEdition || ''}`,
            badge: 'Stock',
            path: '/inventory',
            icon: Package,
          });
        }
      });
    }

    if (should('service')) {
      indexData.services.forEach((s) => {
        const name = getCustomerName(s.customer);
        if (
          matches([
            s.serviceNumber,
            name,
            s.customer?.mobile,
            s.generator?.serialNumber,
            s.generator?.model,
            s.reportedIssue,
            s.serviceType,
            s.status,
          ])
        ) {
          list.push({
            id: `svc-${s._id}`,
            title: s.serviceNumber || 'Service Ticket',
            sub: `${name || 'Client'} · ${s.generator?.serialNumber || ''} · ${(s.status || '').replace(/_/g, ' ')}`,
            badge: 'Service',
            path: '/service',
            icon: Wrench,
          });
        }
      });
    }

    if (category === 'all') {
      indexData.invoices.forEach((inv) => {
        const name = getCustomerName(inv.customer);
        if (matches([inv.invoiceNumber, name, inv.salesOrder?.orderNumber, inv.status])) {
          list.push({
            id: `inv-${inv._id}`,
            title: inv.invoiceNumber || 'Invoice',
            sub: `${name || 'Client'} · ₹${Number(inv.totalAmount || 0).toLocaleString('en-IN')}`,
            badge: 'Invoice',
            path: '/finance',
            icon: Receipt,
          });
        }
      });
    }

    return list.slice(0, 15);
  }, [query, category, indexData]);

  const filteredQuickLinks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return QUICK_LINKS.filter((item) => {
      const catMatch = category === 'all' || item.category === category;
      const textMatch =
        !q ||
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [query, category]);

  if (!isOpen) return null;

  const handleSelect = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/40 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white rounded-2xl border border-[#E8E9EC] shadow-modal overflow-hidden animate-in fade-in zoom-in-95 duration-100"
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-[#E8E9EC] gap-3">
          <Search size={18} className="text-[#71717A] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter') {
                const first = results[0] || filteredQuickLinks[0];
                if (first) handleSelect(first.path);
              }
            }}
            placeholder="Search customers, enquiries, serial numbers, quotations, parts..."
            className="w-full text-base bg-transparent border-0 focus:outline-none text-[#18181B] placeholder:text-[#A1A1AA]"
            autoFocus
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-[#71717A] hover:text-[#18181B] p-1 cursor-pointer">
              <X size={16} />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-2xs font-mono bg-[#F2F3F5] text-[#71717A] border border-[#E8E9EC] rounded">
            ESC
          </kbd>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-1.5 px-4 py-2 border-b border-[#E8E9EC] bg-[#F7F7F7] overflow-x-auto text-xs">
          {SEARCH_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`px-2.5 py-1 rounded-full font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                category === cat.id
                  ? 'bg-[#1E1E1E] text-white'
                  : 'text-[#71717A] hover:bg-[#E8E9EC] hover:text-[#18181B]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Live Search Results & Filtered Quick Links */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-2">
          {query.trim().length >= 2 && (
            <div>
              <div className="px-3 py-1 text-2xs font-bold text-[#71717A] uppercase tracking-wider">
                {loadingIndex ? 'Searching Records...' : `Matching Records (${results.length})`}
              </div>
              {loadingIndex ? (
                <div className="space-y-1.5 px-3 py-2">
                  <Skeleton className="h-9 w-full rounded-lg" />
                  <Skeleton className="h-9 w-full rounded-lg" />
                  <Skeleton className="h-9 w-4/5 rounded-lg" />
                </div>
              ) : results.length === 0 ? (
                <div className="px-3 py-3 text-xs text-[#71717A]">
                  No live records matched "{query.trim()}".
                </div>
              ) : (
                <div className="space-y-0.5">
                  {results.map((item) => {
                    const Icon = item.icon || Search;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelect(item.path)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left hover:bg-[#F2F3F5] transition-colors group cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon size={15} className="text-[#F25C38] shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#18181B] truncate">{item.title}</p>
                            {item.sub && <p className="text-[11px] text-[#71717A] truncate">{item.sub}</p>}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#F2F3F5] text-[#18181B] border border-[#E8E9EC] shrink-0 ml-2">
                          {item.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div>
            <div className="px-3 py-1 text-2xs font-bold text-[#71717A] uppercase tracking-wider">
              Quick Navigation
            </div>
            {filteredQuickLinks.length === 0 ? (
              <div className="px-3 py-2 text-xs text-[#71717A]">No matching modules</div>
            ) : (
              <div className="space-y-0.5">
                {filteredQuickLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.path + item.label}
                      onClick={() => handleSelect(item.path)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm text-left hover:bg-[#F2F3F5] transition-colors group cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-[#18181B]">
                        <Icon size={15} className={item.color} />
                        <span className="font-medium">{item.label}</span>
                      </span>
                      <ArrowRight size={13} className="text-[#71717A] opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-[#E8E9EC] bg-[#F7F7F7] flex items-center justify-between text-[11px] text-[#71717A]">
          <span>Press Enter to jump to top match</span>
          <span>Ctrl+K to toggle search</span>
        </div>
      </div>
    </div>
  );
};

export default GlobalSearchModal;
