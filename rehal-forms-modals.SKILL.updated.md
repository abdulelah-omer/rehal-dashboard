---
name: rehal-forms-modals
description: Form validation and modal/dialog conventions for rehal-dashboard. Use when adding any form, input validation, confirmation dialog, or modal flow.
---

# Forms & modals

## Forms
- Always `useForm(initial, validate)` from `src/hooks/useForm.ts` + `<FormField>` wrapper.
  No react-hook-form/formik — keep the zero-dependency hook, extend it if needed.
- Validators compose with `??`: `rules.required(v.email) ?? rules.email(v.email)`.
  Add new reusable validators to `rules` in the same file, then note them here.
- Errors render under the field via FormField's `error` prop; low-confidence/parse warnings use
  the `warn` border + amber hint instead of `err`.
- Server 422 → map `error.details` into `setErrors`.
- Dropdowns: NEVER a native `<select>` — always `<Select>` (src/components/Select.tsx), which
  matches the text-input styling exactly (rounded-[7px], mist-200 border, accent focus ring)
  and has full keyboard support. `opts(['a','b'])` / `opts({a:'Label'})` build the options;
  `compact` for header/filter bars, `mono` for codes/currencies. The board's status cell is
  the one exception (StatusEditor renders chips + transition verbs).

## Modals
- Always `<Modal>` (src/components/Modal.tsx): portal, Esc + backdrop close, title/subtitle,
  `footer` for actions (primary first, indigo; destructive = `bg-err`).
- Confirmation modals for irreversible domain actions must list consequences explicitly
  (fan-out modal lists every affected shipment; AWB issue warns about immutability; void warns
  it is permanent). Copy pattern, keep it.
- Occurred-at pattern: any status change confirm includes a time input defaulting to now,
  labeled "AST · <station>", with the line "Occurred ≠ recorded — both are kept in the timeline."
