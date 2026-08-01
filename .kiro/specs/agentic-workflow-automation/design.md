# Design Document: Agentic Workflow Automation

## Overview

This feature elevates NeuralOps from a passive monitoring dashboard into an active agentic AI platform purpose-built for Nigerian enterprises. The core transformation is: agents no longer just report status — they autonomously execute multi-step operational task chains configured by enterprise operators through a visual, no-code interface.

The feature is composed of six interlocking subsystems:

1. **Visual Workflow Builder** — drag-and-drop canvas with a node palette, SVG edge overlay, and a slide-in config panel.
2. **Workflow Execution Engine** — a pure-function topological runner (`runWorkflow`) with simulated per-node delays and real-time progress callbacks.
3. **Naira Cost Savings Tracker & Savings Dashboard** — per-run cost calculation, aggregation, Recharts bar chart, and ML-projected annual savings via the existing `forecast()` utility.
4. **USSD Trigger Simulator** — mobile phone frame UI for demonstrating USSD-triggered workflows to judges and clients.
5. **Pre-Built Nigerian Enterprise Templates** — five ready-to-use workflow templates covering banking, telco, agritech, fintech onboarding, and SME reporting.
6. **Navigation Integration** — "Workflows" tab wired into `Sidebar.jsx`, `App.jsx`, and `i18n.js` exactly following existing patterns.

### Design Principles

- **Zero new dependencies** — no drag-and-drop library; canvas state managed with `useState` + mouse events. No routing library. No new chart library.
- **Strict design-system adherence** — all colours, border-radii, shadows, and glassmorphism effects follow the documented tokens verbatim.
- **No backend** — all state in-memory + `localStorage`. `neuralops_workflows` and `neuralops_workflow_runs` keys.
- **Incremental rendering** — the execution engine emits progress via `onNodeUpdate` callback so the UI can react node-by-node without waiting for a full run to complete.

---

## Architecture

The feature follows the same single-page, tab-switched, no-router architecture used by every other NeuralOps page.

```
App.jsx
  └─ renderPage() ─── case 'workflows' ─── WorkflowBuilderPage   (src/pages/WorkflowBuilder.jsx)
                                              ├── CanvasArea          (src/components/workflow/CanvasArea.jsx)
                                              │     ├── NodeCard       (per-node rendering)
                                              │     └── SVG EdgeLayer  (absolute-positioned SVG for edges)
                                              ├── NodePalette         (src/components/workflow/NodePalette.jsx)
                                              ├── ConfigPanel         (src/components/workflow/ConfigPanel.jsx)
                                              │     ├── TriggerConfig
                                              │     ├── AgentActionConfig
                                              │     ├── ConditionConfig
                                              │     ├── NotificationConfig
                                              │     └── IntegrationConfig
                                              ├── RunHistoryPanel     (src/components/workflow/RunHistoryPanel.jsx)
                                              ├── SavingsDashboard    (src/components/workflow/SavingsDashboard.jsx)
                                              ├── USSDSimulator       (src/components/workflow/USSDSimulator.jsx)
                                              └── TemplatesPanel      (src/components/workflow/TemplatesPanel.jsx)

src/utils/workflowEngine.js                 — pure runWorkflow() function + helpers
src/utils/workflowStorage.js               — localStorage read/write helpers
```

### Data Flow

```
User action (drag/drop/connect/config)
  │
  ▼
WorkflowBuilderPage state: { nodes[], edges[], selectedNodeId, configPanelOpen }
  │  setState
  ├─► CanvasArea re-renders nodes + SVG edges
  ├─► ConfigPanel slides in/out
  └─► workflowStorage.saveWorkflow(workflow) ──► localStorage['neuralops_workflows']

Run button click
  │
  ▼
runWorkflow(nodes, edges, context, { onNodeUpdate }) → Promise<RunResult>
  │  onNodeUpdate(nodeId, status, output)
  ├─► WorkflowBuilderPage updates nodeStatuses map (visual feedback)
  └─► On resolve: saveRun(result) ──► localStorage['neuralops_workflow_runs']
                  updateSavingsDashboard(result.savings)
```

