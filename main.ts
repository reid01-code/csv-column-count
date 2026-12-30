// CSV column counter (Node 22, standard library only).
//
// For each input line, prints the number of fields: commas outside double
// quotes separate fields, a double quote opens a quoted section until the
// next double quote, and a doubled double quote inside a quoted section is
// one literal quote. Field count is commas-outside-quotes + 1, so an empty
// line has 1 field. Lines are processed in input order; a final line
// without a trailing newline still counts, a trailing newline does not add
// an extra line, and an empty file produces empty output. An unclosed
// quote simply keeps the rest of its line quoted, per the state machine.
//
// IO: the first *.in file in MAKEFUN_INPUT_DIR (default /input) is counted
// into the same-named *.out in MAKEFUN_OUTPUT_DIR (default /output). With
// no .in file present, stdin is counted to stdout. Work is done on raw
// bytes: commas, quotes and newlines are ASCII, so UTF-8 content in fields
// can never be mistaken for structure.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Byte constants for the three structural characters.
const COMMA = 0x2c;
const QUOTE = 0x22;
const NEWLINE = 0x0a;

function countFields(input: Buffer, start: number, end: number): number {
  let fields = 1;
  let inQuotes = false;
  for (let i = start; i < end; i++) {
    const byte = input[i]!;
    if (byte === QUOTE) {
      if (inQuotes && i + 1 < end && input[i + 1] === QUOTE) {
        i++; // doubled quote inside quotes: one literal quote, stay quoted
      } else {
        inQuotes = !inQuotes;
      }
    } else if (byte === COMMA && !inQuotes) {
      fields++;
    }
  }
  return fields;
}

function countCsv(input: Buffer): Buffer {
  if (input.length === 0) return Buffer.alloc(0);
  const counts: string[] = [];
  let pos = 0;
  for (;;) {
    const nl = input.indexOf(NEWLINE, pos);
    if (nl === -1) {
      counts.push(String(countFields(input, pos, input.length)));
      break;
    }
    counts.push(String(countFields(input, pos, nl)));
    pos = nl + 1;
    if (pos === input.length) break; // trailing newline: no extra line
  }
  return Buffer.from(counts.join("\n") + "\n", "utf8");
}

// --------------------------------------------------------------------- IO
const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

let inName: string | undefined;
try {
  inName = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort()[0];
} catch {
  inName = undefined; // no input directory: fall through to stdin
}

if (inName !== undefined) {
  const data = readFileSync(join(inputDir, inName));
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, inName.slice(0, -3) + ".out"), countCsv(data));
} else {
  const chunks: Buffer[] = [];
  process.stdin.on("data", (chunk: Buffer) => chunks.push(chunk));
  process.stdin.on("end", () => {
    process.stdout.write(countCsv(Buffer.concat(chunks)));
  });
}
