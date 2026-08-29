# Implementation Plan: Agentic Workflow Automation

## Overview

This plan implements the full agentic workflow automation feature for NeuralOps in six sequential
phases: (1) utility foundations, (2) data models and storage helpers, (3) the workflow execution
engine, (4) the visual builder UI with all node config panels, (5) supporting panels (run history,
savings dashboard, USSD simulator, templates), and (6) navigation wiring into Sidebar and App.
All code is JavaScript/JSX following the existing NeuralOps conventions — no new dependencies.

---

## Tasks

- [ ] 1. Scaffold directory structure and shared constants
  - Create `src/components/workflow/` directory by adding placeholder files
  - Define node-type constants, colour tokens, and `NODE_WIDTH`/`NODE_HEIGHT` in
    `src/components/workflow/constants.js`
  - _Requirements: 1.1, 1.2_


- [ ] 2. Implement pure utility functions in `src/utils/workflowEngine.js`
  - [ ] 2.1 Implement `addNode(nodes, type, x, y)` — generates a unique node ID and returns an
    updated nodes array with `isUnconfigured: true`
    - Use `crypto.randomUUID()` or `node_${Date.now()}_${Math.random().toString(36).slice(2)}`
    - _Requirements: 1.3_
  - [ ]* 2.2 Write property test for `addNode` unique ID (Property 1)
    - **Property 1: Unique Node ID on Addition**
    - **Validates: Requirements 1.3**
  - [ ] 2.3 Implement `addEdge(edges, sourceId, targetId)` — enforces single-incoming-edge and
    DAG invariants; returns original array unchanged on violation
    - Helper `hasPath(edges, from, to)` for cycle detection via BFS/DFS
    - _Requirements: 1.5, 1.6_
  - [ ]* 2.4 Write property tests for `addEdge` single-incoming-edge invariant (Property 2) and
    DAG preservation (Property 3)
    - **Property 2: Single Incoming Edge Invariant**
    - **Property 3: Acyclic Graph Invariant (DAG Preservation)**
    - **Validates: Requirements 1.5, 1.6**
  - [ ] 2.5 Implement `isValidUSSDCode(s)` — validates USSD format per Requirement 2.4
    - _Requirements: 2.4_
  - [ ]* 2.6 Write property test for `isValidUSSDCode` (Property 4)
    - **Property 4: USSD Code Format Validation**
    - **Validates: Requirements 2.4**
  - [ ] 2.7 Implement `validateTriggerNode(config)` — returns error map keyed by field name for
    all four trigger types; returns `{}` when fully configured
    - _Requirements: 2.5_
  - [ ]* 2.8 Write property test for `validateTriggerNode` completeness (Property 5)
    - **Property 5: Trigger Node Validation Completeness**
    - **Validates: Requirements 2.5**
  - [ ] 2.9 Implement `getActionOptions(agentType)` — returns the correct action list for
    Conversational / Analytical / Automation; returns `[]` for unknown types
    - _Requirements: 3.3_
  - [ ]* 2.10 Write property test for `getActionOptions` (Property 6)
    - **Property 6: Agent-Type-Specific Action Options**
    - **Validates: Requirements 3.3**
  - [ ] 2.11 Implement `clampInstructions(s)` — returns `s.slice(0, 280)` and `min(s.length, 280)`
    - _Requirements: 3.5_
  - [ ]* 2.12 Write property test for instructions field clamping (Property 7)
    - **Property 7: Instructions Field Length Clamping**
    - **Validates: Requirements 3.5**
  - [ ] 2.13 Implement `evaluateCondition(expression, context)` — evaluates equals / not equals /
    greater than / less than / contains; returns `false` for missing or incompatible operands
    - _Requirements: 4.3, 4.5_
  - [ ]* 2.14 Write property tests for `evaluateCondition` routing (Properties 9 & 10)
    - **Property 9: Condition Evaluation Routing**
    - **Property 10: Missing Operand Routes to False Branch**
    - **Validates: Requirements 4.3, 4.5**
  - [ ] 2.15 Implement `resolveTokens(template, context)` — replaces recognised tokens; unknown
    tokens become `[unavailable]`; no `{{...}}` patterns remain in output
    - _Requirements: 5.3_
  - [ ]* 2.16 Write property test for `resolveTokens` (Property 11)
    - **Property 11: Notification Token Resolution**
    - **Validates: Requirements 5.3**
  - [ ] 2.17 Implement `getIntegrationStatus(target, settings)` — reads `settings[target + '_key']`
    and returns `"Configured"` or `"Not Configured — Demo Mode"`
    - _Requirements: 6.6_
  - [ ]* 2.18 Write property test for `getIntegrationStatus` (Property 13)
    - **Property 13: Integration Status by API Key Presence**
    - **Validates: Requirements 6.6**
  - [ ] 2.19 Implement `computeRunStatus(nodeResults)` — returns `"Completed"` or
    `"Completed with Errors"` based on whether any entry has `status === "Error"`
    - _Requirements: 7.5_
  - [ ]* 2.20 Write property test for `computeRunStatus` (Property 15)
    - **Property 15: Completed Status Determination**
    - **Validates: Requirements 7.5**
  - [ ] 2.21 Implement `calculateSavings(nodesExecuted)` — formula `Math.max(0, n * 850 - 12)`
    - _Requirements: 9.1, 9.2_
  - [ ]* 2.22 Write property test for `calculateSavings` (Property 19)
    - **Property 19: Savings Calculation Formula**
    - **Validates: Requirements 9.1, 9.2**
  - [ ] 2.23 Implement `formatNaira(amount)` — returns `₦X,XXX` formatted string with no decimals
    - _Requirements: 9.3_
  - [ ]* 2.24 Write property test for `formatNaira` (Property 20)
    - **Property 20: Naira Formatting**
    - **Validates: Requirements 9.3**
  - [ ] 2.25 Implement `computeDashboardStats(runs)` — returns `{ totalRuns, totalSaved,
    averageSavings, projectedAnnual }` using `forecast()` from `src/utils/ml.js`
    - Catch `forecast()` errors; return `null` for `projectedAnnual` when insufficient data
    - _Requirements: 9.4_
  - [ ]* 2.26 Write property test for `computeDashboardStats` aggregation accuracy (Property 21)
    - **Property 21: Dashboard Aggregation Accuracy**
    - **Validates: Requirements 9.4**
  - [ ] 2.27 Implement `getSavingsChartData(runs)` — returns last `min(runs.length, 10)` completed
    runs sorted by ascending `startTime`
    - _Requirements: 9.5_
  - [ ]* 2.28 Write property test for `getSavingsChartData` (Property 22)
    - **Property 22: Savings Chart Data Slice**
    - **Validates: Requirements 9.5**
  - [ ] 2.29 Implement `getRecentRuns(runs)` — returns at most 20 entries descending by
    `startTime`; entries with `status === "Running"` sort first
    - _Requirements: 8.1, 8.5_
  - [ ]* 2.30 Write property test for `getRecentRuns` (Property 18)
    - **Property 18: Run History Slice and Ordering**
    - **Validates: Requirements 8.1, 8.5**
  - [ ] 2.31 Implement `findMatchingUSSDWorkflow(workflows, code)` — exact string match; returns
    first matching workflow or `null`
    - _Requirements: 10.2_
  - [ ]* 2.32 Write property test for `findMatchingUSSDWorkflow` (Property 23)
    - **Property 23: USSD Workflow Matching**
    - **Validates: Requirements 10.2**


