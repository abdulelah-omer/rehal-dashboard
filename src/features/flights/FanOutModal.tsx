import { useState } from 'react';
import { Modal } from '@/components/Modal';
import { StatusChip } from '@/components/StatusChip';
import { kg } from '@/lib/format';
import type { Flight, Shipment } from '@/types/domain';

interface FanOutModalProps {
  flight: Flight;
  shipments: Shipment[];
  onConfirm: (actualTime: string) => void;
  onClose: () => void;
}

/** "Mark departed" confirmation — lists every affected shipment, flags exceptions. */
export function FanOutModal({ flight, shipments, onConfirm, onClose }: FanOutModalProps) {
  const [time, setTime] = useState(() => new Date().toISOString().slice(11, 16));
  const loaded = shipments.filter((s) => s.status === 'MAN');
  const leftBehind = shipments.filter((s) => s.status !== 'MAN');

  return (
    <Modal
      open
      title={`Mark ${flight.flightNumber} departed?`}
      subtitle={`This records DEP for all ${loaded.length} loaded shipments aboard, at the actual time below.`}
      onClose={onClose}
      footer={
        <>
          <button onClick={() => onConfirm(time)} className="cursor-pointer rounded-lg border-0 bg-primary px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-primary-800">
            Confirm departure · {loaded.length} shipments
          </button>
          <button onClick={onClose} className="cursor-pointer rounded-lg border border-mist-200 bg-white px-4 py-2 text-[12.5px]">Cancel</button>
        </>
      }
    >
      <div className="flex items-center gap-2 border-b border-mist-200 px-5 py-3">
        <span className="text-xs text-mist-500">Actual departure</span>
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="rounded-[7px] border border-mist-200 px-3 py-1.5 font-mono text-[12.5px] outline-none focus:border-accent"
        />
        <span className="text-[11px] text-mist-400">AST · {flight.origin}</span>
      </div>
      <table className="tnum w-full border-collapse text-xs">
        <tbody>
          {loaded.map((s) => (
            <tr key={s.id}>
              <td className="border-b border-mist-100 px-5 py-1.5 font-mono text-primary">{s.reference}</td>
              <td className="border-b border-mist-100 py-1.5">{s.clientName}</td>
              <td className="border-b border-mist-100 py-1.5 pr-5 text-right">
                {kg(s.chargeableKg)} kg · <StatusChip code="MAN" /> → <StatusChip code="DEP" />
              </td>
            </tr>
          ))}
          {leftBehind.map((s) => (
            <tr key={s.id}>
              <td className="px-5 py-1.5 font-mono text-mist-400">{s.reference}</td>
              <td className="py-1.5 text-err">⚠ still {s.status} — not loaded</td>
              <td className="py-1.5 pr-5 text-right text-err">will be left behind → rebook</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Modal>
  );
}