---

## Components and Interfaces

### WorkflowBuilderPage (`src/pages/WorkflowBuilder.jsx`)

The top-level page component. Owns all workflow state and orchestrates child components.

**State:**
```js
const [workflows, setWorkflows]           // array from localStorage
const [activeWorkflowId, setActiveWorkflowId]
const [nodes, setNodes]                   // WorkflowNode[]
const [edges, setEdges]                   // WorkflowEdge[]
const [selectedNodeId, setSelectedNodeId] // string | null
const [configPanelOpen, setConfigPanelOpen]
const [nodeStatuses, setNodeStatuses]     // Map<nodeId, ExecutionStatus>
const [runHistory, setRunHistory]         // RunLog[]
const [isRunning, setIsRunning]
const [activeRunId, setActiveRunId]
const [showTemplates, setShowTemplates]
const [showUSSD, setShowUSSD]
```

**Key handlers:**
- `handleDrop(nodeType, x, y)` — creates new node at canvas position
- `handleConnect(sourceId, targetId)` — validates & creates edge (checks occupied port + cycle)
- `handleNodeMove(nodeId, dx, dy)` — updates node x/y during drag
- `handleRunWorkflow()` — calls `runWorkflow()`, updates `nodeStatuses` via `onNodeUpdate`
- `handleLoadTemplate(template)` — prompts if canvas dirty, loads template nodes/edges

### CanvasArea (`src/components/workflow/CanvasArea.jsx`)

**Props:** `nodes`, `edges`, `selectedNodeId`, `nodeStatuses`, `onNodeClick`, `onNodeMove`, `onConnect`, `onDrop`

The canvas is a `div` with `position: relative`, full width, minimum 600px height, overflow scroll. An SVG with `position: absolute, inset: 0` is layered on top to draw edges. Node cards are `position: absolute` at `{left: node.x, top: node.y}`.

**Drag implementation:**
```
onMouseDown on NodeCard → set dragState = { nodeId, startX, startY, originX, originY }
onMouseMove on canvas div → if dragState, call onNodeMove(dragState.nodeId, newX, newY)
onMouseUp on canvas div → clear dragState
```

**Edge drawing:**
- Each edge is drawn as an SVG `<path>` using a cubic bezier from the source node's right-center port to the target node's left-center port.
- Port positions are calculated from `node.x + NODE_WIDTH` and `node.y + NODE_HEIGHT / 2`.
- A "connecting" mode (when user starts a drag from a port) draws a preview edge following the mouse cursor.

### NodePalette (`src/components/workflow/NodePalette.jsx`)

Renders 5 draggable node type chips. Uses the HTML5 Drag and Drop API (`draggable`, `onDragStart`, `onDrop` on canvas). Each chip shows the node type icon, label, and a brief description.

Node type visual identity:

| Type | Icon | Accent Colour |
|------|------|---------------|
| Trigger | ⚡ | `#fbbf24` (warning/amber) |
| Agent_Action | ◈ | `#6366f1` (indigo) |
| Condition | ◇ | `#818cf8` (info) |
| Notification | 🔔 | `#34d399` (success) |
| Integration | ⬡ | `#8b5cf6` (violet) |

### ConfigPanel (`src/components/workflow/ConfigPanel.jsx`)

**Props:** `node`, `agents`, `onSave`, `onClose`

Slides in from the right edge (`transform: translateX(0/100%)`, `transition: transform 300ms`). Width: 340px. Background: `#0d1424` (card background variant), border-left. Each node type has a sub-component that renders its specific fields.

Shared field styles reuse `.input-field` CSS class and the `fieldStyle`/`labelStyle` inline patterns from `Agents.jsx`.

