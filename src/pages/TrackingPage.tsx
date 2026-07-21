import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { StatusChip } from '@/components/StatusChip';
import { LiveMap } from '@/features/tracking/LiveMap';
import { DEMO_LIVE_FLIGHTS, DEMO_SHIPMENTS, DEMO_STATIONS } from '@/lib/static-data';
import { CLIENT_STATUS_LABEL } from '@/lib/status';
import { kg, localTime } from '@/lib/format';
import { t } from '@/lib/i18n';
import lockup from '@/assets/rehal-lockup.png';
import type { Shipment } from '@/types/domain';

function ShipmentCard({ s, active, onTrack, showClient }: { s: Shipment; active: boolean; onTrack: (() => void) | null; showClient: boolean }) {
  return (
    <div
      className={`mt-3 rounded-xl border bg-white px-4 py-3.5 ${
        active ? 'border-accent shadow-[0_0_0_3px_var(--color-accent-100)]' : 'border-mist-200'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="font-mono text-[13px] font-semibold text-primary">{s.reference}</span>
        <StatusChip code={s.status} label={CLIENT_STATUS_LABEL[s.status]} />
      </div>
      {showClient && <div className="mt-1 text-xs font-medium text-mist-700">{s.clientName}</div>}
      <div className="mt-1.5 text-xs text-mist-500">
        {s.pieces.length || '—'} pieces · {kg(s.actualKg)} kg
        {s.poNumber && <> · PO <span className="font-mono">{s.poNumber}</span></>}
      </div>
      {s.flightNumber && (
        <div className="mt-0.5 text-xs text-mist-500">
          Flight <span className="font-mono">{s.flightNumber}</span>
          {s.scheduledDeparture && <> · departs <b className="font-medium text-ink">{localTime(s.scheduledDeparture)} AST</b></>}
        </div>
      )}
      {onTrack && (
        <button
          onClick={onTrack}
          className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-primary px-3.5 py-[7px] text-xs font-semibold text-white hover:bg-primary-800"
        >
          {t('tracking.trackLive')}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      )}
    </div>
  );
}

export function TrackingPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>(null);

  /* client_viewer sees only their org; staff (admin) sees every client. */
  const isClient = user?.role === 'client_viewer';
  // TODO(api): GET /tracking/shipments — scoped server-side by role/org.
  const visible = DEMO_SHIPMENTS.filter(
    (s) => (isClient ? s.clientName === user?.orgName : true) && s.status !== 'VOID',
  );
  const liveFlightNumbers = new Set(DEMO_LIVE_FLIGHTS.map((f) => f.flightNumber));

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-lavender-50">
      <header className="flex flex-none items-center gap-3 border-b border-mist-200 bg-white px-6 py-3">
        {!isClient && (
          <Link to="/" className="mr-1 text-xs font-medium text-mist-500 no-underline hover:text-primary">
            ‹ {t('nav.board')}
          </Link>
        )}
        <img src={lockup} alt="Rehal Air Cargo" className="h-[26px]" />
        <span className="text-xs text-mist-300">|</span>
        <span className="text-[13px] font-semibold text-primary">{t('tracking.liveBadge')}</span>
        <div className="flex-1" />
        <span className="text-xs text-mist-500">
          {isClient ? `${user?.orgName} · tracking portal` : 'All clients · live view'}
        </span>
        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="flex size-[30px] cursor-pointer items-center justify-center rounded-full border-0 bg-accent text-[11px] font-semibold text-white"
          title="Sign out"
        >
          {user?.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}
        </button>
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className="w-[352px] flex-none overflow-y-auto border-r border-mist-200 bg-white p-5">
          <div className="text-base font-semibold text-ink">{t('tracking.title')}</div>
          <div className="mt-0.5 text-xs text-mist-500">{t('tracking.subtitle')}</div>
          {visible.length ? (
            visible.map((s) => (
              <ShipmentCard
                key={s.id}
                s={s}
                showClient={!isClient}
                active={selected !== null && s.flightNumber === selected}
                onTrack={
                  s.flightNumber && liveFlightNumbers.has(s.flightNumber)
                    ? () => setSelected(s.flightNumber)
                    : null
                }
              />
            ))
          ) : (
            <div className="mt-10 text-center text-sm text-mist-400">{t('tracking.empty')}</div>
          )}
        </aside>
        <LiveMap
          flights={DEMO_LIVE_FLIGHTS}
          stations={DEMO_STATIONS}
          shipments={visible}
          selected={selected}
          onSelect={setSelected}
        />
      </div>
    </div>
  );
}
