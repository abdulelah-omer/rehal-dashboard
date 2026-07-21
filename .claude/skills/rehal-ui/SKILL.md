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

## AG Grid (the board)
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

## Chips & spinner
- StatusChip: `px-2 py-px text-[10px] leading-4` — do not re-inflate padding; grid rows are 36px.
- Every route change shows the global spinner for 2s via `usePageSpinner` (mounted once in the
  router's RouteSpinner). Real data fetches should reuse the same LoadingContext, not add new spinners.