- [ ] 3. Implement `src/utils/workflowStorage.js` — localStorage read/write helpers
  - [ ] 3.1 Implement `saveWorkflow(workflow)` and `loadWorkflows()` using the
    `neuralops_workflows` key; catch write errors and return `{ ok: false, error }` on failure
    - Trim run history beyond 100 entries in `saveRun` to guard against quota errors
    - _Requirements: 1.7, 1.8_
  - [ ] 3.2 Implement `saveRun(run)` and `loadRuns(workflowId)` using the
    `neuralops_workflow_runs` key
    - _Requirements: 8.1_
  - [ ]* 3.3 Write unit tests for storage round-trip (save → reload → restored state matches)
    - _Requirements: 1.7, 1.8_

- [ ] 4. Implement `runWorkflow` execution engine in `src/utils/workflowEngine.js`
  - [ ] 4.1 Implement topological sort helper `topoSort(nodes, edges)` — BFS Kahn's algorithm;
    returns ordered node array; throws if no valid ordering exists
    - _Requirements: 7.1_
  - [ ] 4.2 Implement per-node delay helper `getNodeDelay(nodeType)` — uses
    `Math.random()` within specified ranges per Requirement 7.6
    - Trigger < 100ms; Agent_Action 800–1500ms; Condition < 50ms;
      Notification 200–400ms; Integration 500–1200ms
    - _Requirements: 7.6_
  - [ ] 4.3 Implement the main `runWorkflow(nodes, edges, context, { onNodeUpdate })` async
    function — validates Trigger presence, guards against concurrent runs via a passed-in
    `isRunning` flag, executes nodes in topological order with per-node delays, calls
    `onNodeUpdate(nodeId, status, output)` after each node, skips inactive Agent_Action nodes
    with a Warning log entry, continues execution past Error nodes on non-dependent branches,
    calculates `savings` via `calculateSavings`, and resolves with a `RunResult` object
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 3.6, 4.4, 5.5, 6.7, 6.8_
  - [ ]* 4.4 Write integration test: 5-node linear workflow — all nodes Success, `nodesExecuted === 5`,
    run status `"Completed"`, `nodeResults` sorted by `startTime`
    - _Requirements: 7.1, 7.7_
  - [ ]* 4.5 Write integration test: workflow with inactive Agent_Action node — node skipped,
    Warning in log, downstream nodes continue, `nodesExecuted` excludes skipped node
    - _Requirements: 3.6_
  - [ ]* 4.6 Write integration test: workflow with failing Notification node — status
    `"Completed with Errors"`, non-dependent downstream nodes still execute
    - _Requirements: 5.5, 7.4, 7.5_
  - [ ]* 4.7 Write integration test: `runWorkflow` rejects when no Trigger node exists
    - _Requirements: 7.8_
  - [ ]* 4.8 Write property test for topological execution ordering (Property 14) using mocked
    delays (replace `getNodeDelay` → immediate) on randomly generated DAGs
    - **Property 14: Topological Execution Order**
    - **Validates: Requirements 7.1**
  - [ ]* 4.9 Write property test for run log completeness and ordering (Property 17)
    - **Property 17: Run Log Completeness and Ordering**
    - **Validates: Requirements 7.7**
  - [ ]* 4.10 Write property test for per-node delay within specified ranges (Property 16) by
    sampling `getNodeDelay` 1000 times per type
    - **Property 16: Per-Node Delay Within Specified Ranges**
    - **Validates: Requirements 7.6**
  - [ ]* 4.11 Write property test for inactive-agent skip and continue (Property 8)
    - **Property 8: Inactive Agent Skip and Continue**
    - **Validates: Requirements 3.6**
  - [ ]* 4.12 Write property test for error continuation invariant (Property 12) using mocked
    node execution where a random subset of nodes is set to fail
    - **Property 12: Error Continuation Invariant**
    - **Validates: Requirements 5.5, 6.8, 7.4**

