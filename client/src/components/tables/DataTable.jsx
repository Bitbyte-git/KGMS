import { useState } from 'react';
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import EmptyState from '../ui/EmptyState';
import { TableSkeleton } from '../ui/Skeleton';
import Input from '../ui/Input';

const SortIcon = ({ field, sortField, sortOrder }) => {
  if (sortField !== field) return <ChevronsUpDown size={13} className="text-slate-300" />;
  return sortOrder === 'asc' ? (
    <ChevronUp size={13} className="text-teal-600 font-bold" />
  ) : (
    <ChevronDown size={13} className="text-teal-600 font-bold" />
  );
};

export const DataTable = ({
  columns = [],
  data = [],
  loading = false,
  totalRows = 0,
  page = 1,
  limit = 20,
  onPageChange,
  onSortChange,
  sortField,
  sortOrder,
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Search records…',
  showSearch = true,
  actions,
  emptyTitle,
  emptyDescription,
  emptyIcon,
}) => {
  const effectiveTotal = totalRows || data.length;
  const totalPages = Math.max(1, Math.ceil(effectiveTotal / limit));

  const handleSort = (field) => {
    if (!onSortChange) return;
    onSortChange(field, sortField === field && sortOrder === 'asc' ? 'desc' : 'asc');
  };

  return (
    <div className="card overflow-hidden w-full max-w-full border border-slate-200/90 shadow-card">
      {/* Table Toolbar */}
      {(showSearch || actions) && (
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 bg-white/70 backdrop-blur-xs flex items-center justify-between gap-3 flex-wrap">
          {showSearch && (
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-slate-50/70 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl placeholder-slate-400 text-slate-800 focus:outline-none focus:ring-4 focus:ring-teal-500/15 focus:border-teal-500 transition-all shadow-2xs"
              />
              {searchValue && (
                <button
                  onClick={() => onSearchChange?.('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          )}
          <div className="flex items-center gap-2 ml-auto shrink-0">{actions}</div>
        </div>
      )}

      {/* Table Surface */}
      <div className="overflow-x-auto w-full max-w-full">
        <table className="table-base">
          <thead>
            <tr>
              {columns.map((col) => {
                const alignCls =
                  col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left';
                return (
                  <th
                    key={col.key}
                    style={{ width: col.width }}
                    className={`select-none ${alignCls} ${col.sortable ? 'cursor-pointer hover:text-slate-900 transition-colors' : ''
                      }`}
                    onClick={() => col.sortable && handleSort(col.key)}
                  >
                    <span className={`inline-flex items-center gap-1.5 ${col.align === 'right' ? 'justify-end' : col.align === 'center' ? 'justify-center' : ''}`}>
                      {col.label}
                      {col.sortable && (
                        <SortIcon field={col.key} sortField={sortField} sortOrder={sortOrder} />
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <TableSkeleton columnsCount={columns.length || 5} rows={6} />
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-0">
                  <EmptyState title={emptyTitle} description={emptyDescription} icon={emptyIcon} />
                </td>
              </tr>
            ) : (
              data.map((row, ri) => (
                <tr key={row._id || ri} className="hover:bg-teal-50/20 transition-colors">
                  {columns.map((col) => {
                    const alignCls =
                      col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left';
                    return (
                      <td key={col.key} className={`${alignCls} ${col.className || ''}`}>
                        {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 0 && (
        <div className="px-4 sm:px-6 py-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between gap-4 text-xs flex-wrap">
          <span className="text-slate-500 font-medium">
            Showing{' '}
            <strong className="text-slate-800">
              {effectiveTotal === 0 ? 0 : Math.min((page - 1) * limit + 1, effectiveTotal)}
            </strong>{' '}
            to{' '}
            <strong className="text-slate-800">
              {Math.min(page * limit, effectiveTotal)}
            </strong>{' '}
            of <strong className="text-slate-800">{effectiveTotal}</strong> entries
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onPageChange?.(page - 1)}
              disabled={page <= 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed shadow-2xs transition-colors"
              title="Previous Page"
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = Math.max(1, Math.min(page - 2 + i, totalPages - 4 + i));
              return (
                <button
                  key={p}
                  onClick={() => onPageChange?.(p)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition-all shadow-2xs
                    ${p === page
                      ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                >
                  {p}
                </button>
              );
            })}
            <button
              onClick={() => onPageChange?.(page + 1)}
              disabled={page >= totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed shadow-2xs transition-colors"
              title="Next Page"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;
