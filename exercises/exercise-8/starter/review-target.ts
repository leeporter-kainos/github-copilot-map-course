/**
 * Exercise 8 — review target.
 *
 * This file contains DELIBERATE security and quality issues (OWASP Top 10
 * flavours) for your custom `code-reviewer` agent to find. Do NOT ship this.
 *
 * Your job is to run your custom agents against this file — the agents do the
 * reviewing and test-writing, not you.
 */

import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

// Fixed (F4): the API key is read from the environment at runtime, never
// hard-coded in source.
export function getApiKey(): string {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is not configured");
  }
  return apiKey;
}

interface User {
  id: number;
  name: string;
}

// Fixed (F1): parameterised query; the name is never part of the SQL text.
export function findUserQuery(
  db: { query: (sql: string, params: unknown[]) => User[] },
  name: string,
): User[] {
  return db.query("SELECT * FROM users WHERE name = ?", [name]);
}

// Fixed (F2): a small arithmetic parser replaces eval. Only numbers,
// + - * /, brackets, "." and spaces are allowed.
export function calculate(expression: string): number {
  const invalid = (): Error => new Error("Invalid expression");
  if (!/^[0-9+\-*/(). ]*$/.test(expression)) {
    throw invalid();
  }
  const tokens = expression.match(/\d+(?:\.\d+)?|\.\d+|[+\-*/()]|\S/g) ?? [];
  let position = 0;

  // expression := term (("+" | "-") term)*
  function parseExpression(): number {
    let value = parseTerm();
    while (tokens[position] === "+" || tokens[position] === "-") {
      const operator = tokens[position++];
      const right = parseTerm();
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  }

  // term := factor (("*" | "/") factor)*
  function parseTerm(): number {
    let value = parseFactor();
    while (tokens[position] === "*" || tokens[position] === "/") {
      const operator = tokens[position++];
      const right = parseFactor();
      value = operator === "*" ? value * right : value / right;
    }
    return value;
  }

  // factor := ("+" | "-") factor | number | "(" expression ")"
  function parseFactor(): number {
    const token = tokens[position++];
    if (token === "-") return -parseFactor();
    if (token === "+") return parseFactor();
    if (token === "(") {
      const value = parseExpression();
      if (tokens[position++] !== ")") throw invalid();
      return value;
    }
    if (token !== undefined && /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(token)) {
      return Number(token);
    }
    throw invalid();
  }

  const result = parseExpression();
  if (position !== tokens.length) {
    throw invalid();
  }
  return result;
}

// Fixed (F3): salted scrypt instead of unsalted MD5.
// Stored format: "<saltHex>:<hashHex>".
const SALT_BYTES = 16;
const KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(SALT_BYTES);
  const hash = scryptSync(password, salt, KEY_LENGTH);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [saltHex, hashHex] = stored.split(":");
  if (!saltHex || !hashHex || !/^[0-9a-f]+$/i.test(saltHex) || !/^[0-9a-f]+$/i.test(hashHex)) {
    return false;
  }
  const expected = Buffer.from(hashHex, "hex");
  if (expected.length !== KEY_LENGTH) {
    return false;
  }
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), KEY_LENGTH);
  return timingSafeEqual(actual, expected);
}

// Issue: missing input validation + unbounded loop / no bounds checks.
export function getNthItem(items: unknown[], index: number): unknown {
  return items[index];
}

// Fixed (F5): only log whether a key is configured, never the key itself.
export function debugAuth(): void {
  const apiKey = process.env.API_KEY;
  console.log("API key configured:", Boolean(apiKey));
}
