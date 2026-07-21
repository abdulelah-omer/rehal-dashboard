import { useCallback, useMemo } from 'react';
import { AgGridReact } from 'ag-grid-react';
import {
  AllCommunityModule,
  ModuleRegistry,
  themeQuartz,
  type CellClickedEvent,
  type CellValueChangedEvent,
  type ColDef,
  type ICellRendererParams,
  type IsFullWidthRowParams,
  type ModelUpdatedEvent,
  type RowHeightParams,
} from 'ag-grid-community';
import { StatusEditor } from '@/features/board/StatusEditor';
import { kg, localTime, relative } from '@/lib/format';
import { canEditField } from '@/lib/status';
import { useAuth } from '@/contexts/AuthContext';
import type { Shipment, StatusCode } from '@/types/domain';

ModuleRegistry.registerModules([AllCommunityModule]);

/** Board rows: shipment rows + synthetic full-width detail rows for expanded shipments. */
export type BoardRow = Shipment | { __detail: Shipment };

export function isDetailRow(row: BoardRow): row is { __detail: Shipment } {
  return '__detail' in row;
}

/** Grid theme mapped to the Rehal tokens (src/index.css). */
const rehalTheme = themeQuartz.withParams({
  fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
  fontSize: 12.5,
  headerFontSize: 10.5,
  headerFontWeight: 600,
  headerTextColor: '#9c9bb0',
  headerBackgroundColor: '#f7f7fa',
  headerHeight: 34,
  rowHeight: 36,
  borderColor: '#edecf2',
  rowHoverColor: '#f2f2fa',
  accentColor: '#70309a',
  focusShadow: { spread: 3, color: 'rgba(112, 48, 154, 0.15)' },
  cellHorizontalPadding: 10,
  wrapperBorder: false,
  wrapperBorderRadius: 0,
});

interface GridContext {
  onChangeStatus: (id: string, next: StatusCode, occurredAt: string) => void;
  onToggleExpand: (id: string) => void;
  onOpen: (reference: string) => void;
  /** Navigate to the shipment details page (/shipments/:ref). */
  onOpenPage: (reference: string) => void;
  expandedIds: ReadonlySet<string>;
}

interface ShipmentGridProps {
  rows: BoardRow[];
  quickFilter: string;
  context: GridContext;
  onEditField: (id: string, field: keyof Shipment, value: unknown) => void;
  onStats: (visible: number, chargeable: number) => void;
}

function StatusCell(params: ICellRendererParams<BoardRow>) {
  const row = params.data;
  if (!row || isDetailRow(row)) return null;
  const ctx = params.context as GridContext;
  return (
    <div className="flex h-full items-center">
      <StatusEditor shipment={row} onChange={(next, at) => ctx.onChangeStatus(row.id, next, at)} />
    </div>
  );
}

function ReferenceCell(params: ICellRendererParams<BoardRow>) {
  const row = params.data;
  if (!row || isDetailRow(row)) return null;
  const ctx = params.context as GridContext;
  const expanded = ctx.expandedIds.has(row.id);
  return (
    <span className="flex h-full items-center gap-1.5">
      <span className={`text-[9px] text-mist-400 transition-transform ${expanded ? 'rotate-90' : ''}`}>▶</span>
      <span className="font-mono text-xs font-medium text-primary">{row.reference}</span>
    </span>
  );
}

/** Details-page icon — the ONLY row affordance that leaves the board.
    Row click stays reserved for expand/collapse and inline editing. */
function OpenCell(params: ICellRendererParams<BoardRow>) {
  const row = params.data;
  if (!row || isDetailRow(row)) return null;
  const ctx = params.context as GridContext;
  return (
    <div className="flex h-full items-center justify-center">
      <button
        title={`Open ${row.reference}`}
        onClick={(e) => {
          e.stopPropagation();
          ctx.onOpenPage(row.reference);
        }}
        className="flex size-6 cursor-pointer items-center justify-center rounded-md border border-mist-200 bg-white text-[12px] text-mist-500 hover:border-primary-200 hover:text-primary"
      >
        ⤢
      </button>
    </div>
  );
}

