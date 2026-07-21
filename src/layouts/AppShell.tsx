import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { t } from '@/lib/i18n';
import icon from '@/assets/rehal-icon.png';
import type { Role } from '@/types/domain';

interface NavItem {
  to: string;
  label: string;
  glyph: string;
  roles: Role[];
  badge?: number;
}

const NAV: NavItem[] = [
  { to: '/', label: t('nav.board'), glyph: '▦', roles: ['admin', 'ops', 'handler', 'airline_staff'] },
  { to: '/intake', label: t('nav.intake'), glyph: '✉', roles: ['admin', 'ops'], badge: 3 },
  { to: '/flights', label: t('nav.flights'), glyph: '✈', roles: ['admin', 'ops', 'airline_staff', 'handler'] },
  { to: '/invoices', label: t('nav.invoices'), glyph: '⎙', roles: ['admin', 'ops'] },
  { to: '/tracking', label: t('nav.tracking'), glyph: '⌖', roles: ['admin'] },
  { to: '/admin', label: t('nav.admin'), glyph: '⚙', roles: ['admin'] },
];

const NAV_KEY = 'rehal_nav_expanded';

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(() => localStorage.getItem(NAV_KEY) === '1');
  if (!user) return null;

  const toggle = () => {
    const next = !expanded;
    localStorage.setItem(NAV_KEY, next ? '1' : '0');
    setExpanded(next);
  };

  const initials = user.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="flex min-h-screen text-[13px]">
      <aside
        className={`flex flex-none flex-col gap-1.5 bg-primary-800 py-3 transition-[width] duration-150 ${
          expanded ? 'w-[216px] px-3' : 'w-14 items-center px-0'
        }`}
      >
        <button
          onClick={toggle}
          title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          aria-expanded={expanded}
          className={`mb-1 flex cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent hover:bg-white/10 ${expanded ? 'px-1 py-1' : 'p-1'}`}
        >
          <img src={icon} alt="Rehal" className="size-[30px] rounded-[7px]" />
          {expanded && <span className="text-sm font-semibold tracking-wide text-white">REHAL</span>}
          {expanded && <div className="flex-1" />}
          <span className={`text-[13px] ${expanded ? 'text-white/55 pr-1' : 'hidden'}`}>«</span>
        </button>
        {NAV.filter((n) => n.roles.includes(user.role)).map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            title={n.label}
            className={({ isActive }) =>
              `relative flex items-center gap-2.5 rounded-lg no-underline transition-colors ${
                expanded ? 'px-2.5 py-2' : 'size-9 justify-center'
              } ${isActive ? 'bg-white/15 text-white' : 'text-white/55 hover:bg-white/10 hover:text-white'}`
            }
          >
            <span className="text-[15px]">{n.glyph}</span>
            {expanded && <span className="text-[13px] font-medium">{n.label}</span>}
            {n.badge ? (
              <span
                className={`rounded-lg bg-pink-400 px-1.5 text-[8.5px] font-semibold text-white ${
                  expanded ? 'ml-auto py-0.5' : 'absolute -right-1 -top-1'
                }`}
              >
                {n.badge}
              </span>
            ) : null}
          </NavLink>
        ))}
        {!expanded && (
          <button
            onClick={toggle}
            title="Expand sidebar"
            aria-expanded={expanded}
            className="mt-1 flex size-9 cursor-pointer items-center justify-center rounded-lg border border-white/25 bg-white/10 text-[14px] font-semibold text-white hover:bg-white/20"
          >
            »
          </button>
        )}
        <div className="flex-1" />
        <div className={`flex items-center gap-2.5 ${expanded ? 'px-1' : 'flex-col'}`}>
          <span className="rounded bg-lime-300/10 px-1.5 py-0.5 font-mono text-[9px] font-medium text-lime-300">DEV</span>
          {expanded && <div className="flex-1" />}
          <button
            title={`${user.name} — sign out`}
            onClick={() => { logout(); navigate('/login'); }}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full border-0 bg-accent text-xs font-semibold text-white"
          >
            {initials}
          </button>
        </div>
        {expanded && (
          <div className="truncate px-1 pt-1 text-[10.5px] text-white/40">{user.name} · {user.role}</div>
        )}
      </aside>
      <main className="min-w-0 flex-1 bg-[#fbfbfd]">
        <Outlet />
      </main>
    </div>
  );
}
