import { AlertTriangle, X } from 'lucide-react';
import ReadingForm from './ReadingForm';

export function ReadingModal({
  isOpen,
  onClose,
  initialData,
  selectedDate,
  preferredSlot,
  existingReadingsForDate,
  onSubmit,
}) {
  if (!isOpen) return null;

  const isEditing = Boolean(initialData?.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit glucose reading' : 'Add glucose reading'}
    >
      <div className="sweety-card w-full max-w-md p-6 shadow-soft">
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-pink-100 pb-3">
          <div>
            <h3 className="text-lg font-bold text-sweety-navy">
              {isEditing ? 'Edit Glucose Reading' : 'Log Blood Glucose'}
            </h3>
            <p className="text-xs text-sweety-muted">
              {isEditing
                ? 'Update your glucose value, meal slot, date, or notes.'
                : 'Record a whole number between 40 and 600 mg/dl.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-sweety-muted transition hover:bg-pink-50 hover:text-sweety-navy"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ReadingForm
          compact
          initialData={initialData}
          selectedDate={selectedDate}
          preferredSlot={preferredSlot}
          existingReadingsForDate={existingReadingsForDate}
          submitLabel={isEditing ? 'Update Reading' : 'Save Reading'}
          onSubmit={async (payload) => {
            await onSubmit(payload);
            onClose();
          }}
          onCancel={onClose}
        />
      </div>
    </div>
  );
}

export function DeleteConfirmModal({ reading, onConfirm, onCancel, loading = false }) {
  if (!reading) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Confirm delete reading"
    >
      <div className="sweety-card w-full max-w-sm p-6 shadow-soft">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-sweety-navy">Delete reading?</h3>
            <p className="mt-1 text-xs leading-relaxed text-sweety-muted">
              Are you sure you want to remove the{' '}
              <span className="font-semibold text-sweety-navy">{reading.slotLabel}</span> reading of{' '}
              <span className="font-semibold text-sweety-navy">{reading.value} mg/dl</span> on{' '}
              {reading.readingDate}?
            </p>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2.5">
          <button type="button" onClick={onCancel} className="sweety-btn-secondary">
            Keep Reading
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="inline-flex items-center justify-center rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
          >
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
