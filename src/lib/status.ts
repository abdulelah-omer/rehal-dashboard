import type { Role, StatusCode } from '@/types/domain';

/** Mirror of the server-side state machine — UX only, server revalidates. */
export const TRANSITIONS: Record<StatusCode, StatusCode[]> = {
  draft: ['BKD', 'VOID'],
  BKD: ['RCS', 'VOID'],
  RCS: ['MAN', 'VOID'],
  MAN: ['DEP'],
  DEP: ['ARR'],
  ARR: ['RCF'],
  RCF: ['NFD'],
  NFD: ['DLV'],
  DLV: [],
  VOID: [],
};

export const STATUS_META: Record<StatusCode, { label: string; verb: string; chip: string }> = {
  draft: { label: 'Draft', verb: 'Draft created', chip: 'text-mist-500 bg-mist-100' },
  BKD: { label: 'BKD', verb: 'Booked on flight', chip: 'text-sky-800 bg-sky-100' },
  RCS: { label: 'RCS', verb: 'Received from shipper', chip: 'text-sky-800 bg-sky-100' },
  MAN: { label: 'MAN', verb: 'Loaded on flight', chip: 'text-sky-800 bg-sky-100' },
  DEP: { label: 'DEP', verb: 'Flight departed', chip: 'text-accent-800 bg-accent-100' },
  ARR: { label: 'ARR', verb: 'Flight arrived', chip: 'text-accent-800 bg-accent-100' },
  RCF: { label: 'RCF', verb: 'Received at destination', chip: 'text-teal-800 bg-teal-50' },
  NFD: { label: 'NFD', verb: 'Client notified', chip: 'text-teal-800 bg-teal-50' },
  DLV: { label: 'DLV', verb: 'Delivered', chip: 'text-ok bg-ok-soft' },
  VOID: { label: 'VOID', verb: 'Cancelled', chip: 'text-err bg-err-soft' },
};

/** Plain-language labels for the client portal — never show codes to clients. */
export const CLIENT_STATUS_LABEL: Record<StatusCode, string> = {
  draft: 'Being prepared',
  BKD: 'Booked',
  RCS: 'Picked up',
  MAN: 'In transit soon',
  DEP: 'In transit',
  ARR: 'Arrived',
  RCF: 'Arrived at destination',
  NFD: 'Ready for delivery — you were notified',
  DLV: 'Delivered',
  VOID: 'Cancelled',
};

const HANDLER_CODES: StatusCode[] = ['RCS', 'MAN', 'RCF', 'DLV'];

/** Which next-statuses this role may set. Server is the real authority. */
export function nextStatusOptions(role: Role, status: StatusCode): StatusCode[] {
  const next = TRANSITIONS[status];
  switch (role) {
    case 'admin':
    case 'ops':
      return next;
    case 'handler':
      return next.filter((c) => HANDLER_CODES.includes(c));
    case 'airline_staff':
      return next.filter((c) => c === 'DEP' || c === 'ARR');
    default:
      return [];
  }
}

const PRE_DEPARTURE: StatusCode[] = ['draft', 'BKD', 'RCS', 'MAN'];

export function canEditField(role: Role, field: string, status: StatusCode): boolean {
  if (role === 'client_viewer') return false;
  if (field === 'status') return nextStatusOptions(role, status).length > 0;
  if (role === 'ops' || role === 'admin') return PRE_DEPARTURE.includes(status);
  return false;
}
