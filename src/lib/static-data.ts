/* ============================================================
 * STATIC DEMO DATA — DELETE THIS FILE WHEN THE API IS READY.
 * Every import of this file is a TODO(api). Nothing else in the
 * app hardcodes records; swap these for apiGet/apiPatch calls.
 * ============================================================ */
import type { Client, Flight, InboundEmail, Invoice, LiveFlight, LoadZone, Partner, Shipment, Station, User } from '@/types/domain';

export const DEMO_USERS: User[] = [
  { id: 'u1', email: 'ops@rehal.sa', name: 'Fahad Al-Otaibi', role: 'ops', orgName: 'Rehal', station: null },
  { id: 'u2', email: 'admin@rehal.sa', name: 'Abdulelah', role: 'admin', orgName: 'Rehal', station: null },
  { id: 'u3', email: 'sal-ruh@rehal.sa', name: 'SAL — RUH station', role: 'handler', orgName: 'SAL', station: 'RUH' },
  { id: 'u4', email: 'dispatch@redsea.sa', name: 'Red Sea Dispatch', role: 'airline_staff', orgName: 'Red Sea Airlines', station: null },
  { id: 'u5', email: 'logistics@moh.gov.sa', name: 'MoH Logistics', role: 'client_viewer', orgName: 'Ministry of Health', station: null },
];

const D = '2026-07-19';

/** Compact factory for delivered history rows — keeps the board realistically full. */
function delivered(n: number, clientName: string, destination: string, kgVal: number, flightNumber: string, day: string, awbSeq: number, poNumber: string | null = null): Shipment {
  return {
    id: `s${n}`, reference: `SHP-2026-000${n}`, clientName, origin: 'RUH', destination, status: 'DLV',
    pieces: [], actualKg: kgVal, chargeableKg: kgVal, flightNumber, scheduledDeparture: `${day}T03:00:00Z`,
    awbNumber: `990-100003${String(awbSeq).padStart(2, '0')}`, poNumber, updatedAt: `${day}T09:30:00Z`, version: 6,
  };
}

