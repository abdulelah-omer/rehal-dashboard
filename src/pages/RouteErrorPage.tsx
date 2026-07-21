import { Link, useRouteError } from 'react-router-dom';

export function RouteErrorPage() {
  const error = useRouteError();
  const message = error instanceof Error ? error.message : String(error);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-6">
      <div className="text-sm font-semibold text-err">Something broke while rendering this page.</div>
      <pre className="max-w-[640px] overflow-auto rounded-lg bg-mist-100 p-4 text-xs text-ink-700">{message}</pre>
      <div className="flex gap-3 text-sm">
        <button onClick={() => window.location.reload()} className="cursor-pointer rounded-lg border-0 bg-primary px-4 py-2 font-semibold text-white">Reload</button>
        <Link to="/" className="self-center font-medium text-accent hover:underline">Back to the board</Link>
      </div>
    </div>
  );
}
