import mongoose from 'mongoose';
import Habit from '../models/Habit.js';
import HabitLog from '../models/HabitLog.js';
import { calculateStreaks } from '../utils/streak.js';
import { dateInAppTimeZone, isValidDateString } from '../utils/today.js';

function invalid(message) { return Object.assign(new Error(message), { status: 400 }); }

export async function listHabits(req, res) {
  const today = dateInAppTimeZone();
  const habits = await Habit.find({ user: req.user.id }).sort({ createdAt: 1 }).lean();
  const logs = await HabitLog.find({ user: req.user.id, habit: { $in: habits.map((h) => h._id) } }).select('habit date').lean();
  const byHabit = new Map();
  for (const log of logs) {
    const key = log.habit.toString();
    byHabit.set(key, [...(byHabit.get(key) ?? []), log.date]);
  }
  const data = habits.map((habit) => {
    const dates = byHabit.get(habit._id.toString()) ?? [];
    return { ...habit, doneToday: dates.includes(today), ...calculateStreaks(dates, today) };
  });
  res.json({ success: true, data });
}

export async function createHabit(req, res) {
  const habit = await Habit.create({ ...req.body, user: req.user.id });
  res.status(201).json({ success: true, data: { ...habit.toObject(), doneToday: false, currentStreak: 0, longestStreak: 0 } });
}

export async function updateHabit(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw invalid('Invalid habit ID.');
  const updates = {};
  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.description !== undefined) updates.description = req.body.description;
  const habit = await Habit.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, updates, { returnDocument: 'after', runValidators: true });
  if (!habit) return res.status(404).json({ success: false, message: 'Habit not found.', errors: [] });
  res.json({ success: true, data: habit });
}

export async function deleteHabit(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw invalid('Invalid habit ID.');
  const habit = await Habit.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!habit) return res.status(404).json({ success: false, message: 'Habit not found.', errors: [] });
  await HabitLog.deleteMany({ habit: habit._id, user: req.user.id });
  res.json({ success: true, data: { id: habit._id } });
}

export async function checkIn(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw invalid('Invalid habit ID.');
  const habit = await Habit.findOne({ _id: req.params.id, user: req.user.id });
  if (!habit) return res.status(404).json({ success: false, message: 'Habit not found.', errors: [] });
  const date = dateInAppTimeZone();
  await HabitLog.create({ habit: habit._id, user: req.user.id, date });
  res.status(201).json({ success: true, data: { date } });
}

export async function undoCheckIn(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw invalid('Invalid habit ID.');
  const { date } = req.params;
  if (!isValidDateString(date)) throw invalid('Date must be a valid YYYY-MM-DD value.');
  if (date > dateInAppTimeZone()) throw invalid('Future dates are not allowed.');
  const habit = await Habit.findOne({ _id: req.params.id, user: req.user.id });
  if (!habit) return res.status(404).json({ success: false, message: 'Habit not found.', errors: [] });
  const result = await HabitLog.deleteOne({ habit: habit._id, user: req.user.id, date });
  if (!result.deletedCount) return res.status(404).json({ success: false, message: 'Check-in not found.', errors: [] });
  res.json({ success: true, data: { date } });
}
