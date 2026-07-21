---
name: rehal-api-conventions
description: How rehal-dashboard talks to the backend — axios instance, ApiResponse envelope, auth token, 401/403 handling, loading spinner, and the static-data removal plan. Use when wiring any data fetching or mutation.
---

# API conventions

## The envelope (src/types/api.ts)
Every endpoint returns `ApiResponse<T>`:
`{ success: boolean; data: T; error: { code, message, details? } | null; meta?: { page, perPage, total } }`
Validation errors (422) arrive in `error.details` keyed by field → feed them into `useForm.setErrors`.
Exact contracts will be shared by the owner later — when they are, update THIS skill.

## Rules
- Only `src/lib/api.ts` touches axios. Components use `apiGet/apiPost/apiPatch/apiDelete`.
- Token: localStorage `rehal_token`, attached as `Authorization: Bearer` by the request interceptor.
- 401/403 → the registered unauthorized handler fires → AuthContext logs out → router redirects
  to /login. Never handle 403 ad hoc in a component.
- Long operations: wrap with `showLoading()/hideLoading()` (or `useLoading()` in components).
- Optimistic grid edits send `{ field, value, version }`; a 409 means stale version — refetch the
  row and show the conflict cell state (see rehal-ui skill).

## Static data (temporary)
ALL demo records live in `src/lib/static-data.ts` and every usage site carries a `TODO(api)`
comment. Replacing the backend = delete that file, resolve the TODOs. Never add demo records
anywhere else.
