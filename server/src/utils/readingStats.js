import { formatUtcDate } from './dateUtils.js';
import { SLOT_LABELS, SLOT_ORDER } from './validation.js';

export function getGlucoseStatus(value) {
  if (value < 70) {
    return { key: 'low', label: 'Low' };
  }
  if (value <= 140) {
    return { key: 'normal', label: 'In Range' };
  }
  if (value <= 180) {
    return { key: 'elevated', label: 'Elevated' };
  }
  return { key: 'high', label: 'High' };
}

export function serializeReading(reading) {
  const status = getGlucoseStatus(reading.value);
  return {
    id: reading.id,
    userId: reading.userId,
    value: reading.value,
    slot: reading.slot,
    slotLabel: SLOT_LABELS[reading.slot] || reading.slot,
    readingDate: formatUtcDate(reading.readingDate),
    notes: reading.notes || null,
    status: status.key,
    statusLabel: status.label,
    createdAt: reading.createdAt,
    updatedAt: reading.updatedAt,
  };
}

export function sortReadingsBySlot(readings) {
  return [...readings].sort((a, b) => {
    const slotA = SLOT_ORDER[a.slot] ?? 99;
    const slotB = SLOT_ORDER[b.slot] ?? 99;
    return slotA - slotB;
  });
}

export function sortReadingsChronologically(readings, direction = 'asc') {
  const factor = direction === 'desc' ? -1 : 1;
  return [...readings].sort((a, b) => {
    const dateA = typeof a.readingDate === 'string' ? a.readingDate : formatUtcDate(a.readingDate);
    const dateB = typeof b.readingDate === 'string' ? b.readingDate : formatUtcDate(b.readingDate);
    if (dateA !== dateB) {
      return dateA < dateB ? -1 * factor : 1 * factor;
    }
    const slotA = SLOT_ORDER[a.slot] ?? 99;
    const slotB = SLOT_ORDER[b.slot] ?? 99;
    return slotA - slotB;
  });
}

export function calculateStats(readings) {
  if (!readings || readings.length === 0) {
    return {
      highest: null,
      lowest: null,
      average: null,
      count: 0,
    };
  }

  let highest = -Infinity;
  let lowest = Infinity;
  let sum = 0;

  for (const reading of readings) {
    if (reading.value > highest) highest = reading.value;
    if (reading.value < lowest) lowest = reading.value;
    sum += reading.value;
  }

  const average = Math.round((sum / readings.length) * 10) / 10;

  return {
    highest,
    lowest,
    average,
    count: readings.length,
  };
}

export function buildDailyTrendSeries(serializedReadings) {
  const byDate = new Map();

  for (const reading of serializedReadings) {
    const date = reading.readingDate;
    if (!byDate.has(date)) {
      byDate.set(date, {
        date,
        values: [],
        morningFasting: null,
        afterBreakfast: null,
        afterLunch: null,
        afterDinner: null,
      });
    }
    const entry = byDate.get(date);
    entry.values.push(reading.value);
    if (reading.slot === 'MORNING_FASTING') entry.morningFasting = reading.value;
    if (reading.slot === 'AFTER_BREAKFAST') entry.afterBreakfast = reading.value;
    if (reading.slot === 'AFTER_LUNCH') entry.afterLunch = reading.value;
    if (reading.slot === 'AFTER_DINNER') entry.afterDinner = reading.value;
  }

  return Array.from(byDate.values())
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((entry) => {
      const sum = entry.values.reduce((acc, v) => acc + v, 0);
      const average = Math.round((sum / entry.values.length) * 10) / 10;
      return {
        date: entry.date,
        shortDate: entry.date.slice(5),
        average,
        highest: Math.max(...entry.values),
        lowest: Math.min(...entry.values),
        count: entry.values.length,
        morningFasting: entry.morningFasting,
        afterBreakfast: entry.afterBreakfast,
        afterLunch: entry.afterLunch,
        afterDinner: entry.afterDinner,
      };
    });
}
