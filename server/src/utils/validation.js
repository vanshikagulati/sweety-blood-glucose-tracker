import { isFutureDate, isValidDateString } from './dateUtils.js';

export const READING_SLOTS = [
  'MORNING_FASTING',
  'AFTER_BREAKFAST',
  'AFTER_LUNCH',
  'AFTER_DINNER',
];

export const SLOT_LABELS = {
  MORNING_FASTING: 'Morning (fasting)',
  AFTER_BREAKFAST: 'After breakfast',
  AFTER_LUNCH: 'After lunch',
  AFTER_DINNER: 'After dinner',
};

export const SLOT_ORDER = {
  MORNING_FASTING: 0,
  AFTER_BREAKFAST: 1,
  AFTER_LUNCH: 2,
  AFTER_DINNER: 3,
};

export const GLUCOSE_MIN = 40;
export const GLUCOSE_MAX = 600;
export const MAX_READINGS_PER_DAY = 4;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegisterInput({ name, email, password }) {
  const errors = {};

  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!trimmedName) {
    errors.name = 'Full name is required.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Name must be at least 2 characters long.';
  } else if (trimmedName.length > 80) {
    errors.name = 'Name cannot exceed 80 characters.';
  }

  if (!normalizedEmail) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(normalizedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!rawPassword) {
    errors.password = 'Password is required.';
  } else if (rawPassword.length < 6) {
    errors.password = 'Password must be at least 6 characters long.';
  } else if (rawPassword.length > 100) {
    errors.password = 'Password cannot exceed 100 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      name: trimmedName,
      email: normalizedEmail,
      password: rawPassword,
    },
  };
}

export function validateLoginInput({ email, password }) {
  const errors = {};

  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!normalizedEmail) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(normalizedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!rawPassword) {
    errors.password = 'Password is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      email: normalizedEmail,
      password: rawPassword,
    },
  };
}

export function validateReadingInput({ value, slot, readingDate, notes }) {
  const errors = {};

  // 1. Validate glucose value
  let parsedValue = null;
  if (
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '')
  ) {
    errors.value = 'Glucose value is required.';
  } else {
    const rawStr = String(value).trim();
    const numeric = Number(rawStr);
    if (!Number.isFinite(numeric) || !/^-?\d+(\.\d+)?$/.test(rawStr) || !Number.isInteger(numeric)) {
      errors.value = 'Glucose value must be a whole number.';
    } else if (numeric < GLUCOSE_MIN) {
      errors.value = `Glucose value must be at least ${GLUCOSE_MIN} mg/dl.`;
    } else if (numeric > GLUCOSE_MAX) {
      errors.value = `Glucose value cannot exceed ${GLUCOSE_MAX} mg/dl.`;
    } else {
      parsedValue = numeric;
    }
  }

  // 2. Validate slot
  const normalizedSlot = typeof slot === 'string' ? slot.trim().toUpperCase() : '';
  if (!READING_SLOTS.includes(normalizedSlot)) {
    errors.slot = 'Please select a valid reading slot.';
  }

  // 3. Validate date
  const dateStr = typeof readingDate === 'string' ? readingDate.trim() : '';
  if (!dateStr || !isValidDateString(dateStr)) {
    errors.readingDate = 'Please select a valid date.';
  } else if (isFutureDate(dateStr)) {
    errors.readingDate = 'Future dates are not allowed.';
  }

  // 4. Optional notes
  let cleanedNotes = null;
  if (notes !== undefined && notes !== null) {
    if (typeof notes !== 'string') {
      errors.notes = 'Notes must be plain text.';
    } else {
      const trimmedNotes = notes.trim();
      if (trimmedNotes.length > 280) {
        errors.notes = 'Notes cannot exceed 280 characters.';
      } else if (trimmedNotes.length > 0) {
        cleanedNotes = trimmedNotes;
      }
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      value: parsedValue,
      slot: normalizedSlot,
      readingDate: dateStr,
      notes: cleanedNotes,
    },
  };
}
