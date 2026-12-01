import prisma from '../config/prisma.js';
import {
  isValidDateString,
  parseUtcDate,
} from '../utils/dateUtils.js';
import {
  calculateStats,
  serializeReading,
  sortReadingsChronologically,
} from '../utils/readingStats.js';
import {
  MAX_READINGS_PER_DAY,
  READING_SLOTS,
  validateReadingInput,
} from '../utils/validation.js';

export async function createReading(req, res, next) {
  try {
    const body = req.body || {};
    const { isValid, errors, data } = validateReadingInput({
      value: body.value,
      slot: body.slot,
      readingDate: body.readingDate ?? body.date,
      notes: body.notes,
    });

    if (!isValid) {
      const firstMessage = Object.values(errors)[0];
      return res.status(400).json({
        message: firstMessage,
        errors,
      });
    }

    const targetDate = parseUtcDate(data.readingDate);
    const existingForDate = await prisma.reading.findMany({
      where: {
        userId: req.user.id,
        readingDate: targetDate,
      },
    });

    const duplicateSlot = existingForDate.find((item) => item.slot === data.slot);
    if (duplicateSlot) {
      const msg = 'A reading for this slot already exists on the selected date.';
      return res.status(409).json({
        message: msg,
        errors: { slot: msg },
      });
    }

    if (existingForDate.length >= MAX_READINGS_PER_DAY) {
      const msg = `Maximum of ${MAX_READINGS_PER_DAY} readings per day has been reached for this date.`;
      return res.status(400).json({
        message: msg,
        errors: { readingDate: msg },
      });
    }

    const created = await prisma.reading.create({
      data: {
        userId: req.user.id,
        value: data.value,
        slot: data.slot,
        readingDate: targetDate,
        notes: data.notes,
      },
    });

    return res.status(201).json({
      message: 'Reading added successfully.',
      reading: serializeReading(created),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getReadings(req, res, next) {
  try {
    const { date, startDate, endDate, slot } = req.query;
    const where = {
      userId: req.user.id,
    };

    if (date !== undefined) {
      if (!isValidDateString(String(date))) {
        return res.status(400).json({ message: 'Please provide a valid date (YYYY-MM-DD).' });
      }
      where.readingDate = parseUtcDate(String(date));
    } else if (startDate !== undefined || endDate !== undefined) {
      const dateFilter = {};
      if (startDate !== undefined) {
        if (!isValidDateString(String(startDate))) {
          return res.status(400).json({ message: 'Please provide a valid startDate (YYYY-MM-DD).' });
        }
        dateFilter.gte = parseUtcDate(String(startDate));
      }
      if (endDate !== undefined) {
        if (!isValidDateString(String(endDate))) {
          return res.status(400).json({ message: 'Please provide a valid endDate (YYYY-MM-DD).' });
        }
        dateFilter.lte = parseUtcDate(String(endDate));
      }
      where.readingDate = dateFilter;
    }

    if (slot !== undefined) {
      const normalizedSlot = String(slot).trim().toUpperCase();
      if (!READING_SLOTS.includes(normalizedSlot)) {
        return res.status(400).json({ message: 'Please provide a valid reading slot.' });
      }
      where.slot = normalizedSlot;
    }

    const rawReadings = await prisma.reading.findMany({
      where,
      orderBy: [{ readingDate: 'desc' }, { createdAt: 'asc' }],
    });

    const serialized = sortReadingsChronologically(
      rawReadings.map(serializeReading),
      date ? 'asc' : 'desc'
    );

    return res.status(200).json({
      readings: serialized,
      stats: calculateStats(serialized),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getReadingById(req, res, next) {
  try {
    const { id } = req.params;
    const reading = await prisma.reading.findUnique({
      where: { id },
    });

    if (!reading) {
      return res.status(404).json({
        message: 'Reading not found.',
      });
    }

    if (reading.userId !== req.user.id) {
      return res.status(403).json({
        message: 'You do not have permission to access this reading.',
      });
    }

    return res.status(200).json({
      reading: serializeReading(reading),
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateReading(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.reading.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        message: 'Reading not found.',
      });
    }

    if (existing.userId !== req.user.id) {
      return res.status(403).json({
        message: 'You do not have permission to modify this reading.',
      });
    }

    const body = req.body || {};
    const existingDateStr = existing.readingDate.toISOString().slice(0, 10);

    const { isValid, errors, data } = validateReadingInput({
      value: body.value !== undefined ? body.value : existing.value,
      slot: body.slot !== undefined ? body.slot : existing.slot,
      readingDate:
        body.readingDate !== undefined
          ? body.readingDate
          : body.date !== undefined
            ? body.date
            : existingDateStr,
      notes: body.notes !== undefined ? body.notes : existing.notes,
    });

    if (!isValid) {
      const firstMessage = Object.values(errors)[0];
      return res.status(400).json({
        message: firstMessage,
        errors,
      });
    }

    const targetDate = parseUtcDate(data.readingDate);
    const sameDateReadings = await prisma.reading.findMany({
      where: {
        userId: req.user.id,
        readingDate: targetDate,
        NOT: { id: existing.id },
      },
    });

    const duplicateSlot = sameDateReadings.find((item) => item.slot === data.slot);
    if (duplicateSlot) {
      const msg = 'A reading for this slot already exists on the selected date.';
      return res.status(409).json({
        message: msg,
        errors: { slot: msg },
      });
    }

    if (sameDateReadings.length >= MAX_READINGS_PER_DAY) {
      const msg = `Maximum of ${MAX_READINGS_PER_DAY} readings per day has been reached for this date.`;
      return res.status(400).json({
        message: msg,
        errors: { readingDate: msg },
      });
    }

    const updated = await prisma.reading.update({
      where: { id: existing.id },
      data: {
        value: data.value,
        slot: data.slot,
        readingDate: targetDate,
        notes: data.notes,
      },
    });

    return res.status(200).json({
      message: 'Reading updated successfully.',
      reading: serializeReading(updated),
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteReading(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.reading.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        message: 'Reading not found.',
      });
    }

    if (existing.userId !== req.user.id) {
      return res.status(403).json({
        message: 'You do not have permission to delete this reading.',
      });
    }

    await prisma.reading.delete({
      where: { id: existing.id },
    });

    return res.status(200).json({
      message: 'Reading deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
}
