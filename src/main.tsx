import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from '@/router';
import '@/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* useTransitions=false: AG Grid uses useSyncExternalStore, which breaks
        transition-wrapped router updates (branch switches never commit). */}
    <RouterProvider router={router} useTransitions={false} />
  </StrictMode>,
);
