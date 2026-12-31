const DAY = 86400000;
const TOTAL_DAYS = 364;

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

export function generatePattern({
  type = "random",
  seed = Date.now(),
  endDate,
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

  return {
    version: 1,
    type,
    seed: Number(seed),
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