- [ ] 5. Checkpoint — Ensure all utility and engine tests pass
  - Ensure all tests pass, ask the user if questions arise.


- [ ] 6. Build the canvas and node rendering components
  - [ ] 6.1 Create `src/components/workflow/CanvasArea.jsx` — `position: relative` container div
    with absolute SVG edge layer; renders `NodeCard` per node at `{left: node.x, top: node.y}`;
    implements mouse-based drag for node movement (`onMouseDown` / `onMouseMove` / `onMouseUp`);
    draws cubic-bezier SVG paths between connected nodes; draws a preview edge while user drags
    from a port; dispatches `onConnect`, `onNodeClick`, `onDrop` to parent
    - _Requirements: 1.1, 1.3, 1.5, 1.6_
  - [ ] 6.2 Create `src/components/workflow/NodePalette.jsx` — five draggable node type chips
    using HTML5 Drag-and-Drop API (`draggable`, `onDragStart`); each chip shows the unicode icon,
    label, and description from the design's node-type identity table; drop handled on CanvasArea
    - _Requirements: 1.2, 1.3_
  - [ ]* 6.3 Write unit tests for `CanvasArea` and `NodePalette` rendering — verify palette renders
    all 5 node type chips; verify cyclic connection attempt is rejected with error message; verify
    duplicate-incoming-edge attempt is rejected with error message
    - _Requirements: 1.2, 1.5, 1.6_

