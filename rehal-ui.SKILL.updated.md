---
name: rehal-ui
description: Rehal design tokens, component conventions, and screen patterns. Use when building or restyling any UI in rehal-dashboard — colors, typography, chips, tables, drawers, steppers, layout.
---

# Rehal UI conventions

## Tokens (src/index.css @theme — never hardcode hex)
- `primary` = brand indigo #262478 (scale 50–900). Primary buttons `bg-primary hover:bg-primary-800`.
- `accent` = purple #70309A — links, focus rings, live-update accents, codes emphasis.
- `mist` = cool grays for borders (`border-mist-200`), muted text (`text-mist-500`), surfaces (`bg-mist-50`).
- Status: `ok/ok-soft`, `warn/warn-soft`, `err/err-soft`. Semantic only.
- Shadows: `shadow-card`, `shadow-pop` (dropdowns/modals), `shadow-drawer`.

## Patterns
- Data tables: header row `bg-mist-50`, `text-[10.5px] font-semibold tracking-wider text-mist-400`
  uppercase; body `text-[12.5px]`; numeric columns right-aligned with `tnum`; row borders `border-mist-100`.
- Status chips: `<StatusChip>` only — never restyle inline. Client-facing labels via CLIENT_STATUS_LABEL.
- Cell editing grammar (from design handoff): read-only = flat text (no disabled styling);
  editable = border on hover only; conflict = err border + "«name» updated Xs ago"; validation
  errors stay in the cell until fixed.
- Drawer: 520px right overlay, `shadow-drawer`, header ref+chip, stepper on mist-50, tabs w/ 2px
  primary underline.
- Empty states: centered `text-mist-400` message, never a blank area.
- Codes in `font-mono`; VOID rows recede with `text-mist-300`.
- Icons are unicode glyphs for now (▦ ✉ ✈ ⎙); swap to an icon set only if the owner asks.

## Screens & routes
- Detail pages: `/shipments/:ref` (info, pieces, synthesized timeline, AWB document panel),
  `/flights/:fn` (route/aircraft/load cards + manifest table), `/invoices/:id` (lines + totals,
  draft=Issue button, issued=read-only). List rows link via mono-code Links or a trailing
  actions cell — never whole-row navigation.
- `/flights/:fn/load` is the crew load-plan sim: pieces (bulk auto-split into ≤150 kg handling
  units) assigned to `LOAD_ZONES`, live per-zone fill bars + CG gauge vs `CG_SAFE`. All demo
  math client-side; confirm is TODO(api). Auto-plan = greedy centre-out.
- `/admin/:section?` (admin role only): users/stations/clients/partners/settings — local-state
  CRUD via Modal + FormField + useForm, chips per role/kind, ActiveToggle pattern.
- Intake: left list has search + parse-status filter chips; source email highlights every
  parser-extracted value with `<mark>` (accent-100) — that IS the parsed-vs-source comparison.
  Review form re-seeds via `key={email.id}`.
- Invoices `/invoices` is a list (filters: client select + status chips, footer Σ outstanding).

## AG Grid (the board)
- Trailing pinned `open` column (⤢ icon, colId 'open') is the ONLY navigation affordance —
  row click stays reserved for expand/collapse + inline edit (skip list in onCellClicked).
- `RouterProvider` in main.tsx MUST keep `useTransitions={false}`: AG Grid uses
  useSyncExternalStore internally, and once the grid has mounted, transition-wrapped router
  updates that unmount the AppShell branch silently never commit (URL changes, UI doesn't).
  Do not remove the flag without re-testing board → /tracking navigation as admin.
- `ShipmentGrid.tsx` registers `AllCommunityModule` once; theme = `themeQuartz.withParams` with
  Rehal token values (header mist, accent purple focus, 36px rows). Update theme params there,
  never via ad-hoc CSS overrides (exception: row-level hooks like `.row-void` in index.css).
- Per-cell editability = AG Grid `editable` callback → `canEditField(role, field, status)`.
- Status column uses a custom cellRenderer (`StatusEditor`) — clicking it must NOT open the
  drawer (cell-click handler skips `status` and editable fields).
- `onCellValueChanged` / status changes carry `TODO(api)` markers → PATCH with `{field, value, version}`.
- Footer stats come from `forEachNodeAfterFilter` in `onModelUpdated` — keep sums filter-aware.

## Sidebar
- Collapsible rail: 56px (icons+tooltips) ↔ 216px (icons+labels), toggle «/», state persisted
  (`rehal_nav_expanded`). New nav items: add to `NAV` in AppShell with `roles` — filtering is
  automatic. Badges render pinned (collapsed) or right-aligned (expanded).

## Expandable rows (board)
- AG Grid Community has no master/detail — we use full-width rows: `BoardRow = Shipment | { __detail: Shipment }`,
  BoardPage flatMaps a synthetic detail row after each expanded id, grid uses `isFullWidthRow` +
  `fullWidthCellRenderer` (DetailPanel) + dynamic `getRowHeight`. Row click toggles expansion
  (status/editable cells excluded); the drawer opens from the detail panel's "Open drawer ⤢".
- Detail rows are excluded from stats (`isDetailRow` guard) and use id `${id}-detail`.

## Live tracking map (client portal)
- `/tracking` is the full-screen tracker: header + 352px shipment aside + `LiveMap`
  (`src/features/tracking/LiveMap.tsx`). No AppShell — even admin gets the full-screen page
  (a "‹ Board" header link goes back; the "Live map" NAV item is admin-only).
- Roles: client_viewer (own org only) + admin (all clients — cards then show the client name,
  header reads "All clients · live view"). Filtering is client-side for the demo; the real
  endpoint must scope server-side.
- Geo stack is `d3-geo` + `topojson-client` ONLY — never the full `d3` bundle. World geometry
  comes from the `world-atlas` npm package via a `?url` import (bundled asset, no CDN fetch).
  Saudi = feature id `682`, `fitExtent` with 40/30px padding.
- React owns the SVG DOM (JSX, not d3 selections). The flight sim lives in refs; the rAF loop
  mutates `transform` attributes imperatively — never per-frame React state. Popup content
  re-renders on a 1–2s tick only.
- SVG attrs use theme vars directly (`fill="var(--color-accent)"`); the aircraft ping is the
  `.plane-ping` keyframes in index.css (animates the SVG `r` attribute).
- Live position/telemetry demo data = `DEMO_STATIONS` / `DEMO_LIVE_FLIGHTS` in static-data.ts
  (`LiveFlight`, `Station`, `CabinTelemetry` in types/domain.ts). Real feed is TODO(api) — planned
  as a stream; `durationSec`/`progress` only drive the local sim.
- Popup only ever shows the viewer's own shipments (pass `shipments={mine}`), and client labels
  via StatusChip + CLIENT_STATUS_LABEL as everywhere else.

## Chips & spinner
- StatusChip: `px-2 py-px text-[10px] leading-4` — do not re-inflate padding; grid rows are 36px.
- Every route change shows the global spinner for 600ms via `usePageSpinner` (mounted once in the
  router's RouteSpinner). Real data fetches should reuse the same LoadingContext, not add new spinners.
