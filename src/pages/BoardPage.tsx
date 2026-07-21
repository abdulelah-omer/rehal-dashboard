import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/PageHeader';
import { ShipmentGrid, type BoardRow } from '@/features/board/ShipmentGrid';
import { ShipmentDrawer } from '@/features/board/ShipmentDrawer';
import { DEMO_SHIPMENTS } from '@/lib/static-data';
import { kg } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { Shipment, StatusCode } from '@/types/domain';

export function BoardPage() {
  const navigate = useNavigate();
  // TODO(api): replace with apiGet<Shipment[]>('/shipments') + SSE patches.
  const [shipments, setShipments] = useState<Shipment[]>(DEMO_SHIPMENTS);
  const [query, setQuery] = useState('');
  const [openRef, setOpenRef] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set());
  const [stats, setStats] = useState({ visible: DEMO_SHIPMENTS.length, chargeable: 0 });

  const open = shipments.find((s) => s.reference === openRef) ?? null;

  /* Shipment rows + a synthetic detail row after each expanded one. */
  const rows = useMemo<BoardRow[]>(
    () => shipments.flatMap((s) => (expandedIds.has(s.id) ? [s, { __detail: s }] : [s])),
    [shipments, expandedIds],
  );

  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const changeStatus = useCallback((id: string, next: StatusCode) => {
    // TODO(api): apiPatch(`/shipments/${id}`, { field: 'status', value: next, occurredAt, version }) → 409 handling.
    setShipments((rows) => rows.map((r) => (r.id === id ? { ...r, status: next, updatedAt: new Date().toISOString(), version: r.version + 1 } : r)));
  }, []);

  const editField = useCallback((id: string, field: keyof Shipment, value: unknown) => {
    // TODO(api): apiPatch(`/shipments/${id}`, { field, value, version }) → 409/422 cell states.
    setShipments((rows) => rows.map((r) => (r.id === id ? { ...r, [field]: value, updatedAt: new Date().toISOString(), version: r.version + 1 } : r)));
  }, []);

  const onStats = useCallback((visible: number, chargeable: number) => setStats({ visible, chargeable }), []);

  const context = useMemo(
    () => ({
      onChangeStatus: changeStatus,
      onToggleExpand: toggleExpand,
      onOpen: setOpenRef,
      onOpenPage: (reference: string) => navigate(`/shipments/${reference}`),
      expandedIds,
    }),
    [changeStatus, toggleExpand, expandedIds, navigate],
  );

  return (
    <div className="flex h-screen flex-col">
      <PageHeader title={t('board.title')}>
        <span className="rounded-full bg-lavender-50 px-2.5 py-0.5 text-[11px] font-medium text-mist-500">{shipments.length} shipments</span>
      </PageHeader>
      <div className="flex items-center gap-2 border-b border-mist-200 bg-white px-5 py-2.5 text-[13px]">
        <div className="flex w-[260px] items-center gap-2 rounded-lg border border-mist-200 bg-mist-50 px-3 py-1.5 text-mist-400 focus-within:border-accent focus-within:bg-white">
          ⌕
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ref, AWB, client…"
            className="w-full border-0 bg-transparent text-[13px] text-ink outline-none"
          />
        </div>
        {['Status', 'Client', 'Lane', 'Departure'].map((f) => (
          <button key={f} className="cursor-pointer rounded-lg border border-mist-200 bg-white px-3 py-1.5 text-ink-700 hover:bg-mist-50">{f} ▾</button>
        ))}
        <div className="h-5 w-px bg-mist-200" />
        <button className="cursor-pointer rounded-lg border-0 bg-transparent px-2 py-1.5 font-medium text-primary">☆ Today's departures ▾</button>
      </div>
      <div className="min-h-0 flex-1">
        <ShipmentGrid rows={rows} quickFilter={query} context={context} onEditField={editField} onStats={onStats} />
      </div>
      <div className="flex items-center gap-3.5 border-t border-mist-200 bg-white px-5 py-2 text-[11.5px] text-mist-400">
        Showing {stats.visible} of {shipments.length}
        <div className="flex-1" />
        <span>Σ chargeable <b className="tnum text-ink">{kg(stats.chargeable)} kg</b></span>
        <span>{t('board.footerNote')}</span>
      </div>
      {open && <ShipmentDrawer shipment={open} onClose={() => setOpenRef(null)} />}
    </div>
  );
}
