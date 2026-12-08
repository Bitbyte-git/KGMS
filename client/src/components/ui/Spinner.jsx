import { Loader2 } from 'lucide-react';

const Spinner = ({ size = 20, className = '' }) => (
  <Loader2 size={size} className={`animate-spin text-brand-teal ${className}`} />
);

export const PageSpinner = () => (
  <div className="flex items-center justify-center min-h-64">
    <Spinner size={32} />
  </div>
);

export default Spinner;
