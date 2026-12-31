#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { generatePattern } from "./generator.js";
import { renderPreview } from "./preview.js";
import { exportPattern } from "./exporter.js";

const VERSION = "1.1.0";

const HELP = `
commit — GitHub Contribution Pattern Generator

Usage:
  commit <command> [options]

Commands:
  generate              Generate a contribution pattern
  preview               Preview a saved contribution pattern
  export                Export a pattern as JSON or CSV

Options:
  -t, --type <type>     random, sparse, balanced, dense
  -s, --seed <number>   Reproducible random seed
      --target <number> Exact simulated contribution total
  -o, --output <file>   Output file
  -i, --input <file>    Input pattern file
  -f, --format <format> json or csv
  -h, --help            Show help
  -v, --version         Show version

Examples:
  commit generate
  commit generate --type balanced
  commit generate --type balanced --target 4000 --seed 42
  commit preview
  commit export --format csv

Note:
  Generated contribution totals are simulated preview data.
  They do not create actual GitHub contributions.

Project: https://github.com/itzlicitt/commit
`;

async function main() {
  const { values, positionals } = parseArgs({
    options: {
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
      type: { type: "string", short: "t" },
      seed: { type: "string", short: "s" },
      target: { type: "string" },
      output: { type: "string", short: "o" },
      input: { type: "string", short: "i" },
      format: { type: "string", short: "f" },
    },
    allowPositionals: true,
    strict: true,
  });

  if (values.help) {
    console.log(HELP);
    return;
  }

  if (values.version) {
    console.log(`commit v${VERSION}`);
    return;
  }

  const command = positionals[0];

  if (command === "generate") {
    const seed = values.seed === undefined
      ? Date.now()
      : Number(values.seed);

    if (!Number.isFinite(seed)) {
      throw new Error("Seed must be a valid number.");
    }

    const target = values.target === undefined
      ? undefined
      : Number(values.target);

    if (
      target !== undefined &&
      (!Number.isInteger(target) || target < 0 || target > 5460)
    ) {
      throw new Error("Target must be an integer between 0 and 5460.");
    }

    const pattern = generatePattern({
      type: values.type ?? "random",
      seed,
      target,
    });

    const output = values.output ?? "commit-pattern.json";

    await exportPattern(pattern, output, "json");

    console.log("\nPattern generated successfully!");
    console.log(`Type: ${pattern.type}`);
    console.log(`Seed: ${pattern.seed}`);

    if (pattern.target !== null) {
      console.log(`Requested target: ${pattern.target}`);
    }

    console.log(`Simulated contributions: ${pattern.totalContributions}`);
    console.log(`Saved to: ${output}`);
    console.log("\nRun `commit preview` to see your graph.");
    return;
  }

  if (command === "preview") {
    const input = values.input ?? "commit-pattern.json";
    const pattern = JSON.parse(await readFile(input, "utf8"));

    renderPreview(pattern);
    return;
  }

  if (command === "export") {
    const input = values.input ?? "commit-pattern.json";
    const output = values.output ?? "commit-export.csv";
    const format = values.format ?? "csv";

    const pattern = JSON.parse(await readFile(input, "utf8"));

    await exportPattern(pattern, output, format);

    console.log(`Exported ${format.toUpperCase()} to ${output}`);
    return;
  }

  console.log(HELP);

  if (command) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(`\nError: ${error.message}`);
  process.exitCode = 1;
});
