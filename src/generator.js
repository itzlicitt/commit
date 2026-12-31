const DAY = 86400000;
const TOTAL_DAYS = 364;
const MAX_PER_DAY = 15;

const PATTERNS = {
  random:   { min: 0, max: 12, probability: 0.75 },
  sparse:   { min: 1, max: 4, probability: 0.25 },
  balanced: { min: 2, max: 7, probability: 0.9 },
  dense:    { min: 5, max: 15, probability: 0.98 },
};

function seededRandom(seed) {
  let state = Number(seed) >>> 0;

  return () => {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function randomInt(random, min, max) {
  return Math.floor(random() * (max - min + 1)) + min;
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function applyTarget(contributions, target, random) {
  const capacity = TOTAL_DAYS * MAX_PER_DAY;

  if (!Number.isInteger(target) || target < 0 || target > capacity) {
    throw new Error(`Target must be between 0 and ${capacity}.`);
  }

  const originalTotal = contributions.reduce(
    (sum, day) => sum + day.count,
    0
  );

  if (target === 0) {
    contributions.forEach(day => day.count = 0);
    return;
  }

  // Scale the original pattern to the requested total.
  if (originalTotal > 0) {
    for (const day of contributions) {
      day.count = Math.min(
        MAX_PER_DAY,
        Math.floor((day.count * target) / originalTotal)
      );
    }
  }

  let currentTotal = contributions.reduce(
    (sum, day) => sum + day.count,
    0
  );

  // Distribute the remaining contributions.
  while (currentTotal < target) {
    const available = [];

    for (let i = 0; i < contributions.length; i++) {
      if (contributions[i].count < MAX_PER_DAY) {
        available.push(i);
      }
    }

    if (available.length === 0) {
      throw new Error("Unable to reach requested target.");
    }

    const index = available[randomInt(random, 0, available.length - 1)];

    contributions[index].count++;
    currentTotal++;
  }
}

export function generatePattern({
  type = "random",
  seed = Date.now(),
  endDate,
  target,
} = {}) {
  const config = PATTERNS[type];

  if (!config) {
    throw new Error(
      `Unknown pattern "${type}". Available: ${Object.keys(PATTERNS).join(", ")}`
    );
  }

  const random = seededRandom(seed);

  const end = endDate
    ? new Date(`${endDate}T00:00:00.000Z`)
    : new Date();

  if (Number.isNaN(end.getTime())) {
    throw new Error("Invalid end date. Use YYYY-MM-DD.");
  }

  end.setUTCHours(0, 0, 0, 0);
  end.setUTCDate(end.getUTCDate() - end.getUTCDay());

  const start = new Date(end.getTime() - (TOTAL_DAYS - 1) * DAY);
  const contributions = [];

  for (let i = 0; i < TOTAL_DAYS; i++) {
    const date = new Date(start.getTime() + i * DAY);
    const active = random() < config.probability;

    contributions.push({
      date: formatDate(date),
      count: active ? randomInt(random, config.min, config.max) : 0,
    });
  }

  if (target !== undefined) {
    applyTarget(contributions, target, random);
  }

  return {
    version: 1,
    type,
    seed: Number(seed),
    simulated: true,
    target: target ?? null,
    startDate: formatDate(start),
    endDate: formatDate(end),
    totalDays: TOTAL_DAYS,
    totalContributions: contributions.reduce(
      (total, day) => total + day.count,
      0
    ),
    contributions,
  };
}
