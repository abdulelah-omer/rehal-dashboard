export type Role = 'admin' | 'ops' | 'airline_staff' | 'handler' | 'client_viewer';

export type StatusCode =
  | 'draft' | 'BKD' | 'RCS' | 'MAN' | 'DEP' | 'ARR' | 'RCF' | 'NFD' | 'DLV' | 'VOID';

export type FlightStatus = 'scheduled' | 'boarding' | 'departed' | 'arrived' | 'cancelled';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  orgName: string;
  /** IATA code — set for station-scoped handler accounts */
  station: string | null;
}

export interface Piece {
  pieceNumber: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  weightKg: number;
}

export interface Shipment {
  id: string;
  reference: string;
  clientName: string;
  origin: string;
  destination: string;
  status: StatusCode;
  pieces: Piece[];
  actualKg: number | null;
  chargeableKg: number | null;
  flightNumber: string | null;
  scheduledDeparture: string | null; // ISO, UTC
  awbNumber: string | null;
  poNumber: string | null;
  updatedAt: string; // ISO, UTC
  version: number;
}

export interface Flight {
  id: string;
  flightNumber: string;
  aircraftModel: string;
  registration: string;
  origin: string;
  destination: string;
  scheduledDeparture: string;
  actualDeparture: string | null;
  status: FlightStatus;
  shipmentIds: string[];
  bookedKg: number;
  capacityKg: number;
}

/** Ground station shown on the live tracking map. */
export interface Station {
  /** IATA-style code */
  code: string;
  name: string;
  /** [longitude, latitude] */
  coordinates: [number, number];
}

export interface CabinTelemetry {
  tempC: number;
  humidityPct: number;
  cabinAltKft: number;
  vibrationG: number;
}

/** In-flight position + cabin telemetry for the client tracker map. */
export interface LiveFlight {
  flightNumber: string;
  registration: string;
  origin: string; // IATA
  destination: string; // IATA
  /** Seconds for the full leg in the demo sim — replaced by real positions when the API arrives. */
  durationSec: number;
  /** 0..1 progress along the route */
  progress: number;
  telemetry: CabinTelemetry;
}

/** Client organization (admin-managed). */
export interface Client {
  id: string;
  name: string;
  contactEmail: string;
  poPrefix: string;
  ratePerKg: number; // SAR
  active: boolean;
}

export type PartnerKind = 'handler' | 'airline' | 'courier';

/** Operational partner (ground handler, airline, last-mile courier). */
export interface Partner {
  id: string;
  name: string;
  kind: PartnerKind;
  stations: string[]; // IATA codes served
  contactEmail: string;
  active: boolean;
}

/** Cargo zone of an aircraft for load planning. armM = distance aft of datum. */
export interface LoadZone {
  id: string;
  label: string;
  maxKg: number;
  armM: number;
}

export type ParseStatus = 'pending' | 'parsed' | 'failed';

export interface InboundEmail {
  id: string;
  fromAddress: string;
  subject: string;
  receivedAt: string;
  parseStatus: ParseStatus;
  body: string;
  parsed: {
    clientName: string;
    origin: string;
    destination: string;
    pieces: number | null;
    estWeightKg: number | null;
    readyAt: string | null;
    poNumber: string | null;
    lowConfidence: string[]; // field names to flag
  } | null;
}

export interface InvoiceLine {
  shipmentRef: string;
  lane: string;
  deliveredOn: string;
  chargeableKg: number;
  ratePerKg: number;
  amount: number;
}

export interface Invoice {
  id: string;
  number: string;
  clientName: string;
  poNumber: string;
  period: string;
  status: 'draft' | 'issued';
  lines: InvoiceLine[];
  issuedAt: string | null;
  vatRate: number;
}