export const DEMO_SHIPMENTS: Shipment[] = [
  { id: 's43', reference: 'SHP-2026-00043', clientName: 'Royal Commission for AlUla', origin: 'RUH', destination: 'ULH', status: 'draft', pieces: [], actualKg: null, chargeableKg: null, flightNumber: null, scheduledDeparture: null, awbNumber: null, poNumber: null, updatedAt: `${D}T08:50:00Z`, version: 1 },
  {
    id: 's42', reference: 'SHP-2026-00042', clientName: 'Ministry of Health', origin: 'RUH', destination: 'JED', status: 'RCS',
    pieces: [
      { pieceNumber: 1, lengthCm: 120, widthCm: 80, heightCm: 60, weightKg: 96 },
      { pieceNumber: 2, lengthCm: 60, widthCm: 60, heightCm: 110, weightKg: 31.5 },
      ...Array.from({ length: 10 }, (_, i) => ({ pieceNumber: i + 3, lengthCm: 40, widthCm: 40, heightCm: 40, weightKg: 25.65 })),
    ],
    actualKg: 384, chargeableKg: 402.5, flightNumber: 'RHL204', scheduledDeparture: `${D}T02:40:00Z`, awbNumber: null, poNumber: 'MOH-PO-88231', updatedAt: `${D}T09:00:00Z`, version: 4,
  },
  { id: 's41', reference: 'SHP-2026-00041', clientName: 'NEOM Company', origin: 'RUH', destination: 'NUM', status: 'BKD', pieces: [{ pieceNumber: 1, lengthCm: 80, widthCm: 60, heightCm: 50, weightKg: 61.2 }], actualKg: 61.2, chargeableKg: 61.2, flightNumber: 'RHL118', scheduledDeparture: `${D}T11:10:00Z`, awbNumber: '990-10000421', poNumber: 'NEOM-PO-2210', updatedAt: `${D}T08:30:00Z`, version: 2 },
  { id: 's40', reference: 'SHP-2026-00040', clientName: 'Saudi Post | SPL', origin: 'RUH', destination: 'DMM', status: 'MAN', pieces: [], actualKg: 1026, chargeableKg: 1026, flightNumber: 'RHL091', scheduledDeparture: `${D}T03:05:00Z`, awbNumber: '990-10000432', poNumber: 'SPL-PO-501', updatedAt: `${D}T08:00:00Z`, version: 6 },
  { id: 's39', reference: 'SHP-2026-00039', clientName: 'KAUST', origin: 'RUH', destination: 'JED', status: 'DEP', pieces: [], actualKg: 96.4, chargeableKg: 128, flightNumber: 'RHL204', scheduledDeparture: `${D}T02:40:00Z`, awbNumber: '990-10000403', poNumber: 'KAUST-PO-77', updatedAt: `${D}T08:00:00Z`, version: 5 },
  { id: 's38', reference: 'SHP-2026-00038', clientName: 'Ministry of Interior', origin: 'RUH', destination: 'AHB', status: 'ARR', pieces: [], actualKg: 40, chargeableKg: 40, flightNumber: 'RHL077', scheduledDeparture: `${D}T05:00:00Z`, awbNumber: '990-10000395', poNumber: null, updatedAt: `${D}T06:22:00Z`, version: 5 },
  { id: 's37', reference: 'SHP-2026-00037', clientName: 'Ministry of Health', origin: 'RUH', destination: 'GIZ', status: 'NFD', pieces: [], actualKg: 510, chargeableKg: 540, flightNumber: 'RHL063', scheduledDeparture: `${D}T03:30:00Z`, awbNumber: '990-10000380', poNumber: 'MOH-PO-88231', updatedAt: `${D}T04:15:00Z`, version: 8 },
  { id: 's36', reference: 'SHP-2026-00036', clientName: 'KAUST', origin: 'RUH', destination: 'JED', status: 'DLV', pieces: [], actualKg: 88, chargeableKg: 88, flightNumber: 'RHL198', scheduledDeparture: '2026-07-18T13:40:00Z', awbNumber: '990-10000366', poNumber: 'KAUST-PO-75', updatedAt: '2026-07-18T15:10:00Z', version: 9 },
  { id: 's35', reference: 'SHP-2026-00035', clientName: 'Saudi Post | SPL', origin: 'RUH', destination: 'TUU', status: 'VOID', pieces: [], actualKg: 12, chargeableKg: 12, flightNumber: null, scheduledDeparture: null, awbNumber: null, poNumber: null, updatedAt: '2026-07-17T10:00:00Z', version: 3 },
  { id: 's44', reference: 'SHP-2026-00044', clientName: 'Ministry of Health', origin: 'RUH', destination: 'NUM', status: 'DEP', pieces: Array.from({ length: 4 }, (_, i) => ({ pieceNumber: i + 1, lengthCm: 50, widthCm: 40, heightCm: 40, weightKg: 30 })), actualKg: 120, chargeableKg: 120, flightNumber: 'RHL118', scheduledDeparture: `${D}T05:40:00Z`, awbNumber: '990-10000441', poNumber: 'MOH-PO-88240', updatedAt: `${D}T06:05:00Z`, version: 3 },
  /* Today's other active traffic */
  { id: 's34', reference: 'SHP-2026-00034', clientName: 'Aramco EXPEC', origin: 'DMM', destination: 'SHB', status: 'MAN', pieces: [{ pieceNumber: 1, lengthCm: 220, widthCm: 90, heightCm: 70, weightKg: 310 }], actualKg: 310, chargeableKg: 310, flightNumber: 'RHL332', scheduledDeparture: `${D}T06:20:00Z`, awbNumber: '990-10000436', poNumber: 'ARM-PO-4471', updatedAt: `${D}T05:55:00Z`, version: 5 },
  { id: 's33', reference: 'SHP-2026-00033', clientName: 'stc', origin: 'RUH', destination: 'GIZ', status: 'ARR', pieces: [], actualKg: 74, chargeableKg: 90, flightNumber: 'RHL063', scheduledDeparture: `${D}T03:30:00Z`, awbNumber: '990-10000434', poNumber: 'STC-PO-1180', updatedAt: `${D}T05:10:00Z`, version: 6 },
  { id: 's32', reference: 'SHP-2026-00032', clientName: 'Red Sea Global', origin: 'ULH', destination: 'RUH', status: 'DEP', pieces: [{ pieceNumber: 1, lengthCm: 100, widthCm: 60, heightCm: 60, weightKg: 82 }, { pieceNumber: 2, lengthCm: 60, widthCm: 40, heightCm: 40, weightKg: 26 }], actualKg: 108, chargeableKg: 108, flightNumber: 'RHL077', scheduledDeparture: `${D}T05:00:00Z`, awbNumber: '990-10000433', poNumber: 'RSG-PO-902', updatedAt: `${D}T05:30:00Z`, version: 4 },
  { id: 's31', reference: 'SHP-2026-00031', clientName: 'ACWA Power', origin: 'RUH', destination: 'DMM', status: 'RCS', pieces: Array.from({ length: 6 }, (_, i) => ({ pieceNumber: i + 1, lengthCm: 80, widthCm: 60, heightCm: 50, weightKg: 45 })), actualKg: 270, chargeableKg: 270, flightNumber: 'RHL091', scheduledDeparture: `${D}T03:05:00Z`, awbNumber: '990-10000431', poNumber: 'ACWA-PO-330', updatedAt: `${D}T07:40:00Z`, version: 3 },
  /* Recent history — keeps the board scrollable & invoices plausible */
  delivered(30, 'KAUST', 'JED', 118, 'RHL198', '2026-07-18', 30, 'KAUST-PO-74'),
  delivered(29, 'Ministry of Interior', 'AHB', 220, 'RHL077', '2026-07-18', 29),
  delivered(28, 'NEOM Company', 'NUM', 342.5, 'RHL118', '2026-07-18', 28, 'NEOM-PO-2188'),
  delivered(27, 'Saudi Post | SPL', 'DMM', 980, 'RHL091', '2026-07-17', 27, 'SPL-PO-498'),
  delivered(26, 'Ministry of Health', 'GIZ', 425, 'RHL063', '2026-07-17', 26, 'MOH-PO-88231'),
  delivered(25, 'Red Sea Global', 'RSI', 260, 'RHL077', '2026-07-17', 25, 'RSG-PO-889'),
  delivered(24, 'stc', 'JED', 66.5, 'RHL204', '2026-07-16', 24, 'STC-PO-1164'),
  delivered(23, 'Aramco EXPEC', 'SHB', 540, 'RHL332', '2026-07-16', 23, 'ARM-PO-4460'),
  delivered(22, 'KAUST', 'JED', 92, 'RHL204', '2026-07-16', 22, 'KAUST-PO-73'),
  delivered(21, 'Royal Commission for AlUla', 'ULH', 188, 'RHL077', '2026-07-15', 21, 'RCU-PO-51'),
  delivered(20, 'NEOM Company', 'NUM', 415, 'RHL118', '2026-07-15', 20, 'NEOM-PO-2170'),
  delivered(19, 'Ministry of Health', 'JED', 372.5, 'RHL204', '2026-07-15', 19, 'MOH-PO-88215'),
  delivered(18, 'ACWA Power', 'TNJ', 610, 'RHL091', '2026-07-14', 18, 'ACWA-PO-322'),
  delivered(17, 'Saudi Post | SPL', 'DMM', 1105, 'RHL091', '2026-07-14', 17, 'SPL-PO-490'),
  delivered(16, 'Ministry of Interior', 'GIZ', 95, 'RHL063', '2026-07-13', 16),
  delivered(15, 'KAUST', 'JED', 143, 'RHL198', '2026-07-13', 15, 'KAUST-PO-71'),
];

