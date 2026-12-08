import { format, formatDistanceToNow, isValid } from 'date-fns';

export const formatCurrency = (amount, options = {}) => {
  if (amount === null || amount === undefined) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0, ...options,
  }).format(amount);
};

export const formatNumber = (n) =>
  n === null || n === undefined ? '—' : new Intl.NumberFormat('en-IN').format(n);

export const formatDate = (date, fmt = 'dd MMM yyyy') => {
  if (!date) return '—';
  const d = new Date(date);
  return isValid(d) ? format(d, fmt) : '—';
};

export const formatDateTime = (date) => formatDate(date, 'dd MMM yyyy, hh:mm a');

export const formatRelative = (date) => {
  if (!date) return '—';
  const d = new Date(date);
  return isValid(d) ? formatDistanceToNow(d, { addSuffix: true }) : '—';
};

export const formatPercent = (value, decimals = 1) =>
  value === null || value === undefined ? '—' : `${Number(value).toFixed(decimals)}%`;

export const truncate = (str, length = 40) =>
  !str ? '' : str.length > length ? `${str.slice(0, length)}…` : str;

export const capitalize = (str) =>
  !str ? '' : str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

export const titleCase = (str) =>
  !str ? '' : str.replace(/_/g, ' ').replace(/\w\S*/g, (w) => capitalize(w));