### RunHistoryPanel (`src/components/workflow/RunHistoryPanel.jsx`)

**Props:** `runs`, `onRunSelect`, `selectedRunId`

Renders up to 20 most recent runs in reverse chronological order. Each row shows: run #, ISO timestamp, status badge (colour-coded), duration in seconds. Clicking expands an inline log with per-step entries, each with a coloured left border (`#34d399` / `#fbbf24` / `#f87171`).

### SavingsDashboard (`src/components/workflow/SavingsDashboard.jsx`)

**Props:** `runs`, `isPro`

Displays 4 stat tiles (total runs, total saved, average, projected annual) using the `.bento` card pattern. Below that, a Recharts `BarChart` of the last 10 completed runs. The Pro-only "Savings vs Global SaaS" tile renders the existing `<Paywall>` component when `isPro` is false — matching the Chat page pattern exactly.

### USSDSimulator (`src/components/workflow/USSDSimulator.jsx`)

**Props:** `workflows`, `onTriggerWorkflow`

Renders a mobile phone frame (outer div styled as phone bezel in dark tones, inner screen area). Contains:
- USSD input display (shows entered string)
- Numeric keypad (0–9, `*`, `#`) — each key is a button with `onMouseDown` to append to the input
- Send / Reset buttons
- Session log below the frame (timestamped entries)
- A running step counter (max 5 steps before session terminates)

### TemplatesPanel (`src/components/workflow/TemplatesPanel.jsx`)

**Props:** `onLoadTemplate`, `canvasDirty`

Renders a grid of 5 template cards. Each card shows template name, description, node count, and a "Load" button. Clicking Load triggers `onLoadTemplate(template)` which handles the confirmation logic in the parent.

---

## Data Models

### WorkflowNode

```ts
interface WorkflowNode {
  id: string             // uuid or `node_${Date.now()}_${Math.random()}`
  type: 'Trigger' | 'Agent_Action' | 'Condition' | 'Notification' | 'Integration'
  x: number              // canvas position
  y: number
  label: string          // user-editable display name
  config: TriggerConfig | AgentActionConfig | ConditionConfig | NotificationConfig | IntegrationConfig
  isUnconfigured: boolean // true if any required fields are unset — drives the warning indicator
}
```

### WorkflowEdge

```ts
interface WorkflowEdge {
  id: string
  sourceId: string
  targetId: string
  label?: 'True' | 'False'  // only for Condition node outputs
}
```

### Workflow (persisted to localStorage)

```ts
interface Workflow {
  id: string
  name: string
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  createdAt: string   // ISO 8601
  updatedAt: string
}
```

### Node Config Models

```ts
interface TriggerConfig {
  triggerType: 'Alert_Threshold' | 'USSD_Event' | 'Schedule' | 'Manual'
  // Alert_Threshold
  agentId?: string
  metric?: 'Success Rate' | 'Task Volume' | 'Uptime'
  comparator?: 'greater than' | 'less than'
  threshold?: number
  // USSD_Event
  ussdCode?: string    // format: *[digits](*[digits])*
  shortcode?: '*737*' | '*901*' | '*966*'
  // Schedule
  interval?: 'Every Hour' | 'Every Day' | 'Every Week'
  timeOfDay?: string   // HH:MM (24h)
}

interface AgentActionConfig {
  agentId?: string
  actionType?: string
  instructions?: string  // max 280 chars
}

interface ConditionConfig {
  leftOperand?: string   // field name from preceding node output
  comparator?: 'equals' | 'not equals' | 'greater than' | 'less than' | 'contains'
  rightOperand?: string  // literal value, max 256 chars
}

interface NotificationConfig {
  channel?: 'WhatsApp' | 'SMS' | 'Email'
  recipient?: string      // E.164 (+234...) for WA/SMS, email for Email
  messageTemplate?: string // max 500 chars
}

interface IntegrationConfig {
  target?: 'Paystack' | 'Flutterwave' | 'MTN_API' | 'NIN_Verification'
  action?: string
}
```

