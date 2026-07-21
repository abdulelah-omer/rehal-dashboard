import { useState } from 'react';
import { StatusChip } from '@/components/StatusChip';
import { Modal } from '@/components/Modal';
import { STATUS_META, nextStatusOptions } from '@/lib/status';
import { useAuth } from '@/contexts/AuthContext';
import type { Shipment, StatusCode } from '@/types/domain';

interface StatusEditorProps {
  shipment: Shipment;
  onChange: (next: StatusCode, occurredAt: string) => void;
}

/** Status cell: chip + dropdown of valid next transitions + occurred-at confirm. */
export function StatusEditor({ shipment, onChange }: StatusEditorProps) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<StatusCode | null>(null);
  const [time, setTime] = useState(() => new Date().toISOString().slice(11, 16));

  const options = user ? nextStatusOptions(user.role, shipment.status) : [];

  if (!options.length) return <StatusChip code={shipment.status} />;

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex cursor-pointer items-center gap-1.5 rounded-md border border-transparent bg-transparent px-1 py-0.5 hover:border-accent-200"
        aria-haspopup="listbox"
      >
        <StatusChip code={shipment.status} />
        <span className="text-[10px] text-mist-400">▾</span>
      </button>
      {open && (
        <div className="absolute left-0 top-full z-30 mt-1 w-[230px] rounded-[10px] border border-mist-200 bg-white p-2 shadow-pop" role="listbox">
          {options.map((code) => (
            <button
              key={code}
              onClick={() => { setPending(code); setOpen(false); }}
              className="flex w-full cursor-pointer items-center gap-2 rounded-[7px] border-0 bg-transparent px-2.5 py-2 text-left hover:bg-primary-50"
            >
              <StatusChip code={code} />
              <span className={`text-xs ${code === 'VOID' ? 'text-err' : ''}`}>{STATUS_META[code].verb}</span>
            </button>
          ))}
          <div className="px-2.5 py-2 text-[11px] text-mist-400">Only valid next steps for your role.</div>
        </div>
      )}
      <Modal
        open={pending !== null}
        title={`Set ${pending ?? ''} — occurred at`}
        subtitle="Occurred ≠ recorded — both are kept in the timeline."
        onClose={() => setPending(null)}
        width={380}
        footer={
          <>
            <button
              onClick={() => {
                if (!pending) return;
                const occurredAt = `${new Date().toISOString().slice(0, 10)}T${time}:00Z`;
                onChange(pending, occurredAt);
                setPending(null);
              }}
              className="cursor-pointer rounded-lg border-0 bg-primary px-4 py-2 text-[12.5px] font-semibold text-white"
            >
              Confirm
            </button>
            <button onClick={() => setPending(null)} className="cursor-pointer rounded-lg border border-mist-200 bg-white px-4 py-2 text-[12.5px]">Cancel</button>
          </>
        }
      >
        <div className="flex items-center gap-2 px-5 py-4">
          <span className="text-xs text-mist-500">Today,</span>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="rounded-[7px] border border-mist-200 px-3 py-1.5 font-mono text-[12.5px] outline-none focus:border-accent"
          />
          <span className="text-[11px] text-mist-400">AST · {shipment.origin}</span>
        </div>
      </Modal>
    </div>
  );
}
