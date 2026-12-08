import { useLocation, Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { titleCase } from '../../utils/formatters';

const ROUTE_LABELS = {
  dashboard: 'Executive Dashboard',
  crm: 'CRM & Sales',
  enquiries: 'Customer Enquiries',
  customers: 'Customer Master',
  'follow-ups': 'Follow-ups & Pipeline',
  quotations: 'Quotation Engine',
  'generator-sales': 'Generator Sales Orders',
  inventory: 'Inventory & Stock Master',
  service: 'Service Operations',
  'amc-warranty': 'AMC & Warranty Management',
  'component-lifecycle': 'Component Lifecycle',
  finance: 'Billing & Financial Accounting',
  reports: 'Reports & Intelligence',
  administration: 'System Administration & Governance',
};

export const Breadcrumbs = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  if (pathnames.length === 0 || (pathnames.length === 1 && pathnames[0] === 'dashboard')) {
    return null;
  }

  return (
    <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-5 select-none overflow-x-auto py-1">
      <Link
        to="/dashboard"
        className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-slate-100 hover:text-teal-700 transition-colors font-medium"
      >
        <Home size={13} className="text-teal-600" />
        <span>Workspace</span>
      </Link>

      {pathnames.map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;
        const label = ROUTE_LABELS[name] || titleCase(name);

        return (
          <div key={routeTo} className="flex items-center gap-1.5 shrink-0">
            <ChevronRight size={12} className="text-slate-400" />
            {isLast ? (
              <span className="font-semibold text-slate-900 px-2 py-0.5 rounded-md bg-white border border-slate-200 shadow-2xs">
                {label}
              </span>
            ) : (
              <Link
                to={routeTo}
                className="hover:text-teal-700 hover:bg-slate-100 px-2 py-1 rounded-lg transition-colors font-medium"
              >
                {label}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;
