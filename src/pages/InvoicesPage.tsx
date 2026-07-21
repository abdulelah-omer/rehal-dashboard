import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/PageHeader';
import { Select } from '@/components/Select';
import { DEMO_INVOICES } from '@/lib/static-data';
import { localDay, sar } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { Invoice } from '@/types/domain';

export function invoiceTotals(inv: Invoice): { subtotal: number; vat: number; total: number } {
  const subtotal = inv.lines.reduce((s, l) => s + l.amount, 0);
  const vat = (subtotal * inv.vatRate) / 100;
  return { subtotal, vat, total: subtotal + vat };
}

export function InvoiceStatusChip({ status }: { status: Invoice['status'] }) {
  return status === 'draft' ? (
    <span className="rounded-full border border-dashed border-warn bg-warn-soft px-2.5 py-0.5 text-[10.5px] font-semibold text-warn">DRAFT</span>
  ) : (
    <span className="rounded-full bg-ok-soft px-2.5 py-0.5 text-[10.5px] font-semibold text-ok">🔒 ISSUED</span>
  );
}

export function InvoicesPage() {
  // TODO(api): apiGet<Invoice[]>('/invoices?client=&status=')
  const [invoices] = useState(DEMO_INVOICES);
  const [client, setClient] = useState('all');
  const [status, setStatus] = useState<'all' | Invoice['status']>('all');

  const clients = useMemo(() => [...new Set(invoices.map((i) => i.clientName))].sort(), [invoices]);
  const filtered = invoices.filter(
    (i) => (client === 'all' || i.clientName === client) && (status === 'all' || i.status === status),
  );
  const outstanding = filtered.filter((i) => i.status === 'draft').reduce((s, i) => s + invoiceTotals(i).total, 0);

  return (
    <div>
      <PageHeader title={t('invoices.title')}>
        <Select
          compact
          aria-label="Filter by client"
          value={client}
          onChange={setClient}
          className="min-w-[150px]"
          options={[{ value: 'all', label: 'All clients' }, ...clients.map((c) => ({ value: c, label: c }))]}
        />
        {(['all', 'draft', 'issued'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium ${
              status === s ? 'border-primary bg-primary text-white' : 'border-mist-200 bg-white text-mist-500 hover:bg-mist-50'
            }`}
          >
            {s === 'all' ? 'All' : s === 'draft' ? 'Drafts' : 'Issued'}
          </button>
        ))}
        <div className="flex-1" />
        {/* TODO(api): POST /invoices/draft { client, period } */}
        <button onClick={() => alert('Would generate a draft from June deliveries (demo).')} className="cursor-pointer rounded-lg border-0 bg-primary px-4 py-1.5 text-[12.5px] font-semibold text-white hover:bg-primary-800">
          Generate draft
        </button>
      </PageHeader>

      <table className="tnum w-full border-collapse text-[12.5px]">
        <thead>
          <tr className="bg-mist-50 text-left text-[10.5px] font-semibold tracking-wider text-mist-400">
            <th className="border-b border-mist-200 py-2 pl-5 pr-2.5 font-semibold">INVOICE</th>
            <th className="border-b border-mist-200 px-2.5 py-2 font-semibold">CLIENT</th>
            <th className="border-b border-mist-200 px-2.5 py-2 font-semibold">PO</th>
            <th className="border-b border-mist-200 px-2.5 py-2 font-semibold">PERIOD</th>
            <th className="border-b border-mist-200 px-2.5 py-2 text-right font-semibold">LINES</th>
            <th className="border-b border-mist-200 px-2.5 py-2 text-right font-semibold">SUBTOTAL</th>
            <th className="border-b border-mist-200 px-2.5 py-2 text-right font-semibold">TOTAL SAR</th>
            <th className="border-b border-mist-200 px-2.5 py-2 font-semibold">STATUS</th>
            <th className="border-b border-mist-200 py-2 pl-2.5 pr-5 font-semibold"> </th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((inv) => {
            const totals = invoiceTotals(inv);
            return (
              <tr key={inv.id} className="border-b border-mist-100 hover:bg-primary-50/40">
                <td className="py-2.5 pl-5 pr-2.5">
                  <Link to={`/invoices/${inv.id}`} className="font-mono text-xs font-semibold text-primary no-underline hover:underline">{inv.number}</Link>
                </td>
                <td className="px-2.5 py-2.5">{inv.clientName}</td>
                <td className="px-2.5 py-2.5 font-mono text-[11.5px]">{inv.poNumber}</td>
                <td className="px-2.5 py-2.5">{inv.period}</td>
                <td className="px-2.5 py-2.5 text-right">{inv.lines.length}</td>
                <td className="px-2.5 py-2.5 text-right">{sar(totals.subtotal)}</td>
                <td className="px-2.5 py-2.5 text-right font-semibold">{sar(totals.total)}</td>
                <td className="px-2.5 py-2.5">
                  <InvoiceStatusChip status={inv.status} />
                  {inv.issuedAt && <span className="ml-1.5 text-[10.5px] text-mist-400">{localDay(inv.issuedAt)}</span>}
                </td>
                <td className="whitespace-nowrap py-2.5 pl-2.5 pr-5 text-right">
                  <Link to={`/invoices/${inv.id}`} className="mr-2 text-[11.5px] font-medium text-primary no-underline hover:underline">View ⤢</Link>
                  {/* TODO(api): GET /invoices/:id/pdf */}
                  <button className="cursor-pointer rounded-[7px] border border-mist-200 bg-white px-2 py-1 text-[11px] text-ink-700 hover:bg-mist-50">⤓ PDF</button>
                </td>
              </tr>
            );
          })}
          {!filtered.length && (
            <tr><td colSpan={9} className="py-10 text-center text-sm text-mist-400">No invoices match — clear filters.</td></tr>
          )}
        </tbody>
      </table>
      <div className="flex items-center gap-3.5 border-t border-mist-200 bg-white px-5 py-2 text-[11.5px] text-mist-400">
        Showing {filtered.length} of {invoices.length}
        <div className="flex-1" />
        <span>Σ outstanding drafts <b className="tnum text-ink">SAR {sar(outstanding)}</b></span>
        <span>Issued invoices are immutable — corrections = credit note (v2)</span>
      </div>
    </div>
  );
}
