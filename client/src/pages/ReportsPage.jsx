import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Calendar,
  CalendarDays,
  CalendarRange,
  Clock,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import GlucoseTrendChart from '../components/GlucoseTrendChart';
import ReportsOverviewCards from '../components/ReportsOverviewCards';
import { reportsApi } from '../services/api';
import { getGlucoseStatusMeta, getTodayDateString } from '../utils/glucose';

export default function ReportsPage() {
  const today = getTodayDateString();
  const [selectedDate, setSelectedDate] = useState(today);
  const [activeTab, setActiveTab] = useState('daily');
  const [dailyReport, setDailyReport] = useState(null);
  const [mtdReport, setMtdReport] = useState(null);
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = useCallback(async (date) => {
    setLoading(true);
    setError('');
    try {
      const [dailyRes, mtdRes, monthlyRes] = await Promise.all([
        reportsApi.daily(date),
        reportsApi.monthToDate(date),
        reportsApi.monthly({ date }),
      ]);
      setDailyReport(dailyRes);
      setMtdReport(mtdRes);
      setMonthlyReport(monthlyRes);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load reports right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports(selectedDate);
  }, [selectedDate, loadReports]);

  const activeReport =
    activeTab === 'daily'
      ? dailyReport
      : activeTab === 'mtd'
        ? mtdReport
        : monthlyReport;

  const activeReadings = activeReport?.readings || [];

  return (
    <AppLayout>
      <div className="space-y-6">
        <section className="sweety-card flex flex-col justify-between gap-4 bg-gradient-to-r from-white via-sweety-blush/70 to-lavender-50/80 p-5 sm:flex-row sm:items-center sm:p-7">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-lavender-700 ring-1 ring-pink-200/70">
              <BarChart3 className="h-3.5 w-3.5 text-pink-500" />
              Glucose Insights
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-sweety-navy sm:text-3xl">
              Reports &amp; Trends
            </h1>
            <p className="mt-1 text-sm text-sweety-muted">
              Review your daily, month-to-date, and previous calendar month statistics.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-pink-100 bg-white px-3.5 py-2.5 shadow-xs">
            <Calendar className="h-4 w-4 text-lavender-600" />
            <label htmlFor="reports-date" className="text-xs font-bold text-sweety-muted">
              Reference Date
            </label>
            <input
              id="reports-date"
              type="date"
              max={today}
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="bg-transparent text-sm font-bold text-sweety-navy focus:outline-none"
            />
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <ReportsOverviewCards
          dailyReport={dailyReport}
          mtdReport={mtdReport}
          monthlyReport={monthlyReport}
          loading={loading}
        />

        {/* Detailed Tab Selector */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'daily', label: 'Daily Breakdown', icon: Clock },
            { id: 'mtd', label: 'Month-to-Date', icon: CalendarDays },
            { id: 'monthly', label: 'Previous Month', icon: CalendarRange },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                activeTab === id
                  ? 'bg-lavender-600 text-white shadow-soft'
                  : 'border border-pink-100 bg-white text-sweety-slate hover:bg-pink-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Trend Chart */}
        <GlucoseTrendChart
          mode={activeTab === 'daily' ? 'daily' : activeTab === 'mtd' ? 'mtd' : 'prev'}
          dailyReadings={dailyReport?.readings || []}
          series={activeReport?.series || []}
          title={
            activeTab === 'daily'
              ? `Daily Readings Chart (${selectedDate})`
              : activeTab === 'mtd'
                ? `Month-to-Date (${mtdReport?.startDate || ''} to ${mtdReport?.endDate || ''})`
                : `${monthlyReport?.label || 'Previous Month'} Trend`
          }
        />

        {/* Readings Table */}
        <section className="sweety-card overflow-hidden">
          <div className="border-b border-pink-100/80 px-6 py-4">
            <h2 className="text-lg font-bold text-sweety-navy">
              Recorded Readings ({activeReadings.length})
            </h2>
            <p className="text-xs text-sweety-muted">
              Individual glucose logs included in the selected report window.
            </p>
          </div>

          {loading ? (
            <div className="p-6 text-sm text-sweety-muted">Loading report entries...</div>
          ) : activeReadings.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-bold text-sweety-navy">No readings in this report period</p>
              <p className="mt-1 text-xs text-sweety-muted">
                {activeReport?.emptyMessage ||
                  'Try choosing another reference date or log a new reading from the Dashboard.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-sweety-blush/70 text-xs font-bold uppercase tracking-wider text-sweety-muted">
                  <tr>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Slot</th>
                    <th className="px-6 py-3">Glucose</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-100/70">
                  {activeReadings.map((reading) => {
                    const status = getGlucoseStatusMeta(reading.value);
                    return (
                      <tr key={reading.id} className="hover:bg-pink-50/40">
                        <td className="whitespace-nowrap px-6 py-3.5 font-semibold text-sweety-navy">
                          {reading.readingDate}
                        </td>
                        <td className="whitespace-nowrap px-6 py-3.5 text-sweety-slate">
                          {reading.slotLabel}
                        </td>
                        <td className="whitespace-nowrap px-6 py-3.5 font-extrabold text-sweety-navy">
                          {reading.value} <span className="text-xs font-medium text-sweety-muted">mg/dl</span>
                        </td>
                        <td className="whitespace-nowrap px-6 py-3.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${status.badgeClass}`}
                          >
                            {status.label}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-xs text-sweety-muted">
                          {reading.notes || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
