import { useEffect, useMemo, useRef, useState } from 'react';
import { geoInterpolate, geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import type { Feature, FeatureCollection } from 'geojson';
import countriesUrl from 'world-atlas/countries-110m.json?url';
import { t } from '@/lib/i18n';
import type { LiveFlight, Shipment, Station } from '@/types/domain';

/* World-atlas id for Saudi Arabia (ISO 3166-1 numeric). */
const SAUDI_ID = '682';
const PLANE_PATH = 'M0,-9 L2,-3 8,1 8,3 2,2 2,6 4,8 4,9 0,8 -4,9 -4,8 -2,6 -2,2 -8,3 -8,1 -2,-3 Z';
const POPUP_W = 288;

interface SimState {
  progress: number;
  telemetry: LiveFlight['telemetry'];
}

interface LiveMapProps {
  flights: LiveFlight[];
  stations: Station[];
  /** Only the viewer's own shipments — the popup shows what the flight is carrying. */
  shipments: Shipment[];
  selected: string | null;
  onSelect: (flightNumber: string | null) => void;
}

export function LiveMap({ flights, stations, shipments, selected, onSelect }: LiveMapProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const planeRefs = useRef(new Map<string, SVGGElement>());
  const iconRefs = useRef(new Map<string, SVGPathElement>());
  const simRef = useRef<Map<string, SimState> | null>(null);
  if (!simRef.current) {
    simRef.current = new Map(
      flights.map((f) => [f.flightNumber, { progress: f.progress, telemetry: { ...f.telemetry } }]),
    );
  }
  const sim = simRef.current;

  const [world, setWorld] = useState<FeatureCollection | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [, setTick] = useState(0); // popup content refresh

  /* World geometry is bundled as an asset (world-atlas) and fetched once. */
  useEffect(() => {
    let cancelled = false;
    fetch(countriesUrl)
      .then((r) => r.json())
      .then((topo: Topology) => {
        if (!cancelled) setWorld(feature(topo, topo.objects.countries) as FeatureCollection);
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, []);

  const saudi = useMemo<Feature | null>(
    () => world?.features.find((f) => f.id === SAUDI_ID) ?? null,
    [world],
  );
  const projection = useMemo(() => {
    if (!saudi || !size) return null;
    return geoMercator().fitExtent([[40, 30], [size.w - 40, size.h - 30]], saudi);
  }, [saudi, size]);
  const path = useMemo(() => (projection ? geoPath(projection) : null), [projection]);
  const stationByCode = useMemo(() => new Map(stations.map((s) => [s.code, s])), [stations]);

  const routeCoords = (f: LiveFlight): [[number, number], [number, number]] | null => {
    const a = stationByCode.get(f.origin)?.coordinates;
    const b = stationByCode.get(f.destination)?.coordinates;
    return a && b ? [a, b] : null;
  };

  const planeXY = (f: LiveFlight, progress: number): [number, number] | null => {
    const route = routeCoords(f);
    if (!route || !projection) return null;
    return projection(geoInterpolate(route[0], route[1])(progress)) ?? null;
  };

  /* Sim loop — imperative transforms only; React never re-renders per frame. */
  useEffect(() => {
    if (!projection) return;
    const position = (f: LiveFlight, progress: number) => {
      const route = routeCoords(f);
      const g = planeRefs.current.get(f.flightNumber);
      if (!route || !g) return;
      const interp = geoInterpolate(route[0], route[1]);
      const p = projection(interp(progress));
      const p2 = projection(interp(Math.min(progress + 0.01, 1)));
      if (!p || !p2) return;
      const ang = (Math.atan2(p2[1] - p[1], p2[0] - p[0]) * 180) / Math.PI + 90;
      g.setAttribute('transform', `translate(${p[0]},${p[1]})`);
      iconRefs.current.get(f.flightNumber)?.setAttribute('transform', `rotate(${ang})`);
    };
    const placePopup = () => {
      const wrap = wrapRef.current;
      const popup = popupRef.current;
      const f = flights.find((x) => x.flightNumber === selected);
      if (!wrap || !popup || !f) return;
      const p = planeXY(f, sim.get(f.flightNumber)?.progress ?? 0);
      if (!p) return;
      popup.style.left = `${Math.max(10, Math.min(wrap.clientWidth - POPUP_W - 10, p[0] + 20))}px`;
      popup.style.top = `${Math.max(10, Math.min(wrap.clientHeight - popup.offsetHeight - 10, p[1] - 40))}px`;
    };
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      for (const f of flights) {
        const s = sim.get(f.flightNumber);
        if (!s) continue;
        s.progress += dt / f.durationSec;
        if (s.progress > 1) s.progress = 0;
        position(f, s.progress);
      }
      if (selected) placePopup();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projection, flights, selected]);

  /* Telemetry drift — the demo stand-in for the live stream. TODO(api). */
  useEffect(() => {
    const id = setInterval(() => {
      for (const s of sim.values()) {
        s.telemetry.tempC += (Math.random() - 0.5) * 0.2;
        s.telemetry.humidityPct = Math.max(20, Math.min(70, s.telemetry.humidityPct + (Math.random() - 0.5) * 1.2));
        s.telemetry.vibrationG = Math.max(0.03, Math.min(0.3, s.telemetry.vibrationG + (Math.random() - 0.5) * 0.02));
        s.telemetry.cabinAltKft += (Math.random() - 0.5) * 0.05;
      }
      setTick((n) => n + 1);
    }, 2000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Faster refresh for % / ETA while a popup is open. */
  useEffect(() => {
    if (!selected) return;
    const id = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [selected]);

  const sel = flights.find((f) => f.flightNumber === selected) ?? null;
  const selSim = sel ? sim.get(sel.flightNumber) ?? null : null;
  const carrying = sel ? shipments.find((s) => s.flightNumber === sel.flightNumber) ?? null : null;
  const pct = selSim ? Math.round(selSim.progress * 100) : 0;
  const etaMin = sel && selSim ? Math.max(1, Math.round(((1 - selSim.progress) * sel.durationSec / 60) * 45)) : 0;

  return (
    <div ref={wrapRef} className="relative min-w-0 flex-1">
      {size && (
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox={`0 0 ${size.w} ${size.h}`}
          onClick={() => onSelect(null)}
        >
          {world && path && (
            <g>
              {world.features.map((f, i) => (
                <path
                  key={typeof f.id === 'string' || typeof f.id === 'number' ? f.id : i}
                  d={path(f) ?? undefined}
                  fill={f.id === SAUDI_ID ? 'var(--color-lavender-100)' : 'var(--color-lavender-50)'}
                  stroke={f.id === SAUDI_ID ? 'var(--color-primary-300)' : 'var(--color-lavender-200)'}
                  strokeWidth={f.id === SAUDI_ID ? 1.4 : 1}
                />
              ))}
            </g>
          )}
          {path && (
            <g>
              {flights.map((f) => {
                const route = routeCoords(f);
                if (!route) return null;
                return (
                  <path
                    key={f.flightNumber}
                    d={path({ type: 'LineString', coordinates: route }) ?? undefined}
                    fill="none"
                    stroke="var(--color-accent-300)"
                    strokeWidth={1.5}
                    strokeDasharray="5 5"
                  />
                );
              })}
            </g>
          )}
          {projection && (
            <g>
              {stations.map((s) => {
                const p = projection(s.coordinates);
                if (!p) return null;
                return (
                  <g key={s.code} transform={`translate(${p[0]},${p[1]})`}>
                    <circle r={4.5} fill="var(--color-primary)" stroke="#fff" strokeWidth={1.5} />
                    <text
                      x={8}
                      y={4}
                      className="font-mono"
                      style={{ font: "600 10px 'IBM Plex Mono', monospace", letterSpacing: '0.06em' }}
                      fill="var(--color-primary)"
                    >
                      {s.name}
                    </text>
                  </g>
                );
              })}
            </g>
          )}
          {projection && (
            <g>
              {flights.map((f) => {
                const s = sim.get(f.flightNumber);
                const p = planeXY(f, s?.progress ?? 0);
                return (
                  <g
                    key={f.flightNumber}
                    ref={(el) => {
                      if (el) planeRefs.current.set(f.flightNumber, el);
                      else planeRefs.current.delete(f.flightNumber);
                    }}
                    className="cursor-pointer"
                    transform={p ? `translate(${p[0]},${p[1]})` : undefined}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(f.flightNumber);
                    }}
                  >
                    <circle r={14} fill="transparent" />
                    <circle className="plane-ping" r={7} fill="none" stroke="var(--color-accent)" strokeWidth={1.5} />
                    <path
                      d={PLANE_PATH}
                      ref={(el) => {
                        if (el) iconRefs.current.set(f.flightNumber, el);
                        else iconRefs.current.delete(f.flightNumber);
                      }}
                      fill="var(--color-accent)"
                      stroke="#fff"
                      strokeWidth={1}
                    />
                    <text
                      y={-14}
                      textAnchor="middle"
                      style={{ font: "600 10px 'IBM Plex Mono', monospace" }}
                      fill="var(--color-accent)"
                    >
                      {f.flightNumber}
                    </text>
                  </g>
                );
              })}
            </g>
          )}
        </svg>
      )}

      {sel && selSim && (
        <div
          ref={popupRef}
          className="absolute z-[5] w-[288px] rounded-[14px] border border-mist-200 bg-white px-[18px] py-4 shadow-pop"
        >
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-sm font-semibold text-accent">{sel.flightNumber}</span>
            <span className="text-[11px] text-mist-500">
              {stationByCode.get(sel.origin)?.name} → {stationByCode.get(sel.destination)?.name}
            </span>
            <div className="flex-1" />
            <span className="font-mono text-[10px] text-mist-400">{sel.registration}</span>
          </div>
          <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-mist-100">
            <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-1.5 flex justify-between text-[10.5px] text-mist-500">
            <span>{pct}% of route</span>
            <span>ETA ~{etaMin} min</span>
          </div>
          <div className="mt-3.5 text-[10px] uppercase tracking-wider text-mist-500">{t('tracking.cabinConditions')}</div>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            <TelemetryCell label="Temperature" value={selSim.telemetry.tempC.toFixed(1)} unit="°C" />
            <TelemetryCell label="Humidity" value={String(Math.round(selSim.telemetry.humidityPct))} unit="%" />
            <TelemetryCell label="Cabin alt" value={selSim.telemetry.cabinAltKft.toFixed(1)} unit="k ft" />
            <TelemetryCell label="Vibration" value={selSim.telemetry.vibrationG.toFixed(2)} unit="g" />
          </div>
          {carrying && (
            <div className="mt-3 border-t border-mist-100 pt-2.5 text-[11.5px] text-mist-500">
              Carrying <span className="font-mono font-semibold text-primary">{carrying.reference}</span>
              {' · '}{carrying.pieces.length || '—'} pieces · {carrying.actualKg ?? '—'} kg
            </div>
          )}
        </div>
      )}

      <div className="absolute bottom-3.5 left-4 flex items-center gap-4 rounded-[10px] border border-mist-200 bg-white/90 px-3 py-2 text-[11px] text-mist-500">
        <span>
          <span className="mr-1.5 inline-block size-2 rounded-full bg-accent align-baseline" />
          {t('tracking.legendAircraft')}
        </span>
        <span>
          <span className="mr-1.5 inline-block size-2 rounded-full bg-primary align-baseline" />
          {t('tracking.legendStation')}
        </span>
      </div>
    </div>
  );
}

function TelemetryCell({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="rounded-lg bg-mist-50 px-2.5 py-2">
      <div className="text-[10px] uppercase tracking-wider text-mist-500">{label}</div>
      <div className="tnum mt-0.5 font-mono text-[15px] font-semibold text-ink">
        {value} <small className="text-[10px] font-normal text-mist-400">{unit}</small>
      </div>
    </div>
  );
}
