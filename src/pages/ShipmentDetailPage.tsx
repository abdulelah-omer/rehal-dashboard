import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/PageHeader';
import { StatusChip } from '@/components/StatusChip';
import { DEMO_FLIGHTS, DEMO_INVOICES, DEMO_SHIPMENTS } from '@/lib/static-data';
import { STATUS_META, TRANSITIONS } from '@/lib/status';
import { kg, localDay, localTime, relative } from '@/lib/format';
import type { Shipment, StatusCode } from '@/types/domain';

/** Canonical happy-path chain used to synthesize the timeline. */
const CHAIN: StatusCode[] = ['draft', 'BKD', 'RCS', 'MAN', 'DEP', 'ARR', 'RCF', 'NFD', 'DLV'];

/** Demo timeline: real event feed is TODO(api) — GET /shipments/:id/events. */
function timelineFor(s: Shipment): { code: StatusCode; verb: string; at: Date }[] {
  if (s.status === 'VOID') {
    return [{ code: 'VOID', verb: STATUS_META.VOID.verb, at: new Date(s.updatedAt) }];
  }
  const idx = CHAIN.indexOf(s.status);
  if (idx < 0) return [];
  const end = new Date(s.updatedAt).getTime();
  return CHAIN.slice(0, idx + 1).map((code, i) => ({
    code,
    verb: STATUS_META[code].verb,
    at: new Date(end - (idx - i) * 45 * 60 * 1000),
  }));
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-mist-100 py-2 text-[12.5px] last:border-b-0">
      <span className="text-mist-500">{label}</span>
      <span className="text-right">{children}</span>
    </div>
  );
}

