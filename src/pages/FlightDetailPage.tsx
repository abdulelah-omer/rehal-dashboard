import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/PageHeader';
import { CapacityBar } from '@/components/CapacityBar';
import { StatusChip } from '@/components/StatusChip';
import { FanOutModal } from '@/features/flights/FanOutModal';
import { DEMO_FLIGHTS, DEMO_SHIPMENTS, DEMO_STATIONS } from '@/lib/static-data';
import { kg, localTime } from '@/lib/format';
import type { Flight, FlightStatus } from '@/types/domain';

const FLIGHT_CHIP: Record<FlightStatus, string> = {
  scheduled: 'text-mist-500 bg-mist-100',
  boarding: 'text-sky-800 bg-sky-100',
  departed: 'text-accent-800 bg-accent-100',
  arrived: 'text-teal-800 bg-teal-50',
  cancelled: 'text-err bg-err-soft',
};

function StatCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-mist-200 bg-white p-4 shadow-card">
      <div className="text-[10.5px] font-semibold tracking-wider text-mist-400">{title}</div>
      <div className="mt-2 text-[12.5px] leading-relaxed">{children}</div>
    </div>
  );
}

export function FlightDetailPage() {
  const { flightNumber } = useParams();
  // TODO(api): apiGet<Flight>(`/flights/${flightNumber}`) with embedded manifest
  const [flight, setFlight] = useState<Flight | null>(
    DEMO_FLIGHTS.find((f) => f.flightNumber === flightNumber) ?? null,
  );
  const [confirming, setConfirming] = useState(false);

  if (!flight) {
    return (
      <div className="p-10 text-center text-sm text-mist-400">
        Flight <span className="font-mono">{flightNumber}</span> not found. <Link to="/flights" className="text-primary underline">Back to flights</Link>
      </div>
    );
  }

  const manifest = DEMO_SHIPMENTS.filter((s) => flight.shipmentIds.includes(s.id));
  const totalActual = manifest.reduce((sum, s) => sum + (s.actualKg ?? 0), 0);
  const totalChg = manifest.reduce((sum, s) => sum + (s.chargeableKg ?? 0), 0);
  const stationName = (code: string) => DEMO_STATIONS.find((s) => s.code === code)?.name ?? code;

  return (
    <div className="min-h-screen bg-[#fbfbfd]">
      <PageHeader title="Flight">
        <span className="font-mono text-[13px] font-semibold text-primary">{flight.flightNumber}</span>
        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${FLIGHT_CHIP[flight.status]}`}>{flight.status.toUpperCase()}</span>
        <div className="flex-1" />
        {(flight.status === 'scheduled' || flight.status === 'boarding') && (
          <Link
            to={`/flights/${flight.flightNumber}/load`}
            className="rounded-lg border-0 bg-accent px-3.5 py-1.5 text-[12.5px] font-semibold text-white no-underline hover:bg-accent-800"
          >
            ⚖ Load plan
          </Link>
        )}
        {flight.status === 'boarding' && (
          <button
            onClick={() => setConfirming(true)}
            className="cursor-pointer rounded-lg border-0 bg-primary px-3.5 py-1.5 text-[12.5px] font-semibold text-white hover:bg-primary-800"
          >
            Mark departed…
          </button>
        )}
        <Link to="/flights" className="text-xs font-medium text-mist-500 no-underline hover:text-primary">‹ Flights</Link>
      </PageHeader>

      <div className="mx-auto max-w-[1060px] p-5">
        <div className="grid grid-cols-3 gap-4">
          <StatCard title="ROUTE">
            <div className="font-mono text-[15px] font-semibold text-ink">
              {flight.origin} <span className="text-mist-300">→</span> {flight.destination}
            </div>
            <div className="text-[11px] text-mist-500">{stationName(flight.origin)} → {stationName(flight.destination)}</div>
            <div className="tnum mt-1.5 text-xs text-mist-500">
              STD <b className="text-ink">{localTime(flight.scheduledDeparture)} AST</b>
              {' · '}ATD {flight.actualDeparture ? <b className="text-ink">{localTime(flight.actualDeparture)} AST</b> : '—'}
            </div>
          </StatCard>
          <StatCard title="AIRCRAFT">
            <div className="font-semibold">{flight.aircraftModel}</div>
            <div className="font-mono text-xs text-mist-500">{flight.registration}</div>
            <div className="mt-1.5 text-xs text-mist-500">Max payload <b className="tnum text-ink">{kg(flight.capacityKg)} kg</b></div>
          </StatCard>
          <StatCard title="LOAD">
            <CapacityBar booked={flight.bookedKg} capacity={flight.capacityKg} />
            <div className="mt-1.5 text-xs text-mist-500">{manifest.length} shipments on the manifest</div>
          </StatCard>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-mist-200 bg-white shadow-card">
          <div className="border-b border-mist-200 bg-mist-50 px-4 py-2.5 text-[10.5px] font-semibold tracking-wider text-mist-400">
            MANIFEST — SHIPMENTS ABOARD
          </div>
          <table className="tnum w-full border-collapse text-[12.5px]">
            <thead>
              <tr className="text-left text-[10.5px] font-semibold tracking-wider text-mist-400">
                <th className="border-b border-mist-200 py-2 pl-4 pr-2.5 font-semibold">REFERENCE</th>
                <th className="border-b border-mist-200 px-2.5 py-2 font-semibold">CLIENT</th>
                <th className="border-b border-mist-200 px-2.5 py-2 font-semibold">STATUS</th>
                <th className="border-b border-mist-200 px-2.5 py-2 text-right font-semibold">PCS</th>
                <th className="border-b border-mist-200 px-2.5 py-2 text-right font-semibold">ACTUAL KG</th>
                <th className="border-b border-mist-200 px-2.5 py-2 text-right font-semibold">CHG KG</th>
                <th className="border-b border-mist-200 px-2.5 py-2 font-semibold">AWB</th>
                <th className="border-b border-mist-200 py-2 pl-2.5 pr-4 font-semibold">PO</th>
              </tr>
            </thead>
            <tbody>
              {manifest.map((s) => (
                <tr key={s.id} className="border-b border-mist-100 hover:bg-primary-50/40">
                  <td className="py-2.5 pl-4 pr-2.5">
                    <Link to={`/shipments/${s.reference}`} className="font-mono text-xs font-medium text-primary no-underline hover:underline">{s.reference} ⤢</Link>
                  </td>
                  <td className="px-2.5 py-2.5">{s.clientName}</td>
                  <td className="px-2.5 py-2.5"><StatusChip code={s.status} /></td>
                  <td className="px-2.5 py-2.5 text-right">{s.pieces.length || '—'}</td>
                  <td className="px-2.5 py-2.5 text-right">{kg(s.actualKg)}</td>
                  <td className="px-2.5 py-2.5 text-right font-semibold">{kg(s.chargeableKg)}</td>
                  <td className="px-2.5 py-2.5 font-mono text-[11.5px]">{s.awbNumber ?? '—'}</td>
                  <td className="py-2.5 pl-2.5 pr-4 font-mono text-[11.5px]">{s.poNumber ?? '—'}</td>
                </tr>
              ))}
              {!manifest.length && (
                <tr><td colSpan={8} className="py-8 text-center text-sm text-mist-400">Nothing manifested yet.</td></tr>
              )}
            </tbody>
            {manifest.length > 0 && (
              <tfoot>
                <tr className="bg-mist-50 text-[12px] font-semibold">
                  <td colSpan={4} className="py-2 pl-4 text-mist-500">Totals</td>
                  <td className="px-2.5 py-2 text-right">{kg(totalActual)}</td>
                  <td className="px-2.5 py-2 text-right text-primary">{kg(totalChg)}</td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {confirming && (
        <FanOutModal
          flight={flight}
          shipments={manifest}
          onClose={() => setConfirming(false)}
          onConfirm={() => {
            // TODO(api): POST /flights/:id/depart { actualTime } → server fans out DEP.
            setFlight((f) => (f ? { ...f, status: 'departed', actualDeparture: new Date().toISOString() } : f));
            setConfirming(false);
          }}
        />
      )}
    </div>
  );
}