/* Live tracking (client tracker map) ------------------------------------- */

export const DEMO_STATIONS: Station[] = [
  { code: 'RUH', name: 'RIYADH', coordinates: [46.72, 24.86] },
  { code: 'JED', name: 'JEDDAH', coordinates: [39.15, 21.68] },
  { code: 'DMM', name: 'DAMMAM', coordinates: [49.8, 26.47] },
  { code: 'ULH', name: 'ALULA', coordinates: [38.11, 26.48] },
  { code: 'NUM', name: 'NEOM', coordinates: [35.28, 27.93] },
  { code: 'RSI', name: 'RED SEA', coordinates: [37.15, 25.13] },
  { code: 'SHB', name: 'SHAYBAH', coordinates: [53.96, 22.51] },
  { code: 'TNJ', name: 'TANAJIB', coordinates: [48.83, 27.87] },
];

// TODO(api): live positions + cabin telemetry will stream from the backend;
// durationSec/progress only drive the local demo sim.
export const DEMO_LIVE_FLIGHTS: LiveFlight[] = [
  { flightNumber: 'RHL204', registration: 'HZ-RH4', origin: 'RUH', destination: 'JED', durationSec: 150, progress: 0.34, telemetry: { tempC: 19.2, humidityPct: 41, cabinAltKft: 8.1, vibrationG: 0.09 } },
  { flightNumber: 'RHL118', registration: 'HZ-RH1', origin: 'RUH', destination: 'NUM', durationSec: 180, progress: 0.62, telemetry: { tempC: 4.6, humidityPct: 57, cabinAltKft: 7.6, vibrationG: 0.07 } },
  { flightNumber: 'RHL332', registration: 'HZ-RH5', origin: 'DMM', destination: 'SHB', durationSec: 130, progress: 0.15, telemetry: { tempC: 21.8, humidityPct: 33, cabinAltKft: 8.4, vibrationG: 0.12 } },
  { flightNumber: 'RHL077', registration: 'HZ-RH3', origin: 'ULH', destination: 'RUH', durationSec: 160, progress: 0.8, telemetry: { tempC: 18.4, humidityPct: 44, cabinAltKft: 8.0, vibrationG: 0.08 } },
];

