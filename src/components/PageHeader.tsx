import type { ReactNode } from 'react';

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 border-b border-mist-200 bg-white px-5 py-3">
      <span className="text-base font-semibold">{title}</span>
      {children}
      <div className="flex-1" />
      <div className="flex items-center gap-1.5 text-xs text-ok">
        <span className="size-[7px] rounded-full bg-ok ring-3 ring-ok/15" />
        Live · synced 2s ago
      </div>
    </div>
  );
}
