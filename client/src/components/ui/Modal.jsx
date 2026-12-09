import { useEffect } from 'react';
import { X } from 'lucide-react';

const sizeMap = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-6xl',
};

export const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer = null,
  size = 'md',
  hideClose = false,
  bodyClassName = 'p-6 sm:p-7',
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal Panel Container */}
      <div
        className={`relative w-full ${sizeMap[size] || sizeMap.md} bg-white rounded-3xl shadow-2xl border border-[#E8E9EC] flex flex-col max-h-[92vh] sm:max-h-[88vh] z-10 animate-in fade-in zoom-in-95 duration-200 overflow-hidden`}
      >
        {/* Pinned Header */}
        {(title || !hideClose) && (
          <div className="flex items-center justify-between px-6 pt-6 pb-5 border-b border-[#E8E9EC] bg-white shrink-0">
            <div>
              {title && (
                <h2 className="font-display text-lg font-bold text-[#18181B] tracking-tight flex items-center gap-2.5">
                  <span className="w-1.5 h-5 rounded-full bg-[#F25C38] shrink-0" />
                  <span>{title}</span>
                </h2>
              )}
              {subtitle && <p className="text-xs text-[#71717A] mt-1 ml-4 font-medium">{subtitle}</p>}
            </div>
            {!hideClose && (
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-black hover:bg-zinc-100 transition-colors ml-auto border border-transparent hover:border-zinc-200 cursor-pointer"
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            )}
          </div>
        )}

        {/* Scrollable Body with Clean Padding */}
        <div className={`overflow-y-auto flex-1 overscroll-contain ${bodyClassName}`}>
          {children}
        </div>

        {/* Pinned Sticky Footer (Guaranteed Never Cut Off) */}
        {footer && (
          <div className="px-6 py-3.5 border-t border-zinc-200 bg-zinc-50/90 backdrop-blur-xs flex items-center justify-between shrink-0 rounded-b-2xl">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export const ModalBody = ({ children, className = '' }) => (
  <div className={`p-6 ${className}`}>{children}</div>
);

export const ModalFooter = ({ children, className = '' }) => (
  <div
    className={`px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-end gap-3 shrink-0 ${className}`}
  >
    {children}
  </div>
);

export default Modal;