export const DEMO_FLIGHTS: Flight[] = [
  { id: 'f1', flightNumber: 'RHL204', aircraftModel: 'Cessna 208B', registration: 'HZ-RH4', origin: 'RUH', destination: 'JED', scheduledDeparture: `${D}T02:40:00Z`, actualDeparture: `${D}T02:48:00Z`, status: 'departed', shipmentIds: ['s39', 's42'], bookedKg: 1106, capacityKg: 1350 },
  { id: 'f2', flightNumber: 'RHL091', aircraftModel: 'Cessna 208B', registration: 'HZ-RH2', origin: 'RUH', destination: 'DMM', scheduledDeparture: `${D}T03:05:00Z`, actualDeparture: null, status: 'boarding', shipmentIds: ['s40', 's31'], bookedKg: 1296, capacityKg: 1350 },
  { id: 'f3', flightNumber: 'RHL118', aircraftModel: 'Cessna 208B', registration: 'HZ-RH1', origin: 'RUH', destination: 'NUM', scheduledDeparture: `${D}T11:10:00Z`, actualDeparture: null, status: 'scheduled', shipmentIds: ['s41', 's44'], bookedKg: 158, capacityKg: 1350 },
  { id: 'f4', flightNumber: 'RHL063', aircraftModel: 'Cessna 208B', registration: 'HZ-RH6', origin: 'RUH', destination: 'GIZ', scheduledDeparture: `${D}T03:30:00Z`, actualDeparture: `${D}T03:34:00Z`, status: 'arrived', shipmentIds: ['s37', 's33'], bookedKg: 704, capacityKg: 1350 },
  { id: 'f5', flightNumber: 'RHL077', aircraftModel: 'Cessna 208B', registration: 'HZ-RH3', origin: 'ULH', destination: 'RUH', scheduledDeparture: `${D}T05:00:00Z`, actualDeparture: `${D}T05:06:00Z`, status: 'departed', shipmentIds: ['s38', 's32'], bookedKg: 148, capacityKg: 1350 },
  { id: 'f6', flightNumber: 'RHL332', aircraftModel: 'Cessna 208B', registration: 'HZ-RH5', origin: 'DMM', destination: 'SHB', scheduledDeparture: `${D}T06:20:00Z`, actualDeparture: `${D}T06:29:00Z`, status: 'departed', shipmentIds: ['s34'], bookedKg: 310, capacityKg: 1350 },
];