### RunResult

```ts
interface RunResult {
  id: string
  workflowId: string
  startTime: number        // Date.now()
  endTime: number
  status: 'Completed' | 'Completed with Errors' | 'Failed'
  nodesExecuted: number
  nodesWithErrors: number
  savings: number          // Naira, calculated by calculateSavings(nodesExecuted)
  nodeResults: NodeResult[]
}

interface NodeResult {
  nodeId: string
  nodeName: string
  nodeType: string
  status: 'Success' | 'Warning' | 'Error' | 'Skipped'
  startTime: number
  endTime: number
  output: string           // truncated to 500 chars + "…" if longer
  errorMessage?: string
  isSimulated?: boolean    // true for unconfigured Integration nodes
}
```

### localStorage Schema

```
neuralops_workflows       → Workflow[]
neuralops_workflow_runs   → RunResult[]
```

### Cost Savings Formula

```js
// src/utils/workflowEngine.js
export function calculateSavings(nodesExecuted) {
  return Math.max(0, nodesExecuted * 850 - 12)
}
```

`nodes_executed` is the count of nodes that reached **Success** or **Error** terminal state. Skipped nodes are not counted.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Unique Node ID on Addition

*For any* existing nodes array and any node type and canvas position, calling `addNode(nodes, type, x, y)` should produce a new array where the new node's ID does not appear in any other node in the resulting array.

**Validates: Requirements 1.3**

---

### Property 2: Single Incoming Edge Invariant

*For any* current edges array and any proposed edge `(sourceId, targetId)` where `targetId` already has an incoming edge in the array, the function `addEdge(edges, sourceId, targetId)` should return the original array unchanged (rejecting the connection).

**Validates: Requirements 1.5**

---

### Property 3: Acyclic Graph Invariant (DAG Preservation)

*For any* valid acyclic directed graph (nodes, edges) and any proposed edge `(u, v)` that would create a cycle, the function `addEdge(edges, u, v)` should detect the cycle and return the original edges array unchanged.

**Validates: Requirements 1.6**

---

### Property 4: USSD Code Format Validation

*For any* string `s`, `isValidUSSDCode(s)` should return `true` if and only if `s` starts with `*`, ends with `*`, and has total length between 4 and 12 characters inclusive; it should return `false` for all other strings, including empty strings, strings without `*` delimiters, and strings outside the length range.

**Validates: Requirements 2.4**

---

### Property 5: Trigger Node Validation Completeness

*For any* trigger node config object, `validateTriggerNode(config)` should return an error entry for every required field that is absent or empty, and should return an empty errors object when all required fields for the given trigger type are populated.

**Validates: Requirements 2.5**

---

### Property 6: Agent-Type-Specific Action Options

*For any* agent type string from `{Conversational, Analytical, Automation}`, `getActionOptions(agentType)` should return exactly the specified action options for that type and no others. For any unknown agent type, it should return an empty array.

**Validates: Requirements 3.3**

---

### Property 7: Instructions Field Length Clamping

*For any* string `s` of length `n`, the instructions field value after input should be `s.slice(0, 280)` — any characters beyond position 280 are discarded. The character counter should display `min(n, 280)`.

**Validates: Requirements 3.5**

---

### Property 8: Inactive Agent Skip and Continue

*For any* workflow containing at least one Agent_Action node whose configured agent has status `inactive`, `runWorkflow` should: (a) not execute that node (not count it in `nodesExecuted`), (b) add a Warning-level entry in `nodeResults` for that node, and (c) continue executing all downstream nodes that are not exclusively dependent on the skipped node.

**Validates: Requirements 3.6**

---

### Property 9: Condition Evaluation Routing

*For any* condition expression `(leftOperand, comparator, rightOperand)` and any preceding node output object where `leftOperand` is present and the types are compatible, `evaluateCondition(expression, context)` should return `true` when the comparator semantics are satisfied and `false` otherwise; the result should be consistent and deterministic for the same inputs.