function Card({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-mist-200 bg-white p-4 shadow-card ${className}`}>
      <div className="text-[10.5px] font-semibold tracking-wider text-mist-400">{title}</div>
      <div className="mt-2">{children}</div>
    </div>
  );
}

/** Print-style AWB document panel — the AWB itself is immutable once issued. */
function AwbDocument({ s }: { s: Shipment }) {
  if (!s.awbNumber) {
    return (
      <div className="rounded-xl border border-dashed border-mist-300 bg-mist-50 p-5 text-center">
        <div className="text-[13px] font-medium text-mist-500">No AWB issued yet</div>
        <div className="mt-1 text-xs text-mist-400">The air waybill is issued automatically at booking confirmation (BKD) and never changes afterwards.</div>
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-xl border border-mist-200 bg-white shadow-card">
      <div className="flex items-center justify-between border-b border-mist-200 bg-mist-50 px-4 py-2.5">
        <span className="text-[10.5px] font-semibold tracking-wider text-mist-400">AIR WAYBILL · NOT NEGOTIABLE</span>
        <span className="font-mono text-[10.5px] text-mist-400">990 / REHAL AIR CARGO</span>
      </div>
      <div className="p-4">
        <div className="font-mono text-lg font-semibold tracking-wide text-primary">{s.awbNumber}</div>
        {/* fake barcode */}
        <div
          className="mt-2 h-9 rounded-[3px]"
          style={{ background: 'repeating-linear-gradient(90deg,var(--color-ink) 0 2px,transparent 2px 4px,var(--color-ink) 4px 7px,transparent 7px 9px,var(--color-ink) 9px 10px,transparent 10px 13px)' }}
        />
        <div className="tnum mt-3 grid grid-cols-2 gap-x-4 text-[11.5px]">
          <div className="text-mist-500">Shipper</div>
          <div className="text-right">Rehal Air Cargo (agent)</div>
          <div className="text-mist-500">Consignee</div>
          <div className="text-right">{s.clientName}</div>
          <div className="text-mist-500">Routing</div>
          <div className="text-right font-mono">{s.origin} → {s.destination}</div>
          <div className="text-mist-500">Pieces / Gross</div>
          <div className="text-right">{s.pieces.length || '—'} pcs · {kg(s.actualKg)} kg</div>
          <div className="text-mist-500">Chargeable</div>
          <div className="text-right font-semibold">{kg(s.chargeableKg)} kg</div>
        </div>
        <div className="mt-3.5 flex gap-2">
          <button
            onClick={() => navigator.clipboard?.writeText(s.awbNumber ?? '')}
            className="cursor-pointer rounded-[7px] border border-mist-200 bg-white px-3 py-1.5 text-[11.5px] text-ink-700 hover:bg-mist-50"
          >
            ⧉ Copy number
          </button>
          {/* TODO(api): GET /shipments/:id/awb.pdf */}
          <button className="cursor-pointer rounded-[7px] border border-mist-200 bg-white px-3 py-1.5 text-[11.5px] text-ink-700 hover:bg-mist-50">⤓ PDF</button>
        </div>
      </div>
    </div>
  );
}

export function ShipmentDetailPage() {
  const { ref } = useParams();
  // TODO(api): apiGet<Shipment>(`/shipments/${ref}`)
  const s = DEMO_SHIPMENTS.find((x) => x.reference === ref) ?? null;

  if (!s) {
    return (
      <div className="p-10 text-center text-sm text-mist-400">
        Shipment <span className="font-mono">{ref}</span> not found. <Link to="/" className="text-primary underline">Back to board</Link>
      </div>
    );
  }

  const flight = s.flightNumber ? DEMO_FLIGHTS.find((f) => f.flightNumber === s.flightNumber) ?? null : null;
  const invoice = DEMO_INVOICES.find((i) => i.lines.some((l) => l.shipmentRef === s.reference)) ?? null;
  const volumetric = s.pieces.reduce((sum, p) => sum + (p.lengthCm * p.widthCm * p.heightCm) / 6000, 0);
  const events = timelineFor(s);

  return (
    <div className="min-h-screen bg-[#fbfbfd]">
      <PageHeader title="Shipment">
        <span className="font-mono text-[13px] font-semibold text-primary">{s.reference}</span>
        <StatusChip code={s.status} />
        <span className="text-xs text-mist-500">{s.clientName}</span>
        <div className="flex-1" />
        <Link to="/" className="text-xs font-medium text-mist-500 no-underline hover:text-primary">‹ Board</Link>
      </PageHeader>

      <div className="mx-auto grid max-w-[1060px] grid-cols-[1fr_340px] gap-4 p-5">
        <div className="flex flex-col gap-4">
          <Card title="SHIPMENT">
            <InfoRow label="Lane"><span className="font-mono">{s.origin} → {s.destination}</span></InfoRow>
            <InfoRow label="Flight">
              {s.flightNumber ? (
                <Link to={`/flights/${s.flightNumber}`} className="font-mono font-medium text-primary hover:underline">{s.flightNumber} ⤢</Link>
              ) : '—'}
            </InfoRow>
            <InfoRow label="Scheduled departure">{s.scheduledDeparture ? `${localDay(s.scheduledDeparture)} · ${localTime(s.scheduledDeparture)} AST` : '—'}</InfoRow>
            {flight && <InfoRow label="Aircraft">{flight.aircraftModel} · <span className="font-mono">{flight.registration}</span></InfoRow>}
            <InfoRow label="Client PO">{s.poNumber ? <span className="font-mono">{s.poNumber}</span> : '—'}</InfoRow>
            <InfoRow label="Invoice">
              {invoice ? (
                <Link to={`/invoices/${invoice.id}`} className="font-mono font-medium text-primary hover:underline">{invoice.number} ⤢</Link>
              ) : <span className="text-mist-400">not invoiced yet</span>}
            </InfoRow>
            <InfoRow label="Last update">{relative(s.updatedAt)} ago · v{s.version}</InfoRow>
          </Card>

          <Card title={`PIECES (${s.pieces.length || 'none recorded'})`}>
            {s.pieces.length ? (
              <table className="tnum w-full border-collapse text-xs">
                <thead>
                  <tr className="text-left text-[10px] font-semibold tracking-wider text-mist-400">
                    <th className="border-b border-mist-200 py-1.5 pr-2 font-semibold">#</th>
                    <th className="border-b border-mist-200 px-2 py-1.5 font-semibold">DIMENSIONS</th>
                    <th className="border-b border-mist-200 px-2 py-1.5 text-right font-semibold">VOLUMETRIC</th>
                    <th className="border-b border-mist-200 py-1.5 pl-2 text-right font-semibold">WEIGHT</th>
                  </tr>
                </thead>
                <tbody>
                  {s.pieces.map((p) => (
                    <tr key={p.pieceNumber}>
                      <td className="border-b border-mist-100 py-1.5 pr-2 text-mist-400">#{p.pieceNumber}</td>
                      <td className="border-b border-mist-100 px-2 py-1.5 font-mono">{p.lengthCm} × {p.widthCm} × {p.heightCm} cm</td>
                      <td className="border-b border-mist-100 px-2 py-1.5 text-right">{kg((p.lengthCm * p.widthCm * p.heightCm) / 6000)} kg</td>
                      <td className="border-b border-mist-100 py-1.5 pl-2 text-right font-medium">{kg(p.weightKg)} kg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-3 text-center text-xs text-mist-400">Pieces are recorded at reception (RCS).</div>
            )}
          </Card>

          <Card title="TIMELINE">
            <ol className="mt-1">
              {events.map((e, i) => {
                const isLast = i === events.length - 1;
                const nexts = TRANSITIONS[s.status];
                return (
                  <li key={e.code} className="relative flex gap-3 pb-4 last:pb-0">
                    {!isLast && <span className="absolute left-[5px] top-4 h-full w-0.5 bg-mist-200" />}
                    <span className={`relative mt-1 size-3 flex-none rounded-full border-2 ${isLast ? 'border-accent bg-accent ring-4 ring-accent/15' : 'border-primary bg-primary'}`} />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-medium">{e.verb} <span className="ml-1 font-mono text-[10px] text-mist-400">{e.code}</span></div>
                      <div className="text-[11px] text-mist-400">{localDay(e.at.toISOString())} · {localTime(e.at.toISOString())} AST</div>
                      {isLast && nexts.length > 0 && (
                        <div className="mt-1 text-[11px] text-mist-400">next: {nexts.map((n) => STATUS_META[n].verb.toLowerCase()).join(' / ')}</div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card title="WEIGHT">
            <InfoRow label="Actual"><b>{kg(s.actualKg)} kg</b></InfoRow>
            <InfoRow label="Volumetric (÷6000)">{kg(s.pieces.length ? volumetric : null)} kg</InfoRow>
            <InfoRow label="Chargeable"><b className="text-primary">{kg(s.chargeableKg)} kg</b></InfoRow>
          </Card>
          <AwbDocument s={s} />
        </div>
      </div>
    </div>
  );
}