export const DEMO_EMAILS: InboundEmail[] = [
  {
    id: 'e1', fromAddress: 'logistics@moh.gov.sa', subject: 'Urgent: vaccine shipment RUH–JED', receivedAt: `${D}T06:14:00Z`, parseStatus: 'parsed',
    body: 'Dear Rehal team,\n\nWe require urgent transport of vaccine cartons from Riyadh to Jeddah, ready for pickup tomorrow 04:00.\n\nTotal: 12 boxes, approx 384 kg, temperature-stable packaging.\n\nPO reference MOH-PO-88231.\n\nRegards, Logistics Dept.',
    parsed: { clientName: 'Ministry of Health', origin: 'RUH', destination: 'JED', pieces: 12, estWeightKg: 384, readyAt: `${D}T01:00:00Z`, poNumber: 'MOH-PO-88231', lowConfidence: ['pieces'] },
  },
  { id: 'e2', fromAddress: 'procurement@neom.com', subject: 'Equipment transfer request', receivedAt: `${D}T05:52:00Z`, parseStatus: 'pending', body: 'Requesting transfer of lab equipment, details attached.', parsed: null },
  { id: 'e3', fromAddress: 'ops@splonline.com.sa', subject: 'FW: RE: shipment manifest??', receivedAt: `${D}T05:31:00Z`, parseStatus: 'failed', body: '(forwarded thread, no structured content found)', parsed: null },
  {
    id: 'e4', fromAddress: 'shipping@kaust.edu.sa', subject: 'Lab consumables RUH → JED, Thursday', receivedAt: `${D}T05:02:00Z`, parseStatus: 'parsed',
    body: 'Hello,\n\nPlease book transport for 3 crates of lab consumables, Riyadh to Jeddah, ready Thursday 06:00.\n\nWeight approx 143 kg total. PO KAUST-PO-76.\n\nThanks,\nKAUST Shipping',
    parsed: { clientName: 'KAUST', origin: 'RUH', destination: 'JED', pieces: 3, estWeightKg: 143, readyAt: `${D}T03:00:00Z`, poNumber: 'KAUST-PO-76', lowConfidence: [] },
  },
  {
    id: 'e5', fromAddress: 'logistics@redseaglobal.com', subject: 'Resort fit-out items to RSI', receivedAt: `${D}T04:47:00Z`, parseStatus: 'parsed',
    body: 'Team,\n\nWe have 8 pallets of fit-out material for the Red Sea site. Weight roughly 900kg but final figure pending weighbridge.\n\nPO to follow — use RSG-PO-9xx series.\n\nBest,\nRSG Logistics',
    parsed: { clientName: 'Red Sea Global', origin: 'RUH', destination: 'RSI', pieces: 8, estWeightKg: 900, readyAt: null, poNumber: null, lowConfidence: ['estWeightKg', 'poNumber'] },
  },
  { id: 'e6', fromAddress: 'transport@rcu.gov.sa', subject: 'Heritage exhibition crates — AlUla', receivedAt: `${D}T04:20:00Z`, parseStatus: 'pending', body: 'Requesting quotation and booking for museum-grade crates to AlUla, handling instructions attached.', parsed: null },
  {
    id: 'e7', fromAddress: 'scm@stc.com.sa', subject: 'Network equipment RUH → GIZ', receivedAt: '2026-07-18T14:12:00Z', parseStatus: 'parsed',
    body: 'Hi Rehal,\n\n2 boxes of network equipment, 74 kg total, Riyadh to Gizan. Needed on site before Sunday.\n\nPO STC-PO-1180.\n\nRegards,\nstc SCM',
    parsed: { clientName: 'stc', origin: 'RUH', destination: 'GIZ', pieces: 2, estWeightKg: 74, readyAt: '2026-07-18T20:00:00Z', poNumber: 'STC-PO-1180', lowConfidence: [] },
  },
  { id: 'e8', fromAddress: 'no-reply@aramco.com', subject: '[EXT] RE: RE: FW: urgent cargo??', receivedAt: '2026-07-18T11:03:00Z', parseStatus: 'failed', body: '(signature-only reply — parser found no shipment details)', parsed: null },
];

