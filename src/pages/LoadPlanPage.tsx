import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/PageHeader';
import { CG_SAFE, DEMO_FLIGHTS, DEMO_SHIPMENTS, LOAD_ZONES } from '@/lib/static-data';
import { kg } from '@/lib/format';
import type { LoadZone } from '@/types/domain';

/* Demo weight & balance constants — Cessna 208B basic empty weight/arm. */
const BEW_KG = 2145;
const BEW_ARM_M = 4.9;
const GAUGE = { min: 4.4, max: 6.2 };

interface PlanPiece {
  key: string;
  ref: string;
  clientName: string;
  pieceNumber: number; // 0 = bulk (no piece breakdown recorded)
  weightKg: number;
  dims: string | null;
}

type Assignments = Record<string, string | null>; // pieceKey -> zoneId

/** Bulk freight without a piece breakdown is split into ≤150 kg handling
    units for zone planning — the real split comes from the warehouse scan. */
function bulkUnits(ref: string, clientName: string, totalKg: number): PlanPiece[] {
  if (totalKg <= 0) return [];
  const count = Math.max(1, Math.ceil(totalKg / 150));
  const unitKg = Math.round((totalKg / count) * 10) / 10;
  return Array.from({ length: count }, (_, i) => ({
    key: `${ref}#bulk${i + 1}`,
    ref,
    clientName,
    pieceNumber: i + 1,
    weightKg: i === count - 1 ? Math.round((totalKg - unitKg * (count - 1)) * 10) / 10 : unitKg,
    dims: null,
  }));
}

function cgOf(pieces: PlanPiece[], assignments: Assignments, zones: LoadZone[]): { cg: number; loadedKg: number } {
  let moment = BEW_KG * BEW_ARM_M;
  let weight = BEW_KG;
  let loadedKg = 0;
  for (const p of pieces) {
    const zone = zones.find((z) => z.id === assignments[p.key]);
    if (!zone) continue;
    moment += p.weightKg * zone.armM;
    weight += p.weightKg;
    loadedKg += p.weightKg;
  }
  return { cg: moment / weight, loadedKg };
}

