import { InboxIcon } from 'lucide-react';
import Button from './Button';

export const EmptyState = ({
  icon: Icon = InboxIcon,
  title = 'No records found',
  description,
  action,
  actionLabel,
}) => (
  <div className="flex flex-col items-center justify-center py-20 px-6 text-center max-w-md mx-auto">
    <div className="w-16 h-16 rounded-3xl bg-gradient-to-b from-slate-50 to-slate-100/80 border border-slate-200 flex items-center justify-center mb-4 shadow-2xs">
      <Icon size={28} className="text-slate-400" />
    </div>
    <h3 className="font-display text-base font-bold text-slate-800 mb-1 tracking-tight">
      {title}
    </h3>
    {description && (
      <p className="text-xs text-slate-500 leading-relaxed mb-5 max-w-sm">
        {description}
      </p>
    )}
    {action && actionLabel && (
      <Button variant="primary" size="sm" onClick={action}>
        {actionLabel}
      </Button>
    )}
  </div>
);

export default EmptyState;