export const DEMO_INVOICES: Invoice[] = [
  {
    id: 'i2', number: 'INV-2026-06-MOH', clientName: 'Ministry of Health', poNumber: 'MOH-PO-88231', period: 'June 2026', status: 'draft', issuedAt: null, vatRate: 15,
    lines: [
      { shipmentRef: 'SHP-2026-00012', lane: 'RUH → JED', deliveredOn: '2026-06-03', chargeableKg: 402.5, ratePerKg: 4.2, amount: 1690.5 },
      { shipmentRef: 'SHP-2026-00017', lane: 'RUH → GIZ', deliveredOn: '2026-06-11', chargeableKg: 540, ratePerKg: 5.1, amount: 2754 },
      { shipmentRef: 'SHP-2026-00021', lane: 'RUH → AHB', deliveredOn: '2026-06-19', chargeableKg: 96, ratePerKg: 4.85, amount: 465.6 },
    ],
  },
  {
    id: 'i1', number: 'INV-2026-05-MOH', clientName: 'Ministry of Health', poNumber: 'MOH-PO-87990', period: 'May 2026', status: 'issued', issuedAt: '2026-06-01T09:00:00Z', vatRate: 15,
    lines: Array.from({ length: 21 }, (_, i) => ({ shipmentRef: `SHP-2026-000${i}`, lane: 'RUH → JED', deliveredOn: '2026-05-15', chargeableKg: 100, ratePerKg: 4.64, amount: 464.0 })),
  },
  {
    id: 'i3', number: 'INV-2026-06-NEOM', clientName: 'NEOM Company', poNumber: 'NEOM-PO-2170', period: 'June 2026', status: 'issued', issuedAt: '2026-07-02T08:30:00Z', vatRate: 15,
    lines: [
      { shipmentRef: 'SHP-2026-00014', lane: 'RUH → NUM', deliveredOn: '2026-06-06', chargeableKg: 380, ratePerKg: 5.6, amount: 2128 },
      { shipmentRef: 'SHP-2026-00018', lane: 'RUH → NUM', deliveredOn: '2026-06-14', chargeableKg: 415, ratePerKg: 5.6, amount: 2324 },
      { shipmentRef: 'SHP-2026-00023', lane: 'RUH → NUM', deliveredOn: '2026-06-25', chargeableKg: 240, ratePerKg: 5.6, amount: 1344 },
    ],
  },
  {
    id: 'i4', number: 'INV-2026-06-KAUST', clientName: 'KAUST', poNumber: 'KAUST-PO-70', period: 'June 2026', status: 'issued', issuedAt: '2026-07-01T10:15:00Z', vatRate: 15,
    lines: [
      { shipmentRef: 'SHP-2026-00011', lane: 'RUH → JED', deliveredOn: '2026-06-04', chargeableKg: 128, ratePerKg: 4.2, amount: 537.6 },
      { shipmentRef: 'SHP-2026-00016', lane: 'RUH → JED', deliveredOn: '2026-06-12', chargeableKg: 92, ratePerKg: 4.2, amount: 386.4 },
      { shipmentRef: 'SHP-2026-00019', lane: 'RUH → JED', deliveredOn: '2026-06-19', chargeableKg: 143, ratePerKg: 4.2, amount: 600.6 },
      { shipmentRef: 'SHP-2026-00022', lane: 'RUH → JED', deliveredOn: '2026-06-27', chargeableKg: 118, ratePerKg: 4.2, amount: 495.6 },
    ],
  },
  {
    id: 'i5', number: 'INV-2026-06-SPL', clientName: 'Saudi Post | SPL', poNumber: 'SPL-PO-490', period: 'June 2026', status: 'draft', issuedAt: null, vatRate: 15,
    lines: [
      { shipmentRef: 'SHP-2026-00013', lane: 'RUH → DMM', deliveredOn: '2026-06-08', chargeableKg: 1105, ratePerKg: 3.4, amount: 3757 },
      { shipmentRef: 'SHP-2026-00020', lane: 'RUH → DMM', deliveredOn: '2026-06-21', chargeableKg: 980, ratePerKg: 3.4, amount: 3332 },
    ],
  },
  {
    id: 'i6', number: 'INV-2026-04-RSG', clientName: 'Red Sea Global', poNumber: 'RSG-PO-870', period: 'April 2026', status: 'issued', issuedAt: '2026-05-01T09:00:00Z', vatRate: 15,
    lines: [
      { shipmentRef: 'SHP-2026-00004', lane: 'RUH → RSI', deliveredOn: '2026-04-09', chargeableKg: 260, ratePerKg: 5.1, amount: 1326 },
      { shipmentRef: 'SHP-2026-00007', lane: 'ULH → RUH', deliveredOn: '2026-04-18', chargeableKg: 108, ratePerKg: 5.1, amount: 550.8 },
    ],
  },
];

