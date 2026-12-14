<!-- GENERATED from shared/references/capability-boundaries.md - edit the source -->
# Katalon MCP Capability Boundaries

Contract source: the live Katalon True Platform MCP server, 74 tools, captured 2026-10-20. Notes were reviewed against release notes through 2026-12-10, live re-capture pending. Older docs pages list other names. If a tool named here is missing in your session, say so and use the closest tool your client discovered. Never call a tool name from memory. At session start, compare this list with the tools your client discovered. If they differ, trust the discovered set and say which names changed.

Name tools by bare name, as written here. Clients add a prefix. Claude Code uses `mcp__<server>__<tool>`.

## Available

Workspace and discovery
- `list_projects`, `list_repositories`, `find_iterations`, `find_execution_profiles`.
- `search` runs semantic search over test cases, suites, folders, requirements, and uploaded specification documents.
- No tool returns the signed-in user. Take the user from the client session. Ask the user for any assignee UUID.

Requirements and ALM
- `find_requirements`, `read_requirement`. Requirements are a read-only mirror of Jira or Azure DevOps.
- The mirror can lag behind the live issue. Read `updatedAt` and say how old the synced copy is before you design from it. Since Release 2026-11-19, Katalon AI reads the live issue for synced records.
- `find_test_cases_by_requirement`.
- `manage_requirement_test_case_linkages` links or unlinks, many requirements to many cases, in one call.
- `list_alm_integrations` returns the integration and connection IDs. `fetch_defects` shows the defects already linked to a result, a case, or an execution. `create_defect` files a new one.

Test cases, folders, suites
- `find_test_cases`, `read_test_cases` (many IDs per call), `create_test_case`, `update_test_cases` (batched actions), `move_test_case`, `duplicate_test_case`, `delete_test_case`.
- Tags, feature areas, and custom test types are writable on create and update, and `find_test_cases` filters by tag and custom test type. Check your tool list for the exact parameters.
- `find_test_folders`, `manage_test_folder`.
- `find_test_suites`, `read_test_suite`, `manage_test_suite`.
- `find_test_suite_collections` reads collections. No tool creates or edits a collection.

Execution
- `read_auts`, `create_test_run` (manual and automated), `update_test_run` (CONFIGURE, START, END), `read_manual_ai_session`.
- `create_manual_ai_session` is the legacy launcher for a subset of cases. Prefer `update_test_run` with START and `KATALON_AI`.
- `build_run_configuration`, `build_schedule`, `build_private_local_testing_config`.
- `rerun_execution` reruns an automated execution.
- Since Release 2026-12-03, Run with AI from a test case, a selection, or a suite creates an Agentic run. Reports can split runs by type, so keep AI results apart from hand-executed ones.
- Since Release 2026-12-03, Run with AI on browsers needs a Test Execution - Cloud licence. Without one, a start from chat or the MCP is refused. Check the licence before the consent preview.
- `list_schedule`, `read_schedule_detail`, `update_schedule_configuration`.

Results and evidence
- `find_test_results` reads results by test result, by execution, or by a common or relative filter. `read_execution`.
- `list_executions` (numeric TestOps IDs) and `list_execution_outputs` (TestCloud string IDs and artifact URLs).
- `update_test_results` records a manual result or reviews an automated one.
- `prepare_artifact_upload` and `confirm_artifact_upload` attach evidence up to 10 MiB.

Run with AI evidence
- `read_run_with_ai_evidence` returns the actions, locators, typed values, assertions, and runner reason of a finished Run with AI case. It is not in every tool list yet. Use it only if your tool list shows it. Otherwise use `read_manual_ai_session`, which gives step names and status only.

Export and Azure DevOps push
- `export_test_cases` starts a CSV or Word export task. `read_export_task` reads its status and file.
- `list_ado_export_integrations`, `read_ado_export_options`, and `push_test_cases_to_ado` push test cases into Azure DevOps. A push needs a yes that names the cases and the integration.
- These five tools are not in every tool list yet. Use them only if your tool list shows them. Otherwise use the web UI and say so.

