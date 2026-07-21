import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/PageHeader';
import { InvoiceStatusChip, invoiceTotals } from '@/pages/InvoicesPage';
import { DEMO_INVOICES } from '@/lib/static-data';
import { kg, localDay, sar } from '@/lib/format';
import type { Invoice } from '@/types/domain';

export function InvoiceDetailPage() {
  const { id } = useParams();
  // TODO(api): apiGet<Invoice>(`/invoices/${id}`)
  const [invoice, setInvoice] = useState<Invoice | null>(DEMO_INVOICES.find((i) => i.id === id) ?? null);

  if (!invoice) {
    return (
      <div className="p-10 text-center text-sm text-mist-400">
        Invoice not found. <Link to="/invoices" className="text-primary underline">Back to invoices</Link>
      </div>
    );
  }

  const { subtotal, vat, total } = invoiceTotals(invoice);
  const isDraft = invoice.status === 'draft';

  return (
    <div className="min-h-screen bg-[#fbfbfd]">
      <PageHeader title="Invoice">
        <span className="font-mono text-[13px] font-semibold text-primary">{invoice.number}</span>
        <InvoiceStatusChip status={invoice.status} />
        <div className="flex-1" />
        {/* TODO(api): GET /invoices/:id/pdf */}
        <button className="cursor-pointer rounded-lg border border-mist-200 bg-white px-3 py-1.5 text-xs text-ink-700 hover:bg-mist-50">⤓ PDF</button>
        {isDraft && (
          <button
            onClick={() => {
              // TODO(api): POST /invoices/:id/issue — freezes lines, rates, totals.
              setInvoice((i) => (i ? { ...i, status: 'issued', issuedAt: new Date().toISOString() } : i));
            }}
            className="cursor-pointer rounded-lg border-0 bg-primary px-4 py-1.5 text-[12.5px] font-semibold text-white hover:bg-primary-800"
          >
            Issue invoice
          </button>
        )}
        <Link to="/invoices" className="text-xs font-medium text-mist-500 no-underline hover:text-primary">‹ Invoices</Link>
      </PageHeader>

      <div className="mx-auto max-w-[860px] p-5">
        <div className="overflow-hidden rounded-xl border border-mist-200 bg-white shadow-card">
          <div className="flex items-start justify-between border-b border-mist-200 px-6 py-5">
            <div>
              <div className="text-[15px] font-semibold">{invoice.clientName}</div>
              <div className="mt-1 text-xs text-mist-500">
                PO <span className="font-mono text-ink">{invoice.poNumber}</span> · {invoice.period}
              </div>
              <div className="mt-0.5 text-xs text-mist-500">
                {isDraft
                  ? 'Draft — lines and rates still editable, totals recompute on issue.'
                  : `Issued ${invoice.issuedAt ? localDay(invoice.issuedAt) : ''} — legal document, read-only. Corrections = credit note.`}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10.5px] font-semibold tracking-wider text-mist-400">TOTAL DUE</div>
              <div className="tnum text-xl font-bold text-primary">SAR {sar(total)}</div>
            </div>
          </div>

          <table className="tnum w-full border-collapse text-xs">
            <thead>
              <tr className="bg-mist-50 text-left text-[10px] font-semibold tracking-wider text-mist-400">
                <th className="border-b border-mist-200 py-2 pl-6 pr-2 font-semibold">SHIPMENT</th>
                <th className="border-b border-mist-200 px-2 py-2 font-semibold">LANE</th>
                <th className="border-b border-mist-200 px-2 py-2 font-semibold">DELIVERED</th>
                <th className="border-b border-mist-200 px-2 py-2 text-right font-semibold">CHG KG</th>
                <th className="border-b border-mist-200 px-2 py-2 text-right font-semibold">SAR/KG</th>
                <th className="border-b border-mist-200 py-2 pl-2 pr-6 text-right font-semibold">AMOUNT</th>
              </tr>
            </thead>
            <tbody>
              {invoice.lines.map((l, i) => (
                <tr key={`${l.shipmentRef}-${i}`} className="hover:bg-primary-50/30">
                  <td className="border-b border-mist-100 py-2 pl-6 pr-2">
                    <Link to={`/shipments/${l.shipmentRef}`} className="font-mono text-primary no-underline hover:underline">{l.shipmentRef}</Link>
                  </td>
                  <td className="border-b border-mist-100 px-2 py-2 font-mono text-[11px]">{l.lane}</td>
                  <td className="border-b border-mist-100 px-2 py-2">{localDay(l.deliveredOn)}</td>
                  <td className="border-b border-mist-100 px-2 py-2 text-right">{kg(l.chargeableKg)}</td>
                  <td className="border-b border-mist-100 px-2 py-2 text-right">{l.ratePerKg.toFixed(2)}</td>
                  <td className="border-b border-mist-100 py-2 pl-2 pr-6 text-right font-medium">{sar(l.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end px-6 py-4">
            <div className="tnum w-[260px] text-[12.5px]">
              <div className="flex justify-between py-0.5 text-mist-500"><span>Subtotal ({invoice.lines.length} lines)</span><span>{sar(subtotal)}</span></div>
              <div className="flex justify-between py-0.5 text-mist-500"><span>VAT {invoice.vatRate}%</span><span>{sar(vat)}</span></div>
              <div className="mt-1 flex justify-between border-t border-mist-200 py-1.5 font-bold"><span>Total SAR</span><span>{sar(total)}</span></div>
            </div>
          </div>
        </div>

        <div className="mt-3 text-[11.5px] text-mist-400">
          Rates are snapshotted at delivery time — client rate changes never reprice past shipments.
        </div>
      </div>
    </div>
  );
}
