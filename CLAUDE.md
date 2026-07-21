# Rehal Dashboard — CLAUDE.md

Frontend for the Rehal air cargo portal (React 19 + Vite + TypeScript + Tailwind v4).
Backend: NestJS (../rehal-api) — NOT built yet. Everything runs on static demo data.

## The one rule that outranks everything
**Update the project skills (`.claude/skills/`) whenever a task changes a convention.**
The owner will request changes in every task; when a change alters how things are done
(new response shape, new component pattern, new validation rule, renamed token…),
the matching SKILL.md must be updated in the same task. Stale skills are bugs.

## Commands
- `npm run dev` — dev server
- `npm run build` — typecheck + production build (must pass before finishing any task)
- `npm run typecheck` — tsc only

## Architecture map
- `src/lib/api.ts` — THE axios instance. Attaches Bearer token; 401/403 triggers the
  registered unauthorized handler (AuthContext logs out). Use `apiGet/apiPost/apiPatch/apiDelete`
  helpers — they type responses as `ApiResponse<T>` (see `src/types/api.ts`). Never call axios directly elsewhere.
- `src/lib/static-data.ts` — ALL demo records live in this single file. When the API arrives,
  delete this file and chase the `TODO(api)` comments; nothing else hardcodes data.
- `src/contexts/AuthContext.tsx` — token in localStorage (`rehal_token`), login/logout,
  registers the 401/403 handler.
- `src/contexts/LoadingContext.tsx` — global spinner overlay. From components: `useLoading()`.
  From non-React code: exported `showLoading()` / `hideLoading()`.
- `src/router/index.tsx` — `GuestOnly` (login) vs `Protected` (role-gated). `homeFor(role)`
  decides landing: client_viewer → /tracking, everyone else → / (board).
- `src/lib/status.ts` — state machine mirror (TRANSITIONS), chip styling, role filtering
  (`nextStatusOptions`), `canEditField`. UX only — the server is the authority.
- `src/hooks/useForm.ts` — form state + validation (`rules.required/email/positive/iata`).
  All forms use this + `<FormField>`; no form libraries.
- `src/components/Modal.tsx` — all dialogs go through this (portal, Esc/backdrop close).
- Domain feature components → `src/features/<domain>/`; route components → `src/pages/`.
- The board grid is **AG Grid Community** (`src/features/board/ShipmentGrid.tsx`): themed via
  `themeQuartz.withParams` mapped to the Rehal tokens, per-cell `editable` callbacks through
  `canEditField`, custom status cell renderer, quick filter, `getRowId`. Plain HTML tables are
  fine for small read-only lists (flights, invoices); anything sheet-like uses AG Grid.
- Sidebar (`src/layouts/AppShell.tsx`) is collapsible: 56px rail ↔ 216px with labels,
  persisted in localStorage `rehal_nav_expanded`.

## Conventions
- Times: wire = UTC ISO; display = airport-local via `src/lib/format.ts` (date-fns). Suffix "AST".
- Numbers: kg 1 decimal, SAR 2 decimals, `tnum` class (tabular numerals) on numeric tables.
- Colors: Tailwind theme tokens in `src/index.css` — `primary` (brand indigo #262478),
  `accent` (purple), `mist` (cool grays), `ok/warn/err`. Never hardcode hex in components.
- Codes (refs, AWB, IATA, flights, PO) always render in `font-mono`.
- Status codes never shown to clients — use `CLIENT_STATUS_LABEL`.
- Strings for UI chrome go in `src/locales/en.json` via `t()` (RTL/Arabic planned).
- Imports use the `@/` alias. Named exports, no default exports.

## Domain in 30 seconds
Shipments move draft → BKD → RCS → MAN → DEP → ARR → RCF → NFD → DLV (VOID = terminal).
Rows on the board are created only by intake confirmation, never by users.
Per-cell editability = f(role, field, status). AWBs and issued invoices are immutable.
Full context: ../design-handoff-spec.md and ../rehal-api/docs/decisions.md.
