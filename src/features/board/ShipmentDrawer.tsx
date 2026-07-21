import { useMemo, useState } from 'react';
import { StatusChip } from '@/components/StatusChip';
import { Stepper } from '@/components/Stepper';
import { Modal } from '@/components/Modal';
import { kg } from '@/lib/format';
import { canEditField } from '@/lib/status';
import { useAuth } from '@/contexts/AuthContext';
import type { Shipment, StatusCode } from '@/types/domain';

const MILESTONES: StatusCode[] = ['BKD', 'RCS', 'MAN', 'DEP', 'ARR', 'RCF', 'NFD', 'DLV'];
const TABS = ['Pieces', 'Booking', 'Documents', 'Timeline', 'Billing'] as const;

export function ShipmentDrawer({ shipment, onClose }: { shipment: Shipment; onClose: () => void }) {
  const { user } = useAuth();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Pieces');
  const [voidOpen, setVoidOpen] = useState(false);

  const currentIdx = MILESTONES.indexOf(shipment.status as (typeof MILESTONES)[number]);
  const steps = MILESTONES.map((m, i) => ({
    key: m,
    label: m,
    state: (i < currentIdx ? 'done' : i === currentIdx ? 'current' : 'todo') as 'done' | 'current' | 'todo',
  }));

  const volumetric = useMemo(
    () => shipment.pieces.reduce((sum, p) => sum + (p.lengthCm * p.widthCm * p.heightCm) / 6000, 0),
    [shipment.pieces],
  );

  const showActions = user && canEditField(user.role, 'booking', shipment.status);

  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-label={shipment.reference}>
      <div className="absolute inset-0 bg-ink/20" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 flex w-[520px] max-w-full flex-col bg-white shadow-drawer">
        <div className="flex items-center gap-2.5 border-b border-mist-200 px-5 py-4">
          <span className="font-mono text-base font-semibold">{shipment.reference}</span>
          <StatusChip code={shipment.status} />
          <div className="flex-1" />
          <button onClick={onClose} className="cursor-pointer border-0 bg-transparent text-[15px] text-mist-400 hover:text-ink">✕</button>
        </div>
        <div className="flex gap-4 border-b border-mist-200 px-5 py-3 text-xs text-mist-500">
          <span>{shipment.clientName}</span>
          <span className="font-mono">{shipment.origin} → {shipment.destination}</span>
          <span>AWB <b className="font-mono text-ink">{shipment.awbNumber ?? 'not issued'}</b></span>
        </div>
        <div className="border-b border-mist-200 bg-mist-50 px-5 py-4">
          <Stepper steps={steps} />
        </div>
        <div className="flex border-b border-mist-200 px-5 text-[12.5px]">
          {TABS.map((name) => (
            <button
              key={name}
              onClick={() => setTab(name)}
              className={`cursor-pointer border-0 bg-transparent px-3 py-2.5 ${
                tab === name ? 'border-b-2 border-primary font-semibold text-primary' : 'text-mist-500 hover:text-ink'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-auto">
          {tab === 'Pieces' ? (
            shipment.pieces.length ? (
              <>
                <table className="tnum w-full border-collapse text-[12.5px]">
                  <thead>
                    <tr className="text-left text-[10px] font-semibold tracking-wider text-mist-400">
                      <th className="border-b border-mist-200 py-2 pl-5 pr-2 font-semibold">#</th>
                      <th className="border-b border-mist-200 px-2 py-2 font-semibold">L × W × H CM</th>
                      <th className="border-b border-mist-200 px-2 py-2 text-right font-semibold">WEIGHT KG</th>
                      <th className="border-b border-mist-200 py-2 pl-2 pr-5 text-right font-semibold">VOL. KG</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shipment.pieces.map((p) => (
                      <tr key={p.pieceNumber}>
                        <td className="border-b border-mist-100 py-1.5 pl-5 pr-2 text-mist-400">{p.pieceNumber}</td>
                        <td className="border-b border-mist-100 px-2 py-1.5 font-mono text-xs">{p.lengthCm} × {p.widthCm} × {p.heightCm}</td>
                        <td className="border-b border-mist-100 px-2 py-1.5 text-right">{kg(p.weightKg)}</td>
                        <td className="border-b border-mist-100 py-1.5 pl-2 pr-5 text-right">{kg((p.lengthCm * p.widthCm * p.heightCm) / 6000)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="tnum border-b border-mist-200 bg-mist-50 px-5 py-2.5 text-xs text-mist-500">
                  Actual <b className="text-ink">{kg(shipment.actualKg)}</b> · Volumetric <b className="text-ink">{kg(volumetric)}</b> → Chargeable{' '}
                  <b className="text-[13px] text-primary">{kg(shipment.chargeableKg)} kg</b> <span className="text-[11px]">(max of the two)</span>
                </div>
              </>
            ) : (
              <div className="px-5 py-8 text-center text-xs text-mist-400">No pieces recorded yet.</div>
            )
          ) : (
            <div className="px-5 py-8 text-center text-xs text-mist-400">{tab} — coming with the API integration.</div>
          )}
        </div>
        {showActions && (
          <div className="flex items-center gap-2.5 border-t border-mist-200 px-5 py-3.5">
            <button className="cursor-pointer rounded-lg border-0 bg-primary px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-primary-800">Issue AWB</button>
            <button className="cursor-pointer rounded-lg border border-mist-200 bg-white px-4 py-2 text-[12.5px] text-ink-700 hover:bg-mist-50">Rebook…</button>
            <button onClick={() => setVoidOpen(true)} className="cursor-pointer rounded-lg border border-err/30 bg-white px-4 py-2 text-[12.5px] text-err hover:bg-err-soft">Void…</button>
          </div>
        )}
        <Modal
          open={voidOpen}
          title={`Void ${shipment.reference}?`}
          subtitle="Voiding is permanent. The shipment keeps its history; any issued AWB is voided with it."
          onClose={() => setVoidOpen(false)}
          footer={
            <>
              <button onClick={() => setVoidOpen(false)} className="cursor-pointer rounded-lg border-0 bg-err px-4 py-2 text-[12.5px] font-semibold text-white">Void shipment</button>
              <button onClick={() => setVoidOpen(false)} className="cursor-pointer rounded-lg border border-mist-200 bg-white px-4 py-2 text-[12.5px]">Cancel</button>
            </>
          }
        >
          <div className="px-5 py-4 text-xs text-mist-500">TODO(api): PATCH status → VOID with occurred_at.</div>
        </Modal>
      </div>
    </div>
  );
}
