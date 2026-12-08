import React from 'react';
import { Loader2 } from 'lucide-react';

const variants = {
  primary:   'btn-primary',
  secondary: 'btn-secondary',
  danger:    'btn-danger',
  ghost:     'btn-ghost',
};

const sizes = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
};

export const Button = React.forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  icon,
  ...props
}, ref) => (
  <button
    ref={ref}
    type={type}
    disabled={disabled || loading}
    className={`${variants[variant] || variants.primary} ${sizes[size] || ''} ${className}`}
    {...props}
  >
    {loading ? <Loader2 size={15} className="animate-spin shrink-0" /> : icon && <span className="shrink-0">{icon}</span>}
    {children}
  </button>
));

Button.displayName = 'Button';
export default Button;
