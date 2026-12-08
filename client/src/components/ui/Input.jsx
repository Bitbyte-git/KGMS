import React from 'react';

const Input = React.forwardRef(({
  error, className = '', ...props
}, ref) => (
  <input
    ref={ref}
    className={`input-base ${error ? 'input-error' : ''} ${className}`}
    {...props}
  />
));

Input.displayName = 'Input';
export default Input;
