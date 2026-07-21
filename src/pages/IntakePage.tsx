import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { FormField } from '@/components/FormField';
import { useForm, rules } from '@/hooks/useForm';
import { DEMO_EMAILS } from '@/lib/static-data';
import { localTime } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { InboundEmail, ParseStatus } from '@/types/domain';

const PARSE_CHIP: Record<ParseStatus, { label: string; cls: string }> = {
  parsed: { label: 'PARSED', cls: 'text-teal-800 bg-teal-50' },
  pending: { label: 'PENDING', cls: 'text-mist-500 bg-mist-100' },
  failed: { label: 'PARSE FAILED', cls: 'text-err bg-err-soft' },
};

const FILTERS: { key: ParseStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'parsed', label: 'Parsed' },
  { key: 'pending', label: 'Pending' },
  { key: 'failed', label: 'Failed' },
];

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Split the email body and highlight every parsed value found in it —
    this is the parsed-vs-source comparison: highlighted = machine-extracted. */
function HighlightedBody({ email }: { email: InboundEmail }) {
  const p = email.parsed;
  const tokens = useMemo(() => {
    if (!p) return [];
    return [p.clientName, p.poNumber, p.pieces != null ? String(p.pieces) : null, p.estWeightKg != null ? String(p.estWeightKg) : null]
      .filter((x): x is string => !!x && x.length > 1);
  }, [p]);

  if (!tokens.length) return <>{email.body}</>;
  const re = new RegExp(`(${tokens.map(escapeRegExp).join('|')})`, 'gi');
  return (
    <>
      {email.body.split(re).map((part, i) =>
        tokens.some((tok) => tok.toLowerCase() === part.toLowerCase()) ? (
          <mark key={i} className="rounded-[3px] bg-accent-100 px-0.5 font-medium text-accent-800">{part}</mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

/** Review pane keyed by email id so the form re-seeds when the selection changes. */
function ReviewPane({ email }: { email: InboundEmail }) {
  const p = email.parsed;
  const form = useForm(
    {
      clientName: p?.clientName ?? '',
      origin: p?.origin ?? '',
      destination: p?.destination ?? '',
      pieces: p?.pieces != null ? String(p.pieces) : '',
      estWeightKg: p?.estWeightKg != null ? String(p.estWeightKg) : '',
      poNumber: p?.poNumber ?? '',
    },
    (v) => ({
      clientName: rules.required(v.clientName),
      origin: rules.required(v.origin) ?? rules.iata(v.origin),
      destination: rules.required(v.destination) ?? rules.iata(v.destination),
      pieces: rules.required(v.pieces) ?? rules.positive(v.pieces),
      estWeightKg: rules.required(v.estWeightKg) ?? rules.positive(v.estWeightKg),
    }),
  );

  const submit = form.handleSubmit((values) => {
    // TODO(api): apiPost('/intake/emails/:id/confirm', values) → creates draft shipment.
    alert(`Would create draft shipment for ${values.clientName} (${values.origin} → ${values.destination}).`);
  });

  const low = (field: string) => p?.lowConfidence.includes(field);
  const inputCls = (warn?: boolean) =>
    `w-full rounded-[7px] border px-3 py-1.5 text-[13px] outline-none focus:ring-3 ${
      warn ? 'border-warn bg-warn-soft focus:border-warn focus:ring-warn/15' : 'border-mist-200 focus:border-accent focus:ring-accent/15'
    }`;

  return (
    <>
      <form onSubmit={submit} className="flex-1 border-r border-mist-200 bg-white p-5">
        <div className="text-[10.5px] font-semibold tracking-wider text-mist-400">PARSED SHIPMENT — REVIEW EVERY FIELD</div>
        <div className="mt-3.5 grid max-w-[460px] grid-cols-2 gap-x-3.5 gap-y-3">
          <div className="col-span-2">
            <FormField label="Client" error={form.errors.clientName}>
              <input value={form.values.clientName} onChange={(e) => form.setValue('clientName', e.target.value)} className={inputCls()} />
            </FormField>
          </div>
          <FormField label="Origin (IATA)" error={form.errors.origin}>
            <input value={form.values.origin} onChange={(e) => form.setValue('origin', e.target.value.toUpperCase())} className={`${inputCls()} font-mono`} maxLength={3} />
          </FormField>
          <FormField label="Destination (IATA)" error={form.errors.destination}>
            <input value={form.values.destination} onChange={(e) => form.setValue('destination', e.target.value.toUpperCase())} className={`${inputCls()} font-mono`} maxLength={3} />
          </FormField>
          <FormField label="Pieces" error={form.errors.pieces} hint={low('pieces') ? '⚠ low confidence — verify against email' : undefined}>
            <input value={form.values.pieces} onChange={(e) => form.setValue('pieces', e.target.value)} className={`tnum ${inputCls(low('pieces'))}`} />
          </FormField>
          <FormField label="Est. weight (kg)" error={form.errors.estWeightKg} hint={low('estWeightKg') ? '⚠ low confidence — verify against email' : undefined}>
            <input value={form.values.estWeightKg} onChange={(e) => form.setValue('estWeightKg', e.target.value)} className={`tnum ${inputCls(low('estWeightKg'))}`} />
          </FormField>
          <div className="col-span-2">
            <FormField label="Client PO" hint={low('poNumber') ? '⚠ low confidence — verify against email' : undefined}>
              <input value={form.values.poNumber} onChange={(e) => form.setValue('poNumber', e.target.value)} className={`${inputCls(low('poNumber'))} font-mono`} />
            </FormField>
          </div>
        </div>
        <div className="mt-5 flex gap-2.5">
          <button type="submit" className="cursor-pointer rounded-lg border-0 bg-primary px-5 py-2 text-[12.5px] font-semibold text-white hover:bg-primary-800">
            Confirm → create shipment
          </button>
          <button type="button" className="cursor-pointer rounded-lg border border-mist-200 bg-white px-4 py-2 text-[12.5px] text-ink-700">Reject…</button>
        </div>
      </form>
      <div className="w-[360px] flex-none bg-mist-50 p-5">
        <div className="flex items-baseline justify-between">
          <div className="text-[10.5px] font-semibold tracking-wider text-mist-400">SOURCE EMAIL</div>
          <span className="text-[10px] text-mist-400">{email.fromAddress} · {localTime(email.receivedAt)} AST</span>
        </div>
        <div className="mt-1 text-xs font-medium text-ink-700">{email.subject}</div>
        <div className="mt-3 whitespace-pre-wrap rounded-[10px] border border-mist-200 bg-white p-3.5 text-xs leading-relaxed text-ink-700">
          <HighlightedBody email={email} />
        </div>
        <div className="mt-3 text-[11px] leading-normal text-mist-400">
          <mark className="rounded-[3px] bg-accent-100 px-1 font-medium text-accent-800">highlighted</mark> = value the parser extracted, in place in the source.
          Anything un-highlighted in the form was inferred or entered by hand — verify it. Nothing is auto-created.
        </div>
      </div>
    </>
  );
}

export function IntakePage() {
  // TODO(api): apiGet<InboundEmail[]>('/intake/emails?q=&status=')
  const [emails] = useState(DEMO_EMAILS);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ParseStatus | 'all'>('all');
  const [selectedId, setSelectedId] = useState(emails[0]?.id ?? '');

  const filtered = emails.filter((e) => {
    if (filter !== 'all' && e.parseStatus !== filter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [e.fromAddress, e.subject, e.body].some((s) => s.toLowerCase().includes(q));
  });
  const selected = filtered.find((e) => e.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div>
      <PageHeader title={t('intake.title')}>
        <span className="rounded-full bg-accent-100 px-2.5 py-0.5 text-[11px] font-medium text-accent">
          {emails.filter((e) => e.parseStatus !== 'parsed').length} pending review
        </span>
      </PageHeader>
      <div className="flex min-h-[calc(100vh-49px)]">
        <div className="w-[320px] flex-none border-r border-mist-200 bg-white">
          <div className="border-b border-mist-100 p-3">
            <div className="flex items-center gap-2 rounded-lg border border-mist-200 bg-mist-50 px-3 py-1.5 text-mist-400 focus-within:border-accent focus-within:bg-white">
              ⌕
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sender, subject, body…"
                className="w-full border-0 bg-transparent text-[12.5px] text-ink outline-none"
              />
            </div>
            <div className="mt-2.5 flex gap-1.5">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium ${
                    filter === f.key ? 'border-primary bg-primary text-white' : 'border-mist-200 bg-white text-mist-500 hover:bg-mist-50'
                  }`}
                >
                  {f.label}
                  <span className="tnum ml-1 opacity-70">
                    {f.key === 'all' ? emails.length : emails.filter((e) => e.parseStatus === f.key).length}
                  </span>
                </button>
              ))}
            </div>
          </div>
          {filtered.map((e) => (
            <button
              key={e.id}
              onClick={() => setSelectedId(e.id)}
              className={`block w-full cursor-pointer border-0 border-b border-mist-100 px-4 py-3 text-left ${
                selected?.id === e.id ? 'border-l-[3px] border-l-primary bg-primary-50' : 'bg-transparent hover:bg-mist-50'
              }`}
            >
              <div className="flex items-baseline justify-between">
                <span className={`truncate text-[12.5px] ${selected?.id === e.id ? 'font-semibold' : ''}`}>{e.fromAddress}</span>
                <span className="ml-2 flex-none text-[10.5px] text-mist-400">{localTime(e.receivedAt)}</span>
              </div>
              <div className="mt-0.5 truncate text-xs text-mist-500">{e.subject}</div>
              <span className={`mt-1.5 inline-block rounded-full px-2 py-px text-[10px] font-semibold ${PARSE_CHIP[e.parseStatus].cls}`}>
                {PARSE_CHIP[e.parseStatus].label}
              </span>
            </button>
          ))}
          {!filtered.length && <div className="p-6 text-center text-xs text-mist-400">No emails match — clear the search or filters.</div>}
        </div>
        {selected ? (
          <ReviewPane key={selected.id} email={selected} />
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-mist-400">Select an email to review.</div>
        )}
      </div>
    </div>
  );
}
