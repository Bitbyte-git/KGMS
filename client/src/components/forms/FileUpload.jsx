import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Upload, X, FileText, CheckCircle2, Sparkles } from 'lucide-react';

export const FileUpload = ({
  value,
  onChange,
  accept = '*',
  multiple = false,
  maxSizeMB = 10,
  error,
}) => {
  const inputRef = useRef();
  const [isDragging, setIsDragging] = useState(false);

  const handleChange = (e) => {
    const files = Array.from(e.target.files || []);
    const oversized = files.filter((f) => f.size > maxSizeMB * 1024 * 1024);
    if (oversized.length) {
      toast.error(`File size must not exceed ${maxSizeMB} MB`);
      return;
    }
    onChange?.(multiple ? files : files[0] || null);
  };

  const files = value ? (Array.isArray(value) ? value : [value]) : [];

  return (
    <div className="space-y-2">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const dropped = Array.from(e.dataTransfer.files || []);
          onChange?.(multiple ? dropped : dropped[0] || null);
        }}
        className={`border-2 border-dashed rounded-2xl p-7 text-center cursor-pointer transition-all duration-200 ${
          error
            ? 'border-rose-400 bg-rose-50/40'
            : isDragging
            ? 'border-teal-500 bg-teal-50/50 scale-[1.01]'
            : 'border-slate-200 hover:border-teal-500 hover:bg-slate-50/70 bg-white shadow-2xs'
        }`}
      >
        <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 border border-teal-200/60 mx-auto mb-3 flex items-center justify-center shadow-2xs">
          <Upload size={18} />
        </div>
        <p className="text-sm font-semibold text-slate-800">
          <span className="text-teal-600 hover:underline">Click to browse file</span> or drag & drop here
        </p>
        <p className="text-xs text-slate-400 mt-1">
          Supports PDF, Word, PNG, JPEG up to {maxSizeMB} MB
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        className="hidden"
      />

      {files.length > 0 && (
        <ul className="space-y-1.5 pt-1">
          {files.map((f, i) => (
            <li
              key={i}
              className="flex items-center gap-2.5 text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 rounded-xl shadow-2xs"
            >
              <div className="p-1 rounded-md bg-teal-50 text-teal-700">
                <FileText size={14} />
              </div>
              <span className="flex-1 truncate">{f.name || f}</span>
              <button
                type="button"
                onClick={() => onChange?.(null)}
                className="text-slate-400 hover:text-rose-600 p-1 rounded-md hover:bg-white transition-colors"
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default FileUpload;
