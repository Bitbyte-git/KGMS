import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Check, PenLine, Search } from 'lucide-react';

const flattenText = (node) => {
  if (node == null || typeof node === 'boolean') return '';
  if (Array.isArray(node)) return node.map(flattenText).join('');
  if (typeof node === 'object' && React.isValidElement(node)) return flattenText(node.props.children);
  return String(node);
};

const Select = React.forwardRef(({
  options = [],
  placeholder = 'Select an option…',
  error,
  className = '',
  children,
  value = '',
  onChange,
  disabled = false,
  allowOther = true,
  searchable,
  otherPlaceholder = 'Type custom value…',
  placement = 'auto',
}, ref) => {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(placement === 'top');
  const [searchTerm, setSearchTerm] = useState('');
  const [customMode, setCustomMode] = useState(false);
  const [customText, setCustomText] = useState('');
  const containerRef = useRef(null);

  const normalizedOptions = useMemo(() => {
    if (children) {
      return React.Children.toArray(children)
        .filter((child) => React.isValidElement(child) && child.type === 'option')
        .map((child) => ({
          value: child.props.value ?? flattenText(child.props.children),
          label: flattenText(child.props.children) || String(child.props.value ?? ''),
        }))
        .filter((opt) => opt.value !== '');
    }
    return options.map((opt) =>
      typeof opt === 'string'
        ? { value: opt, label: opt }
        : { value: opt.value, label: opt.label }
    );
  }, [children, options]);

  const showSearch = searchable ?? normalizedOptions.length > 6;
  const visibleOptions = useMemo(() => {
    if (!showSearch || !searchTerm.trim()) return normalizedOptions;
    const q = searchTerm.trim().toLowerCase();
    return normalizedOptions.filter((o) => o.label.toLowerCase().includes(q));
  }, [normalizedOptions, showSearch, searchTerm]);

  const matchedOption = normalizedOptions.find((o) => String(o.value) === String(value));

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const emitChange = (nextVal) => {
    onChange?.({ target: { value: nextVal } });
  };

  const handleSelectOption = (optVal) => {
    if (optVal === '__OTHER__') {
      setCustomMode(true);
      setOpen(false);
      emitChange(customText || 'OTHER');
      return;
    }
    setCustomMode(false);
    setOpen(false);
    emitChange(optVal);
  };

  const displayLabel = customMode
    ? customText || 'Other (Custom)'
    : matchedOption
    ? matchedOption.label
    : value
    ? String(value)
    : placeholder;

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <button
        ref={ref}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          if (!open) {
            if (placement === 'top') {
              setOpenUpward(true);
            } else if (placement === 'bottom') {
              setOpenUpward(false);
            } else if (containerRef.current) {
              const rect = containerRef.current.getBoundingClientRect();
              const spaceBelow = window.innerHeight - rect.bottom;
              const spaceAbove = rect.top;
              setOpenUpward(spaceBelow < 270 && spaceAbove > spaceBelow);
            }
          }
          setOpen((prev) => !prev);
        }}
        className={`w-full min-h-[42px] flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl border text-left text-sm font-medium transition-all cursor-pointer bg-white ${
          open
            ? 'border-black ring-2 ring-black/10'
            : error
            ? 'border-rose-500'
            : 'border-zinc-200 hover:border-zinc-400'
        } ${disabled ? 'opacity-50 cursor-not-allowed bg-zinc-50' : ''}`}
      >
        <span className={`truncate ${matchedOption || customMode || value ? 'text-black font-semibold' : 'text-zinc-400'}`}>
          {displayLabel}
        </span>
        <ChevronDown
          size={14}
          className={`text-zinc-500 shrink-0 transition-transform duration-150 ${open ? 'rotate-180 text-black' : ''}`}
        />
      </button>

      {open && (
        <div
          className={`absolute left-0 right-0 bg-white border border-zinc-200 rounded-xl shadow-2xl z-50 max-h-64 overflow-y-auto p-1.5 space-y-0.5 ${
            openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          {showSearch && (
            <div className="sticky top-0 bg-white pb-1.5 mb-1 border-b border-zinc-100">
              <div className="relative">
                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Type keyword to shortlist..."
                  className="w-full pl-7 pr-2.5 py-1.5 rounded-lg border border-zinc-200 bg-zinc-50 text-xs text-black placeholder-zinc-400 focus:outline-none focus:border-black"
                  autoFocus
                />
              </div>
            </div>
          )}
          {visibleOptions.length === 0 ? (
            <div className="px-3 py-2.5 text-xs text-zinc-400 text-center">No matching options</div>
          ) : (
            visibleOptions.map((opt) => {
              const isSelected = !customMode && String(opt.value) === String(value);
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => handleSelectOption(opt.value)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-black text-white font-bold'
                      : 'text-zinc-800 hover:bg-zinc-100 font-medium'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check size={13} className="shrink-0" />}
                </button>
              );
            })
          )}

          {allowOther && (
            <button
              type="button"
              onClick={() => handleSelectOption('__OTHER__')}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs text-left transition-colors cursor-pointer border-t border-zinc-100 mt-1 pt-2 ${
                customMode
                  ? 'bg-black text-white font-bold'
                  : 'text-zinc-700 hover:bg-zinc-100 font-semibold'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <PenLine size={12} /> Other (Type Custom)
              </span>
              {customMode && <Check size={13} className="shrink-0" />}
            </button>
          )}
        </div>
      )}

      {customMode && (
        <input
          type="text"
          value={customText}
          onChange={(e) => {
            setCustomText(e.target.value);
            emitChange(e.target.value);
          }}
          placeholder={otherPlaceholder}
          className="mt-2 w-full px-3 py-2 rounded-xl border border-zinc-300 bg-zinc-50 text-xs font-semibold text-black placeholder-zinc-400 focus:outline-none focus:border-black"
          autoFocus
        />
      )}
    </div>
  );
});

Select.displayName = 'Select';
export default Select;
