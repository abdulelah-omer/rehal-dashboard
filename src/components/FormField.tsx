import type { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

/** Label + control + validation message. Pass the input as children. */
export function FormField({ label, error, hint, children }: FormFieldProps) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-mist-700">{label}</span>
      {children}
      {error ? (
        <span className="mt-1 block text-xs text-err">⚠ {error}</span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-mist-400">{hint}</span>
      ) : null}
    </label>
  );
}