**Validates: Requirements 4.3**

---

### Property 10: Missing Operand Routes to False Branch

*For any* condition node config where the left operand field name is absent from the preceding node's output, or the types are incompatible with the selected comparator, the engine should route execution to the `False` branch and record an error-level entry in the run log describing the missing or incompatible field.

**Validates: Requirements 4.5**

---

### Property 11: Notification Token Resolution

*For any* message template string and any run context object, `resolveTokens(template, context)` should replace `{{agent_name}}`, `{{metric}}`, `{{value}}`, and `{{timestamp}}` with their corresponding values from `context`, and replace any other `{{token}}` patterns with the literal string `[unavailable]`. No `{{...}}` patterns should remain in the output.

**Validates: Requirements 5.3**

---

### Property 12: Error Continuation Invariant

*For any* workflow where one or more nodes fail or return an error, the engine should continue executing all nodes that have no data dependency on the failed node(s), and the final run status should be `"Completed with Errors"` rather than `"Failed"`.

**Validates: Requirements 5.5, 6.8, 7.4**

---

### Property 13: Integration Status by API Key Presence

*For any* integration target name and any settings object, `getIntegrationStatus(target, settings)` should return `"Configured"` if and only if `settings[target + '_key']` (or equivalent key) is a non-empty string; it should return `"Not Configured — Demo Mode"` for all other cases including null, undefined, and empty string.

**Validates: Requirements 6.6**

---

### Property 14: Topological Execution Order

*For any* valid DAG workflow, the `startTime` values in `nodeResults` should respect topological order: for any edge `(u → v)`, node `u`'s `endTime` should be ≤ node `v`'s `startTime`.

**Validates: Requirements 7.1**

---

### Property 15: Completed Status Determination

*For any* workflow run result object, `computeRunStatus(nodeResults)` should return `"Completed"` if and only if no `nodeResults` entry has status `"Error"`; otherwise it should return `"Completed with Errors"`.

**Validates: Requirements 7.5**

---

### Property 16: Per-Node Delay Within Specified Ranges

*For any* node type, the delay passed to the internal `setTimeout` call during engine execution should fall within the specified range for that type: Trigger < 100ms; Agent_Action ∈ [800, 1500]ms; Condition < 50ms; Notification ∈ [200, 400]ms; Integration ∈ [500, 1200]ms.

**Validates: Requirements 7.6**

---

### Property 17: Run Log Completeness and Ordering

*For any* completed workflow run, (a) `runResult.nodesExecuted` should equal the count of `nodeResults` entries with status `Success` or `Error`, (b) `nodeResults` entries should be sorted in ascending order by `startTime`, and (c) `runResult.endTime - runResult.startTime` should be a non-negative value not less than the sum of per-node durations.

**Validates: Requirements 7.7**

---

### Property 18: Run History Slice and Ordering

*For any* array of run log objects (any length), `getRecentRuns(runs)` should return at most 20 entries sorted descending by `startTime`, and any entry with status `"Running"` should appear first regardless of its `startTime`.

**Validates: Requirements 8.1, 8.5**

---

### Property 19: Savings Calculation Formula

*For any* non-negative integer `n`, `calculateSavings(n)` should return `Math.max(0, n * 850 - 12)`. Specifically, `calculateSavings(0)` should be `0`, `calculateSavings(1)` should be `838`, and for `n ≥ 1` the result should always be non-negative.

**Validates: Requirements 9.1, 9.2**

---

### Property 20: Naira Formatting

*For any* non-negative integer `amount`, `formatNaira(amount)` should return a string that starts with `₦`, uses comma-separated thousands grouping, and has no decimal places. For example, `formatNaira(1234)` → `"₦1,234"`.

**Validates: Requirements 9.3**

---

### Property 21: Dashboard Aggregation Accuracy

