import { Coffee, Moon, Pencil, Plus, Sun, Trash2, Utensils } from 'lucide-react';
import { getGlucoseStatusMeta, READING_SLOTS } from '../utils/glucose';

const SLOT_ICONS = {
  MORNING_FASTING: Sun,
  AFTER_BREAKFAST: Coffee,
  AFTER_LUNCH: Utensils,
  AFTER_DINNER: Moon,
};

export default function DailyReadingsList({
  readings = [],
  selectedDate,
  onEdit,
  onDelete,
  onAddSlot,
  deletingId = null,
}) {
  const bySlot = new Map(readings.map((r) => [r.slot, r]));

  return (
    <section className="sweety-card p-5 sm:p-6" aria-label="Daily readings">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-pink-100/80 pb-4">
        <div>
          <h2 className="text-lg font-bold text-sweety-navy">Daily Meal Slots</h2>
          <p className="text-xs text-sweety-muted">
            Up to 4 readings per day — one per meal slot for {selectedDate}.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-lavender-50 px-3 py-1 text-xs font-bold text-lavender-700 ring-1 ring-lavender-200/70">
          {readings.length} of 4 completed
        </span>
      </div>

      {readings.length === 0 && (
        <div className="mt-4 rounded-2xl border border-dashed border-pink-200 bg-sweety-blush/50 px-4 py-4 text-center">
          <p className="text-sm font-semibold text-sweety-navy">
            No readings logged for this day yet
          </p>
          <p className="mt-1 text-xs text-sweety-muted">
            Use the form alongside or click any slot below to record your blood glucose reading.
          </p>
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {READING_SLOTS.map((slotMeta) => {
          const reading = bySlot.get(slotMeta.value);
          const SlotIcon = SLOT_ICONS[slotMeta.value] || Sun;

          if (!reading) {
            return (
              <div
                key={slotMeta.value}
                className="flex flex-col justify-between rounded-2xl border border-dashed border-pink-200/90 bg-pink-50/30 p-4 transition hover:border-lavender-300 hover:bg-lavender-50/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-pink-500 shadow-xs ring-1 ring-pink-100">
                      <SlotIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-sweety-navy">{slotMeta.label}</p>
                      <p className="text-xs text-sweety-muted">{slotMeta.hint}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs font-medium text-sweety-muted">Not recorded</span>
                  <button
                    type="button"
                    onClick={() => onAddSlot?.(slotMeta.value)}
                    className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-lavender-700 ring-1 ring-lavender-200 transition hover:bg-lavender-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Log slot
                  </button>
                </div>
              </div>
            );
          }

          const statusMeta = getGlucoseStatusMeta(reading.value);

          return (
            <div
              key={slotMeta.value}
              className="flex flex-col justify-between rounded-2xl border border-pink-100 bg-gradient-to-br from-white to-pink-50/35 p-4 shadow-xs transition hover:border-lavender-200 hover:shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-lavender-100 to-pink-100 text-lavender-700">
                    <SlotIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-sweety-navy">{slotMeta.label}</p>
                    <span
                      className={`mt-1 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-2xl font-extrabold text-sweety-navy">{reading.value}</span>
                  <span className="ml-1 text-xs font-semibold text-sweety-muted">mg/dl</span>
                </div>
              </div>

              {reading.notes && (
                <p className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-xs text-sweety-slate ring-1 ring-pink-100/70">
                  {reading.notes}
                </p>
              )}

              <div className="mt-3.5 flex items-center justify-end gap-2 border-t border-pink-100/70 pt-3">
                <button
                  type="button"
                  onClick={() => onEdit?.(reading)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-sweety-slate transition hover:bg-lavender-50 hover:text-lavender-700"
                  aria-label={`Edit ${slotMeta.label} reading`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  disabled={deletingId === reading.id}
                  onClick={() => onDelete?.(reading)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                  aria-label={`Delete ${slotMeta.label} reading`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deletingId === reading.id ? 'Removing...' : 'Delete'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
