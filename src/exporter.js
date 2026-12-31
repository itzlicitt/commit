import { writeFile } from "node:fs/promises";

export async function exportPattern(pattern, output, format = "json") {
  if (format === "json") {
    await writeFile(output, JSON.stringify(pattern, null, 2) + "\n");
    return;
  }

  if (format === "csv") {
    const rows = ["date,count"];

    for (const day of pattern.contributions) {
      rows.push(`${day.date},${day.count}`);
    }

    await writeFile(output, rows.join("\n") + "\n");
    return;
  }

  throw new Error(`Unsupported export format: ${format}`);
}
