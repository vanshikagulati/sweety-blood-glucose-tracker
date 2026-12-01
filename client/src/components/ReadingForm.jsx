import { useEffect, useState } from 'react';
import { AlertCircle, Calendar, CheckCircle2, Droplet, FileText } from 'lucide-react';
import {
  getTodayDateString,
  READING_SLOTS,
  validateReadingForm,
} from '../utils/glucose';

export default function ReadingForm({
  initialData = null,
  selectedDate,
  preferredSlot = '',
  existingReadingsForDate = [],
  onSubmit,
  onCancel,
  submitLabel = 'Save Reading',
  title = 'Log Blood Glucose',
  subtitle = 'Enter a whole number between 40 and 600 mg/dl.',
  compact = false,
}) {
  const isEditing = Boolean(initialData?.id);
  const today = getTodayDateString();

  const findNextAvailableSlot = () => {
    const used = new Set(existingReadingsForDate.map((r) => r.slot));
    const open = READING_SLOTS.find((s) => !used.has(s.value));
    return open ? open.value : READING_SLOTS[0].value;
  };

  const [readingDate, setReadingDate] = useState(
    initialData?.readingDate || selectedDate || today
  );
  const [slot, setSlot] = useState(
    initialData?.slot || preferredSlot || findNextAvailableSlot()
  );
  const [value, setValue] = useState(
    initialData?.value !== undefined && initialData?.value !== null
      ? String(initialData.value)
      : ''
  );
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEditing && selectedDate) {
      setReadingDate(selectedDate);
    }
  }, [selectedDate, isEditing]);

  useEffect(() => {
    if (!isEditing && preferredSlot) {
      setSlot(preferredSlot);
      setFieldErrors((prev) => ({ ...prev, slot: undefined }));
    }
  }, [preferredSlot, isEditing]);

  useEffect(() => {
    if (!isEditing && !preferredSlot && readingDate === selectedDate) {
      const used = new Set(existingReadingsForDate.map((r) => r.slot));
      const open = READING_SLOTS.find((s) => !used.has(s.value));
      if (open) {
        setSlot((current) => (used.has(current) ? open.value : current));
      }
    }
  }, [existingReadingsForDate, isEditing, preferredSlot, readingDate, selectedDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMsg('');

    // Only enforce local slot/limit list when the selected date matches existingReadingsForDate
    const sameDateList =
      readingDate === selectedDate ? existingReadingsForDate : [];

    const { isValid, errors } = validateReadingForm(
      { value, slot, readingDate },
      sameDateList,
      initialData?.id || null
    );

    if (!isValid) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      await onSubmit({
        value: Number(String(value).trim()),
        slot,
        readingDate,
        notes: notes.trim() || null,
      });

      if (!isEditing) {
        setValue('');
        setNotes('');
        setSuccessMsg('Reading saved successfully.');
      }
    } catch (error) {
      const apiErrors = error.response?.data?.errors;
      const apiMsg =
        error.response?.data?.message ||
        'Could not save reading. Please check your entries.';
      if (apiErrors && typeof apiErrors === 'object') {
        setFieldErrors(apiErrors);
      }
      setServerError(apiMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {!compact && (
        <div className="border-b border-pink-100/80 pb-3">
          <h2 className="text-lg font-bold text-sweety-navy">{title}</h2>
          <p className="text-xs text-sweety-muted">{subtitle}</p>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs font-medium text-emerald-700"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div>
        <label
          htmlFor={`reading-value-${isEditing ? 'edit' : 'add'}`}
          className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sweety-slate"
        >
          <Droplet className="h-3.5 w-3.5 text-pink-500" />
          Glucose Level (mg/dl)
        </label>
        <input
          id={`reading-value-${isEditing ? 'edit' : 'add'}`}
          name="value"
          type="number"
          step="any"
          inputMode="numeric"
          placeholder="e.g. 112"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setFieldErrors((prev) => ({ ...prev, value: undefined }));
            setSuccessMsg('');
          }}
          className={`sweety-input text-base font-semibold ${
            fieldErrors.value ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-100' : ''
          }`}
        />
        {fieldErrors.value && (
          <p className="mt-1.5 text-xs font-semibold text-rose-600">{fieldErrors.value}</p>
        )}
      </div>

      <div>
        <label
          htmlFor={`reading-slot-${isEditing ? 'edit' : 'add'}`}
          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-sweety-slate"
        >
          Meal Slot
        </label>
        <select
          id={`reading-slot-${isEditing ? 'edit' : 'add'}`}
          name="slot"
          value={slot}
          onChange={(e) => {
            setSlot(e.target.value);
            setFieldErrors((prev) => ({ ...prev, slot: undefined }));
            setSuccessMsg('');
          }}
          className={`sweety-input ${
            fieldErrors.slot ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-100' : ''
          }`}
        >
          {READING_SLOTS.map((item) => {
            const isUsedOnDate =
              readingDate === selectedDate &&
              existingReadingsForDate.some(
                (r) => r.slot === item.value && r.id !== initialData?.id
              );
            return (
              <option key={item.value} value={item.value}>
                {item.label}
                {isUsedOnDate ? ' (Already logged)' : ''}
              </option>
            );
          })}
        </select>
        {fieldErrors.slot && (
          <p className="mt-1.5 text-xs font-semibold text-rose-600">{fieldErrors.slot}</p>
        )}
      </div>

      <div>
        <label
          htmlFor={`reading-date-${isEditing ? 'edit' : 'add'}`}
          className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sweety-slate"
        >
          <Calendar className="h-3.5 w-3.5 text-lavender-500" />
          Reading Date
        </label>
        <input
          id={`reading-date-${isEditing ? 'edit' : 'add'}`}
          name="readingDate"
          type="date"
          max={today}
          value={readingDate}
          onChange={(e) => {
            setReadingDate(e.target.value);
            setFieldErrors((prev) => ({ ...prev, readingDate: undefined }));
            setSuccessMsg('');
          }}
          className={`sweety-input ${
            fieldErrors.readingDate
              ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-100'
              : ''
          }`}
        />
        {fieldErrors.readingDate && (
          <p className="mt-1.5 text-xs font-semibold text-rose-600">{fieldErrors.readingDate}</p>
        )}
      </div>

      <div>
        <label
          htmlFor={`reading-notes-${isEditing ? 'edit' : 'add'}`}
          className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sweety-slate"
        >
          <FileText className="h-3.5 w-3.5 text-sweety-muted" />
          Notes <span className="font-normal normal-case text-sweety-muted">(optional)</span>
        </label>
        <textarea
          id={`reading-notes-${isEditing ? 'edit' : 'add'}`}
          name="notes"
          rows={2}
          maxLength={280}
          placeholder="Meal details, activity, or how you felt..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="sweety-input resize-none"
        />
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-1">
        {onCancel && (
          <button type="button" onClick={onCancel} className="sweety-btn-secondary">
            Cancel
          </button>
        )}
        <button type="submit" disabled={submitting} className="sweety-btn-primary flex-1 sm:flex-none">
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