- [ ] 7. Build node configuration sub-components and the ConfigPanel
  - [ ] 7.1 Create `src/components/workflow/ConfigPanel.jsx` — slide-in panel (340px wide,
    `translateX` animation 300ms) that renders the correct sub-form per `node.type`;
    Save button calls `onSave` and is disabled while any validation error exists; uses
    `fieldStyle`/`labelStyle` patterns from `Agents.jsx`
    - _Requirements: 1.4_
  - [ ] 7.2 Implement `TriggerConfig` sub-component inside `ConfigPanel.jsx` — renders fields
    for all four trigger types (Alert_Threshold, USSD_Event, Schedule, Manual); validates all
    required fields before enabling Save; calls `isValidUSSDCode` for USSD code field;
    shows inline error on each invalid field
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_
  - [ ] 7.3 Implement `AgentActionConfig` sub-component — searchable agent dropdown reading from
    `agents` prop; shows "no agents available" message with link to Agents page when list is empty;
    displays read-only agent metadata (ML Score, Status, Type) on selection; action type selector
    disabled until agent selected; live character counter for Instructions field; enforces 280-char
    max via `clampInstructions`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_
  - [ ] 7.4 Implement `ConditionConfig` sub-component — left operand input, comparator dropdown
    (with "contains" only shown for string-type fields), right operand input (max 256 chars)
    - _Requirements: 4.1, 4.2_
  - [ ] 7.5 Implement `NotificationConfig` sub-component — channel selector, recipient field with
    E.164 `+234...` validation for WhatsApp/SMS or email validation for Email channel; message
    template field (max 500 chars); live preview updated within 300ms via `resolveTokens`
    - _Requirements: 5.1, 5.2, 5.4_
  - [ ] 7.6 Implement `IntegrationConfig` sub-component — target dropdown (Paystack, Flutterwave,
    MTN_API, NIN_Verification); action dropdown populated per-target per design spec;
    reads integration readiness from `getIntegrationStatus` and displays readiness label
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_
  - [ ]* 7.7 Write unit tests for `ConfigPanel` sub-forms:
    - Verify `TriggerConfig` shows Alert_Threshold fields when type is set; Schedule time picker
      present; USSD fields present; Manual has no extra fields
    - Verify `AgentActionConfig` action selector disabled before agent selection; character counter
      updates live; agent metadata shown on selection
    - Verify `NotificationConfig` preview updates within 300ms; `[unavailable]` shown for tokens
      with no context
    - Verify `IntegrationConfig` shows correct action options per target
    - _Requirements: 2.1–2.5, 3.1–3.5, 5.2, 5.4, 6.1–6.6_

- [ ] 8. Build the `WorkflowBuilderPage` and wire child components together
  - [ ] 8.1 Create `src/pages/WorkflowBuilder.jsx` — owns the full workflow state
    (`nodes`, `edges`, `selectedNodeId`, `configPanelOpen`, `nodeStatuses`, `runHistory`,
    `isRunning`, `activeRunId`, `showTemplates`, `showUSSD`); implements `handleDrop`,
    `handleConnect`, `handleNodeMove`, `handleRunWorkflow`, `handleLoadTemplate`;
    on mount, restores state from `loadWorkflows()` via `workflowStorage.js`; on any state
    change, calls `saveWorkflow()` and shows non-blocking warning toast on write failure;
    renders CanvasArea, NodePalette, ConfigPanel, RunHistoryPanel, SavingsDashboard,
    USSDSimulator, and TemplatesPanel with correct props
    - _Requirements: 1.1, 1.7, 1.8, 7.2, 7.9_
  - [ ] 8.2 Wire `handleRunWorkflow` to call `runWorkflow()`, update `nodeStatuses` via
    `onNodeUpdate`, call `saveRun(result)` on completion, and handle the two pre-flight error
    cases (no Trigger node → modal error; run already in progress → banner error)
    - _Requirements: 7.1–7.9_
  - [ ]* 8.3 Write unit tests for `WorkflowBuilderPage`:
    - Renders empty canvas when no saved state exists
    - Displays non-blocking warning when `saveWorkflow` returns `{ ok: false }`
    - "Run already in progress" banner shown when `isRunning` is true and Run button clicked
    - _Requirements: 1.7, 1.8, 7.9_


- [ ] 9. Build the RunHistoryPanel component
  - [ ] 9.1 Create `src/components/workflow/RunHistoryPanel.jsx` — renders up to 20 most recent
    runs via `getRecentRuns`; each row shows run #, ISO 8601 timestamp, colour-coded status badge,
    duration in seconds; running run pinned at top with expand disabled; clicking a completed row
    expands inline log with per-step entries (coloured left border: green / amber / red);
    outputs truncated to 500 chars with `…` suffix; empty state message when `runs` is empty
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_
  - [ ]* 9.2 Write unit tests for `RunHistoryPanel`:
    - Renders empty state message "No runs yet — click Run Workflow to execute." when `runs=[]`
    - Running run is displayed at top and expand is disabled
    - Completed run row expands with correct per-step border colours
    - _Requirements: 8.4, 8.5_
  - [ ]* 9.3 Write property test for template load canvas replacement (Properties 25 & 26)
    - **Property 25: Template Load Canvas Replacement**
    - **Property 26: Loaded Template Unconfigured Markers**
    - **Validates: Requirements 11.3, 11.4**

