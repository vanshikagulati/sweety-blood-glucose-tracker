import { CalendarDays, CalendarRange, Clock } from 'lucide-react';

function ReportStatRow({ label, value, suffix = 'mg/dl' }) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-sweety-blush/55 px-3 py-2">
      <span className="text-xs font-medium text-sweety-muted">{label}</span>
      <span className="text-sm font-extrabold text-sweety-navy">
        {value !== null && value !== undefined ? (
          <>
            {value}
            {suffix ? <span className="ml-1 text-[11px] font-semibold text-sweety-muted">{suffix}</span> : null}
          </>
        ) : (
          '--'
        )}
      </span>
    </div>
  );
}

export default function ReportsOverviewCards({
  dailyReport,
  mtdReport,
  monthlyReport,
  loading = false,
}) {
  const panels = [
    {
      title: 'Daily Summary',
      subtitle: dailyReport?.date ? `Selected date: ${dailyReport.date}` : 'Selected day',
      icon: Clock,
      report: dailyReport,
      emptyText: 'No readings logged on this date yet.',
      badgeBg: 'bg-pink-50 text-pink-600',
    },
    {
      title: 'Month-to-Date',
      subtitle:
        mtdReport?.startDate && mtdReport?.endDate
          ? `${mtdReport.startDate} to ${mtdReport.endDate}`
          : '1st of month to selected date',
      icon: CalendarDays,
      report: mtdReport,
      emptyText: 'No readings logged from month start through this date.',
      badgeBg: 'bg-lavender-50 text-lavender-600',
    },
    {
      title: 'Previous Month',
      subtitle: monthlyReport?.label || 'Previous calendar month',
      icon: CalendarRange,
      report: monthlyReport,
      emptyText: 'No readings recorded during the previous calendar month.',
      badgeBg: 'bg-indigo-50 text-indigo-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {panels.map((panel) => {
        const Icon = panel.icon;
        const report = panel.report;
        const isEmpty = !loading && (!report || report.count === 0);

        return (
          <div key={panel.title} className="sweety-card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-sweety-navy">{panel.title}</h3>
                  <p className="mt-0.5 text-xs text-sweety-muted">{panel.subtitle}</p>
                </div>
                <div className={`rounded-xl p-2 ${panel.badgeBg}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>

              {loading ? (
                <div className="mt-4 space-y-2">
                  <div className="h-8 animate-pulse rounded-xl bg-pink-100/70" />
                  <div className="h-8 animate-pulse rounded-xl bg-pink-100/70" />
                  <div className="h-8 animate-pulse rounded-xl bg-pink-100/70" />
                </div>
              ) : isEmpty ? (
                <div className="mt-4 rounded-2xl border border-dashed border-pink-200 bg-sweety-blush/40 p-4 text-center">
                  <p className="text-xs font-semibold text-sweety-navy">Nothing to summarize yet</p>
                  <p className="mt-1 text-xs text-sweety-muted">{panel.emptyText}</p>
                </div>
              ) : (
                <div className="mt-4 space-y-2">
                  <ReportStatRow label="Highest" value={report.highest} />
                  <ReportStatRow label="Lowest" value={report.lowest} />
                  <ReportStatRow label="Average" value={report.average} />
                  <ReportStatRow label="Readings Count" value={report.count} suffix="entries" />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
