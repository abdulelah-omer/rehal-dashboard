import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLoading } from '@/contexts/LoadingContext';

const PAGE_SPINNER_MS = 600;

/** Shows the global spinner briefly on every route change (demo of async page loads). */
export function usePageSpinner(): void {
  const { pathname } = useLocation();
  const { show, hide } = useLoading();

  useEffect(() => {
    show();
    const timer = window.setTimeout(hide, PAGE_SPINNER_MS);
    return () => { window.clearTimeout(timer); hide(); };
  }, [pathname, show, hide]);
}