/* Admin data ------------------------------------------------------------- */

// TODO(api): GET /admin/clients
export const DEMO_CLIENTS: Client[] = [
  { id: 'c1', name: 'Ministry of Health', contactEmail: 'logistics@moh.gov.sa', poPrefix: 'MOH-PO', ratePerKg: 4.2, active: true },
  { id: 'c2', name: 'NEOM Company', contactEmail: 'procurement@neom.com', poPrefix: 'NEOM-PO', ratePerKg: 5.6, active: true },
  { id: 'c3', name: 'KAUST', contactEmail: 'shipping@kaust.edu.sa', poPrefix: 'KAUST-PO', ratePerKg: 4.2, active: true },
  { id: 'c4', name: 'Saudi Post | SPL', contactEmail: 'ops@splonline.com.sa', poPrefix: 'SPL-PO', ratePerKg: 3.4, active: true },
  { id: 'c5', name: 'Royal Commission for AlUla', contactEmail: 'transport@rcu.gov.sa', poPrefix: 'RCU-PO', ratePerKg: 5.1, active: true },
  { id: 'c6', name: 'Ministry of Interior', contactEmail: 'logistics@moi.gov.sa', poPrefix: 'MOI-PO', ratePerKg: 4.85, active: true },
  { id: 'c7', name: 'Red Sea Global', contactEmail: 'logistics@redseaglobal.com', poPrefix: 'RSG-PO', ratePerKg: 5.1, active: true },
  { id: 'c8', name: 'Aramco EXPEC', contactEmail: 'expec-scm@aramco.com', poPrefix: 'ARM-PO', ratePerKg: 4.6, active: true },
  { id: 'c9', name: 'stc', contactEmail: 'scm@stc.com.sa', poPrefix: 'STC-PO', ratePerKg: 4.4, active: true },
  { id: 'c10', name: 'ACWA Power', contactEmail: 'freight@acwapower.com', poPrefix: 'ACWA-PO', ratePerKg: 4.5, active: false },
];

// TODO(api): GET /admin/partners
export const DEMO_PARTNERS: Partner[] = [
  { id: 'p1', name: 'SAL Saudi Logistics', kind: 'handler', stations: ['RUH', 'JED', 'DMM'], contactEmail: 'cargo@sal.sa', active: true },
  { id: 'p2', name: 'Red Sea Airlines', kind: 'airline', stations: ['RSI', 'ULH'], contactEmail: 'dispatch@redsea.sa', active: true },
  { id: 'p3', name: 'NEOM Ground Services', kind: 'handler', stations: ['NUM'], contactEmail: 'ground@neom.com', active: true },
  { id: 'p4', name: 'Barq Express', kind: 'courier', stations: ['RUH', 'JED'], contactEmail: 'b2b@barq.sa', active: true },
  { id: 'p5', name: 'Gulf Heli-Lift', kind: 'airline', stations: ['SHB', 'TNJ'], contactEmail: 'ops@ghl.sa', active: false },
];

/* Load planning — Cessna 208B cargo zones. armM measured aft of datum. */
// TODO(api): GET /flights/:id/load-zones (per aircraft type)
export const LOAD_ZONES: LoadZone[] = [
  { id: 'Z1', label: 'Zone 1 · fwd cabin', maxKg: 400, armM: 3.9 },
  { id: 'Z2', label: 'Zone 2 · mid cabin', maxKg: 420, armM: 5.0 },
  { id: 'Z3', label: 'Zone 3 · aft cabin', maxKg: 340, armM: 6.1 },
  { id: 'Z4', label: 'Zone 4 · tail', maxKg: 120, armM: 7.2 },
  { id: 'POD', label: 'Belly pod', maxKg: 150, armM: 5.2 },
];

/** Safe CG band for the demo weight & balance gauge (metres aft of datum). */
export const CG_SAFE = { min: 4.6, max: 5.7 };
