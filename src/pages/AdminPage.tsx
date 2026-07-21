import { useState, type ReactNode } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/PageHeader';
import { Modal } from '@/components/Modal';
import { FormField } from '@/components/FormField';
import { Select, opts } from '@/components/Select';
import { useForm, rules } from '@/hooks/useForm';
import { DEMO_CLIENTS, DEMO_PARTNERS, DEMO_STATIONS, DEMO_USERS } from '@/lib/static-data';
import { sar } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { Client, Partner, PartnerKind, Role, Station, User } from '@/types/domain';

const SECTIONS = [
  { key: 'users', label: 'Users' },
  { key: 'stations', label: 'Stations' },
  { key: 'clients', label: 'Clients' },
  { key: 'partners', label: 'Partners' },
  { key: 'settings', label: 'Settings' },
] as const;

const ROLE_CHIP: Record<Role, string> = {
  admin: 'text-accent-800 bg-accent-100',
  ops: 'text-sky-800 bg-sky-100',
  handler: 'text-teal-800 bg-teal-50',
  airline_staff: 'text-warn bg-warn-soft',
  client_viewer: 'text-mist-500 bg-mist-100',
};

const inputCls = 'w-full rounded-[7px] border border-mist-200 px-3 py-1.5 text-[13px] outline-none focus:border-accent focus:ring-3 focus:ring-accent/15';

function SectionShell({ title, hint, action, children }: { title: string; hint: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-mist-200 bg-white shadow-card">
      <div className="flex items-center gap-3 border-b border-mist-200 bg-mist-50 px-4 py-2.5">
        <span className="text-[10.5px] font-semibold tracking-wider text-mist-400">{title}</span>
        <span className="text-[11px] text-mist-400">{hint}</span>
        <div className="flex-1" />
        {action}
      </div>
      {children}
    </div>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="cursor-pointer rounded-lg border-0 bg-primary px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-primary-800">
      + {label}
    </button>
  );
}

