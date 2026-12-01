import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarCheck2, HeartPulse, LogOut, Mail, ShieldCheck, UserCircle2 } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { readingsApi } from '../services/api';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState({ count: 0, average: null, highest: null, lowest: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    readingsApi
      .list()
      .then((res) => {
        if (active && res?.stats) {
          setSummary(res.stats);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Active member';

  return (
    <AppLayout>
      <div className="space-y-6">
        <section className="sweety-card bg-gradient-to-r from-white via-sweety-blush/70 to-lavender-50/80 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-400 to-lavender-600 text-2xl font-extrabold text-white shadow-soft">
                {(user?.name?.[0] || 'S').toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-sweety-navy">{user?.name}</h1>
                <p className="flex items-center gap-1.5 text-sm text-sweety-muted">
                  <Mail className="h-3.5 w-3.5 text-lavender-500" />
                  {user?.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="sweety-btn-secondary text-rose-600 hover:border-rose-200 hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="sweety-card p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-sweety-navy">
              <UserCircle2 className="h-5 w-5 text-lavender-600" />
              Account Details
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-xl bg-sweety-blush/55 px-4 py-3">
                <dt className="font-medium text-sweety-muted">Full Name</dt>
                <dd className="font-bold text-sweety-navy">{user?.name}</dd>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-sweety-blush/55 px-4 py-3">
                <dt className="font-medium text-sweety-muted">Email</dt>
                <dd className="font-bold text-sweety-navy">{user?.email}</dd>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-sweety-blush/55 px-4 py-3">
                <dt className="font-medium text-sweety-muted">Member Since</dt>
                <dd className="flex items-center gap-1.5 font-bold text-sweety-navy">
                  <CalendarCheck2 className="h-4 w-4 text-lavender-500" />
                  {memberSince}
                </dd>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-sweety-blush/55 px-4 py-3">
                <dt className="font-medium text-sweety-muted">Data Isolation</dt>
                <dd className="inline-flex items-center gap-1 font-bold text-emerald-700">
                  <ShieldCheck className="h-4 w-4" />
                  Private Account Scope
                </dd>
              </div>
            </dl>
          </section>

          <section className="sweety-card p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-sweety-navy">
              <HeartPulse className="h-5 w-5 text-pink-500" />
              Lifetime Tracking Summary
            </h2>
            {loading ? (
              <div className="mt-4 h-36 animate-pulse rounded-2xl bg-pink-100/60" />
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-lavender-50/70 p-4">
                  <p className="text-xs font-semibold text-sweety-muted">Total Readings</p>
                  <p className="mt-1 text-2xl font-extrabold text-sweety-navy">{summary.count}</p>
                </div>
                <div className="rounded-2xl bg-pink-50/70 p-4">
                  <p className="text-xs font-semibold text-sweety-muted">Overall Average</p>
                  <p className="mt-1 text-2xl font-extrabold text-sweety-navy">
                    {summary.average ?? '--'}
                    {summary.average !== null && (
                      <span className="ml-1 text-xs font-medium text-sweety-muted">mg/dl</span>
                    )}
                  </p>
                </div>
                <div className="rounded-2xl bg-emerald-50/70 p-4">
                  <p className="text-xs font-semibold text-sweety-muted">Lowest Recorded</p>
                  <p className="mt-1 text-2xl font-extrabold text-sweety-navy">
                    {summary.lowest ?? '--'}
                  </p>
                </div>
                <div className="rounded-2xl bg-rose-50/70 p-4">
                  <p className="text-xs font-semibold text-sweety-muted">Highest Recorded</p>
                  <p className="mt-1 text-2xl font-extrabold text-sweety-navy">
                    {summary.highest ?? '--'}
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </AppLayout>
  );
}
