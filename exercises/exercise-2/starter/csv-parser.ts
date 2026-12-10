/**
 * Exercise 2 — Effective Prompting kata.
 *
 * The task is the SAME for all three attempts:
 *   Parse a CSV of test run results and return only the rows where a given
 *   column matches a given value (e.g. status = "failed").
 *
 * Solve it three times with increasing prompt quality, then record your
 * observations in RESULTS.md.
 *
 * A row is represented as a Record<string, string> keyed by the header names.
 */

export type CsvRow = Record<string, string>;

// =====================================================================
// === Attempt 1 — Minimal prompt =====================================
// Write the barest possible comment above the function and let Copilot
// complete it with minimal guidance.
// =====================================================================

export function filterCsvAttempt1(
  csv: string,
  column: string,
  value: string,
): CsvRow[] {
  // this method should filter CSV rows based on a column matching a value
  if (!csv.trim()) return [];

  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];

    if (char === '"') {
      if (inQuotes && csv[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      record.push(field.trim());
      field = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && csv[i + 1] === "\n") i++;
      record.push(field.trim());
      if (record.some((cell) => cell !== "")) records.push(record);
      record = [];
      field = "";
    } else {
      field += char;
    }
  }

  record.push(field.trim());
  if (record.some((cell) => cell !== "")) records.push(record);

  const headers = records.shift();
  if (!headers) return [];
  const columnIndex = headers.indexOf(column);
  if (columnIndex < 0) return [];

  return records
    .filter((cells) => (cells[columnIndex] ?? "") === value)
    .map((cells) => {
      const row: CsvRow = {};
      headers.forEach((header, index) => {
        row[header] = cells[index] ?? "";
      });
      return row;
    });
}

// =====================================================================
// === Attempt 2 — Add specifics ======================================
// Describe inputs, outputs, and edge cases (headers, empty lines,
// whitespace trimming) before implementing.
// =====================================================================
export function filterCsvAttempt2(
  csv: string,
  column: string,
  value: string,
): CsvRow[] {
  // Parse the first line as headers, then return rows whose selected column
  // exactly matches value. Support commas and escaped quotes inside quoted fields.
  if (!csv.trim()) return [];

  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];

    if (char === '"') {
      if (inQuotes && csv[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      record.push(field.trim());
      field = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && csv[i + 1] === "\n") i++;
      record.push(field.trim());
      if (record.some((cell) => cell !== "")) records.push(record);
      record = [];
      field = "";
    } else {
      field += char;
    }
  }

  record.push(field.trim());
  if (record.some((cell) => cell !== "")) records.push(record);

  const headers = records.shift()?.map((header) => header.trim());
  if (!headers) return [];

  const columnIndex = headers.indexOf(column);
  if (columnIndex < 0) return [];

  return records
    .filter((cells) => (cells[columnIndex] ?? "").trim() === value)
    .map((cells) => {
      const row: CsvRow = {};
      headers.forEach((header, index) => {
        row[header] = (cells[index] ?? "").trim();
      });
      return row;
    });
}

// =====================================================================
// === Attempt 3 — Full signature, types & examples ===================
// Provide a complete JSDoc block with @param, @returns and @example,
// plus explicit types, then implement.
// =====================================================================
/**
 * Parses a raw CSV string and returns rows whose selected column exactly
 * matches the requested value.
 *
 * The first non-empty line is treated as the header row. Header names and
 * field values are trimmed. Empty lines are ignored. Quoted fields may contain
 * commas, escaped double quotes (`""`), and newlines.
 *
 * @param csv - Raw CSV text. The first row contains the column headers.
 * @param column - The exact header name whose values should be matched.
 * @param value - The exact, trimmed value to match; whitespace is not included.
 * @returns Matching data rows as objects keyed by the trimmed header names.
 *          Returns an empty array when the input is empty or the header is missing.
 * @example
 * filterCsvAttempt3(
 *   "testName,status\nlogin test,passed\ncheckout test,failed",
 *   "status",
 *   "failed",
 * )
 * // => [{ testName: "checkout test", status: "failed" }]
 */
export function filterCsvAttempt3(
  csv: string,
  column: string,
  value: string,
): CsvRow[] {
  if (!csv.trim()) return [];

  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];

    if (inQuotes) {
      if (char === '"') {
        if (csv[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"' && field.trim() === "") {
      field = "";
      inQuotes = true;
    } else if (char === ",") {
      record.push(field.trim());
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && csv[i + 1] === "\n") i++;
      record.push(field.trim());
      if (record.some((cell) => cell !== "")) records.push(record);
      record = [];
      field = "";
    } else {
      field += char;
    }
  }

  record.push(field.trim());
  if (record.some((cell) => cell !== "")) records.push(record);

  const headers = records.shift()?.map((header) => header.trim());
  if (!headers) return [];

  const columnIndex = headers.indexOf(column.trim());
  if (columnIndex < 0) return [];

  const expectedValue = value.trim();
  return records
    .filter((cells) => (cells[columnIndex] ?? "").trim() === expectedValue)
    .map((cells) => {
      const row: CsvRow = {};
      headers.forEach((header, index) => {
        row[header] = (cells[index] ?? "").trim();
      });
      return row;
    });
}
