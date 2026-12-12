import { describe, expect, it } from 'vitest';
import { calculateStreaks } from '../src/utils/streak.js';

describe('calculateStreaks', () => {
  it('returns zero for no logs', () => expect(calculateStreaks([], '2025-01-10')).toEqual({ currentStreak: 0, longestStreak: 0 }));
  it('counts a check-in today', () => expect(calculateStreaks(['2025-01-10'], '2025-01-10')).toEqual({ currentStreak: 1, longestStreak: 1 }));
  it('keeps yesterday streak alive before today is done', () => expect(calculateStreaks(['2025-01-09'], '2025-01-10').currentStreak).toBe(1));
  it('resets the current streak after a gap', () => expect(calculateStreaks(['2025-01-06', '2025-01-08'], '2025-01-10').currentStreak).toBe(0));
  it('separates current from longest streak', () => expect(calculateStreaks(['2025-01-01', '2025-01-02', '2025-01-03', '2025-01-10'], '2025-01-10')).toEqual({ currentStreak: 1, longestStreak: 3 }));
  it('handles a month boundary', () => expect(calculateStreaks(['2025-01-31', '2025-02-01'], '2025-02-01')).toEqual({ currentStreak: 2, longestStreak: 2 }));
  it('handles a year boundary', () => expect(calculateStreaks(['2024-12-31', '2025-01-01'], '2025-01-01').currentStreak).toBe(2));
  it('counts a run ending yesterday', () => expect(calculateStreaks(['2025-01-08', '2025-01-09'], '2025-01-10')).toEqual({ currentStreak: 2, longestStreak: 2 }));
  it('ignores duplicate date inputs', () => expect(calculateStreaks(['2025-01-10', '2025-01-10'], '2025-01-10').longestStreak).toBe(1));
  it('selects the latest contiguous run', () => expect(calculateStreaks(['2025-01-01', '2025-01-02', '2025-01-08', '2025-01-09'], '2025-01-09')).toEqual({ currentStreak: 2, longestStreak: 2 }));
});