- [ ] 10. Build the SavingsDashboard component
  - [ ] 10.1 Create `src/components/workflow/SavingsDashboard.jsx` — four stat tiles using `.bento`
    card pattern showing total runs, total saved, average savings per run, and projected annual
    savings from `computeDashboardStats`; displays `—` in the projected tile when `forecast()`
    throws due to insufficient data; Recharts `BarChart` of last 10 runs via `getSavingsChartData`
    with indigo bars and `₦X,XXX` tooltips; Pro-only "Savings vs Global SaaS" comparison tile
    rendered via `<Paywall>` when `isPro={false}` (matching the Chat page pattern), or shows
    live NGN vs ₦240,000/month ($150 × ₦1,600) when `isPro={true}`
    - _Requirements: 9.3, 9.4, 9.5, 9.6_
  - [ ]* 10.2 Write unit tests for `SavingsDashboard`:
    - Renders `<Paywall>` when `isPro={false}`
    - Renders comparison tile when `isPro={true}`
    - Shows `—` in projected tile when run count < 3
    - Bar chart renders correct number of bars for < 10 runs
    - _Requirements: 9.4, 9.5, 9.6_

- [ ] 11. Build the USSDSimulator component
  - [ ] 11.1 Create `src/components/workflow/USSDSimulator.jsx` — mobile phone frame UI with USSD
    input display, numeric keypad (0–9, `*`, `#`), Send/Reset buttons, and session log;
    Send triggers `isValidUSSDCode` check then `findMatchingUSSDWorkflow`; invalid code or no
    match shows "Invalid USSD code or no matching workflow"; valid match calls
    `onTriggerWorkflow(workflow)`; session log entries are timestamped `HH:MM:SS`; step counter
    terminates session at 5 steps and shows "Session Ended"; Reset clears session state
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6_
  - [ ]* 11.2 Write unit tests for `USSDSimulator`:
    - Invalid code shows "Invalid USSD code or no matching workflow"
    - Matching USSD code calls `onTriggerWorkflow`
    - Session terminated and "Session Ended" shown after 5 Send clicks
    - Reset button clears session state
    - _Requirements: 10.3, 10.4, 10.6_
  - [ ]* 11.3 Write property test for USSD session step limit (Property 24)
    - **Property 24: USSD Session Step Limit**
    - **Validates: Requirements 10.4**

- [ ] 12. Build the TemplatesPanel and define the five pre-built templates
  - [ ] 12.1 Create `src/components/workflow/TemplatesPanel.jsx` — grid of 5 template cards each
    showing name, description, node count, and "Load" button; clicking Load calls
    `onLoadTemplate(template)` which is handled in `WorkflowBuilderPage`;
    `WorkflowBuilderPage.handleLoadTemplate` shows confirmation dialog when canvas is non-empty
    and loads without confirmation when canvas is empty; on load, sets `isUnconfigured: true`
    on every node whose required config fields are unset, and renders an onboarding tooltip on
    each such node
    - _Requirements: 11.1, 11.2, 11.3, 11.4_
  - [ ] 12.2 Define the five template data objects (as a JS array in
    `src/components/workflow/templates.js`): Bank Alert Escalation, USSD Top-Up Confirmation,
    Agritech Price Alert, NIN Onboarding Verification, SME Daily P&L Digest — each including
    the exact nodes and edges described in Requirements 11.2
    - _Requirements: 11.1, 11.2_
  - [ ]* 12.3 Write unit tests for `TemplatesPanel`:
    - Renders exactly 5 template cards
    - Confirmation prompt shown when canvas is non-empty
    - No confirmation prompt shown when canvas is empty
    - After load, all nodes with unset required fields have `isUnconfigured: true`
    - _Requirements: 11.1, 11.3, 11.4_

- [ ] 13. Checkpoint — Ensure all component tests pass
  - Ensure all tests pass, ask the user if questions arise.


