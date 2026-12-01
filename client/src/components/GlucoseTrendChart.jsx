import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { SLOT_LABEL_MAP } from '../utils/glucose';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;

  return (
    <div className="rounded-2xl border border-pink-100 bg-white/95 p-3 shadow-soft backdrop-blur-sm">
      <p className="text-xs font-bold text-sweety-navy">{item?.fullLabel || label}</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-xs">
            <span className="font-medium text-sweety-muted">{entry.name}:</span>
            <span className="font-bold text-sweety-navy">{entry.value} mg/dl</span>
          </div>
        ))}
        {item?.count !== undefined && (
          <p className="pt-0.5 text-[11px] font-medium text-lavender-700">
            {item.count} {item.count === 1 ? 'reading' : 'readings'} logged
          </p>
        )}
      </div>
    </div>
  );
}

export default function GlucoseTrendChart({
  mode = 'daily',
  dailyReadings = [],
  series = [],
  title = 'Glucose Trend',
  subtitle = 'Target healthy range (70–140 mg/dl) shaded in lavender.',
  onModeChange,
}) {
  const dailyData = dailyReadings.map((r) => ({
    name: SLOT_LABEL_MAP[r.slot]?.replace(' (fasting)', '') || r.slotLabel,
    fullLabel: `${r.slotLabel} (${r.readingDate})`,
    value: r.value,
  }));

  const rangeData = series.map((pt) => ({
    name: pt.shortDate,
    fullLabel: pt.date,
    average: pt.average,
    highest: pt.highest,
    lowest: pt.lowest,
    count: pt.count,
  }));

  const data = mode === 'daily' ? dailyData : rangeData;

  return (
    <section className="sweety-card p-5 sm:p-6" aria-label="Glucose trend chart">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-pink-100/80 pb-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-sweety-navy">
            <TrendingUp className="h-5 w-5 text-lavender-600" />
            {title}
          </h2>
          <p className="text-xs text-sweety-muted">{subtitle}</p>
        </div>

        {onModeChange && (
          <div className="inline-flex rounded-xl bg-sweety-blush p-1 ring-1 ring-pink-100">
            {[
              { id: 'daily', label: 'Daily Slots' },
              { id: 'mtd', label: 'Month-to-Date' },
              { id: 'prev', label: 'Prev Month' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onModeChange(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  mode === tab.id
                    ? 'bg-white text-lavender-700 shadow-xs'
                    : 'text-sweety-muted hover:text-sweety-navy'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {data.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-pink-200 bg-sweety-blush/40 p-6 text-center mt-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lavender-50 text-lavender-600">
            <TrendingUp className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-bold text-sweety-navy">No trend data for this period</p>
          <p className="mt-1 max-w-xs text-xs text-sweety-muted">
            Once readings are recorded for this view, your blood glucose curve and target range will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="sweetyAreaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#F472B6" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="#FCE7F3" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: '#64748B', fontSize: 12, fontWeight: 500 }}
                axisLine={{ stroke: '#FBCFE8' }}
                tickLine={false}
              />
              <YAxis
                domain={[40, 'auto']}
                tick={{ fill: '#64748B', fontSize: 12, fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceArea y1={70} y2={140} fill="#EDE9FE" fillOpacity={0.45} />
              {mode === 'daily' ? (
                <Area
                  type="monotone"
                  dataKey="value"
                  name="Glucose"
                  stroke="#7C3AED"
                  strokeWidth={3}
                  fill="url(#sweetyAreaGradient)"
                  dot={{ r: 5, fill: '#F472B6', stroke: '#FFFFFF', strokeWidth: 2 }}
                  activeDot={{ r: 7, fill: '#7C3AED', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              ) : (
                <>
                  <Area
                    type="monotone"
                    dataKey="average"
                    name="Daily Avg"
                    stroke="#7C3AED"
                    strokeWidth={2.75}
                    fill="url(#sweetyAreaGradient)"
                    dot={{ r: 4, fill: '#7C3AED', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                    activeDot={{ r: 6 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="highest"
                    name="Highest"
                    stroke="#F472B6"
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    fill="none"
                  />
                </>
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
