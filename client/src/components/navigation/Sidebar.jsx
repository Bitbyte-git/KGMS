import { NavLink } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  LayoutDashboard,
  Users,
  FileSpreadsheet,
  Zap,
  Package,
  Wrench,
  ShieldCheck,
  Cpu,
  Receipt,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Building2,
  Sparkles,
  Rotate3d,
  GitCommitHorizontal,
} from 'lucide-react';
import {
  selectUser,
  selectPermissions,
  logoutUser,
} from '../../store/slices/authSlice';
import {
  selectActiveEdition,
} from '../../store/slices/editionSlice';
import {
  selectSidebarCollapsed,
  toggleSidebarCollapsed,
  selectSidebarOpen,
  setSidebarOpen,
} from '../../store/slices/uiSlice';
import { EDITION_LABELS } from '../../utils/constants';

export const Sidebar = () => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const permissions = useSelector(selectPermissions) || {};
  const activeEdition = useSelector(selectActiveEdition);
  const isCollapsed = useSelector(selectSidebarCollapsed);
  const isOpen = useSelector(selectSidebarOpen);

  const hasAccess = (moduleKey) => {
    if (permissions['*']?.includes('*')) return true;
    const perms = permissions[moduleKey];
    return Array.isArray(perms) && perms.length > 0;
  };

  const navSections = [
    {
      label: 'Overview',
      items: [
        {
          label: 'Home & Dashboard',
          path: '/dashboard',
          icon: LayoutDashboard,
          requiredModule: null,
        },
        {
          label: 'End-to-End Tracker',
          path: '/order-tracker',
          icon: GitCommitHorizontal,
          requiredModule: null,
        },
        {
          label: '3D Product Viewer',
          path: '/digital-twin',
          icon: Rotate3d,
          requiredModule: null,
        },
      ],
    },
    {
      label: 'Step 1–3 · Sales & Orders',
      items: [
        {
          label: '1. Customer Inquiries',
          path: '/crm',
          icon: Users,
          requiredModule: 'crm',
        },
        {
          label: '2. Price Quotes',
          path: '/quotations',
          icon: FileSpreadsheet,
          requiredModule: 'quotations',
        },
        {
          label: '3. Generator Orders',
          path: '/generator-sales',
          icon: Zap,
          requiredModule: 'generatorSales',
        },
      ],
    },
    {
      label: 'Step 4 · Inventory',
      items: [
        {
          label: '4. Stock & Spare Parts',
          path: '/inventory',
          icon: Package,
          requiredModule: 'inventory',
        },
      ],
    },
    {
      label: 'Step 5–7 · AMC & Service',
      items: [
        {
          label: '5. Yearly AMC & Warranty',
          path: '/amc-warranty',
          icon: ShieldCheck,
          requiredModule: 'amcWarranty',
        },
        {
          label: '6. Repair & Service',
          path: '/service',
          icon: Wrench,
          requiredModule: 'service',
        },
        {
          label: '7. Parts & Oil Due',
          path: '/component-lifecycle',
          icon: Cpu,
          requiredModule: 'componentLifecycle',
        },
      ],
    },
    {
      label: 'Step 8–9 · Bills & GST',
      items: [
        {
          label: '8. Invoices & Payments',
          path: '/finance',
          icon: Receipt,
          requiredModule: 'finance',
        },
        {
          label: '9. GST & Sales Reports',
          path: '/reports',
          icon: BarChart3,
          requiredModule: 'reports',
        },
      ],
    },
    {
      label: 'Settings',
      items: [
        {
          label: 'Admin & Team',
          path: '/administration',
          icon: Settings,
          requiredModule: 'administration',
        },
      ],
    },
  ];

  const getEditionBadgeStyle = (ed) => {
    switch (ed) {
      case 'HONDA':
        return 'bg-rose-50 text-rose-700 border-rose-200/80';
      case 'CUMMINS':
        return 'bg-blue-50 text-blue-700 border-blue-200/80';
      case 'SOLAR':
        return 'bg-amber-50 text-amber-700 border-amber-200/80';
      default:
        return 'bg-teal-50 text-teal-700 border-teal-200/80';
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={() => dispatch(setSidebarOpen(false))}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col bg-white border-r border-slate-200/80 shadow-card transition-all duration-300 select-none
          ${isCollapsed ? 'w-[76px]' : 'w-[260px]'}
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-zinc-200/80 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <img
              src="/assets/logo-icon.png"
              alt="KGMS Energy"
              className={`${isCollapsed ? 'h-9 w-9' : 'h-10 w-10'} object-contain shrink-0`}
            />
            {!isCollapsed && (
              <div className="leading-tight min-w-0">
                <span className="font-display font-black text-[13px] tracking-tight text-black block truncate">
                  KGMS ENERGY
                </span>
                <span className="block text-[9.5px] font-bold text-zinc-500 uppercase tracking-wider mt-0.5 truncate">
                  Private Limited
                </span>
              </div>
            )}
          </div>

          <button
            onClick={() => dispatch(toggleSidebarCollapsed())}
            className="hidden lg:flex p-1.5 rounded-lg text-zinc-400 hover:text-black hover:bg-zinc-100 transition-colors"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Edition Context Pill */}
        {!isCollapsed && (
          <div className="px-4 py-2 bg-zinc-50 border-b border-zinc-200/70 flex items-center justify-between text-xs">
            <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Edition Scope
            </span>
            {activeEdition ? (
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${getEditionBadgeStyle(
                  activeEdition
                )}`}
              >
                {EDITION_LABELS[activeEdition]}
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-black text-white">
                Unified (All)
              </span>
            )}
          </div>
        )}

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {navSections.map((section) => {
            const accessibleItems = section.items.filter(
              (item) => !item.requiredModule || hasAccess(item.requiredModule)
            );

            if (accessibleItems.length === 0) return null;

            return (
              <div key={section.label}>
                {!isCollapsed && (
                  <div className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 select-none">
                    {section.label}
                  </div>
                )}
                <div className="space-y-1">
                  {accessibleItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={() => dispatch(setSidebarOpen(false))}
                        className={({ isActive }) =>
                          `group relative flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 ${isCollapsed ? 'justify-center px-0' : ''
                          } ${isActive
                            ? 'bg-black text-white font-bold shadow-sm'
                            : 'text-zinc-600 hover:bg-zinc-100 hover:text-black'
                          }`
                        }
                        title={isCollapsed ? item.label : undefined}
                      >
                        <Icon
                          size={17}
                          className="shrink-0 transition-transform duration-150 group-hover:scale-105"
                        />
                        {!isCollapsed && <span className="truncate">{item.label}</span>}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer User Profile & Logout */}
        <div className="p-3 border-t border-slate-100 bg-gradient-to-b from-white to-slate-50/50">
          <div className="flex items-center justify-between gap-2 p-1.5 rounded-xl hover:bg-slate-100/50 transition-colors">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs ring-2 ring-white">
                  {user?.firstName?.[0] || 'A'}
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
              </div>
              {!isCollapsed && (
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-[10px] font-medium text-slate-500 truncate">
                    {user?.role?.name || 'Administrator'}
                  </p>
                </div>
              )}
            </div>
            {!isCollapsed && (
              <button
                onClick={() => dispatch(logoutUser())}
                className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                title="Sign out"
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
