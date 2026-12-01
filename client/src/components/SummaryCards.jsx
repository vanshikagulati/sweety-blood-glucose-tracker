import { Activity, ArrowDownRight, ArrowUpRight, ClipboardList } from 'lucide-react';

export default function SummaryCards({ stats, loading = false }) {
  const cards = [
    {
      label: 'Daily Average',
      value: stats?.average !== null && stats?.average !== undefined ? `${stats.average}` : '--',
      unit: stats?.average !== null && stats?.average !== undefined ? 'mg/dl' : 'No readings yet',
      icon: Activity,
      accent: 'from-lavender-500 to-purple-600',
      softBg: 'bg-lavender-50 text-lavender-600',
    },
    {
      label: 'Highest Reading',
      value: stats?.highest !== null && stats?.highest !== undefined ? `${stats.highest}` : '--',
      unit: stats?.highest !== null && stats?.highest !== undefined ? 'mg/dl' : 'No readings yet',
      icon: ArrowUpRight,
      accent: 'from-rose-400 to-pink-500',
      softBg: 'bg-pink-50 text-pink-600',
    },
    {
      label: 'Lowest Reading',
      value: stats?.lowest !== null && stats?.lowest !== undefined ? `${stats.lowest}` : '--',
      unit: stats?.lowest !== null && stats?.lowest !== undefined ? 'mg/dl' : 'No readings yet',
      icon: ArrowDownRight,
      accent: 'from-sky-400 to-indigo-500',
      softBg: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Readings Logged',
      value: `${stats?.count ?? 0} / 4`,
      unit: (stats?.count ?? 0) === 4 ? 'All daily slots logged' : 'Daily slot progress',
      icon: ClipboardList,
      accent: 'from-emerald-400 to-teal-500',
      softBg: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="sweety-card relative overflow-hidden p-5 transition hover:-translate-y-0.5 hover:shadow-soft"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sweety-muted">
                  {card.label}
                </p>
                <div className="mt-2 flex items-baseline gap-1.5">
                  {loading ? (
                    <div className="h-8 w-20 animate-pulse rounded-lg bg-pink-100" />
                  ) : (
                    <span className="text-3xl font-extrabold tracking-tight text-sweety-navy">
                      {card.value}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs font-medium text-sweety-muted">{card.unit}</p>
              </div>
              <div className={`rounded-2xl p-2.5 ${card.softBg}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