- [ ] 14. Wire navigation into Sidebar, App, and i18n
  - [ ] 14.1 Edit `src/components/Sidebar.jsx` — insert a `workflows` entry into `BASE_NAV`
    between `agents` and `analytics` with `labelKey: 'workflows'`; add its unicode icon
    (`⬡` or equivalent pipeline symbol) to the icon rendering block in the same pattern as
    existing nav items; add the `workflows` active-state dot indicator
    - _Requirements: 12.1, 12.4_
  - [ ] 14.2 Edit `src/App.jsx` — add `import WorkflowBuilderPage from './pages/WorkflowBuilder'`;
    add `case 'workflows': return <WorkflowBuilderPage agents={LIVE_AGENTS} isPro={pro} />`
    to the `renderPage()` switch; confirm `handleTab` already calls
    `localStorage.setItem('aiDashboard_activeTab', id)` (it does — no change needed)
    - _Requirements: 12.2, 12.3_
  - [ ] 14.3 Edit `src/utils/i18n.js` — add the `workflows` key to the English locale and any
    other locales already present, following the exact pattern used for `agents`, `analytics`, etc.
    - _Requirements: 12.1_
  - [ ]* 14.4 Write unit tests for navigation wiring:
    - `BASE_NAV` in `Sidebar.jsx` contains `workflows` between `agents` and `analytics`
    - `renderPage()` switch returns `<WorkflowBuilderPage>` for `activeTab === 'workflows'`
    - Sidebar applies active styling to Workflows item when `activeTab === 'workflows'`
    - _Requirements: 12.1, 12.2, 12.3, 12.4_

- [ ] 15. Final integration wiring and end-to-end smoke tests
  - [ ] 15.1 Confirm `WorkflowBuilderPage` passes `agents={LIVE_AGENTS}` and `isPro={pro}` from
    `App.jsx` down to child components that need them (`AgentActionConfig`, `SavingsDashboard`,
    `USSDSimulator`); verify no prop is accessed before it is defined
    - _Requirements: 3.1, 9.6, 10.2_
  - [ ] 15.2 Confirm the `IntegrationPanel` in `WorkflowBuilderPage` reads API keys from
    `localStorage` (or Settings state passed down) and passes them to `getIntegrationStatus`;
    if Settings page stores keys under a known key, read from there consistently
    - _Requirements: 6.6_
  - [ ]* 15.3 Write integration test: `computeDashboardStats` on 15 synthetic runs passes the
    per-run savings series to `forecast()` and returns a non-negative `projectedAnnual` value
    - _Requirements: 9.4_
  - [ ]* 15.4 Write integration test: localStorage round-trip — save a workflow with 3 nodes →
    simulate page reload → `loadWorkflows()` returns workflow with matching nodes/edges
    - _Requirements: 1.7, 1.8_

- [ ] 16. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP build.
- Every task references specific requirement clauses for full traceability.
- Property tests require installing `fast-check` as a devDependency (`npm install --save-dev fast-check`).
- The project uses Vite; run tests with `vitest --run` for single-pass execution.
- All state is in-memory + `localStorage` — no backend changes required.
- `forecast()` is imported from the existing `src/utils/ml.js`; no new ML dependencies needed.
- The five template objects in `templates.js` serve as both the TemplatesPanel data source and
  test fixtures for Property 25/26.


## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1", "2.3", "2.5", "2.7", "2.9", "2.11", "2.13", "2.15", "2.17", "2.19", "2.21", "2.23", "2.25", "2.27", "2.29", "2.31", "3.1", "3.2"] },
    { "id": 2, "tasks": ["2.2", "2.4", "2.6", "2.8", "2.10", "2.12", "2.14", "2.16", "2.18", "2.20", "2.22", "2.24", "2.26", "2.28", "2.30", "2.32", "3.3"] },
    { "id": 3, "tasks": ["4.1", "4.2"] },
    { "id": 4, "tasks": ["4.3"] },
    { "id": 5, "tasks": ["4.4", "4.5", "4.6", "4.7", "4.8", "4.9", "4.10", "4.11", "4.12"] },
    { "id": 6, "tasks": ["6.1", "6.2"] },
    { "id": 7, "tasks": ["6.3", "7.1"] },
    { "id": 8, "tasks": ["7.2", "7.3", "7.4", "7.5", "7.6"] },
    { "id": 9, "tasks": ["7.7", "8.1"] },
    { "id": 10, "tasks": ["8.2", "9.1", "10.1", "11.1", "12.1", "12.2"] },
    { "id": 11, "tasks": ["8.3", "9.2", "9.3", "10.2", "11.2", "11.3", "12.3"] },
    { "id": 12, "tasks": ["14.1", "14.3"] },
    { "id": 13, "tasks": ["14.2"] },
    { "id": 14, "tasks": ["14.4", "15.1", "15.2"] },
    { "id": 15, "tasks": ["15.3", "15.4"] }
  ]
}
```
