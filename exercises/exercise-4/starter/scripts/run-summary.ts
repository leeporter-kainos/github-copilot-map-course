import { spawnSync } from "node:child_process";

const result = spawnSync(
  process.execPath,
  ["--import", "tsx", "--test", "--test-reporter=tap", "tests/api.test.ts"],
  { cwd: new URL("../", import.meta.url), encoding: "utf8" },
);

if (result.error) throw result.error;
if (result.stderr) process.stderr.write(result.stderr);
if (result.signal) {
  throw new Error(`Test runner terminated by ${result.signal}.`);
}

function count(label: string): number {
  const match = result.stdout.match(new RegExp(`^# ${label} (\\d+)$`, "m"));
  if (!match) {
    process.stderr.write(result.stdout);
    throw new Error(`Could not read the "${label}" count from the test runner.`);
  }
  return Number(match[1]);
}

const total = count("tests");
const passed = count("pass");
const failed = count("fail");

console.log(`Tests: ${total} total, ${passed} passed, ${failed} failed`);
console.log(`Status: ${result.status === 0 && failed === 0 ? "ALL PASSED" : "FAILED"}`);

if (failed > 0) {
  console.log("Failures (including containing suites):");
  for (const match of result.stdout.matchAll(/^\s*not ok \d+ - (.+)$/gm)) {
    console.log(`- ${match[1]}`);
  }
}

process.exitCode = result.status || (failed > 0 ? 1 : 0);
