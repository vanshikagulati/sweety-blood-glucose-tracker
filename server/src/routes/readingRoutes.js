import { Router } from 'express';
import {
  createReading,
  deleteReading,
  getReadingById,
  getReadings,
  updateReading,
} from '../controllers/readingController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = Router();

router.use(authMiddleware);

router.post('/', createReading);
router.get('/', getReadings);
router.get('/:id', getReadingById);
router.put('/:id', updateReading);
router.delete('/:id', deleteReading);

export default router;