/** Full-width expansion panel: pieces breakdown + shortcuts. */
function DetailPanel(params: ICellRendererParams<BoardRow>) {
  const row = params.data;
  if (!row || !isDetailRow(row)) return null;
  const s = row.__detail;
  const ctx = params.context as GridContext;
  const volumetric = s.pieces.reduce((sum, p) => sum + (p.lengthCm * p.widthCm * p.heightCm) / 6000, 0);

  return (
    <div className="flex h-full gap-6 overflow-hidden border-l-[3px] border-accent bg-primary-50/60 px-6 py-3 text-xs">
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-semibold tracking-wider text-mist-400">PIECES</div>
        {s.pieces.length ? (
          <table className="tnum mt-1.5 border-collapse">
            <tbody>
              {s.pieces.slice(0, 4).map((p) => (
                <tr key={p.pieceNumber}>
                  <td className="pr-3 text-mist-400">#{p.pieceNumber}</td>
                  <td className="pr-4 font-mono">{p.lengthCm} × {p.widthCm} × {p.heightCm} cm</td>
                  <td className="text-right">{kg(p.weightKg)} kg</td>
                </tr>
              ))}
              {s.pieces.length > 4 && (
                <tr><td colSpan={3} className="pt-0.5 text-mist-400">+ {s.pieces.length - 4} more pieces…</td></tr>
              )}
            </tbody>
          </table>
        ) : (
          <div className="mt-1.5 text-mist-400">No pieces recorded yet.</div>
        )}
      </div>
      <div className="w-[220px] flex-none">
        <div className="text-[10px] font-semibold tracking-wider text-mist-400">WEIGHT</div>
        <div className="tnum mt-1.5 leading-relaxed text-mist-500">
          Actual <b className="text-ink">{kg(s.actualKg)}</b><br />
          Volumetric <b className="text-ink">{kg(s.pieces.length ? volumetric : null)}</b><br />
          Chargeable <b className="text-primary">{kg(s.chargeableKg)} kg</b>
        </div>
      </div>
      <div className="w-[200px] flex-none">
        <div className="text-[10px] font-semibold tracking-wider text-mist-400">DETAILS</div>
        <div className="mt-1.5 leading-relaxed text-mist-500">
          {s.scheduledDeparture ? <>Flight <span className="font-mono text-ink">{s.flightNumber}</span> · {localTime(s.scheduledDeparture)} AST<br /></> : null}
          AWB <span className="font-mono text-ink">{s.awbNumber ?? 'not issued'}</span>
        </div>
        <div className="mt-2 flex gap-1.5">
          <button
            onClick={() => ctx.onOpen(s.reference)}
            className="cursor-pointer rounded-md border border-primary-200 bg-white px-2.5 py-1 text-[11px] font-medium text-primary hover:bg-primary-50"
          >
            Open drawer ⤢
          </button>
          <button
            onClick={() => ctx.onOpenPage(s.reference)}
            className="cursor-pointer rounded-md border border-primary-200 bg-white px-2.5 py-1 text-[11px] font-medium text-primary hover:bg-primary-50"
          >
            Details page →
          </button>
        </div>
      </div>
    </div>
  );
}