export function LoadPlanPage() {
  const { flightNumber } = useParams();
  const flight = DEMO_FLIGHTS.find((f) => f.flightNumber === flightNumber) ?? null;

  const pieces = useMemo<PlanPiece[]>(() => {
    if (!flight) return [];
    return DEMO_SHIPMENTS.filter((s) => flight.shipmentIds.includes(s.id)).flatMap((s): PlanPiece[] =>
      s.pieces.length
        ? s.pieces.map((p) => ({
            key: `${s.reference}#${p.pieceNumber}`,
            ref: s.reference,
            clientName: s.clientName,
            pieceNumber: p.pieceNumber,
            weightKg: p.weightKg,
            dims: `${p.lengthCm} × ${p.widthCm} × ${p.heightCm} cm`,
          }))
        : bulkUnits(s.reference, s.clientName, s.actualKg ?? s.chargeableKg ?? 0),
    );
  }, [flight]);

  const [assignments, setAssignments] = useState<Assignments>({});
  const [confirmed, setConfirmed] = useState(false);

  if (!flight) {
    return (
      <div className="p-10 text-center text-sm text-mist-400">
        Flight <span className="font-mono">{flightNumber}</span> not found. <Link to="/flights" className="text-primary underline">Back to flights</Link>
      </div>
    );
  }

  const zoneKg = (zoneId: string) =>
    pieces.reduce((sum, p) => (assignments[p.key] === zoneId ? sum + p.weightKg : sum), 0);
  const unassigned = pieces.filter((p) => !assignments[p.key]);
  const { cg, loadedKg } = cgOf(pieces, assignments, LOAD_ZONES);
  const cgSafe = cg >= CG_SAFE.min && cg <= CG_SAFE.max;
  const overweight = LOAD_ZONES.some((z) => zoneKg(z.id) > z.maxKg) || loadedKg > flight.capacityKg;
  const complete = unassigned.length === 0 && pieces.length > 0;
  const cgPct = Math.max(0, Math.min(100, ((cg - GAUGE.min) / (GAUGE.max - GAUGE.min)) * 100));

  const assign = (pieceKey: string, zoneId: string | null) => {
    setConfirmed(false);
    setAssignments((a) => ({ ...a, [pieceKey]: zoneId }));
  };

  /** Greedy centre-out auto plan: heaviest first into the fullest-fitting central zone. */
  const autoPlan = () => {
    setConfirmed(false);
    const order = ['Z2', 'POD', 'Z1', 'Z3', 'Z4'];
    const remaining: Record<string, number> = Object.fromEntries(LOAD_ZONES.map((z) => [z.id, z.maxKg]));
    const next: Assignments = {};
    for (const p of [...pieces].sort((a, b) => b.weightKg - a.weightKg)) {
      const zoneId = order.find((id) => remaining[id] >= p.weightKg) ?? order.reduce((a, b) => (remaining[a] >= remaining[b] ? a : b));
      next[p.key] = zoneId;
      remaining[zoneId] -= p.weightKg;
    }
    setAssignments(next);
  };

  return (
    <div className="min-h-screen bg-[#fbfbfd]">
      <PageHeader title="Load plan">
        <span className="font-mono text-[13px] font-semibold text-primary">{flight.flightNumber}</span>
        <span className="text-xs text-mist-500">{flight.aircraftModel} · <span className="font-mono">{flight.registration}</span></span>
        <div className="flex-1" />
        <button onClick={() => { setAssignments({}); setConfirmed(false); }} className="cursor-pointer rounded-lg border border-mist-200 bg-white px-3 py-1.5 text-xs text-ink-700 hover:bg-mist-50">Reset</button>
        <button onClick={autoPlan} className="cursor-pointer rounded-lg border border-accent-200 bg-accent-50 px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent-100">⚡ Auto-plan</button>
        <button
          disabled={!complete || !cgSafe || overweight}
          onClick={() => {
            // TODO(api): POST /flights/:id/load-plan { assignments } — locks the plan for the crew sheet.
            setConfirmed(true);
          }}
          className="cursor-pointer rounded-lg border-0 bg-primary px-4 py-1.5 text-[12.5px] font-semibold text-white hover:bg-primary-800 disabled:cursor-default disabled:bg-mist-200 disabled:text-mist-400"
        >
          {confirmed ? '✓ Plan confirmed' : 'Confirm load plan'}
        </button>
        <Link to={`/flights/${flight.flightNumber}`} className="text-xs font-medium text-mist-500 no-underline hover:text-primary">‹ Flight</Link>
      </PageHeader>

      <div className="mx-auto max-w-[1120px] p-5">
        {/* Aircraft zones, nose → tail */}
        <div className="rounded-xl border border-mist-200 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-[10.5px] font-semibold tracking-wider text-mist-400">
            <span>◀ FWD — CARGO ZONES ALONG FUSELAGE — AFT ▶</span>
            <span>tap a loaded piece to take it off</span>
          </div>
          <div className="mt-3 flex gap-2.5">
            {[...LOAD_ZONES].sort((a, b) => a.armM - b.armM).map((z) => {
              const loaded = zoneKg(z.id);
              const pct = Math.min(100, Math.round((loaded / z.maxKg) * 100));
              const over = loaded > z.maxKg;
              return (
                <div key={z.id} className={`flex-1 rounded-[10px] border p-3 ${over ? 'border-err bg-err-soft/40' : loaded ? 'border-primary-200 bg-primary-50/50' : 'border-dashed border-mist-300 bg-mist-50'}`}>
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-[11px] font-semibold text-primary">{z.id}</span>
                    <span className="text-[9.5px] text-mist-400">arm {z.armM.toFixed(1)} m</span>
                  </div>
                  <div className="mt-0.5 text-[10.5px] text-mist-500">{z.label}</div>
                  <div className="mt-2 h-1.5 rounded-full bg-mist-100">
                    <div className={`h-full rounded-full ${over ? 'bg-err' : 'bg-gradient-to-r from-primary to-accent'}`} style={{ width: `${pct}%` }} />
                  </div>
                  <div className={`tnum mt-1 text-[10.5px] ${over ? 'font-semibold text-err' : 'text-mist-500'}`}>{kg(loaded)} / {kg(z.maxKg)} kg</div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {pieces.filter((p) => assignments[p.key] === z.id).map((p) => (
                      <button
                        key={p.key}
                        onClick={() => assign(p.key, null)}
                        title={`${p.ref} — ${kg(p.weightKg)} kg (remove)`}
                        className="cursor-pointer rounded-md border border-primary-200 bg-white px-1.5 py-0.5 font-mono text-[9.5px] text-primary hover:border-err hover:text-err"
                      >
                        {p.ref.slice(-5)}{p.pieceNumber ? `·${p.pieceNumber}` : ''} <span className="tnum">{Math.round(p.weightKg)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-[1fr_360px] gap-4">
          {/* Unassigned pieces */}
          <div className="overflow-hidden rounded-xl border border-mist-200 bg-white shadow-card">
            <div className="border-b border-mist-200 bg-mist-50 px-4 py-2.5 text-[10.5px] font-semibold tracking-wider text-mist-400">
              PIECES TO LOAD ({unassigned.length} of {pieces.length} remaining)
            </div>
            {unassigned.length ? (
              <table className="tnum w-full border-collapse text-xs">
                <tbody>
                  {unassigned.map((p) => (
                    <tr key={p.key} className="border-b border-mist-100 last:border-b-0">
                      <td className="py-2 pl-4 pr-2 font-mono text-[11.5px] text-primary">{p.ref}{p.pieceNumber ? ` #${p.pieceNumber}` : ''}</td>
                      <td className="px-2 py-2 text-mist-500">{p.dims ?? <span className="italic text-mist-400">bulk handling unit (≤150 kg split)</span>}</td>
                      <td className="px-2 py-2 text-right font-medium">{kg(p.weightKg)} kg</td>
                      <td className="py-2 pl-2 pr-4 text-right">
                        {LOAD_ZONES.map((z) => (
                          <button
                            key={z.id}
                            onClick={() => assign(p.key, z.id)}
                            className="ml-1 cursor-pointer rounded-md border border-mist-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-ink-700 hover:border-accent hover:text-accent"
                          >
                            {z.id}
                          </button>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-8 text-center text-sm text-mist-400">
                {pieces.length ? 'All pieces loaded — check weight & balance, then confirm.' : 'Nothing manifested on this flight.'}
              </div>
            )}
          </div>

          {/* Weight & balance */}
          <div className="rounded-xl border border-mist-200 bg-white p-4 shadow-card">
            <div className="text-[10.5px] font-semibold tracking-wider text-mist-400">WEIGHT &amp; BALANCE</div>
            <div className="tnum mt-2.5 space-y-1.5 text-[12.5px]">
              <div className="flex justify-between text-mist-500"><span>Loaded cargo</span><b className="text-ink">{kg(loadedKg)} kg</b></div>
              <div className="flex justify-between text-mist-500"><span>Max payload</span><span>{kg(flight.capacityKg)} kg</span></div>
              <div className="flex justify-between text-mist-500"><span>Remaining</span><b className={loadedKg > flight.capacityKg ? 'text-err' : 'text-ok'}>{kg(flight.capacityKg - loadedKg)} kg</b></div>
              <div className="flex justify-between border-t border-mist-100 pt-1.5 text-mist-500"><span>Centre of gravity</span><b className={cgSafe ? 'text-ink' : 'text-err'}>{cg.toFixed(2)} m aft</b></div>
            </div>
            {/* CG gauge */}
            <div className="relative mt-3.5 h-3 rounded-full bg-mist-100">
              <div
                className="absolute inset-y-0 rounded-full bg-ok-soft"
                style={{
                  left: `${((CG_SAFE.min - GAUGE.min) / (GAUGE.max - GAUGE.min)) * 100}%`,
                  width: `${((CG_SAFE.max - CG_SAFE.min) / (GAUGE.max - GAUGE.min)) * 100}%`,
                }}
              />
              <div className={`absolute top-[-3px] h-[18px] w-1 rounded-full ${cgSafe ? 'bg-primary' : 'bg-err'}`} style={{ left: `calc(${cgPct}% - 2px)` }} />
            </div>
            <div className="mt-1 flex justify-between text-[9.5px] text-mist-400">
              <span>{GAUGE.min.toFixed(1)} m</span>
              <span className="text-ok">safe {CG_SAFE.min.toFixed(1)}–{CG_SAFE.max.toFixed(1)} m</span>
              <span>{GAUGE.max.toFixed(1)} m</span>
            </div>
            <div className={`mt-3 rounded-lg px-3 py-2 text-center text-[11.5px] font-semibold ${
              !pieces.length ? 'bg-mist-100 text-mist-400'
              : overweight ? 'bg-err-soft text-err'
              : !cgSafe && loadedKg > 0 ? 'bg-warn-soft text-warn'
              : complete ? 'bg-ok-soft text-ok'
              : 'bg-mist-100 text-mist-500'
            }`}>
              {!pieces.length ? 'EMPTY FLIGHT'
                : overweight ? '✕ ZONE / PAYLOAD LIMIT EXCEEDED'
                : loadedKg > 0 && !cgSafe ? '⚠ CG OUT OF SAFE BAND — REDISTRIBUTE'
                : complete ? '✓ WITHIN LIMITS — READY TO CONFIRM'
                : `${unassigned.length} PIECES LEFT TO LOAD`}
            </div>
            <div className="mt-2.5 text-[10.5px] leading-normal text-mist-400">
              Demo weight &amp; balance: BEW {kg(BEW_KG)} kg @ {BEW_ARM_M.toFixed(1)} m. The certified envelope lives with flight ops — this sim is for load sequencing only.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
