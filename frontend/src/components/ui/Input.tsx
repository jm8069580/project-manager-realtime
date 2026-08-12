import { type InputHTMLAttributes } from "react";
import { clsx } from "clsx";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className, id, ...props }: InputProps) {
  const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  return (
    <div className="flex flex-col gap-1">
      {label && <label htmlFor={inputId} className="text-sm text-gray-400">{label}</label>}
      <input
        id={inputId}
        {...props}
        className={clsx(
          "bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100",
          "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent",
          "placeholder:text-gray-500 disabled:opacity-50",
          error && "border-red-500",
          className
        )}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