export function ShipmentGrid({ rows, quickFilter, context, onEditField, onStats }: ShipmentGridProps) {
  const { user } = useAuth();
  const role = user?.role ?? 'client_viewer';

  const columnDefs = useMemo<ColDef<BoardRow>[]>(() => [
    { field: 'reference' as never, headerName: 'REFERENCE', pinned: 'left', width: 170, cellRenderer: ReferenceCell },
    { field: 'status' as never, headerName: 'STATUS', width: 130, sortable: false, cellRenderer: StatusCell },
    { field: 'clientName' as never, headerName: 'CLIENT', flex: 1, minWidth: 180 },
    {
      headerName: 'LANE', width: 120, cellClass: 'font-mono text-[11.5px]',
      valueGetter: (p) => (p.data && !isDetailRow(p.data) ? `${p.data.origin} → ${p.data.destination}` : ''),
    },
    {
      headerName: 'PCS', width: 70, type: 'rightAligned', cellClass: 'tnum',
      valueGetter: (p) => (p.data && !isDetailRow(p.data) ? p.data.pieces.length || null : null),
      valueFormatter: (p) => (p.value == null ? '—' : String(p.value)),
    },
    { field: 'actualKg' as never, headerName: 'ACTUAL KG', width: 100, type: 'rightAligned', cellClass: 'tnum', valueFormatter: (p) => kg(p.value) },
    { field: 'chargeableKg' as never, headerName: 'CHG KG', width: 95, type: 'rightAligned', cellClass: 'tnum font-semibold', valueFormatter: (p) => kg(p.value) },
    {
      field: 'flightNumber' as never, headerName: 'FLIGHT', width: 100, cellClass: 'font-mono text-[11.5px]',
      valueFormatter: (p) => p.value ?? '—',
      /* The per-cell editability rule — role + shipment status decide, server revalidates. */
      editable: (p) => !!p.data && !isDetailRow(p.data) && canEditField(role, 'flightNumber', p.data.status),
    },
    {
      field: 'scheduledDeparture' as never, headerName: 'STD · LOCAL', width: 110,
      valueFormatter: (p) => (p.value ? `${localTime(p.value)} AST` : '—'),
    },
    { field: 'awbNumber' as never, headerName: 'AWB', width: 130, cellClass: 'font-mono text-[11.5px]', valueFormatter: (p) => p.value ?? '—' },
    { field: 'updatedAt' as never, headerName: 'UPDATED', width: 95, cellClass: 'text-mist-400', valueFormatter: (p) => relative(p.value) },
    { colId: 'open', headerName: '', width: 48, sortable: false, resizable: false, pinned: 'right', cellRenderer: OpenCell },
  ], [role]);

  const onCellClicked = useCallback((e: CellClickedEvent<BoardRow>) => {
    if (!e.data || isDetailRow(e.data)) return;
    if (e.colDef.field === 'status' || e.colDef.field === 'flightNumber' || e.colDef.colId === 'open') return;
    (e.context as GridContext).onToggleExpand(e.data.id);
  }, []);

  const onCellValueChanged = useCallback((e: CellValueChangedEvent<BoardRow>) => {
    if (e.data && !isDetailRow(e.data) && e.colDef.field) {
      onEditField(e.data.id, e.colDef.field as keyof Shipment, e.newValue);
    }
  }, [onEditField]);

  const onModelUpdated = useCallback((e: ModelUpdatedEvent<BoardRow>) => {
    let chargeable = 0;
    let visible = 0;
    e.api.forEachNodeAfterFilter((node) => {
      if (!node.data || isDetailRow(node.data)) return;
      visible += 1;
      chargeable += node.data.chargeableKg ?? 0;
    });
    onStats(visible, chargeable);
  }, [onStats]);

  return (
    <div className="h-full">
      <AgGridReact<BoardRow>
        theme={rehalTheme}
        rowData={rows}
        columnDefs={columnDefs}
        getRowId={(p) => (isDetailRow(p.data) ? `${p.data.__detail.id}-detail` : p.data.id)}
        quickFilterText={quickFilter}
        context={context}
        isFullWidthRow={(p: IsFullWidthRowParams<BoardRow>) => isDetailRow(p.rowNode.data as BoardRow)}
        fullWidthCellRenderer={DetailPanel}
        getRowHeight={(p: RowHeightParams<BoardRow>) =>
          p.data && isDetailRow(p.data)
            ? Math.max(132, Math.min(172, 64 + Math.min(p.data.__detail.pieces.length, 4) * 20 + (p.data.__detail.pieces.length > 4 ? 20 : 0)))
            : 36
        }
        rowClassRules={{ 'row-void': (p) => !!p.data && !isDetailRow(p.data) && p.data.status === 'VOID' }}
        onCellClicked={onCellClicked}
        onCellValueChanged={onCellValueChanged}
        onModelUpdated={onModelUpdated}
        defaultColDef={{ sortable: true, resizable: true, suppressMovable: true }}
        overlayNoRowsTemplate="<span style='color:#9c9bb0;font-size:13px'>No shipments match — clear filters</span>"
      />
    </div>
  );
}
