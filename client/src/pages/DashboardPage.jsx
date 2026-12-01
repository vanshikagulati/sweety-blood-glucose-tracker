import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import DailyReadingsList from '../components/DailyReadingsList';
import GlucoseTrendChart from '../components/GlucoseTrendChart';
import ReadingForm from '../components/ReadingForm';
import { DeleteConfirmModal, ReadingModal } from '../components/ReadingModal';
import ReportsOverviewCards from '../components/ReportsOverviewCards';
import SummaryCards from '../components/SummaryCards';
import { useAuth } from '../context/AuthContext';
import { readingsApi, reportsApi } from '../services/api';
import {
  formatDisplayDate,
  getTodayDateString,
  shiftDateString,
} from '../utils/glucose';

export default function DashboardPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const today = getTodayDateString();

  const [selectedDate, setSelectedDate] = useState(today);
  const [dailyReport, setDailyReport] = useState(null);
  const [mtdReport, setMtdReport] = useState(null);
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [chartMode, setChartMode] = useState('daily');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [preferredSlot, setPreferredSlot] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchDashboardData = useCallback(async (date) => {
    setLoading(true);
    setLoadError('');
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
      setLoadError(
        err.response?.data?.message ||
          'Could not load glucose data. Please verify the API server is running.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData(selectedDate);
  }, [selectedDate, fetchDashboardData]);

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setEditingReading(null);
      setPreferredSlot('');
      setModalOpen(true);
      searchParams.delete('action');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleDateChange = (nextDate) => {
    if (!nextDate) return;
    setSelectedDate(nextDate > today ? today : nextDate);
  };

  const handleCreateReading = async (payload) => {
    await readingsApi.create(payload);
    if (payload.readingDate !== selectedDate) {
      setSelectedDate(payload.readingDate);
    } else {
      await fetchDashboardData(selectedDate);
    }
  };

  const handleUpdateReading = async (payload) => {
    await readingsApi.update(editingReading.id, payload);
    if (payload.readingDate !== selectedDate) {
      setSelectedDate(payload.readingDate);
    } else {
      await fetchDashboardData(selectedDate);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeletingId(deleteTarget.id);
    try {
      await readingsApi.remove(deleteTarget.id);
      setDeleteTarget(null);
      await fetchDashboardData(selectedDate);
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Unable to delete reading.');
    } finally {
      setDeletingId(null);
    }
  };

  const dailyReadings = dailyReport?.readings || [];
  const firstName = user?.name?.split(' ')[0] || 'there';

  const chartSeries =
    chartMode === 'mtd'
      ? mtdReport?.series || []
      : chartMode === 'prev'
        ? monthlyReport?.series || []
        : [];

  return (
    <AppLayout
      onQuickAdd={() => {
        setEditingReading(null);
        setPreferredSlot('');
        setModalOpen(true);
      }}
    >
      <div className="space-y-6">
        {/* Welcome & Date Selector Header */}
        <section className="sweety-card bg-gradient-to-r from-white via-sweety-blush/70 to-lavender-50/80 p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-lavender-700 ring-1 ring-pink-200/70">
                <Sparkles className="h-3.5 w-3.5 text-pink-500" />
                A little care, one reading at a time.
              </div>
              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-sweety-navy sm:text-3xl">
                Hello, {firstName}
              </h1>
              <p className="mt-1 text-sm text-sweety-muted">
                Viewing your blood glucose log for{' '}
                <span className="font-semibold text-sweety-navy">
                  {formatDisplayDate(selectedDate)}
                </span>
                .
              </p>
            </div>

            {/* Date Selector */}
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-pink-100 bg-white/90 p-2 shadow-xs">
              <button
                type="button"
                onClick={() => handleDateChange(shiftDateString(selectedDate, -1))}
                className="rounded-xl p-2 text-sweety-slate transition hover:bg-pink-50 hover:text-sweety-navy"
                aria-label="Previous day"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2 px-1">
                <Calendar className="h-4 w-4 text-lavender-600" />
                <input
                  type="date"
                  aria-label="Select date"
                  max={today}
                  value={selectedDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="bg-transparent text-sm font-bold text-sweety-navy focus:outline-none"
                />
              </div>

              <button
                type="button"
                disabled={selectedDate >= today}
                onClick={() => handleDateChange(shiftDateString(selectedDate, 1))}
                className="rounded-xl p-2 text-sweety-slate transition hover:bg-pink-50 hover:text-sweety-navy disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next day"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              {selectedDate !== today && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(today)}
                  className="rounded-xl bg-lavender-50 px-3 py-1.5 text-xs font-bold text-lavender-700 transition hover:bg-lavender-100"
                >
                  Today
                </button>
              )}
            </div>
          </div>
        </section>

        {loadError && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{loadError}</span>
          </div>
        )}

        {/* Daily Summary Cards */}
        <SummaryCards stats={dailyReport} loading={loading} />

        {/* Main Workspace Grid */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-6 xl:col-span-8">
            <DailyReadingsList
              readings={dailyReadings}
              selectedDate={selectedDate}
              deletingId={deletingId}
              onEdit={(reading) => {
                setEditingReading(reading);
                setPreferredSlot('');
                setModalOpen(true);
              }}
              onDelete={(reading) => setDeleteTarget(reading)}
              onAddSlot={(slotValue) => {
                setEditingReading(null);
                setPreferredSlot(slotValue);
                setModalOpen(true);
              }}
            />

            <GlucoseTrendChart
              mode={chartMode}
              onModeChange={setChartMode}
              dailyReadings={dailyReadings}
              series={chartSeries}
              title={
                chartMode === 'daily'
                  ? 'Daily Glucose Curve'
                  : chartMode === 'mtd'
                    ? 'Month-to-Date Trend'
                    : `${monthlyReport?.label || 'Previous Month'} Trend`
              }
            />
          </div>

          {/* Right Column: Add Reading Form */}
          <div className="xl:col-span-4">
            <div className="sweety-card sticky top-6 p-5 sm:p-6">
              <ReadingForm
                selectedDate={selectedDate}
                existingReadingsForDate={dailyReadings}
                onSubmit={handleCreateReading}
                submitLabel="Add Reading"
                title="Add Reading"
                subtitle="Log a fasting or post-meal blood glucose reading (40–600 mg/dl)."
              />
            </div>
          </div>
        </div>

        {/* Reports Overview */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-sweety-navy">Reports Snapshot</h2>
              <p className="text-xs text-sweety-muted">
                Daily, month-to-date, and previous calendar month statistics.
              </p>
            </div>
            <Link
              to="/reports"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-lavender-700 hover:underline"
            >
              Open Full Reports
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ReportsOverviewCards
            dailyReport={dailyReport}
            mtdReport={mtdReport}
            monthlyReport={monthlyReport}
            loading={loading}
          />
        </section>
      </div>

      {/* Add / Edit Modal */}
      <ReadingModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingReading(null);
          setPreferredSlot('');
        }}
        initialData={editingReading}
        selectedDate={selectedDate}
        preferredSlot={preferredSlot}
        existingReadingsForDate={dailyReadings}
        onSubmit={editingReading ? handleUpdateReading : handleCreateReading}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        reading={deleteTarget}
        loading={Boolean(deletingId)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppLayout>
  );
}
