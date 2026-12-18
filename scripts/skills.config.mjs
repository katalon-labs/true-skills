/**
 * skills.config.mjs - per-skill metadata shared by the build and the validator.
 *
 * This is the one place that has to know about each skill beyond its folder:
 *   - INTERFACE: display name / short blurb / starter prompt for generated wrappers
 *   - ORDER:     the order skills appear in generated indexes (setup first, orchestrator last)
 *   - ROLES:     the closed role vocabulary; each INTERFACE entry declares a subset in `roles`
 *   - SHARED:    reference files with one canonical copy in shared/references/, copied into
 *                each listed skill by scripts/sync-shared.mjs (the validator fails on drift)
 *   - the version, MCP contract id and description limits every SKILL.md must meet
 *
 * Adding a skill means adding it here AND creating skills/<name>/. The validator
 * (scripts/validate-skills.mjs) fails the build if these ever drift apart.
 *
 * No external dependencies - Node >= 18, ESM.
 */

// The closed role vocabulary. A skill declares a role only when a request phrased
// in role terms, naming no skill, should land on it first. Secondary users arrive by
// handoff or through the router, so the role token stays selective.
export const ROLES = ["manual tester", "automation tester", "test lead", "test manager"];

// Version stamped in every SKILL.md `metadata.version` and expected to equal the root
// plugin.json version. Bump both together at release time.
export const SKILL_VERSION = "0.7.0";

// Id of the MCP tool contract in docs/mcp-tools.json. Every SKILL.md carries it in
// `metadata.mcp-contract`, so a reader can tell which docs capture the text was checked against.
export const MCP_CONTRACT = "katalon-docs-2026-10";

// Description contract (AC-3). Lengths count characters of the parsed description.
export const DESCRIPTION_LIMITS = { min: 250, max: 600, total: 10300 };

// SKILL.md size limits. Lines are a hard cap; tokens are estimated as characters / 4.
export const SKILL_LIMITS = { maxLines: 500, warnTokens: 4500, maxTokens: 6000 };

// The one skill allowed to declare more than two roles, because it is the router.
export const ROUTER = "true-platform-testing";

// Per-skill interface metadata (display name / short blurb / starter prompt).
// Used to generate Codex openai.yaml overlays, plugin defaultPrompt, and prompt headers.
export const INTERFACE = {
  "platform-setup": {
    title: "Katalon Platform Setup",
    short: "Install and connect the Katalon MCP",
    prompt: "Install the Katalon MCP server and connect it to my platform account.",
    roles: [],
  },
  "get-started": {
    title: "Katalon Get Started",
    short: "Connect and pick a default project",
    prompt: "Get me started with Katalon True Platform and pick my default project.",
    roles: [],
  },
  "test-plan": {
    title: "Katalon Test Plan",
    short: "Plan and prioritize Katalon testing",
    prompt: "Plan testing for this sprint: show coverage gaps and build the executable suite.",
    roles: ["test lead"],
  },
  "create-test-cases": {
    title: "Katalon Create Test Cases",
    short: "Create and link Katalon manual tests",
    prompt: "Design and import manual test cases from requirement CEL-6.",
    roles: ["manual tester"],
  },
  "test-management": {
    title: "Katalon Test Management",
    short: "Organize and trace Katalon test assets",
    prompt: "Audit requirement-to-test traceability and list orphan requirements.",
    roles: ["test lead"],
  },
  "test-review": {
    title: "Katalon Test Review",
    short: "Review coverage and quality before the pipeline",
    prompt: "Review this suite for the pipeline and give a verdict with weak cases.",
    roles: ["test lead"],
  },
  "execute-test": {
    title: "Katalon Execute Test",
    short: "Run Katalon cases or suites",
    prompt: "Run this Katalon test suite with AI and report the result.",
    roles: ["manual tester"],
  },
  "pr-qe": {
    title: "Katalon PR QE",
    short: "Test a pull request by risk",
    prompt: "Test this branch before it merges and show me the bugs and coverage with proof.",
    roles: ["automation tester", "test lead"],
  },
  "upload-report": {
    title: "Katalon Upload Report",
    short: "Upload and verify Katalon reports",
    prompt: "Upload a Katalon, JUnit, or Playwright report to Katalon Platform and summarize results.",
    roles: ["automation tester"],
  },
  "test-case-to-playwright": {
    title: "Katalon Test Case to Playwright Script",
    short: "Generate Playwright from Katalon cases",
    prompt: "Generate Playwright TypeScript automation from Katalon Platform test cases using Page Object Model and fixtures.",
    roles: ["automation tester"],
  },
  "playwright-execute": {
    title: "Katalon Playwright Execute",
    short: "Run Playwright and upload Katalon reports",
    prompt: "Run a Playwright suite, upload the report to Katalon Platform, and verify the uploaded result.",
    roles: ["automation tester"],
  },
  "analyze-failures": {
    title: "Katalon Analyze Failures",
    short: "Triage failures and file defects",
    prompt: "Triage this execution: product bug vs flaky vs environment, and what to file.",
    roles: ["manual tester", "automation tester"],
  },
  "verify-fix": {
    title: "Katalon Verify Fix",
    short: "Retest a shipped fix with evidence",
    prompt: "Verify that the fix for defect CEL-231 works on staging and write the verification note.",
    roles: [],
  },
  "release-analyze": {
    title: "Katalon Release Analyze",
    short: "Assess release testing readiness",
    prompt: "Assess whether this Katalon release is ready based on testing quality metrics.",
    roles: ["test manager", "test lead"],
  },
  "release-signoff": {
    title: "Katalon Release Sign-off",
    short: "Record the QE sign-off per environment",
    prompt: "Build the QE sign-off record for this release: staging regression, production smoke, gated items, and known issues.",
    roles: [],
  },
  "test-maintenance": {
    title: "Katalon Test Maintenance",
    short: "Repair and evolve the regression suite",
    prompt: "Which cases went flaky this month, and which should we repair vs regenerate?",
    roles: ["automation tester", "test lead"],
  },
  "truetest-journeys": {
    title: "Katalon TrueTest Journeys",
    short: "Turn real user traffic into coverage",
    prompt: "Find the user flows we do not test yet from TrueTest sessions and queue cases for them.",
    roles: ["test lead"],
  },
  "test-environments": {
    title: "Katalon Test Environments",
    short: "Make the app under test reachable and runnable",
    prompt: "Upload my mobile app and set up a tunnel so I can run tests on a private environment.",
    roles: [],
  },
  "project-memory": {
    title: "Katalon Project Memory",
    short: "Load and save team conventions",
    prompt: "Load my project's saved conventions and apply them.",
    roles: [],
  },
  "true-platform-testing": {
    title: "Katalon True Platform Testing",
    short: "Route and run the full 7-stage testing lifecycle",
    prompt: "Analyze requirements, create manual test cases, organize suites, run with AI, and report results.",
    roles: ["manual tester", "automation tester", "test lead", "test manager"],
  },
  "test-data": {
    title: "Katalon Test Data",
    short: "Design, seed, and tear down test data",
    prompt: "Which data does this case need, and how do I seed and reset it?",
    roles: ["manual tester", "automation tester"],
  },
  "exploratory-charter": {
    title: "Katalon Exploratory Charter",
    short: "Charter and run an exploratory session",
    prompt: "Write me a charter to explore this feature and capture what I find.",
    roles: ["manual tester"],
  },
  "test-case-to-katalon-studio": {
    title: "Katalon Test Case to Studio",
    short: "Generate Katalon Studio tests from cases",
    prompt: "Turn test case TC-1042 into a Katalon Studio test case and script.",
    roles: ["automation tester"],
  },
  "test-estimation": {
    title: "Katalon Test Estimation",
    short: "Size and resource a test cycle",
    prompt: "How long will testing this release take, and with how many people?",
    roles: ["test lead", "test manager"],
  },
  "test-reporting": {
    title: "Katalon Test Reporting",
    short: "Metrics and stakeholder reporting",
    prompt: "Build the quality summary I can present to stakeholders for this release.",
    roles: ["test lead", "test manager"],
  },
};

