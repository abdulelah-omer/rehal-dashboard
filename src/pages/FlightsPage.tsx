import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/PageHeader';
import { CapacityBar } from '@/components/CapacityBar';
import { FanOutModal } from '@/features/flights/FanOutModal';
import { DEMO_FLIGHTS, DEMO_SHIPMENTS } from '@/lib/static-data';
import { localTime } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { Flight, FlightStatus } from '@/types/domain';

const FLIGHT_CHIP: Record<FlightStatus, string> = {
  scheduled: 'text-mist-500 bg-mist-100',
  boarding: 'text-sky-800 bg-sky-100',
  departed: 'text-accent-800 bg-accent-100',
  arrived: 'text-teal-800 bg-teal-50',
  cancelled: 'text-err bg-err-soft',
};

export function FlightsPage() {
  // TODO(api): apiGet<Flight[]>('/flights?date=today')
  const [flights, setFlights] = useState(DEMO_FLIGHTS);
  const [confirming, setConfirming] = useState<Flight | null>(null);

  return (
    <div>
      <PageHeader title={t('flights.title')}>
        <span className="rounded-full bg-lavender-50 px-2.5 py-0.5 text-[11px] font-medium text-mist-500">Today · 19 Jul</span>
      </PageHeader>
      <table className="tnum w-full border-collapse text-[12.5px]">
        <thead>
          <tr className="bg-mist-50 text-left text-[10.5px] font-semibold tracking-wider text-mist-400">
            <th className="border-b border-mist-200 py-2 pl-5 pr-2.5 font-semibold">FLIGHT</th>
            <th className="border-b border-mist-200 px-2.5 py-2 font-semibold">AIRCRAFT</th>
            <th className="border-b border-mist-200 px-2.5 py-2 font-semibold">LANE</th>
            <th className="border-b border-mist-200 px-2.5 py-2 font-semibold">STD / ATD</th>
            <th className="border-b border-mist-200 px-2.5 py-2 font-semibold">STATUS</th>
            <th className="border-b border-mist-200 px-2.5 py-2 text-right font-semibold">SHPTS</th>
            <th className="w-[280px] border-b border-mist-200 py-2 pl-2.5 pr-2.5 font-semibold">LOAD / CAPACITY</th>
            <th className="border-b border-mist-200 py-2 pl-2.5 pr-5 font-semibold"> </th>
          </tr>
        </thead>
        <tbody>
          {flights.map((f) => (
            <tr key={f.id} className="border-b border-mist-100 hover:bg-primary-50/40">
              <td className="py-2.5 pl-5 pr-2.5 font-mono text-[12.5px] font-semibold">
                <Link to={`/flights/${f.flightNumber}`} className="text-primary no-underline hover:underline">{f.flightNumber}</Link>
              </td>
              <td className="px-2.5 py-2.5">{f.aircraftModel} · <span className="font-mono text-[11.5px]">{f.registration}</span></td>
              <td className="px-2.5 py-2.5 font-mono text-[11.5px]">{f.origin} → {f.destination}</td>
              <td className="px-2.5 py-2.5">
                {localTime(f.scheduledDeparture)} / {f.actualDeparture ? <b>{localTime(f.actualDeparture)}</b> : '—'}
              </td>
              <td className="px-2.5 py-2.5">
                <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${FLIGHT_CHIP[f.status]}`}>{f.status.toUpperCase()}</span>
                {f.status === 'boarding' && (
                  <button onClick={() => setConfirming(f)} className="ml-2 cursor-pointer rounded-md border border-primary-200 bg-white px-2 py-0.5 text-[11px] font-medium text-primary hover:bg-primary-50">
                    Mark departed…
                  </button>
                )}
              </td>
              <td className="px-2.5 py-2.5 text-right">{f.shipmentIds.length}</td>
              <td className="py-2.5 pl-2.5 pr-2.5"><CapacityBar booked={f.bookedKg} capacity={f.capacityKg} /></td>
              <td className="whitespace-nowrap py-2.5 pl-2.5 pr-5">
                <Link to={`/flights/${f.flightNumber}`} className="mr-2 text-[11.5px] font-medium text-primary no-underline hover:underline">Details ⤢</Link>
                {(f.status === 'scheduled' || f.status === 'boarding') && (
                  <Link to={`/flights/${f.flightNumber}/load`} className="text-[11.5px] font-medium text-accent no-underline hover:underline">Load plan</Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {confirming && (
        <FanOutModal
          flight={confirming}
          shipments={DEMO_SHIPMENTS.filter((s) => confirming.shipmentIds.includes(s.id))}
          onClose={() => setConfirming(null)}
          onConfirm={() => {
            // TODO(api): POST /flights/:id/depart { actualTime } → server fans out DEP.
            setFlights((rows) => rows.map((r) => (r.id === confirming.id ? { ...r, status: 'departed' as const, actualDeparture: new Date().toISOString() } : r)));
            setConfirming(null);
          }}
        />
      )}
    </div>
  );
}
