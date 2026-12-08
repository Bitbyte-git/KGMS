import { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Menu,
  Search,
  ChevronDown,
  Building,
  User,
  Shield,
  LogOut,
  Layers,
  Check,
  Sparkles,
  Zap,
  Sun,
  Flame,
} from 'lucide-react';
import {
  toggleSidebar,
} from '../../store/slices/uiSlice';
import {
  selectUser,
  selectAllowedEditions,
  logoutUser,
} from '../../store/slices/authSlice';
import {
  selectActiveEdition,
  setActiveEdition,
  clearActiveEdition,
} from '../../store/slices/editionSlice';
import { BUSINESS_EDITIONS, EDITION_LABELS } from '../../utils/constants';
import NotificationCenter from './NotificationCenter';

export const Navbar = ({ onOpenSearch }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const allowedEditions = useSelector(selectAllowedEditions) || BUSINESS_EDITIONS;
  const activeEdition = useSelector(selectActiveEdition);

  const [editionDropdownOpen, setEditionDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const editionRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (editionRef.current && !editionRef.current.contains(e.target)) {
        setEditionDropdownOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getEditionColorDot = (ed) => {
    switch (ed) {
      case 'HONDA':
        return 'bg-rose-600';
      case 'CUMMINS':
        return 'bg-blue-600';
      case 'SOLAR':
        return 'bg-amber-600';
      default:
        return 'bg-emerald-600';
    }
  };

  return (
    <header className="sticky top-0 z-40 h-16 w-full bg-white/95 backdrop-blur-xl border-b border-zinc-200/90 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 shadow-2xs overflow-visible">
      {/* Left: Mobile hamburger & Edition selector */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={() => dispatch(toggleSidebar())}
          className="lg:hidden p-2 text-zinc-500 hover:text-black hover:bg-zinc-100 rounded-xl transition-colors shrink-0"
          title="Toggle Navigation"
          aria-label="Toggle Navigation"
        >
          <Menu size={20} />
        </button>

        {/* Business Edition Switcher Dropdown (Overflow Visible & High z-index) */}
        <div className="relative shrink-0" ref={editionRef}>
          <button
            onClick={() => setEditionDropdownOpen(!editionDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-white hover:border-black text-xs font-bold text-black transition-all shadow-2xs cursor-pointer"
          >
            <span className={`w-2 h-2 rounded-full ${getEditionColorDot(activeEdition)}`} />
            <span className="hidden sm:inline">
              {activeEdition ? `Edition: ${EDITION_LABELS[activeEdition]}` : 'All Business Divisions'}
            </span>
            <span className="inline sm:hidden max-w-[80px] truncate text-[11px]">
              {activeEdition ? EDITION_LABELS[activeEdition] : 'All Editions'}
            </span>
            <ChevronDown size={13} className="text-zinc-400 shrink-0" />
          </button>

          {/* Floating Dropdown Menu (Guaranteed 100% on top, never hidden) */}
          {editionDropdownOpen && (
            <div className="absolute left-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-dropdown border border-zinc-200/90 z-50 p-2 animate-in fade-in duration-150">
              <div className="px-3 py-2 text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Select Business Division
              </div>

              {/* Option: All Divisions */}
              <button
                onClick={() => {
                  dispatch(clearActiveEdition());
                  setEditionDropdownOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-xs rounded-xl transition-all ${!activeEdition
                  ? 'bg-black text-white font-bold shadow-xs'
                  : 'text-zinc-700 hover:bg-zinc-100 hover:text-black font-semibold'
                  }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className={`w-2 h-2 rounded-full ${!activeEdition ? 'bg-emerald-400' : 'bg-emerald-600'}`} />
                  <span>All Divisions (Unified Scope)</span>
                </span>
                {!activeEdition && <Check size={14} className="text-white" />}
              </button>

              <div className="my-1.5 border-t border-zinc-100" />

              {/* Division Options */}
              {BUSINESS_EDITIONS.filter((ed) => allowedEditions.includes(ed)).map((ed) => {
                const isSelected = activeEdition === ed;
                return (
                  <button
                    key={ed}
                    onClick={() => {
                      dispatch(setActiveEdition(ed));
                      setEditionDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-xs rounded-xl transition-all ${isSelected
                      ? 'bg-black text-white font-bold shadow-xs'
                      : 'text-zinc-700 hover:bg-zinc-100 hover:text-black font-semibold'
                      }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={`w-2 h-2 rounded-full ${getEditionColorDot(ed)}`} />
                      <span>{EDITION_LABELS[ed]} Division</span>
                    </span>
                    {isSelected && <Check size={14} className="text-white" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Center: Global Search Bar Button */}
      <button
        onClick={onOpenSearch}
        className="hidden md:flex items-center gap-3 px-3.5 py-2 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-400 hover:text-black hover:bg-white hover:border-black w-56 lg:w-80 xl:w-96 text-xs transition-all shadow-2xs group cursor-pointer"
      >
        <Search size={14} className="group-hover:text-black transition-colors" />
        <span className="truncate">Search customers, quotes, serials...</span>
        <kbd className="ml-auto px-2 py-0.5 text-[10px] font-mono font-semibold bg-white border border-zinc-200 rounded-md text-zinc-600 shadow-2xs">
          Ctrl K
        </kbd>
      </button>

      {/* Right Controls: Notifications & Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <button
          onClick={onOpenSearch}
          className="md:hidden p-2 text-zinc-500 hover:text-black hover:bg-zinc-100 rounded-xl transition-colors"
          title="Search"
          aria-label="Search"
        >
          <Search size={18} />
        </button>

        <NotificationCenter />

        {/* Profile Dropdown */}
        <div className="relative shrink-0" ref={profileRef}>
          <button
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="flex items-center gap-2 p-1 sm:p-1.5 rounded-xl hover:bg-zinc-100 border border-transparent hover:border-zinc-200 transition-all cursor-pointer"
            aria-label="User Profile Menu"
          >
            <div className="w-8 h-8 rounded-full bg-black text-white font-bold text-xs flex items-center justify-center shadow-xs ring-1 ring-zinc-300">
              {user?.firstName?.[0] || 'A'}
            </div>
            <div className="hidden sm:block text-left leading-none">
              <span className="text-xs font-bold text-black block">
                {user?.firstName} {user?.lastName}
              </span>
              <span className="text-[10px] font-medium text-zinc-400">
                {user?.role?.name || 'Administrator'}
              </span>
            </div>
            <ChevronDown size={13} className="text-zinc-400 hidden sm:block" />
          </button>

          {profileDropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-dropdown border border-zinc-200 z-50 p-2 animate-in fade-in duration-150">
              <div className="px-3 py-3 border-b border-zinc-100 bg-zinc-50 rounded-xl mb-1">
                <p className="text-xs font-bold text-black">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-[11px] text-zinc-500 truncate mt-0.5">{user?.email}</p>
                <div className="mt-2.5 flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-black text-white">
                    <Shield size={10} className="text-emerald-400" />
                    {user?.role?.name || 'Administrator'}
                  </span>
                </div>
              </div>

              <div className="py-1">
                <div className="px-3 py-1.5 text-[11px] text-zinc-500">
                  <span>Permitted Scope: </span>
                  <span className="font-semibold text-black">
                    {allowedEditions.join(', ')}
                  </span>
                </div>
              </div>

              <div className="pt-1 border-t border-zinc-100">
                <button
                  onClick={() => {
                    setProfileDropdownOpen(false);
                    dispatch(logoutUser());
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut size={14} />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
