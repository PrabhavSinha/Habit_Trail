import { describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import HabitLog from '../src/models/HabitLog.js';

describe('HabitLog date validation', () => {
  it('rejects impossible calendar dates even when created outside the API', async () => {
    const log = new HabitLog({
      habit: new mongoose.Types.ObjectId(),
      user: new mongoose.Types.ObjectId(),
      date: '2025-02-31',
    });

    await expect(log.validate()).rejects.toMatchObject({
      errors: { date: { message: 'Check-in date must be a valid YYYY-MM-DD value.' } },
    });
  });
});
