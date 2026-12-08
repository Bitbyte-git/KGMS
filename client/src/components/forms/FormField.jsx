const FormField = ({ label, error, required, children, hint, className = '' }) => (
  <div className={`space-y-1 ${className}`}>
    {label && (
      <label className="label-base">
        {label}
        {required && <span className="text-brand-raspberry ml-0.5">*</span>}
      </label>
    )}
    {children}
    {hint && !error && <p className="text-xs text-brand-subtle">{hint}</p>}
    {error && <p className="error-text">{error}</p>}
  </div>
);

export default FormField;