Quality metrics
- `fetch_requirement_metrics`, `fetch_defect_metrics`, `fetch_test_case_metrics`, `fetch_test_configuration_metrics`.
- `fetch_test_stability_metrics` returns flaky, always failing, newly failing, and slow tests. It takes a lookback window. It has no minimum run count.

Test Execution - Cloud assets and tunnels
- `list_test_cloud_environments`, `list_test_cloud_agents`, `list_test_cloud_apps`.
- `get_upload_test_cloud_app_url`, `create_test_cloud_app`, `manage_test_cloud_dynamic_app`, `delete_test_cloud_app`.
- `list_test_cloud_tunnels`, `prepare_test_cloud_tunnel_start`, `stop_test_cloud_tunnel`.

TrueTest
- `list_truetest_auts`, `list_truetest_tracking_environments`, `search_truetest_sessions`, `get_truetest_session`.
- `search_truetest_journey_maps`, `get_truetest_journey_map`, `create_truetest_journey_map`, `get_truetest_journey_map_request`.
- `create_truetest_test_case_from_session` takes 1 to 25 sessions. `create_truetest_test_case_from_flow` takes one journey-map flow. Both queue generation and need user approval. A flow that already has linked cases follows the backend regeneration behavior, so confirm before you run it there.

Team memory (Kai)
- `memory_list`, `memory_read`, `memory_read_page` read the conventions the team and the user taught Kai.
- `memory_write` and `memory_forget` change that memory. Call them only when the user asks to remember or forget something. Memory is optional context. Every skill works when it is empty or unavailable.

## Not available through the MCP

- Create requirements. Create them in Jira or Azure DevOps, then sync, find, and link.
- Create a formal Test Plan entity. A named folder or suite gives an execution scope. It is no plan of record.
- Guarantee that Run with AI finishes. The platform can block it or fail it.
- Stop a running automated execution (Studio, Katalon Test Execution - Local, or Test Execution - Cloud). `rerun_execution` starts a new one. To close a TestPak run, including a hosted Run with AI session, call `update_test_run` with END.
- Inspect the live AUT. Use a browser tool or Playwright.
- Look up another user to set an assignee.
- Look up a manual run by its order number. Find the numeric `execution_id` with `list_executions`, then call `read_execution`.
- Create or edit suite collections.
- Author release gates, custom field definitions, Git repository settings, project governance, or project-wide agent rules. Use the True Platform UI. Writing agent rules is not available through the MCP. Tags and custom test types on a test case are writable (see Available).
- Datasets and data binding for manual cases. The tools for them are not in production tool lists yet. If your tool list shows dataset tools, use them. Otherwise use the web UI.
- Bulk Configure for suites and collections (execution profile and configuration for many selected tests). Build one run at a time with `build_run_configuration` and `create_test_run`.
- The Manage Automated Schedule page. `list_schedule`, `read_schedule_detail`, and `update_schedule_configuration` cover schedule data. Use the UI for the page itself.
- Report filters in the Test Results Analysis report (source, profile, and more filters). Use the UI.
- Self-healing and Time Capsule. These are product features outside the MCP.
- Rerun a finished Agentic run. It is a web action that creates a new Agentic run. `rerun_execution` covers automated executions only.
- Create an Agentic schedule. Use the web form. Check `list_schedule` for Agentic schedules before you claim MCP coverage.
- Read whether a feature turned on per organization is on. Ask the user.
- Start a TestPak from Katalon AI chat. Since Release 2026-12-10, Katalon AI explains that an authorized MCP client can start one.
- Create a defect without a failed test result ID and ALM integration details.

## Quirks every skill keeps