function ActiveToggle({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${
        active ? 'border-ok/30 bg-ok-soft text-ok' : 'border-mist-200 bg-mist-100 text-mist-400'
      }`}
    >
      {active ? 'ACTIVE' : 'INACTIVE'}
    </button>
  );
}

const th = 'border-b border-mist-200 px-3 py-2 text-left text-[10.5px] font-semibold tracking-wider text-mist-400';
const td = 'border-b border-mist-100 px-3 py-2.5 text-[12.5px]';

/* Users ------------------------------------------------------------------ */

function UsersSection() {
  // TODO(api): apiGet<User[]>('/admin/users') + POST/DELETE
  const [users, setUsers] = useState<User[]>(DEMO_USERS);
  const [adding, setAdding] = useState(false);
  const form = useForm(
    { name: '', email: '', role: 'ops' as Role, orgName: 'Rehal', station: '' },
    (v) => ({ name: rules.required(v.name), email: rules.required(v.email) ?? rules.email(v.email), orgName: rules.required(v.orgName) }),
  );
  const submit = form.handleSubmit((v) => {
    setUsers((u) => [...u, { id: `u${Date.now()}`, name: v.name, email: v.email, role: v.role, orgName: v.orgName, station: v.station || null }]);
    setAdding(false);
    form.reset();
  });

  return (
    <SectionShell title="USERS" hint="access is provisioned here — no self sign-up" action={<AddButton label="Add user" onClick={() => setAdding(true)} />}>
      <table className="w-full border-collapse">
        <thead><tr><th className={`${th} pl-4`}>NAME</th><th className={th}>EMAIL</th><th className={th}>ROLE</th><th className={th}>ORGANIZATION</th><th className={th}>STATION</th><th className={`${th} pr-4`} /></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="hover:bg-primary-50/30">
              <td className={`${td} pl-4 font-medium`}>{u.name}</td>
              <td className={`${td} font-mono text-[11.5px]`}>{u.email}</td>
              <td className={td}><span className={`rounded-full px-2 py-px text-[10px] font-semibold ${ROLE_CHIP[u.role]}`}>{u.role.toUpperCase()}</span></td>
              <td className={td}>{u.orgName}</td>
              <td className={`${td} font-mono text-[11.5px]`}>{u.station ?? '—'}</td>
              <td className={`${td} pr-4 text-right`}>
                {/* TODO(api): DELETE /admin/users/:id */}
                <button onClick={() => setUsers((rows) => rows.filter((r) => r.id !== u.id))} className="cursor-pointer rounded-[7px] border border-mist-200 bg-white px-2 py-1 text-[11px] text-mist-500 hover:border-err hover:text-err">Remove</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Modal open={adding} title="Add user" subtitle="They receive a sign-in link by email — no passwords." onClose={() => setAdding(false)}>
        <form onSubmit={submit} className="grid grid-cols-2 gap-x-3.5 gap-y-3 p-5">
          <FormField label="Full name" error={form.errors.name}>
            <input value={form.values.name} onChange={(e) => form.setValue('name', e.target.value)} className={inputCls} />
          </FormField>
          <FormField label="Email" error={form.errors.email}>
            <input value={form.values.email} onChange={(e) => form.setValue('email', e.target.value)} className={`${inputCls} font-mono`} />
          </FormField>
          <FormField label="Role">
            <Select
              value={form.values.role}
              onChange={(v) => form.setValue('role', v)}
              options={opts<Role>(['admin', 'ops', 'handler', 'airline_staff', 'client_viewer'])}
            />
          </FormField>
          <FormField label="Organization" error={form.errors.orgName}>
            <input value={form.values.orgName} onChange={(e) => form.setValue('orgName', e.target.value)} className={inputCls} />
          </FormField>
          <FormField label="Station (handlers only)" hint="IATA code, optional">
            <input value={form.values.station} onChange={(e) => form.setValue('station', e.target.value.toUpperCase())} maxLength={3} className={`${inputCls} font-mono`} />
          </FormField>
          <div className="col-span-2 flex justify-end gap-2.5 pt-1">
            <button type="button" onClick={() => setAdding(false)} className="cursor-pointer rounded-lg border border-mist-200 bg-white px-4 py-2 text-[12.5px] text-ink-700">Cancel</button>
            <button type="submit" className="cursor-pointer rounded-lg border-0 bg-primary px-5 py-2 text-[12.5px] font-semibold text-white hover:bg-primary-800">Add user</button>
          </div>
        </form>
      </Modal>
    </SectionShell>
  );
}

/* Stations --------------------------------------------------------------- */

function StationsSection() {
  // TODO(api): apiGet<Station[]>('/admin/stations') + POST
  const [stations, setStations] = useState<Station[]>(DEMO_STATIONS);
  const [adding, setAdding] = useState(false);
  const form = useForm(
    { code: '', name: '', lon: '', lat: '' },
    (v) => ({
      code: rules.required(v.code) ?? rules.iata(v.code),
      name: rules.required(v.name),
      lon: rules.required(v.lon),
      lat: rules.required(v.lat),
    }),
  );
  const submit = form.handleSubmit((v) => {
    setStations((s) => [...s, { code: v.code, name: v.name.toUpperCase(), coordinates: [Number(v.lon), Number(v.lat)] }]);
    setAdding(false);
    form.reset();
  });

  return (
    <SectionShell title="STATIONS" hint="every station renders on the live map" action={<AddButton label="Add station" onClick={() => setAdding(true)} />}>
      <table className="w-full border-collapse">
        <thead><tr><th className={`${th} pl-4`}>CODE</th><th className={th}>NAME</th><th className={th}>COORDINATES (LON, LAT)</th></tr></thead>
        <tbody>
          {stations.map((s) => (
            <tr key={s.code} className="hover:bg-primary-50/30">
              <td className={`${td} pl-4 font-mono font-semibold text-primary`}>{s.code}</td>
              <td className={td}>{s.name}</td>
              <td className={`${td} tnum font-mono text-[11.5px] text-mist-500`}>{s.coordinates[0].toFixed(2)}, {s.coordinates[1].toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Modal open={adding} title="Add station" subtitle="Coordinates drive the live-map marker." onClose={() => setAdding(false)}>
        <form onSubmit={submit} className="grid grid-cols-2 gap-x-3.5 gap-y-3 p-5">
          <FormField label="IATA code" error={form.errors.code}>
            <input value={form.values.code} onChange={(e) => form.setValue('code', e.target.value.toUpperCase())} maxLength={3} className={`${inputCls} font-mono`} />
          </FormField>
          <FormField label="Name" error={form.errors.name}>
            <input value={form.values.name} onChange={(e) => form.setValue('name', e.target.value)} className={inputCls} />
          </FormField>
          <FormField label="Longitude" error={form.errors.lon}>
            <input value={form.values.lon} onChange={(e) => form.setValue('lon', e.target.value)} className={`${inputCls} tnum`} placeholder="46.72" />
          </FormField>
          <FormField label="Latitude" error={form.errors.lat}>
            <input value={form.values.lat} onChange={(e) => form.setValue('lat', e.target.value)} className={`${inputCls} tnum`} placeholder="24.86" />
          </FormField>
          <div className="col-span-2 flex justify-end gap-2.5 pt-1">
            <button type="button" onClick={() => setAdding(false)} className="cursor-pointer rounded-lg border border-mist-200 bg-white px-4 py-2 text-[12.5px] text-ink-700">Cancel</button>
            <button type="submit" className="cursor-pointer rounded-lg border-0 bg-primary px-5 py-2 text-[12.5px] font-semibold text-white hover:bg-primary-800">Add station</button>
          </div>
        </form>
      </Modal>
    </SectionShell>
  );
}

/* Clients ---------------------------------------------------------------- */

function ClientsSection() {
  // TODO(api): apiGet<Client[]>('/admin/clients') + POST/PATCH
  const [clients, setClients] = useState<Client[]>(DEMO_CLIENTS);
  const [adding, setAdding] = useState(false);
  const form = useForm(
    { name: '', contactEmail: '', poPrefix: '', ratePerKg: '' },
    (v) => ({
      name: rules.required(v.name),
      contactEmail: rules.required(v.contactEmail) ?? rules.email(v.contactEmail),
      poPrefix: rules.required(v.poPrefix),
      ratePerKg: rules.required(v.ratePerKg) ?? rules.positive(v.ratePerKg),
    }),
  );
  const submit = form.handleSubmit((v) => {
    setClients((c) => [...c, { id: `c${Date.now()}`, name: v.name, contactEmail: v.contactEmail, poPrefix: v.poPrefix.toUpperCase(), ratePerKg: Number(v.ratePerKg), active: true }]);
    setAdding(false);
    form.reset();
  });

  return (
    <SectionShell title="CLIENTS" hint="rate changes apply to NEW shipments only — invoices snapshot rates" action={<AddButton label="Add client" onClick={() => setAdding(true)} />}>
      <table className="w-full border-collapse">
        <thead><tr><th className={`${th} pl-4`}>NAME</th><th className={th}>CONTACT</th><th className={th}>PO PREFIX</th><th className={`${th} text-right`}>RATE SAR/KG</th><th className={`${th} pr-4`}>STATUS</th></tr></thead>
        <tbody>
          {clients.map((c) => (
            <tr key={c.id} className={`hover:bg-primary-50/30 ${c.active ? '' : 'text-mist-400'}`}>
              <td className={`${td} pl-4 font-medium`}>{c.name}</td>
              <td className={`${td} font-mono text-[11.5px]`}>{c.contactEmail}</td>
              <td className={`${td} font-mono text-[11.5px]`}>{c.poPrefix}</td>
              <td className={`${td} tnum text-right`}>{sar(c.ratePerKg)}</td>
              <td className={`${td} pr-4`}>
                {/* TODO(api): PATCH /admin/clients/:id { active } */}
                <ActiveToggle active={c.active} onToggle={() => setClients((rows) => rows.map((r) => (r.id === c.id ? { ...r, active: !r.active } : r)))} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Modal open={adding} title="Add client" onClose={() => setAdding(false)}>
        <form onSubmit={submit} className="grid grid-cols-2 gap-x-3.5 gap-y-3 p-5">
          <div className="col-span-2">
            <FormField label="Organization name" error={form.errors.name}>
              <input value={form.values.name} onChange={(e) => form.setValue('name', e.target.value)} className={inputCls} />
            </FormField>
          </div>
          <FormField label="Contact email" error={form.errors.contactEmail}>
            <input value={form.values.contactEmail} onChange={(e) => form.setValue('contactEmail', e.target.value)} className={`${inputCls} font-mono`} />
          </FormField>
          <FormField label="PO prefix" error={form.errors.poPrefix}>
            <input value={form.values.poPrefix} onChange={(e) => form.setValue('poPrefix', e.target.value.toUpperCase())} className={`${inputCls} font-mono`} placeholder="MOH-PO" />
          </FormField>
          <FormField label="Rate (SAR per chargeable kg)" error={form.errors.ratePerKg}>
            <input value={form.values.ratePerKg} onChange={(e) => form.setValue('ratePerKg', e.target.value)} className={`${inputCls} tnum`} placeholder="4.20" />
          </FormField>
          <div className="col-span-2 flex justify-end gap-2.5 pt-1">
            <button type="button" onClick={() => setAdding(false)} className="cursor-pointer rounded-lg border border-mist-200 bg-white px-4 py-2 text-[12.5px] text-ink-700">Cancel</button>
            <button type="submit" className="cursor-pointer rounded-lg border-0 bg-primary px-5 py-2 text-[12.5px] font-semibold text-white hover:bg-primary-800">Add client</button>
          </div>
        </form>
      </Modal>
    </SectionShell>
  );
}

/* Partners --------------------------------------------------------------- */

const KIND_CHIP: Record<PartnerKind, string> = {
  handler: 'text-teal-800 bg-teal-50',
  airline: 'text-sky-800 bg-sky-100',
  courier: 'text-accent-800 bg-accent-100',
};

function PartnersSection() {
  // TODO(api): apiGet<Partner[]>('/admin/partners') + POST/PATCH
  const [partners, setPartners] = useState<Partner[]>(DEMO_PARTNERS);
  const [adding, setAdding] = useState(false);
  const form = useForm(
    { name: '', kind: 'handler' as PartnerKind, stations: '', contactEmail: '' },
    (v) => ({
      name: rules.required(v.name),
      stations: rules.required(v.stations),
      contactEmail: rules.required(v.contactEmail) ?? rules.email(v.contactEmail),
    }),
  );
  const submit = form.handleSubmit((v) => {
    setPartners((p) => [...p, {
      id: `p${Date.now()}`, name: v.name, kind: v.kind,
      stations: v.stations.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean),
      contactEmail: v.contactEmail, active: true,
    }]);
    setAdding(false);
    form.reset();
  });

  return (
    <SectionShell title="PARTNERS" hint="ground handlers, interline airlines and last-mile couriers" action={<AddButton label="Add partner" onClick={() => setAdding(true)} />}>
      <table className="w-full border-collapse">
        <thead><tr><th className={`${th} pl-4`}>NAME</th><th className={th}>KIND</th><th className={th}>STATIONS</th><th className={th}>CONTACT</th><th className={`${th} pr-4`}>STATUS</th></tr></thead>
        <tbody>
          {partners.map((p) => (
            <tr key={p.id} className={`hover:bg-primary-50/30 ${p.active ? '' : 'text-mist-400'}`}>
              <td className={`${td} pl-4 font-medium`}>{p.name}</td>
              <td className={td}><span className={`rounded-full px-2 py-px text-[10px] font-semibold ${KIND_CHIP[p.kind]}`}>{p.kind.toUpperCase()}</span></td>
              <td className={`${td} font-mono text-[11.5px]`}>{p.stations.join(' · ')}</td>
              <td className={`${td} font-mono text-[11.5px]`}>{p.contactEmail}</td>
              <td className={`${td} pr-4`}>
                <ActiveToggle active={p.active} onToggle={() => setPartners((rows) => rows.map((r) => (r.id === p.id ? { ...r, active: !r.active } : r)))} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Modal open={adding} title="Add partner" onClose={() => setAdding(false)}>
        <form onSubmit={submit} className="grid grid-cols-2 gap-x-3.5 gap-y-3 p-5">
          <FormField label="Name" error={form.errors.name}>
            <input value={form.values.name} onChange={(e) => form.setValue('name', e.target.value)} className={inputCls} />
          </FormField>
          <FormField label="Kind">
            <Select
              value={form.values.kind}
              onChange={(v) => form.setValue('kind', v)}
              options={opts<PartnerKind>(['handler', 'airline', 'courier'])}
            />
          </FormField>
          <FormField label="Stations served" error={form.errors.stations} hint="comma-separated IATA codes">
            <input value={form.values.stations} onChange={(e) => form.setValue('stations', e.target.value)} className={`${inputCls} font-mono`} placeholder="RUH, JED" />
          </FormField>
          <FormField label="Contact email" error={form.errors.contactEmail}>
            <input value={form.values.contactEmail} onChange={(e) => form.setValue('contactEmail', e.target.value)} className={`${inputCls} font-mono`} />
          </FormField>
          <div className="col-span-2 flex justify-end gap-2.5 pt-1">
            <button type="button" onClick={() => setAdding(false)} className="cursor-pointer rounded-lg border border-mist-200 bg-white px-4 py-2 text-[12.5px] text-ink-700">Cancel</button>
            <button type="submit" className="cursor-pointer rounded-lg border-0 bg-primary px-5 py-2 text-[12.5px] font-semibold text-white hover:bg-primary-800">Add partner</button>
          </div>
        </form>
      </Modal>
    </SectionShell>
  );
}

/* Settings --------------------------------------------------------------- */

function SettingsSection() {
  // TODO(api): GET/PUT /admin/settings
  const [saved, setSaved] = useState(false);
  const [values, setValues] = useState({
    orgName: 'Rehal Air Cargo',
    vatRate: '15',
    awbPrefix: '990',
    currency: 'SAR',
    notifyNfdSms: true,
    notifyNfdEmail: true,
    notifyDepEmail: false,
  });
  const set = <K extends keyof typeof values>(k: K, v: (typeof values)[K]) => {
    setSaved(false);
    setValues((s) => ({ ...s, [k]: v }));
  };
  const Toggle = ({ on, onClick }: { on: boolean; onClick: () => void }) => (
    <button onClick={onClick} className={`h-5 w-9 cursor-pointer rounded-full border-0 p-0.5 transition-colors ${on ? 'bg-primary' : 'bg-mist-200'}`}>
      <span className={`block size-4 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-4' : ''}`} />
    </button>
  );

  return (
    <SectionShell
      title="SETTINGS"
      hint="organization-wide defaults"
      action={
        <button onClick={() => setSaved(true)} className="cursor-pointer rounded-lg border-0 bg-primary px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-primary-800">
          {saved ? '✓ Saved' : 'Save changes'}
        </button>
      }
    >
      <div className="grid max-w-[560px] grid-cols-2 gap-x-4 gap-y-4 p-5">
        <FormField label="Organization name">
          <input value={values.orgName} onChange={(e) => set('orgName', e.target.value)} className={inputCls} />
        </FormField>
        <FormField label="VAT rate (%)">
          <input value={values.vatRate} onChange={(e) => set('vatRate', e.target.value)} className={`${inputCls} tnum`} />
        </FormField>
        <FormField label="AWB prefix" hint="IATA airline prefix on every waybill">
          <input value={values.awbPrefix} onChange={(e) => set('awbPrefix', e.target.value)} maxLength={3} className={`${inputCls} font-mono`} />
        </FormField>
        <FormField label="Currency" hint="display + invoicing">
          <Select value={values.currency} onChange={(v) => set('currency', v)} options={opts(['SAR', 'USD'])} mono />
        </FormField>
        <div className="col-span-2 mt-1 border-t border-mist-100 pt-4">
          <div className="text-[10.5px] font-semibold tracking-wider text-mist-400">CLIENT NOTIFICATIONS</div>
          <div className="mt-3 space-y-3 text-[12.5px]">
            <div className="flex items-center justify-between"><span>SMS when ready for delivery (NFD)</span><Toggle on={values.notifyNfdSms} onClick={() => set('notifyNfdSms', !values.notifyNfdSms)} /></div>
            <div className="flex items-center justify-between"><span>Email when ready for delivery (NFD)</span><Toggle on={values.notifyNfdEmail} onClick={() => set('notifyNfdEmail', !values.notifyNfdEmail)} /></div>
            <div className="flex items-center justify-between"><span>Email on departure (DEP)</span><Toggle on={values.notifyDepEmail} onClick={() => set('notifyDepEmail', !values.notifyDepEmail)} /></div>
          </div>
        </div>
        <div className="col-span-2 flex items-center justify-between border-t border-mist-100 pt-4 text-[12.5px] text-mist-400">
          <span>Arabic interface (RTL)</span>
          <span className="rounded-full bg-mist-100 px-2.5 py-0.5 text-[10.5px] font-semibold">PLANNED</span>
        </div>
      </div>
    </SectionShell>
  );
}

