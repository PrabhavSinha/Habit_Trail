import { validationResult } from 'express-validator';

export function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({ success: false, message: 'Please check the highlighted fields.', errors: result.array().map(({ path, msg }) => ({ field: path, message: msg })) });
  }
  next();
}
