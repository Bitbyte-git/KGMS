import { CheckCircle, AlertTriangle, XCircle, Info, X } from 'lucide-react';

const configs = {
  success: { icon: CheckCircle, classes: 'bg-brand-successLight text-brand-success border-green-200' },
  warning: { icon: AlertTriangle, classes: 'bg-brand-amberLight text-brand-amber border-amber-200' },
  error:   { icon: XCircle,       classes: 'bg-brand-raspberryLight text-brand-raspberry border-red-200' },
  info:    { icon: Info,           classes: 'bg-brand-periwinkleLight text-brand-periwinkle border-blue-200' },
};

const Alert = ({ type = 'info', message, title, onDismiss }) => {
  const { icon: Icon, classes } = configs[type] || configs.info;
  return (
    <div className={`flex gap-3 p-4 rounded-lg border ${classes}`} role="alert">
      <Icon size={18} className="shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold text-sm mb-0.5">{title}</p>}
        <p className="text-sm">{message}</p>
      </div>
      {onDismiss && (
        <button onClick={onDismiss} className="shrink-0 opacity-70 hover:opacity-100">
          <X size={14} />
        </button>
      )}
    </div>
  );
};

export default Alert;
