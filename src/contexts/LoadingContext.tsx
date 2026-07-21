import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Spinner } from '@/components/Spinner';

interface LoadingContextValue {
  isLoading: boolean;
  show: () => void;
  hide: () => void;
}

const LoadingContext = createContext<LoadingContextValue | null>(null);

/* Module-level bridge so non-React code (e.g. the api module) can drive the spinner. */
let bridge: { show: () => void; hide: () => void } | null = null;

/** Turn the global spinner on from anywhere. */
export function showLoading(): void {
  bridge?.show();
}
/** Turn the global spinner off from anywhere. */
export function hideLoading(): void {
  bridge?.hide();
}

export function LoadingProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0);
  const show = useCallback(() => setCount((c) => c + 1), []);
  const hide = useCallback(() => setCount((c) => Math.max(0, c - 1)), []);

  useEffect(() => {
    bridge = { show, hide };
    return () => { bridge = null; };
  }, [show, hide]);

  return (
    <LoadingContext.Provider value={{ isLoading: count > 0, show, hide }}>
      {children}
      {count > 0 && (
        <div className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-ink/10" role="status" aria-label="Loading">
          <div className="rounded-2xl bg-white p-5 shadow-pop"><Spinner size={28} /></div>
        </div>
      )}
    </LoadingContext.Provider>
  );
}

export function useLoading(): LoadingContextValue {
  const ctx = useContext(LoadingContext);
  if (!ctx) throw new Error('useLoading must be used inside <LoadingProvider>');
  return ctx;
}
