import { Router } from 'express';
import { body } from 'express-validator';
import { login, me, register } from '../controllers/authController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.post('/register', [body('name').trim().notEmpty().withMessage('Name is required.').isLength({ max: 80 }), body('email').trim().isEmail().withMessage('Enter a valid email.').normalizeEmail(), body('password').isString().isLength({ min: 8 }).withMessage('Password must be at least 8 characters.')], validate, asyncHandler(register));
router.post('/login', [body('email').trim().isEmail().withMessage('Enter a valid email.').normalizeEmail(), body('password').isString().notEmpty().withMessage('Password is required.')], validate, asyncHandler(login));
router.get('/me', requireAuth, me);
export default router;