// Order skills appear in generated indexes (setup first, then lifecycle order, orchestrator last).
export const ORDER = [
  "platform-setup",
  "test-plan",
  "test-estimation",
  "create-test-cases",
  "truetest-journeys",
  "test-data",
  "exploratory-charter",
  "test-management",
  "test-review",
  "test-environments",
  "execute-test",
  "upload-report",
  "test-case-to-playwright",
  "test-case-to-katalon-studio",
  "playwright-execute",
  "pr-qe",
  "analyze-failures",
  "verify-fix",
  "release-analyze",
  "release-signoff",
  "test-reporting",
  "test-maintenance",
  // Onboarding after install. Kept out of the first five so the Codex and Cursor
  // starter prompts stay on lifecycle work; the ChatGPT package runs it on install.
  "project-memory",
  "get-started",
  "true-platform-testing",
];

// Reference files with one canonical copy in shared/references/<file>. scripts/sync-shared.mjs
// copies each into skills/<skill>/references/<file> under a GENERATED banner. Edit the
// canonical file, then run: node scripts/sync-shared.mjs
const WRITE_POLICY_SKILLS = [
  "create-test-cases",
  "execute-test",
  "exploratory-charter",
  "test-management",
  "test-maintenance",
  "test-plan",
  "analyze-failures",
  "upload-report",
  "playwright-execute",
  "test-data",
  "truetest-journeys",
  "test-environments",
  "true-platform-testing",
  "verify-fix",
];

export const SHARED = {
  "capability-boundaries.md": [
    "create-test-cases",
    "execute-test",
    "platform-setup",
    "release-analyze",
    "upload-report",
    "truetest-journeys",
    "true-platform-testing",
    "release-signoff",
    "verify-fix",
  ],
  "ai-runner-case-rules.md": [
    "create-test-cases",
    "test-review",
    "analyze-failures",
    "test-maintenance",
    "verify-fix",
  ],
  "defect-report.md": ["analyze-failures", "exploratory-charter", "verify-fix"],
  "istqb-coverage.md": ["create-test-cases"],
  "manual-test-case-format.md": ["create-test-cases"],
  "requirement-analysis.md": ["create-test-cases"],
  "execution-workflow.md": ["execute-test"],
  "write-policy.md": WRITE_POLICY_SKILLS,
};
