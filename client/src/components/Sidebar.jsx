import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Plus,
  UserCircle2,
  X,
} from 'lucide-react';
import SweetyLogo from './SweetyLogo';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/reports', label: 'Reports & Trends', icon: BarChart3 },
  { to: '/profile', label: 'My Profile', icon: UserCircle2 },
];

export default function Sidebar({
  user,
  onLogout,
  onQuickAdd,
  mobileOpen,
  onCloseMobile,
}) {
  const initials = (user?.name || 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-pink-100/90 bg-white/95 backdrop-blur-md transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-pink-100/80 px-5 py-5">
          <SweetyLogo size={42} />
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-xl p-1.5 text-sweety-muted hover:bg-pink-50 hover:text-sweety-navy lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 pt-5">
          <button
            type="button"
            onClick={() => {
              onCloseMobile?.();
              onQuickAdd?.();
            }}
            className="sweety-btn-primary w-full py-3"
          >
            <Plus className="h-4 w-4" />
            Log Glucose Reading
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-4 py-5" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-gradient-to-r from-lavender-50 to-pink-50/80 text-lavender-700 ring-1 ring-lavender-200/80'
                    : 'text-sweety-slate hover:bg-pink-50/70 hover:text-sweety-navy'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mx-4 mb-4 rounded-2xl border border-pink-100 bg-gradient-to-br from-pink-50/80 via-white to-lavender-50/80 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lavender-700">
            <HeartPulse className="h-4 w-4 text-pink-500" />
            Target Guide
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-sweety-muted">
            Standard in-range target is <span className="font-semibold text-sweety-navy">70–140 mg/dl</span>. Log up to 4 meal slots daily.
          </p>
        </div>

        <div className="border-t border-pink-100/80 p-4">
          <div className="flex items-center gap-3 rounded-2xl bg-sweety-blush/70 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-400 to-lavender-500 text-sm font-bold text-white shadow-sm">
              {initials || 'S'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-sweety-navy">{user?.name || 'User'}</p>
              <p className="truncate text-xs text-sweety-muted">{user?.email || ''}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-xl p-2 text-sweety-muted transition hover:bg-white hover:text-rose-600"
              title="Sign out"
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
