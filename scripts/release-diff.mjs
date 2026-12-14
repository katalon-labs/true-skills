#!/usr/bin/env node
/**
 * release-diff.mjs - compare the names in Katalon True Platform release notes with docs/mcp-tools.json.
 *
 * Release notes name new MCP tools and feature switches in backticks. This script reads every
 * backticked token (inline spans and fenced blocks) and sorts the names against the tool contract,
 * so a per-release sync starts from a list instead of a manual read. Run it from the repo root:
 *
 *   node scripts/release-diff.mjs <release-note.md> [...] [--json] [--strict] [--contract <file>]
 *
 * Report sections:
 *   new        tool-shaped snake_case names that no contract list knows. Review each one; a real
 *              tool goes to `unconfirmed` with a note until check-mcp-live shows it.
 *   announced  names already in `unconfirmed` that a note mentions. Candidates for promotion.
 *   retired    retired names a note mentions, with the replacement skills use.
 *   known      how many names are already in `tools`, `nonTools`, or `chatgptOnly`.
 *   switches   camelCase tokens, such as feature switches and API fields. Review by hand.
 *
 * The report ends with the "reviewed through" text from `unconfirmedNote`. Exit code 0, or 1 with
 * `--strict` when `new` is not empty. Exit code 2 on a usage or read error. `--contract` reads
 * another contract file (the tests use it). No external dependencies - Node >= 18, ESM.
 */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// Copied from TOOL_PREFIXES in scripts/validate-skills.mjs. Keep the two lists in step.
// Includes `export`, `push`, and `resolve`, which release notes in 2026-12 named tools with.
const TOOL_PREFIXES = [
  "find", "read", "create", "list", "get", "fetch", "update", "manage", "analyze", "build",
  "prepare", "confirm", "delete", "move", "duplicate", "link", "unlink", "rerun", "search", "stop",
  "schedule",
  "export", "push", "resolve",
];

const SNAKE = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)+$/;
const CAMEL = /^[a-z]+(?:[A-Z][a-z0-9]+)+$/;
const FENCE = /^(```|~~~)[^\n]*\n([\s\S]*?)^\1[ \t]*$/gm;
const INLINE = /(`+)([\s\S]*?[^`])\1(?!`)/g;

/** True when the first segment of a snake_case name is a known tool verb. */
export function isToolShaped(name) {
  return SNAKE.test(name) && TOOL_PREFIXES.includes(name.split("_")[0]);
}

/** Every snake_case and camelCase token inside backticks, fenced blocks included. Sorted, unique. */
export function extractReleaseTokens(text) {
  const spans = [];
  const rest = String(text).replace(FENCE, (_, _fence, body) => {
    spans.push(body);
    return "\n";
  });
  for (const m of rest.matchAll(INLINE)) spans.push(m[2]);
  const out = new Set();
  for (const span of spans) {
    for (const word of span.split(/[^A-Za-z0-9_]+/)) {
      if (SNAKE.test(word) || CAMEL.test(word)) out.add(word);
    }
  }
  return [...out].sort();
}

/** Sort tokens into the report sections. Pure function, used by tests. */
export function diffAgainstContract(tokens, contract) {
  const tools = new Set((contract.tools || []).map((t) => t.name));
  const unconfirmed = contract.unconfirmed || {};
  const retired = contract.retired || {};
  const other = new Set([...(contract.nonTools || []), ...(contract.chatgptOnly || [])].map((t) => t.name));

  const result = { new: [], announced: [], retired: [], known: 0, switches: [] };
  for (const token of [...new Set(tokens)].sort()) {
    if (CAMEL.test(token)) result.switches.push(token);
    else if (tools.has(token) || other.has(token)) result.known += 1;
    else if (token in unconfirmed) result.announced.push({ name: token, note: unconfirmed[token] });
    else if (token in retired) result.retired.push({ name: token, use: retired[token] });
    else if (isToolShaped(token)) result.new.push(token);
  }
  return result;
}

/** The sentence of unconfirmedNote that says which release was reviewed last. */
export function reviewedThrough(contract) {
  const note = contract.unconfirmedNote || "";
  const hit = note.match(/[^.]*\breviewed\b[^.]*\./i);
  return (hit ? hit[0] : note).trim() || "(no unconfirmedNote in the contract)";
}

function main(argv) {
  const files = [];
  let contractPath = join(ROOT, "docs", "mcp-tools.json");
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--contract") contractPath = resolve(argv[++i] || "");
    else if (!argv[i].startsWith("--")) files.push(argv[i]);
  }
  const strict = argv.includes("--strict");
  const asJson = argv.includes("--json");
  if (argv.includes("--help") || files.length === 0) {
    console.error("usage: node scripts/release-diff.mjs <release-note.md> [...] [--json] [--strict] [--contract <file>]");
    process.exit(argv.includes("--help") ? 0 : 2);
  }
  if (!existsSync(contractPath)) {
    console.error(`${contractPath} is missing`);
    process.exit(2);
  }
  const contract = JSON.parse(readFileSync(contractPath, "utf8"));

  const seenIn = new Map();
  for (const f of files) {
    let text;
    try {
      text = readFileSync(resolve(f), "utf8");
    } catch (e) {
      console.error(`cannot read ${f}: ${e.message}`);
      process.exit(2);
    }
    for (const token of extractReleaseTokens(text)) {
      if (!seenIn.has(token)) seenIn.set(token, []);
      seenIn.get(token).push(f);
    }
  }
  const d = diffAgainstContract([...seenIn.keys()], contract);
  const through = reviewedThrough(contract);

  if (asJson) {
    console.log(JSON.stringify({ ...d, reviewedThrough: through }, null, 2));
  } else {
    const where = (name) => (files.length > 1 ? `  (${seenIn.get(name).join(", ")})` : "");
    const list = (title, items, fmt) => {
      console.log(`\n${title} (${items.length})`);
      for (const x of items) console.log("  - " + fmt(x));
    };
    console.log(`Release notes: ${files.length}. Backticked names: ${seenIn.size}. Contract: ${contract.contract || "unknown"}.`);
    list("New tool names (add to unconfirmed with a note after review)", d.new, (n) => n + where(n));
    list("Announced names mentioned (promote only after check-mcp-live shows them)", d.announced, (x) => x.name + where(x.name));
    list("Retired names mentioned", d.retired, (x) => `${x.name}  (skills use: ${x.use})`);
    console.log(`\nKnown names: ${d.known}`);
    list("Feature switches and other camelCase names (review by hand)", d.switches, (n) => n + where(n));
    console.log(`\nContract note: ${through}`);
  }
  process.exit(strict && d.new.length > 0 ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main(process.argv.slice(2));
