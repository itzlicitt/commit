const RESET = "\x1b[0m";

const COLORS = [
  "\x1b[38;5;236m",
  "\x1b[38;5;22m",
  "\x1b[38;5;28m",
  "\x1b[38;5;34m",
  "\x1b[38;5;46m",
];

function level(count) {
  if (count === 0) return 0;
  if (count <= 3) return 1;
  if (count <= 6) return 2;
  if (count <= 10) return 3;
  return 4;
}

export function renderPreview(pattern) {
  const days = pattern.contributions;

  if (!Array.isArray(days) || days.length !== 364) {
    throw new Error("Invalid contribution pattern.");
  }

  const weeks = [];

  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  console.log("\n       CONTRIBUTION GRAPH\n");

  for (let day = 0; day < 7; day++) {
    let line = ` ${weekdays[day].padEnd(4)} `;

    for (const week of weeks) {
      const count = week[day].count;
      const color = COLORS[level(count)];

      line += `${color}■${RESET} `;
    }

    console.log(line);
  }

  console.log("\n       Less  " +
    COLORS[0] + "■ " + RESET +
    COLORS[1] + "■ " + RESET +
    COLORS[2] + "■ " + RESET +
    COLORS[3] + "■ " + RESET +
    COLORS[4] + "■" + RESET + "  More");

  console.log(`\n Total contributions: ${pattern.totalContributions}`);
  console.log(` Date range: ${pattern.startDate} → ${pattern.endDate}`);
  console.log(` Pattern: ${pattern.type}\n`);
}
