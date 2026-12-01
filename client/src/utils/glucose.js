export const READING_SLOTS = [
  {
    value: 'MORNING_FASTING',
    label: 'Morning (fasting)',
    shortLabel: 'Morning',
    hint: 'Before breakfast, after waking',
  },
  {
    value: 'AFTER_BREAKFAST',
    label: 'After breakfast',
    shortLabel: 'Breakfast',
    hint: '1–2 hours after morning meal',
  },
  {
    value: 'AFTER_LUNCH',
    label: 'After lunch',
    shortLabel: 'Lunch',
    hint: '1–2 hours after midday meal',
  },
  {
    value: 'AFTER_DINNER',
    label: 'After dinner',
    shortLabel: 'Dinner',
    hint: '1–2 hours after evening meal',
  },
];

export const SLOT_LABEL_MAP = Object.fromEntries(
  READING_SLOTS.map((slot) => [slot.value, slot.label])
);

export const GLUCOSE_MIN = 40;
export const GLUCOSE_MAX = 600;
export const MAX_READINGS_PER_DAY = 4;

export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftDateString(dateStr, deltaDays) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return date.toISOString().slice(0, 10);
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function getGlucoseStatusMeta(value) {
  if (value === null || value === undefined) {
    return {
      key: 'none',
      label: 'No Data',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    };
  }
  if (value < 70) {
    return {
      key: 'low',
      label: 'Low',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    };
  }
  if (value <= 140) {
    return {
      key: 'normal',
      label: 'In Range',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
  }
  if (value <= 180) {
    return {
      key: 'elevated',
      label: 'Elevated',
      badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    };
  }
  return {
    key: 'high',
    label: 'High',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  };
}

export function validateReadingForm(
  { value, slot, readingDate },
  existingReadingsForDate = [],
  editingReadingId = null
) {
  const errors = {};
  const today = getTodayDateString();

  // Value validation
  const rawValue = value === undefined || value === null ? '' : String(value).trim();
  if (rawValue === '') {
    errors.value = 'Glucose value is required.';
  } else {
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed) || !/^-?\d+(\.\d+)?$/.test(rawValue) || !Number.isInteger(parsed)) {
      errors.value = 'Glucose value must be a whole number.';
    } else if (parsed < GLUCOSE_MIN) {
      errors.value = `Glucose value must be at least ${GLUCOSE_MIN} mg/dl.`;
    } else if (parsed > GLUCOSE_MAX) {
      errors.value = `Glucose value cannot exceed ${GLUCOSE_MAX} mg/dl.`;
    }
  }

  // Slot validation
  if (!READING_SLOTS.some((item) => item.value === slot)) {
    errors.slot = 'Please select a valid reading slot.';
  }

  // Date validation
  if (!readingDate || !/^\d{4}-\d{2}-\d{2}$/.test(readingDate)) {
    errors.readingDate = 'Please select a valid date.';
  } else if (readingDate > today) {
    errors.readingDate = 'Future dates are not allowed.';
  }

  // Slot & 4-reading limit checks for same date (when caller supplies day's readings)
  if (readingDate && !errors.readingDate && existingReadingsForDate.length > 0) {
    const otherReadings = existingReadingsForDate.filter((r) => r.id !== editingReadingId);
    if (!errors.slot && otherReadings.some((r) => r.slot === slot)) {
      errors.slot = 'A reading for this slot already exists on the selected date.';
    } else if (otherReadings.length >= MAX_READINGS_PER_DAY) {
      errors.readingDate = `Maximum of ${MAX_READINGS_PER_DAY} readings per day has been reached for this date.`;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
