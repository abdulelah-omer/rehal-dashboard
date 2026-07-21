import { STATUS_META } from '@/lib/status';
import type { StatusCode } from '@/types/domain';

export function StatusChip({ code, label }: { code: StatusCode; label?: string }) {
  const meta = STATUS_META[code];
  return (
    <span
      aria-label={meta.verb}
      className={`inline-block rounded-full px-2 py-px text-[10px] font-semibold leading-4 tracking-wide ${meta.chip}`}
    >
      {(label ?? meta.label).toUpperCase()}
    </span>
  );
}
