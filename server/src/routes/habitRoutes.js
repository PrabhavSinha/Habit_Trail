import { Router } from 'express';
import { body } from 'express-validator';
import { checkIn, createHabit, deleteHabit, listHabits, undoCheckIn, updateHabit } from '../controllers/habitController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);
router.get('/', asyncHandler(listHabits));
router.post('/', [body('name').trim().notEmpty().withMessage('Habit name is required.').isLength({ max: 60 }).withMessage('Habit name must be 60 characters or fewer.'), body('description').optional().trim().isLength({ max: 200 }).withMessage('Description must be 200 characters or fewer.')], validate, asyncHandler(createHabit));
router.put('/:id', [
  body('name').optional().trim().notEmpty().withMessage('Habit name cannot be empty.').isLength({ max: 60 }).withMessage('Habit name must be 60 characters or fewer.'),
  body('description').optional().trim().isLength({ max: 200 }).withMessage('Description must be 200 characters or fewer.'),
], validate, asyncHandler(updateHabit));
router.delete('/:id', asyncHandler(deleteHabit));
router.post('/:id/logs', asyncHandler(checkIn));
router.delete('/:id/logs/:date', asyncHandler(undoCheckIn));
export default router;
