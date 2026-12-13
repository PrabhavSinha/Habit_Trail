import mongoose from 'mongoose';
import { isValidDateString } from '../utils/today.js';

const habitLogSchema = new mongoose.Schema({
  habit: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: {
    type: String,
    required: true,
    validate: { validator: isValidDateString, message: 'Check-in date must be a valid YYYY-MM-DD value.' },
  },
}, { timestamps: true });

habitLogSchema.index({ habit: 1, date: 1 }, { unique: true });

export default mongoose.model('HabitLog', habitLogSchema);
