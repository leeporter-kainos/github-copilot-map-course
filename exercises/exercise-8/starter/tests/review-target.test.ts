/**
 * Regression tests for the code-reviewer findings (F1–F5) on review-target.ts.
 *
 * Each test describes the SAFE behaviour we want. Against the original unsafe
 * file, the security tests fail with normal assertion errors.
 *
 * Safety note: process.exit is replaced with a harmless spy in the calculate
 * tests, so even the old eval-based code cannot stop the test runner.
 */
import { describe, it, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
// Namespace import, so functions that do not exist yet (getApiKey,
// verifyPassword) give a clear test failure instead of a load error.
import * as target from "../review-target.ts";

const sourceCode = readFileSync(new URL("../review-target.ts", import.meta.url), "utf8");

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

interface User {
  id: number;
  name: string;
}

interface RecordedQuery {
  sql: string;
  params: unknown[] | undefined;
}

// A fake database that records every query it receives.
function createFakeDatabase(): {
  db: { query: (sql: string, params: unknown[]) => User[] };
  calls: RecordedQuery[];
} {
  const calls: RecordedQuery[] = [];
  const db = {
    query: (sql: string, params: unknown[]): User[] => {
      calls.push({ sql, params });
      return [];
    },
  };
  return { db, calls };
}

// Looks up an exported function by name, or fails the test if it is missing.
function getExportedFunction<T extends (...args: never[]) => unknown>(name: string): T {
  const value: unknown = (target as Record<string, unknown>)[name];
  assert.equal(typeof value, "function", `${name} is not exported from review-target.ts`);
  return value as T;
}

type GetApiKey = () => string;
type VerifyPassword = (password: string, stored: string) => boolean;

const SAFE_SQL = "SELECT * FROM users WHERE name = ?";

// Saves and restores process.env.API_KEY around each test that changes it.
function preserveApiKeyEnv(): void {
  let original: string | undefined;
  beforeEach(() => {
    original = process.env.API_KEY;
  });
  afterEach(() => {
    if (original === undefined) {
      delete process.env.API_KEY;
    } else {
      process.env.API_KEY = original;
    }
    mock.restoreAll();
  });
}

// ---------------------------------------------------------------------------
// F1 (HIGH) — SQL injection in findUserQuery
// ---------------------------------------------------------------------------

describe("F1 — findUserQuery uses a parameterised query", () => {
  it("sends the fixed SQL text with a ? placeholder", () => {
    const { db, calls } = createFakeDatabase();

    target.findUserQuery(db, "alice");

    assert.equal(calls[0].sql, SAFE_SQL);
  });

  it("passes the name only as the first parameter", () => {
    const { db, calls } = createFakeDatabase();

    target.findUserQuery(db, "alice");

    assert.deepEqual(calls[0].params, ["alice"]);
    assert.ok(!calls[0].sql.includes("alice"), `SQL contained the name: ${calls[0].sql}`);
  });

  it("treats a classic injection payload as a literal value", () => {
    const { db, calls } = createFakeDatabase();
    const payload = "' OR '1'='1";

    target.findUserQuery(db, payload);

    assert.equal(calls[0].sql, SAFE_SQL);
    assert.deepEqual(calls[0].params, [payload]);
  });

  it("returns whatever the database returns", () => {
    const users: User[] = [{ id: 1, name: "alice" }];
    const db = { query: (): User[] => users };

    assert.deepEqual(target.findUserQuery(db, "alice"), users);
  });
});

// ---------------------------------------------------------------------------
// F2 (HIGH) — eval code injection in calculate
// ---------------------------------------------------------------------------

describe("F2 — calculate does not eval untrusted input", () => {
  let exitSpy: ReturnType<typeof mock.method>;
  let logSpy: ReturnType<typeof mock.method>;

  beforeEach(() => {
    // Safety net: if eval is still used, these calls are caught, not run.
    exitSpy = mock.method(process, "exit", () => undefined);
    logSpy = mock.method(console, "log", () => undefined);
  });

  afterEach(() => {
    mock.restoreAll();
  });

  it("follows operator precedence: 2+3*4 is 14", () => {
    assert.equal(target.calculate("2+3*4"), 14);
  });

  it("supports brackets and division: (1+2)/4 is 0.75", () => {
    assert.equal(target.calculate("(1+2)/4"), 0.75);
  });

  it("supports decimals and spaces", () => {
    assert.equal(target.calculate(" 1.5 * 2 - 1 "), 2);
  });

  it("rejects process.exit() without calling it", () => {
    assert.throws(() => target.calculate("process.exit()"), new Error("Invalid expression"));
    assert.equal(exitSpy.mock.callCount(), 0, "process.exit was executed");
  });

  it("rejects alert(1)", () => {
    assert.throws(() => target.calculate("alert(1)"), new Error("Invalid expression"));
  });

  it("rejects a statement after a semicolon without running it", () => {
    assert.throws(() => target.calculate("2;console.log(1)"), new Error("Invalid expression"));
    assert.equal(logSpy.mock.callCount(), 0, "console.log was executed");
  });

  it("rejects an empty expression", () => {
    assert.throws(() => target.calculate(""), new Error("Invalid expression"));
  });

  it("rejects an incomplete expression", () => {
    assert.throws(() => target.calculate("2+"), new Error("Invalid expression"));
  });
});

// ---------------------------------------------------------------------------
// F3 (MEDIUM) — unsalted MD5 in hashPassword
// ---------------------------------------------------------------------------

describe("F3 — hashPassword uses a salted, slow hash", () => {
  const password = "correct horse battery staple";

  it("gives different outputs when hashing the same password twice", () => {
    assert.notEqual(target.hashPassword(password), target.hashPassword(password));
  });

  it("does not return an MD5 hex digest", () => {
    const md5 = createHash("md5").update(password).digest("hex");
    const hashed = target.hashPassword(password);

    assert.notEqual(hashed, md5);
    assert.doesNotMatch(hashed, /^[0-9a-f]{32}$/);
  });

  it("returns salt and hash in the form saltHex:hashHex", () => {
    assert.match(target.hashPassword(password), /^[0-9a-f]{32}:[0-9a-f]+$/);
  });

  it("verifyPassword returns true for the correct password", () => {
    const verifyPassword = getExportedFunction<VerifyPassword>("verifyPassword");

    assert.equal(verifyPassword(password, target.hashPassword(password)), true);
  });

  it("verifyPassword returns false for a wrong password", () => {
    const verifyPassword = getExportedFunction<VerifyPassword>("verifyPassword");

    assert.equal(verifyPassword("wrong password", target.hashPassword(password)), false);
  });

  it("verifyPassword returns false for a malformed stored value", () => {
    const verifyPassword = getExportedFunction<VerifyPassword>("verifyPassword");

    assert.equal(verifyPassword(password, "not-a-valid-hash"), false);
  });
});

// ---------------------------------------------------------------------------
// F4 (MEDIUM) — hard-coded API key
// ---------------------------------------------------------------------------

describe("F4 — API key is loaded from the environment", () => {
  preserveApiKeyEnv();

  it("source code contains no sk-live- secret", () => {
    assert.ok(!sourceCode.includes("sk-live-"), "review-target.ts contains a hard-coded sk-live key");
  });

  it("getApiKey returns the value of process.env.API_KEY", () => {
    const getApiKey = getExportedFunction<GetApiKey>("getApiKey");
    process.env.API_KEY = "test-key-from-env";

    assert.equal(getApiKey(), "test-key-from-env");
  });

  it("getApiKey throws when API_KEY is missing", () => {
    const getApiKey = getExportedFunction<GetApiKey>("getApiKey");
    delete process.env.API_KEY;

    assert.throws(() => getApiKey(), new Error("API_KEY is not configured"));
  });

  it("getApiKey throws when API_KEY is empty", () => {
    const getApiKey = getExportedFunction<GetApiKey>("getApiKey");
    process.env.API_KEY = "";

    assert.throws(() => getApiKey(), new Error("API_KEY is not configured"));
  });
});

// ---------------------------------------------------------------------------
// F5 (MEDIUM) — debugAuth logs the API key
// ---------------------------------------------------------------------------

describe("F5 — debugAuth never logs the API key", () => {
  preserveApiKeyEnv();

  function captureLogs(): string[] {
    const logSpy = mock.method(console, "log", () => undefined);
    target.debugAuth();
    return logSpy.mock.calls.map((call) => call.arguments.map(String).join(" "));
  }

  it("does not log the hard-coded sk-live key", () => {
    const logged = captureLogs().join("\n");

    assert.ok(!logged.includes("sk-live-"), `API key was logged: ${logged}`);
  });

  it("does not log a key supplied through API_KEY", () => {
    const secret = "env-secret-should-never-be-logged";
    process.env.API_KEY = secret;

    const logged = captureLogs().join("\n");

    assert.ok(!logged.includes(secret), `API key was logged: ${logged}`);
  });

  it("logs only whether the key is configured", () => {
    process.env.API_KEY = "some-key";

    assert.deepEqual(captureLogs(), ["API key configured: true"]);
  });

  it("reports false when the key is missing, without throwing", () => {
    delete process.env.API_KEY;

    assert.deepEqual(captureLogs(), ["API key configured: false"]);
  });
});
