import { format, formatDistanceToNowStrict, parseISO } from 'date-fns';

/** All wire timestamps are UTC ISO; display is airport-local (AST for now). */
export function localTime(iso: string | null): string {
  if (!iso) return '—';
  return format(parseISO(iso), 'HH:mm');
}

export function localDay(iso: string | null): string {
  if (!iso) return '—';
  return format(parseISO(iso), 'dd MMM');
}

export function relative(iso: string): string {
  return formatDistanceToNowStrict(parseISO(iso), { addSuffix: false })
    .replace(' minutes', ' min').replace(' minute', ' min')
    .replace(' hours', ' h').replace(' hour', ' h')
    .replace(' seconds', ' s').replace(' second', ' s');
}

export function kg(n: number | null): string {
  if (n === null) return '—';
  return n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function sar(n: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
