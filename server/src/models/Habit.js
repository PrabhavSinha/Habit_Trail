import mongoose from 'mongoose';

const habitSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, minlength: 1, maxlength: 60 },
  description: { type: String, trim: true, maxlength: 200, default: '' },
}, { timestamps: true });

export default mongoose.model('Habit', habitSchema);
