// node:test suite for scripts/release-diff.mjs. It uses an inline contract, never docs/mcp-tools.json,
// so a change to the real contract cannot break it.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { diffAgainstContract, extractReleaseTokens, isToolShaped, reviewedThrough } from "../../scripts/release-diff.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SCRIPT = join(ROOT, "scripts", "release-diff.mjs");

const CONTRACT = {
  contract: "fixture",
  tools: [{ name: "create_test_run", class: "write" }],
  retired: { create_manual_test_run: "create_test_run with mode manual" },
  unconfirmedNote: "Announced but not live. Reviewed against release notes through 2026-11-16, live re-capture pending.",
  unconfirmed: { find_datasets: "not in every tool list yet" },
  nonTools: [{ name: "manage_tags", reason: "not a tool" }],
  chatgptOnly: [{ name: "settings_read", notes: "ChatGPT only" }],
};

const NOTE = [
  "# Release 2026-12-10",
  "",
  "- Katalon AI reads run evidence with `read_run_with_ai_evidence`.",
  "- Push cases to Azure DevOps with `push_test_cases_to_ado` and `include_details`.",
  "- Datasets: `find_datasets` lists them.",
  "- Old name `create_manual_test_run` still appears in a migration note.",
  "- Agentic runs sit behind `agenticTestRuns`.",
  "",
  "```json",
  '{ "tool": "create_test_run", "mode": "manual" }',
  "```",
  "",
].join("\n");

test("extractReleaseTokens reads inline spans and fenced blocks", () => {
  const tokens = extractReleaseTokens(NOTE);
  for (const t of ["read_run_with_ai_evidence", "push_test_cases_to_ado", "include_details", "find_datasets", "create_manual_test_run", "agenticTestRuns", "create_test_run"]) {
    assert.ok(tokens.includes(t), `missing ${t}`);
  }
  assert.ok(!tokens.includes("json"), "fence language tag is not a token");
  assert.ok(!tokens.includes("Katalon"), "unquoted prose is not a token");
});

test("extractReleaseTokens ignores names outside backticks", () => {
  assert.deepEqual(extractReleaseTokens("read_test_cases runs without backticks"), []);
});

test("isToolShaped uses the validator prefixes plus export, push, and resolve", () => {
  assert.ok(isToolShaped("read_run_with_ai_evidence"));
  assert.ok(isToolShaped("push_test_cases_to_ado"));
  assert.ok(isToolShaped("export_test_cases"));
  assert.ok(isToolShaped("resolve_test_case_ids"));
  assert.ok(!isToolShaped("include_details"));
});

test("diffAgainstContract sorts every name into one section", () => {
  const d = diffAgainstContract(extractReleaseTokens(NOTE), CONTRACT);
  assert.deepEqual(d.new, ["push_test_cases_to_ado", "read_run_with_ai_evidence"]);
  assert.deepEqual(d.announced.map((x) => x.name), ["find_datasets"]);
  assert.deepEqual(d.retired, [{ name: "create_manual_test_run", use: "create_test_run with mode manual" }]);
  assert.equal(d.known, 1);
  assert.deepEqual(d.switches, ["agenticTestRuns"]);
  const all = JSON.stringify(d);
  assert.ok(!all.includes("include_details"), "a name that is not tool-shaped is ignored");
});

test("nonTools and chatgptOnly names count as known", () => {
  const d = diffAgainstContract(["manage_tags", "settings_read"], CONTRACT);
  assert.equal(d.known, 2);
  assert.deepEqual(d.new, []);
});

test("reviewedThrough returns the reviewed sentence of unconfirmedNote", () => {
  assert.equal(reviewedThrough(CONTRACT), "Reviewed against release notes through 2026-11-16, live re-capture pending.");
});

function runCli(args) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { cwd: ROOT, encoding: "utf8" });
}

test("CLI exits 0 by default, 1 with --strict when new names exist, 0 with --strict when none do", () => {
  const dir = mkdtempSync(join(tmpdir(), "release-diff-"));
  try {
    const contractFile = join(dir, "contract.json");
    const noteFile = join(dir, "note.md");
    const cleanFile = join(dir, "clean.md");
    writeFileSync(contractFile, JSON.stringify(CONTRACT));
    writeFileSync(noteFile, NOTE);
    writeFileSync(cleanFile, "Runs use `create_test_run` and `find_datasets`.\n");

    const plain = runCli([noteFile, "--contract", contractFile]);
    assert.equal(plain.status, 0, plain.stderr);
    assert.match(plain.stdout, /read_run_with_ai_evidence/);
    assert.match(plain.stdout, /through 2026-11-16/);

    const strict = runCli([noteFile, "--contract", contractFile, "--strict"]);
    assert.equal(strict.status, 1, strict.stderr);

    const clean = runCli([cleanFile, "--contract", contractFile, "--strict"]);
    assert.equal(clean.status, 0, clean.stderr);

    const json = runCli([noteFile, "--contract", contractFile, "--json"]);
    assert.equal(json.status, 0, json.stderr);
    const parsed = JSON.parse(json.stdout);
    assert.deepEqual(parsed.new, ["push_test_cases_to_ado", "read_run_with_ai_evidence"]);
    assert.match(parsed.reviewedThrough, /2026-11-16/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("CLI exits 2 without a file", () => {
  assert.equal(runCli([]).status, 2);
});
