import prisma from '../config/prisma.js';
import {
  getCalendarMonthRange,
  getMonthStartDateString,
  getPreviousMonthRange,
  getTodayDateString,
  isValidDateString,
  isValidMonthString,
  parseUtcDate,
} from '../utils/dateUtils.js';
import {
  buildDailyTrendSeries,
  calculateStats,
  serializeReading,
  sortReadingsChronologically,
  sortReadingsBySlot,
} from '../utils/readingStats.js';

export async function getDailyReport(req, res, next) {
  try {
    const dateStr = req.query.date ? String(req.query.date) : getTodayDateString();
    if (!isValidDateString(dateStr)) {
      return res.status(400).json({
        message: 'Please provide a valid date in YYYY-MM-DD format.',
      });
    }

    const readings = await prisma.reading.findMany({
      where: {
        userId: req.user.id,
        readingDate: parseUtcDate(dateStr),
      },
    });

    const sorted = sortReadingsBySlot(readings).map(serializeReading);
    const stats = calculateStats(sorted);

    return res.status(200).json({
      date: dateStr,
      ...stats,
      readings: sorted,
      empty: sorted.length === 0,
      emptyMessage:
        sorted.length === 0
          ? `No glucose readings recorded for ${dateStr} yet. Add your first reading to see your daily insights.`
          : null,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMonthToDateReport(req, res, next) {
  try {
    const endDate = req.query.date ? String(req.query.date) : getTodayDateString();
    if (!isValidDateString(endDate)) {
      return res.status(400).json({
        message: 'Please provide a valid date in YYYY-MM-DD format.',
      });
    }

    const startDate = getMonthStartDateString(endDate);

    const readings = await prisma.reading.findMany({
      where: {
        userId: req.user.id,
        readingDate: {
          gte: parseUtcDate(startDate),
          lte: parseUtcDate(endDate),
        },
      },
      orderBy: [{ readingDate: 'asc' }],
    });

    const serialized = sortReadingsChronologically(readings.map(serializeReading), 'asc');
    const stats = calculateStats(serialized);
    const series = buildDailyTrendSeries(serialized);

    return res.status(200).json({
      startDate,
      endDate,
      ...stats,
      series,
      readings: serialized,
      empty: serialized.length === 0,
      emptyMessage:
        serialized.length === 0
          ? `No glucose readings logged between ${startDate} and ${endDate}.`
          : null,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMonthlyReport(req, res, next) {
  try {
    let range;

    if (req.query.month) {
      const monthStr = String(req.query.month);
      if (!isValidMonthString(monthStr)) {
        return res.status(400).json({
          message: 'Please provide a valid month in YYYY-MM format.',
        });
      }
      range = getCalendarMonthRange(monthStr);
    } else {
      const refDate = req.query.date ? String(req.query.date) : getTodayDateString();
      if (!isValidDateString(refDate)) {
        return res.status(400).json({
          message: 'Please provide a valid date in YYYY-MM-DD format.',
        });
      }
      range = getPreviousMonthRange(refDate);
    }

    const readings = await prisma.reading.findMany({
      where: {
        userId: req.user.id,
        readingDate: {
          gte: parseUtcDate(range.startDate),
          lte: parseUtcDate(range.endDate),
        },
      },
      orderBy: [{ readingDate: 'asc' }],
    });

    const serialized = sortReadingsChronologically(readings.map(serializeReading), 'asc');
    const stats = calculateStats(serialized);
    const series = buildDailyTrendSeries(serialized);

    return res.status(200).json({
      month: range.month,
      label: range.label,
      startDate: range.startDate,
      endDate: range.endDate,
      ...stats,
      series,
      readings: serialized,
      empty: serialized.length === 0,
      emptyMessage:
        serialized.length === 0
          ? `No glucose readings found for ${range.label}.`
          : null,
    });
  } catch (error) {
    return next(error);
  }
}
