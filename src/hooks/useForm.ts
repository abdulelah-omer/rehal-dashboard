import { useCallback, useState, type FormEvent } from 'react';

export type Errors<T> = Partial<Record<keyof T, string>>;
export type Validator<T> = (values: T) => Errors<T>;

/** Minimal controlled-form hook with submit-time + field-level validation. */
export function useForm<T extends Record<string, unknown>>(initial: T, validate: Validator<T>) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<Errors<T>>({});
  const [submitting, setSubmitting] = useState(false);

  const setValue = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }, []);

  const handleSubmit = useCallback(
    (onValid: (values: T) => void | Promise<void>) =>
      async (event: FormEvent) => {
        event.preventDefault();
        const found = validate(values);
        setErrors(found);
        if (Object.values(found).some(Boolean)) return;
        setSubmitting(true);
        try { await onValid(values); } finally { setSubmitting(false); }
      },
    [values, validate],
  );

  const reset = useCallback(() => { setValues(initial); setErrors({}); }, [initial]);

  return { values, errors, submitting, setValue, setErrors, handleSubmit, reset };
}

/* Reusable validators */
export const rules = {
  required: (v: unknown): string | undefined =>
    v === null || v === undefined || String(v).trim() === '' ? 'Required' : undefined,
  email: (v: string): string | undefined =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? undefined : 'Enter a valid email',
  positive: (v: number | string): string | undefined =>
    Number(v) > 0 ? undefined : 'Must be greater than 0',
  iata: (v: string): string | undefined =>
    /^[A-Z]{3}$/.test(v) ? undefined : 'Use a 3-letter IATA code',
};
