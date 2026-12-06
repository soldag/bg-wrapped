/**
 * Compares every locale file in src/translations with the generated en.json.
 *
 * Errors: missing-id, unused-id. Warnings: empty-message, wrong-order.
 * With --fix, rewrites each file in en.json order, adds missing ids with empty
 * messages and drops unused ids.
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Messages = Record<string, string>;

enum Severity {
  Error = "error",
  Warning = "warning",
}

enum Rule {
  MissingId = "missing-id",
  UnusedId = "unused-id",
  EmptyMessage = "empty-message",
  WrongOrder = "wrong-order",
}

interface Problem {
  file: string;
  rule: Rule;
  severity: Severity;
  id?: string;
}

const TRANSLATIONS_DIR = join(import.meta.dirname, "..", "src", "translations");
const SOURCE_FILE = "en.json";

function readMessages(file: string): Messages {
  return JSON.parse(readFileSync(join(TRANSLATIONS_DIR, file), "utf8"));
}

function check(file: string, source: Messages, target: Messages): Problem[] {
  const sourceIds = Object.keys(source);
  const targetIds = Object.keys(target);
  const toProblem =
    (rule: Rule, severity: Severity) =>
    (id: string): Problem => ({ file, rule, severity, id });

  const problems = [
    ...sourceIds
      .filter((id) => !(id in target))
      .map(toProblem(Rule.MissingId, Severity.Error)),
    ...targetIds
      .filter((id) => !(id in source))
      .map(toProblem(Rule.UnusedId, Severity.Error)),
    ...targetIds
      .filter((id) => id in source && target[id].trim() === "")
      .map(toProblem(Rule.EmptyMessage, Severity.Warning)),
  ];

  const sharedSourceOrder = sourceIds.filter((id) => id in target);
  const sharedTargetOrder = targetIds.filter((id) => id in source);
  if (sharedSourceOrder.some((id, index) => sharedTargetOrder[index] !== id)) {
    problems.push({ file, rule: Rule.WrongOrder, severity: Severity.Warning });
  }

  return problems;
}

function fix(file: string, source: Messages, target: Messages): void {
  const fixed: Messages = Object.fromEntries(
    Object.keys(source).map((id) => [id, target[id] ?? ""]),
  );
  writeFileSync(
    join(TRANSLATIONS_DIR, file),
    JSON.stringify(fixed, null, 2),
    "utf8",
  );
}

function main(): void {
  const shouldFix = process.argv.includes("--fix");
  const source = readMessages(SOURCE_FILE);
  const files = readdirSync(TRANSLATIONS_DIR).filter(
    (file) => file.endsWith(".json") && file !== SOURCE_FILE,
  );

  let errorCount = 0;
  for (const file of files) {
    const target = readMessages(file);
    if (shouldFix) {
      fix(file, source, target);
    }

    const problems = check(
      file,
      source,
      shouldFix ? readMessages(file) : target,
    );
    for (const problem of problems) {
      const suffix = problem.id ? ` ${problem.id}` : "";
      console.log(
        `${problem.file}: ${problem.severity} ${problem.rule}${suffix}`,
      );
      if (problem.severity === Severity.Error) {
        errorCount += 1;
      }
    }
  }

  if (errorCount > 0) {
    console.log(`\n${errorCount} error(s) found.`);
    process.exit(1);
  }

  console.log("Translations OK.");
}

main();