*For any* non-empty array of completed run objects each with a `savings` field, `computeDashboardStats(runs)` should return: `totalRuns === runs.length`, `totalSaved === runs.reduce((s, r) => s + r.savings, 0)`, and `averageSavings === Math.round(totalSaved / totalRuns)`.

**Validates: Requirements 9.4**

---

### Property 22: Savings Chart Data Slice

*For any* runs array, `getSavingsChartData(runs)` should return the last `min(runs.length, 10)` completed run entries in ascending chronological order for display in the bar chart.

**Validates: Requirements 9.5**

---

### Property 23: USSD Workflow Matching

*For any* set of workflows with USSD_Event triggers and any USSD code string, `findMatchingUSSDWorkflow(workflows, code)` should return the first workflow whose trigger's configured `ussdCode` matches `code`, or `null` if no match exists. Matching should be exact string equality.

**Validates: Requirements 10.2**

---

### Property 24: USSD Session Step Limit

*For any* USSD session, after exactly 5 user inputs (Send button clicks), the session should be in terminal state (`isTerminal === true`), and further Send attempts should be ignored or reset the session.

**Validates: Requirements 10.4**

---

### Property 25: Template Load Canvas Replacement

*For any* template and any canvas state (empty or non-empty), after a confirmed `loadTemplate(template)` call, `nodes` should equal `template.nodes` and `edges` should equal `template.edges`. When the canvas was non-empty, a confirmation was required before reaching this state. When the canvas was empty, no confirmation was required.

**Validates: Requirements 11.3**

---

### Property 26: Loaded Template Unconfigured Markers

*For any* template loaded onto the canvas, every node in the resulting `nodes` array where required fields in `config` are absent or empty should have `isUnconfigured === true`; nodes where all required fields are populated should have `isUnconfigured === false`.

**Validates: Requirements 11.4**

---

## Error Handling

### Canvas / Builder Errors

| Condition | Behaviour |
|-----------|-----------|
| localStorage write fails | Show non-blocking toast warning: "Workflow could not be saved — changes are unsaved." Yellow `#fbbf24` border on canvas header. Does not block editing. |
| localStorage read fails on page load | Render empty canvas silently (no error shown to user). |
| Connection to occupied input port | Inline error tooltip near the target node: "Input port already connected." Tooltip auto-dismisses after 3 seconds. |
| Cyclic connection attempt | Inline error tooltip: "Cyclic connections are not allowed." Auto-dismisses after 3 seconds. |
| Node config save with missing required fields | Inline validation errors on each missing field (red border + message below field). Save button remains disabled until all errors resolved. |

### Engine Errors

| Condition | Behaviour |
|-----------|-----------|
| No Trigger node / empty workflow | `runWorkflow` rejects with `"Workflow cannot be run without a configured Trigger node."` Displayed as modal error in WorkflowBuilderPage. |
| Run already in progress | Reject new run attempt: display error banner at top of canvas area: "A run is already in progress for this workflow." |
| Node execution error | Set node visual status to Error (red glow `#f87171`). Append error entry to Run_Log. Continue execution on non-dependent nodes. |
| Notification channel API failure | Mark Notification node Error. Log `{ reason, channel }`. Continue execution. |
| Integration API failure (configured) | Mark Integration node Error. Log `{ reason, httpStatus }`. Halt that branch. Preserve run state so operator can inspect. |
| Integration in Demo Mode | Execute synchronously with mock response. Log simulation notice. Continue execution normally. |

### Savings / Storage Errors

| Condition | Behaviour |
|-----------|-----------|
| `forecast()` throws for insufficient data | Catch and display "Not enough run history to project annual savings" in the projected tile — show `—` instead of a value. |
| Run history storage exceeds quota | Trim oldest runs (beyond 100 total) before writing. Show a one-time console warning. |

---

## Testing Strategy

### Dual Testing Approach

