import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3">
      <div className="font-mono text-4xl font-bold text-primary">404</div>
      <div className="text-sm text-mist-500">This page does not exist.</div>
      <Link to="/" className="text-sm font-medium text-accent hover:underline">Back to the board</Link>
    </div>
  );
}
