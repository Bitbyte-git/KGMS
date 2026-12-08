import { STATUS_COLORS } from '../../utils/constants';
import { titleCase } from '../../utils/formatters';

const getDotColor = (colorClass) => {
  if (colorClass.includes('status-active')) return 'bg-emerald-500';
  if (colorClass.includes('status-pending') || colorClass.includes('status-warning')) return 'bg-amber-500';
  if (colorClass.includes('status-danger')) return 'bg-rose-500';
  if (colorClass.includes('status-teal')) return 'bg-teal-500';
  if (colorClass.includes('status-new')) return 'bg-blue-500';
  return 'bg-slate-400';
};

export const Badge = ({ status, label, variant, showDot = true, className = '' }) => {
  const variantMap = {
    info: 'status-new',
    teal: 'status-teal',
    success: 'status-active',
    warning: 'status-warning',
    danger: 'status-danger',
    muted: 'status-muted',
    default: 'status-muted',
  };

  const colorClass = variant ? variantMap[variant] || 'status-muted' : (STATUS_COLORS[status] || 'status-muted');
  const dotColor = getDotColor(colorClass);

  return (
    <span className={`badge ${colorClass} ${className}`}>
      {showDot && (
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
      )}
      <span>{label || titleCase(status || '')}</span>
    </span>
  );
};

export default Badge;
