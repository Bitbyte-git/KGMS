import { useState, useRef, useEffect } from 'react';
import { Bell, Check, Clock, AlertTriangle, Info, CheckCircle2, X, Sparkles } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { selectNotifications, selectUnreadCount, markNotificationRead } from '../../store/slices/notificationSlice';
import { formatRelative } from '../../utils/formatters';

export const NotificationCenter = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const dispatch = useDispatch();

  const notifications = useSelector(selectNotifications) || [];
  const unreadCount = useSelector(selectUnreadCount) || 0;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case 'WARNING':
      case 'LOW_STOCK':
      case 'OVERDUE':
        return (
          <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600 border border-amber-200/80 shrink-0 shadow-2xs">
            <AlertTriangle size={14} />
          </div>
        );
      case 'SUCCESS':
      case 'APPROVAL':
        return (
          <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200/80 shrink-0 shadow-2xs">
            <CheckCircle2 size={14} />
          </div>
        );
      case 'CRITICAL':
        return (
          <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-200/80 shrink-0 shadow-2xs">
            <AlertTriangle size={14} />
          </div>
        );
      default:
        return (
          <div className="p-1.5 rounded-lg bg-teal-50 text-teal-600 border border-teal-200/80 shrink-0 shadow-2xs">
            <Info size={14} />
          </div>
        );
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100/80 rounded-xl transition-all"
        title="Notifications"
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-red-600 text-[10px] font-extrabold text-white shadow-xs ring-2 ring-white animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 card shadow-dropdown border border-slate-200 z-50 overflow-hidden animate-in fade-in duration-150">
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-gradient-to-r from-teal-500 to-emerald-600 text-white shadow-2xs">
                  {unreadCount} new
                </span>
              )}
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X size={15} />
            </button>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                <Bell size={24} className="text-slate-300" />
                <span>All clear — no pending alerts</span>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id || n.id}
                  className={`p-3.5 flex items-start gap-3 hover:bg-slate-50 transition-colors ${
                    !n.isRead ? 'bg-teal-50/20' : ''
                  }`}
                >
                  {getIcon(n.type)}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{n.title}</p>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">
                      {n.message}
                    </p>
                    <span className="text-[10px] font-medium text-slate-400 mt-1.5 flex items-center gap-1">
                      <Clock size={10} />
                      {formatRelative(n.createdAt)}
                    </span>
                  </div>
                  {!n.isRead && (
                    <button
                      onClick={() => dispatch(markNotificationRead(n._id || n.id))}
                      className="text-teal-600 hover:text-teal-800 p-1 shrink-0 rounded hover:bg-teal-50 transition-colors"
                      title="Mark as read"
                    >
                      <Check size={14} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="px-4 py-2.5 bg-slate-50/80 border-t border-slate-100 text-center">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-center gap-1">
              <Sparkles size={10} className="text-teal-600" />
              Automated Enterprise Signal Monitor
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;