- `delete_test_case` removes a case. Ask for a yes that names the case. Read back after the delete.
- A test case name starts with a letter or digit. It accepts letters, digits, spaces, and `( ) . , _ -`. The characters `@ : /` are rejected. A `path` for a case starts with `Test Cases`. A folder path can contain `/`.
- `create_test_case` with type AUTOMATED creates nothing. It returns guidance only.
- Since Release 2026-11-19, `find_test_cases` returns Playwright test cases too. Filter by type when a count is for manual cases only.
- `update_test_cases` with UPDATE_CONTENT replaces all steps. Send the complete step list and keep every Call Test Case step.
- `manage_test_suite` rejects a suite that mixes MANUAL and AUTOMATED cases.
- Two ID spaces both say "execution". TestOps uses a number. TestCloud uses a string. No tool converts one to the other. Never swap `list_executions` and `list_execution_outputs`. `update_test_run` takes the platform `execution_id`. It never takes `manualExecutionId` or the order number shown in the UI.
- `update_test_results` counts as success only when the outcome is `applied` or `unchanged`. A manual result needs an active run that the caller created. An automated review needs a completed run.
- Run with AI asks for `browser_profile_mode` (SHARED or SEPARATE). The legacy launcher also asks for `os` (windows or linux). Ask the user. Never infer either. The web dialog has opened with Separate selected since 2026-10-29, but the MCP call still takes the user's answer.
- The Run with AI environment comes from an organization allow-list, and it governs the web UI and the MCP start alike. With no allow-list set, hosted AI runs Linux Chrome only. An organization can allow the full picker or a named list of environments. Windows and macOS need a Test Execution - Cloud (formerly TestCloud) desktop licence. A beta browser build is replaced by the newest stable one. Do not promise an environment before the run dialog or the start result shows it.
- `update_test_run` with START needs a choice between Run with AI and manual testing in TestPak. If the user did not choose, ask. A missing AI request does not select MANUAL.
- `create_defect` needs `alm_integration_id` and `alm_connection_id` from `list_alm_integrations`. It also needs a `summary`. Ask the user for it. Check `fetch_defects` first to avoid a duplicate.
- `create_defect` files a real Jira or Azure DevOps ticket. Never test it on a customer integration. Jira integrations whose bug type has its own ID, and company-managed Jira projects with a required custom field, work since the November 2026 releases. Report Defect with attachments on a manual result can still fail the filing. The fix lands in the 2026-11-18 release. Before that date, expect a possible failure and tell the user.
- A 403 or "access denied" does not prove a permission problem. It can mean the requested environment, browser version, or dataset value is not available. Check the requested values first.
- A write that times out (HTTP 504 or BACKEND_TIMEOUT) can still land or not. Read back with the matching find tool before any retry. Never create a duplicate to replace a write that may have landed.
- Protected MCP calls return an error envelope with a `code`, a `message`, and a `retry` hint. Handle the codes this way:
  - CREDENTIAL_REJECTED: the stored credential was rejected. The user fixes it on the API key settings page. Do not retry.
  - BACKEND_TIMEOUT: the backend was too slow. A write may have landed. Read back first.
  - BACKEND_UNAVAILABLE (HTTP 502, 503, 504): retry a read once, later. Read back before you retry a write.
  - BACKEND_SERVER_ERROR: report it. Read back before you retry a write.
- `search_truetest_sessions` covers at most 31 days. A `session_reference` is opaque. Never build one by hand.
- `search` tier (exact, strong, weak) decides whether something exists. A response with `incomplete=true`, `retrieval_mode="keyword_fallback"`, or a warning never proves absence. Assets created in the last few minutes may be missing.
- Resource links in tool results may point to a host that does not resolve for your tenant. Give the ID as well as the link.

## Terminology

Katalon True Platform was TestOps. Katalon Test Execution - Local was Katalon Runtime Engine (KRE). Katalon Test Execution - Cloud was TestCloud. On first mention, give both names. After that, use the current name.