This feature has rich pure-function logic (graph algorithms, formula calculations, token resolution, validation) that is well-suited for property-based testing alongside example-based unit tests.

### Property-Based Testing

**Library:** [fast-check](https://github.com/dubzzz/fast-check) (JavaScript, well-maintained, works with Vitest).

Each property test runs a minimum of **100 iterations** with randomly generated inputs. Property tests are tagged with the design document reference for traceability.

**Tag format:** `// Feature: agentic-workflow-automation, Property N: <property text>`

**Applicable properties for PBT** (all pure functions):

- **Property 1** — `addNode` unique ID: generate random existing nodes arrays + type/position inputs.
- **Property 2** — Single incoming edge invariant: generate random edges arrays with an already-occupied target port.
- **Property 3** — DAG preservation: generate random DAGs and any edge that closes a cycle.
- **Property 4** — USSD code validation: generate arbitrary strings and verify format rules.
- **Property 5** — Trigger node validation: generate partial/complete trigger config objects for each trigger type.
- **Property 6** — Agent action options: generate agent type strings including unknown ones.
- **Property 7** — Instructions field clamping: generate strings of random length (0–1000 chars).
- **Property 9** — Condition evaluation: generate expression tuples and context objects.
- **Property 11** — Token resolution: generate template strings with arbitrary token patterns and context objects.
- **Property 14** — Topological ordering: generate random DAGs and verify `runWorkflow` (with mocked delays → immediate) produces start/end times in topological order.
- **Property 15** — Run status determination: generate `nodeResults` arrays with random status mixes.
- **Property 18** — Run history slice: generate runs arrays of length 0–200 including entries with `Running` status.
- **Property 19** — Savings formula: generate `nodesExecuted` integers (0–10,000).
- **Property 20** — Naira formatting: generate non-negative integers.
- **Property 21** — Dashboard aggregation: generate arrays of run objects with random savings values.
- **Property 22** — Chart data slice: generate runs arrays of varied lengths.
- **Property 23** — USSD matching: generate workflow sets and USSD code strings.
- **Property 24** — USSD session step limit: simulate any sequence of 0–10 inputs.
- **Property 25 & 26** — Template loading: generate template objects with partially configured nodes.

**Properties that are integration/example-based** (UI interactions, external state, timing):

- Properties 8, 10, 12, 13, 16, 17 — tested with example-based unit tests using mocked `setTimeout` and a test harness around `runWorkflow`.
- Properties 24 (timing), 6.6 (localStorage-backed settings) — integration examples.

### Example-Based Unit Tests

Focused on:

- Specific form validation cases (all 4 trigger types with full and partial configs).
- Node config sub-component rendering with specific agent fixtures.
- `ConfigPanel` renders correct sub-form per node type.
- `RunHistoryPanel` renders empty state message when `runs` is empty.
- `USSDSimulator` shows "Session Ended" after 5 steps.
- `SavingsDashboard` renders `<Paywall>` when `isPro={false}` and the comparison tile when `isPro={true}`.
- `TemplatesPanel` renders exactly 5 template cards.
- Sidebar `BASE_NAV` contains `workflows` between `agents` and `analytics`.
- `renderPage()` switch returns `<WorkflowBuilderPage>` for `activeTab === 'workflows'`.

### Integration Tests

- Full `runWorkflow` happy-path: 5-node linear workflow completes, all nodes Success, `nodeResults.length === 5`.
- `runWorkflow` with inactive agent: Agent_Action node skipped, Warning in log, downstream nodes continue.
- `runWorkflow` with failing Notification node: Error in log, status `Completed with Errors`, downstream non-dependent nodes still execute.
- `runWorkflow` rejects with no Trigger node.
- LocalStorage round-trip: save workflow → reload page → restored workflow state matches saved state.
- `forecast()` integration: `computeDashboardStats` on 15 runs passes per-run savings series to `forecast()` and returns a non-negative projected annual savings value.