/* Page ------------------------------------------------------------------- */

export function AdminPage() {
  const { section = 'users' } = useParams();

  return (
    <div className="min-h-screen bg-[#fbfbfd]">
      <PageHeader title={t('nav.admin')}>
        <span className="text-xs text-mist-500">users, master data &amp; organization settings</span>
      </PageHeader>
      <div className="mx-auto max-w-[1000px] p-5">
        <div className="flex gap-1.5">
          {SECTIONS.map((s) => (
            <NavLink
              key={s.key}
              to={`/admin/${s.key}`}
              className={`rounded-full border px-3.5 py-1.5 text-[12px] font-medium no-underline ${
                section === s.key ? 'border-primary bg-primary text-white' : 'border-mist-200 bg-white text-mist-500 hover:bg-mist-50'
              }`}
            >
              {s.label}
            </NavLink>
          ))}
        </div>
        <div className="mt-4">
          {section === 'users' && <UsersSection />}
          {section === 'stations' && <StationsSection />}
          {section === 'clients' && <ClientsSection />}
          {section === 'partners' && <PartnersSection />}
          {section === 'settings' && <SettingsSection />}
          {!SECTIONS.some((s) => s.key === section) && (
            <div className="py-16 text-center text-sm text-mist-400">Unknown admin section.</div>
          )}
        </div>
      </div>
    </div>
  );
}
