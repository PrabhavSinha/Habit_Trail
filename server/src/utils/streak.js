function previousDate(date) {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() - 1);
  return value.toISOString().slice(0, 10);
}

export function calculateStreaks(logDates, today) {
  const dates = [...new Set(logDates)].sort();
  const set = new Set(dates);
  let longestStreak = 0;
  let run = 0;
  let prior = null;

  for (const date of dates) {
    run = prior && previousDate(date) === prior ? run + 1 : 1;
    longestStreak = Math.max(longestStreak, run);
    prior = date;
  }

  let currentStreak = 0;
  let cursor = set.has(today) ? today : previousDate(today);
  if (set.has(cursor)) {
    currentStreak = 1;
    while (set.has(previousDate(cursor))) {
      cursor = previousDate(cursor);
      currentStreak += 1;
    }
  }
  return { currentStreak, longestStreak };
}
