# Requirements Document

## Introduction

This feature transforms NeuralOps from a monitoring dashboard into a true agentic AI platform for Nigerian enterprises. It introduces three interconnected capabilities:

1. **Agentic Task Execution** — agents autonomously execute multi-step operational tasks (alert escalation, USSD campaign triggering, WhatsApp notifications, follow-up scheduling) rather than merely being observed.
2. **Visual Workflow Builder** — a drag-and-connect pipeline view where Nigerian enterprise users (banks, telcos, agritech firms) configure automated agent task chains with conditional branching, triggers, and actions.
3. **Nigerian Market Credibility Layer** — real-time Naira cost-savings tracking per workflow run, USSD trigger simulation, and integration readiness indicators for Paystack, Flutterwave, MTN API, and NIN Verification.

The target audience is Nigerian enterprise operators (banks, telcos, agritech firms) and Abuja 2026 African Tech Challenge judges who need to immediately see "this is real Agentic AI for Nigerian enterprises."

---

## Glossary

- **Workflow**: An ordered, configurable graph of nodes representing agent task chains. A workflow has a trigger node, one or more action nodes, and optional condition nodes.
- **Workflow_Builder**: The visual, interactive UI component that lets users create, edit, and connect workflow nodes on a canvas.
- **Workflow_Engine**: The in-browser execution runtime that runs a workflow step-by-step, passing outputs between nodes.
- **Node**: A single unit of work in a workflow. Node types: Trigger, Agent_Action, Condition, Notification, Integration.
- **Trigger**: The event that starts a workflow (e.g., alert threshold crossed, USSD code received, schedule reached).
- **Agent_Action**: A node that invokes a specific NeuralOps agent to perform a task (e.g., escalate alert, generate report).
- **Condition**: A branching node that evaluates a boolean expression and routes execution to different paths.
- **Notification**: A node that sends a message via a configured channel (WhatsApp, SMS, email).
- **Integration**: A node representing a third-party Nigerian API connection (Paystack, Flutterwave, MTN API, NIN Verification).
- **Run**: A single execution instance of a workflow, with a log of step results, timestamps, and status.
- **Run_Log**: The persisted record of a workflow Run, including per-node status, duration, and outputs.
- **Cost_Tracker**: The subsystem that calculates and displays the Naira cost saved per workflow Run compared to manual processing.
- **USSD_Simulator**: The UI panel that simulates USSD session dialogs to demonstrate USSD trigger capabilities.
- **Integration_Panel**: The UI component showing readiness status (configured / not configured) for Nigerian third-party integrations.
- **Savings_Dashboard**: The UI component that aggregates and displays total Naira savings across all workflow runs.
- **nodes_executed**: The count of nodes that reached a terminal state (Success or Error) during a Run, excluding nodes skipped due to branch routing.

---

## Requirements

### Requirement 1: Workflow Canvas and Node System

**User Story:** As a Nigerian enterprise operator, I want to visually build agent task chains on a canvas, so that I can configure automated multi-step workflows without writing code.

#### Acceptance Criteria

1. THE Workflow_Builder SHALL render a full-width canvas with a dark glassmorphism aesthetic consistent with the existing NeuralOps design system (dark background `#090e1a`, indigo/violet accent palette).
2. THE Workflow_Builder SHALL provide a node palette containing at minimum the following node types: Trigger, Agent_Action, Condition, Notification, and Integration.
3. WHEN a user drags a node type from the palette onto the canvas, THE Workflow_Builder SHALL instantiate a new node at the drop position with a unique node ID, a default label derived from the node type, and a visually distinct marking indicating the node has required properties unset; this marking SHALL be removed once all required properties are filled.
4. WHEN a user clicks a node on the canvas, THE Workflow_Builder SHALL open an inline configuration panel displaying all editable properties for that node type.
5. WHEN a user draws a connection from a source node's output port to a target node's input port, THE Workflow_Builder SHALL create a directed edge between those nodes only if the target node's input port is not already connected to another node; if the port is already occupied, THE Workflow_Builder SHALL reject the connection and display an error message indicating that the input port is already in use.
6. WHEN a user attempts to create a connection that would form a cycle in the workflow graph, THE Workflow_Builder SHALL reject the connection and display an error message indicating that cyclic connections are not allowed.
7. WHEN a node is added, removed, moved, or configured, THE Workflow_Builder SHALL attempt to persist the current workflow state (nodes, edges, configuration) to browser localStorage; IF the localStorage write fails, THE Workflow_Builder SHALL display a non-blocking warning message indicating that the workflow state could not be saved.
8. WHEN a user loads the Workflow Builder page, THE Workflow_Builder SHALL attempt to restore the last saved workflow state from localStorage; IF the restore fails or no saved state exists, THE Workflow_Builder SHALL render an empty canvas without error.

---

### Requirement 2: Trigger Node Configuration

**User Story:** As a bank or telco operator, I want to configure what event starts a workflow, so that agents respond automatically to operational events without manual intervention.

#### Acceptance Criteria

1. THE Trigger node SHALL support the following trigger types: Alert_Threshold (fires when an agent metric crosses a defined value), USSD_Event (fires when a simulated USSD code is received), Schedule (fires at a defined cron-style interval), and Manual (fires on explicit user invocation). The Manual trigger type requires no additional configuration fields beyond the trigger type selection.
2. WHEN a user selects Alert_Threshold as the trigger type, THE Workflow_Builder SHALL display input fields for: target agent (dropdown from the existing agents list), metric (Success Rate / Task Volume / Uptime), comparator (greater than / less than), and threshold value (numeric, in the range 0 to 100 inclusive for Success Rate and Uptime, and 0 to 1,000,000 inclusive for Task Volume).
3. WHEN a user selects Schedule as the trigger type, THE Workflow_Builder SHALL display interval options: Every Hour, Every Day, Every Week, and a time-of-day picker accepting a value in HH:MM format (24-hour clock) defaulting to the operator account's configured timezone.
4. WHEN a user selects USSD_Event as the trigger type, THE Workflow_Builder SHALL display a USSD code input field accepting a string that starts with `*`, ends with `*`, and is between 4 and 12 characters in total length, and a shortcode selector from a predefined list of Nigerian shortcode prefixes (*737*, *901*, *966*).
5. IF a user attempts to save a Trigger node with any required field unpopulated — where required fields are: trigger type (all types); target agent, metric, comparator, and threshold value (Alert_Threshold); USSD code and shortcode (USSD_Event); and interval and time-of-day (Schedule) — THEN THE Workflow_Builder SHALL display a validation error inline on each unpopulated field and prevent the node from being saved.

---

### Requirement 3: Agent Action Node Configuration

**User Story:** As an enterprise operator, I want to assign specific agents to workflow steps, so that each step leverages the right AI capability for the task.

#### Acceptance Criteria

1. THE Agent_Action node SHALL display a searchable dropdown listing all agents currently configured in the NeuralOps Agents page; IF no agents are configured, THE Workflow_Builder SHALL display a message in the dropdown indicating that no agents are available and provide a link to the Agents page.
2. WHEN a user selects an agent for an Agent_Action node, THE Workflow_Builder SHALL display the agent's current ML Score, Status, and Type as read-only metadata beneath the selection.
3. WHEN a user selects an agent for an Agent_Action node, THE Workflow_Builder SHALL display an action type selector populated with options specific to the selected agent's type: Conversational agents offer "Send Reply" and "Escalate Query"; Analytical agents offer "Generate Report" and "Detect Anomaly"; Automation agents offer "Execute Task" and "Queue Job".
4. THE action type selector SHALL be disabled and display a placeholder "Select an agent first" until an agent has been selected.
5. THE Agent_Action node SHALL include a free-text "Instructions" field with a maximum length of 280 characters for runtime parameters passed to the agent at execution time; THE Workflow_Builder SHALL display a live character count indicator adjacent to the field and SHALL prevent input beyond 280 characters.
6. IF the selected agent has a status of "inactive" when the workflow is run, THEN THE Workflow_Engine SHALL skip the Agent_Action node, log a warning entry in the Run_Log identifying the skipped agent by name, and continue execution of the next node in the workflow graph.

---

### Requirement 4: Condition Node and Branching

**User Story:** As an enterprise operator, I want to add conditional branching to workflows, so that different outcomes route to different agent actions automatically.

#### Acceptance Criteria

1. WHEN a user saves a Condition node configuration, THE Workflow_Builder SHALL record a boolean expression consisting of three parts: a left operand (the name of an output field from the immediately preceding node), a comparator (one of: equals, not equals, greater than, less than, contains — where "contains" is only selectable when the left operand is a string-typed field), and a right operand (a literal value entered by the user, maximum 256 characters).
2. THE Condition node SHALL expose two output ports labelled "True" and "False", each connectable to a downstream node.
3. WHEN the Workflow_Engine executes a Condition node and the left operand field is present in the preceding node's output, THE Workflow_Engine SHALL evaluate the expression and route execution to the "True" branch if the condition evaluates to true, and to the "False" branch otherwise.
4. WHEN a Condition node has no node connected to a branch output port, THE Workflow_Engine SHALL terminate execution on that branch without error and record the branch as "not taken" in the Run_Log.
5. WHEN the Workflow_Engine executes a Condition node and the left operand field is absent from the preceding node's output or the operand types are incompatible with the selected comparator, THE Workflow_Engine SHALL route execution to the "False" branch and record an error indication in the Run_Log describing the missing or incompatible field.

---

### Requirement 5: Notification Node

**User Story:** As an enterprise operator, I want workflows to automatically notify stakeholders via Nigerian communication channels, so that the right people are alerted at the right time.

#### Acceptance Criteria

1. THE Notification node SHALL support three channel types: WhatsApp, SMS, and Email.
2. WHEN a user configures a Notification node, THE Workflow_Builder SHALL display a recipient field (accepting E.164 phone numbers with +234 country code prefix for WhatsApp and SMS channels, or a valid email address for the Email channel), a channel selector, and a message template field (maximum 500 characters) supporting placeholder tokens `{{agent_name}}`, `{{metric}}`, `{{value}}`, and `{{timestamp}}`.
3. WHEN the Workflow_Engine executes a Notification node in simulation mode, THE Workflow_Engine SHALL resolve all recognised placeholder tokens with the current run's context values; IF a token has no corresponding context value, THE Workflow_Engine SHALL substitute the token with the literal string "[unavailable]" and display the resolved message in the Run_Log.
4. WHEN a user edits the message template field, THE Workflow_Builder SHALL update the message preview within 300 milliseconds, replacing all recognised tokens with their last-known run context values or the placeholder text "[preview]" if no run context is available.
5. IF the Workflow_Engine attempts to send a notification via a channel that is configured but the underlying API call fails, THE Workflow_Engine SHALL mark the Notification node as "Error" in the Run_Log, record the failure reason, and continue execution of the next node in the workflow graph.

---

### Requirement 6: Integration Node — Nigerian APIs

**User Story:** As a fintech or telco operator, I want to connect workflows to Nigerian payment and identity APIs, so that workflows can initiate real transactions and verifications.

#### Acceptance Criteria

1. THE Integration node SHALL support four integration targets: Paystack, Flutterwave, MTN_API, and NIN_Verification.
2. WHEN a user selects Paystack as the integration target, THE Workflow_Builder SHALL display action options: "Initiate Payment", "Verify Transaction", and "Refund".
3. WHEN a user selects Flutterwave as the integration target, THE Workflow_Builder SHALL display action options: "Initiate Payment", "Verify Transaction", and "Refund".
4. WHEN a user selects MTN_API as the integration target, THE Workflow_Builder SHALL display action options: "Send USSD Push", "Check Balance", and "Send Airtime".
5. WHEN a user selects NIN_Verification as the integration target, THE Workflow_Builder SHALL display action options: "Verify NIN" and "Lookup Subscriber".
6. THE Integration_Panel SHALL display a readiness indicator for each of the four integration targets; WHEN a non-empty API key for a target has been saved in Settings, THE Integration_Panel SHALL show the label "Configured" for that target; WHEN no API key has been saved, THE Integration_Panel SHALL show the label "Not Configured — Demo Mode" for that target.
7. WHEN the Workflow_Engine executes an Integration node and the integration is in "Not Configured — Demo Mode" state, THE Workflow_Engine SHALL execute the action in simulation mode, return a mock response object so workflow execution continues, and record an entry in the Run_Log indicating the response was simulated and that a live API key must be configured in Settings to use the live integration.
8. WHEN the Workflow_Engine executes an Integration node that is configured but the external API call fails or times out, THE Workflow_Engine SHALL mark the Integration node as "Error" in the Run_Log, record the failure reason and HTTP status code if available, halt execution of the current branch at that node, and preserve the workflow run state so the run can be inspected.

---

### Requirement 7: Workflow Execution Engine

**User Story:** As an enterprise operator, I want to run a workflow and see each step execute in sequence, so that I can verify the automation works before deploying it to production.

#### Acceptance Criteria

1. THE Workflow_Engine SHALL execute a workflow by traversing the directed graph from the Trigger node, executing each reachable node in topological order.
2. WHEN the Workflow_Engine begins execution, THE Workflow_Engine SHALL set every node's visual state to "Pending", set the workflow run status to "Running", and render an "In-Progress" visual state on each node as it is actively being executed.
3. WHEN the Workflow_Engine successfully completes a node, THE Workflow_Engine SHALL set that node's visual state to "Success" and append a timestamped entry to the Run_Log.
4. WHEN the Workflow_Engine encounters a node execution error, THE Workflow_Engine SHALL set that node's visual state to "Error", log the error message to the Run_Log, and continue execution of any nodes that have no dependency on the failed node.
5. WHEN all reachable nodes have been executed, THE Workflow_Engine SHALL set the workflow run status to "Completed" if no node errors were logged, or "Completed with Errors" if one or more node errors were logged.
6. THE Workflow_Engine SHALL simulate a realistic execution delay per node type: Trigger nodes complete in under 100ms; Agent_Action nodes complete after a uniformly distributed random delay between 800ms and 1500ms; Condition nodes complete in under 50ms; Notification nodes complete after a uniformly distributed random delay between 200ms and 400ms; Integration nodes complete after a uniformly distributed random delay between 500ms and 1200ms.
7. THE Workflow_Engine SHALL record for each Run: total duration in milliseconds, number of nodes executed, number of nodes with errors, and the full Run_Log ordered by execution start time ascending.
8. IF a user initiates a workflow run and the workflow graph contains no Trigger node or contains no nodes at all, THE Workflow_Engine SHALL not start execution and SHALL display an error message to the user indicating the workflow cannot be run without a configured Trigger node.
9. IF a user attempts to initiate a workflow run while a run for the same workflow is already in "Running" status, THE Workflow_Engine SHALL reject the new run attempt and display an error message indicating that a run is already in progress.

---

### Requirement 8: Run History and Logs

**User Story:** As an enterprise operator, I want to view the history of workflow runs and inspect per-step logs, so that I can audit automation behaviour and diagnose failures.

#### Acceptance Criteria

1. WHEN a user opens the Workflow Builder, THE Workflow_Builder SHALL display a "Run History" panel listing the most recent 20 runs for the active workflow in reverse chronological order, showing for each run: run number, start timestamp in ISO 8601 format, status (Running / Completed / Completed with Errors / Failed), and total duration in seconds; runs beyond the 20 most recent SHALL not be shown.
2. WHEN a user clicks a run entry in the Run History panel, THE Workflow_Builder SHALL expand an inline log view showing for each executed step: the node name, execution result (one of: Success, Warning, or Error), output value (truncated to 500 characters with a "…" suffix if longer), and duration in seconds.
3. THE Workflow_Builder SHALL visually distinguish step results in the expanded log view using a left border colour: green for Success, amber for Warning, and red for Error.
4. WHEN a workflow has no runs yet, THE Workflow_Builder SHALL display an empty state message: "No runs yet — click Run Workflow to execute."
5. WHEN a run has status "Running", THE Workflow_Builder SHALL display that run at the top of the Run History panel and SHALL disable the expand action for that run entry until the run reaches a terminal status.

---

### Requirement 9: Naira Cost Savings Tracker

**User Story:** As a Nigerian enterprise decision-maker, I want to see real-time Naira cost savings generated by each workflow run, so that I can quantify the business value of automation to my organisation.

#### Acceptance Criteria

1. THE Cost_Tracker SHALL calculate the Naira cost saved per run using the formula: `savings = (nodes_executed × 850) - 12`, where `nodes_executed` is the count of nodes that reached a terminal state (Success or Error) during the run, 850 is the default manual cost per step in Naira, and 12 is the default workflow execution cost in Naira.
2. IF the calculated savings value for a run is less than or equal to zero, THE Cost_Tracker SHALL record the savings as ₦0 and SHALL not display a negative savings figure.
3. WHEN a workflow run completes, THE Cost_Tracker SHALL display the savings for that run as a Naira figure formatted as `₦X,XXX` in the Run_Log summary row.
4. THE Savings_Dashboard SHALL aggregate across all completed runs and display: total runs to date, total Naira saved (sum of per-run savings), average savings per run (total saved divided by total runs, rounded to the nearest Naira), and projected annual savings calculated by passing the per-run savings series into the existing `forecast()` utility from `src/utils/ml.js` with a 12-period horizon.
5. THE Savings_Dashboard SHALL render a Recharts bar chart showing the Naira savings for each of the last 10 completed runs; IF fewer than 10 runs exist, the chart SHALL display all available runs; bars SHALL use the indigo colour consistent with the existing NeuralOps chart styling, and tooltips SHALL format values as `₦X,XXX`.
6. WHERE the user has the Pro subscription active, THE Savings_Dashboard SHALL additionally display a "Savings vs Global SaaS" comparison tile showing the total Naira saved to date versus the equivalent cost of a $150/month global SaaS subscription converted to NGN at a fixed rate of ₦1,600 per USD for demonstration purposes.

---

### Requirement 10: USSD Trigger Simulator

**User Story:** As a telco or fintech demo presenter, I want to simulate USSD sessions that trigger workflows, so that I can demonstrate USSD-native automation to judges and potential clients.

#### Acceptance Criteria

1. THE USSD_Simulator SHALL render a mobile phone frame UI containing a USSD dialog text area, a numeric keypad (digits 0–9, `*`, `#`), a "Send" button, and a "Reset" button.
2. WHEN a user enters a string matching the format `*[digits](*[digits])*#` into the USSD_Simulator and clicks "Send", THE USSD_Simulator SHALL display a simulated USSD menu response; IF a workflow has a USSD_Event trigger whose configured shortcode matches the entered string, THE USSD_Simulator SHALL additionally trigger the Workflow_Engine to execute that workflow.
3. WHEN a user enters a string that does not match the format `*[digits](*[digits])*#` or does not match any configured workflow trigger, THE USSD_Simulator SHALL display the message "Invalid USSD code or no matching workflow" in the dialog area and SHALL NOT trigger the Workflow_Engine.
4. THE USSD_Simulator SHALL support multi-step sessions where each user response input advances the dialog to the next menu level up to a maximum of five steps; upon reaching five steps, THE USSD_Simulator SHALL treat the session as terminal.
5. WHEN a USSD session receives a response, THE USSD_Simulator SHALL append the input and the simulated response to the session log displayed below the phone frame, each entry timestamped in HH:MM:SS format.
6. WHEN a USSD session reaches a terminal state — defined as: the step counter reaching five, the simulated response having no further menu options, or the user clicking "Reset" — THE USSD_Simulator SHALL clear the session state and display "Session Ended" in the dialog area.

---

### Requirement 11: Pre-Built Nigerian Enterprise Workflow Templates

**User Story:** As a new enterprise user, I want to start from pre-built templates relevant to Nigerian industries, so that I can deploy useful automation quickly without building from scratch.

#### Acceptance Criteria

1. THE Workflow_Builder SHALL provide a "Templates" panel listing at least five pre-built workflow templates covering Nigerian enterprise use cases.
2. THE pre-built templates SHALL include: (a) "Bank Alert Escalation" — Customer Support Agent flags unresolved query → Condition (priority > high) → SME Analytics Agent generates report → WhatsApp Notification to manager; (b) "USSD Top-Up Confirmation" — USSD_Event trigger → MTN_API Check Balance → Paystack Initiate Payment → SMS Notification; (c) "Agritech Price Alert" — Schedule (daily 7am) → Agritech Advisory Agent Detect Anomaly → Condition (anomaly detected) → WhatsApp Notification to farmer group; (d) "NIN Onboarding Verification" — Manual trigger → NIN_Verification Verify NIN → Condition (verified) → Customer Support Agent Send Reply → Flutterwave Initiate Payment; (e) "SME Daily P&L Digest" — Schedule (daily 6pm) → SME Analytics Agent Generate Report → Email Notification to owner.
3. WHEN a user selects a template and unsaved nodes exist on the current canvas, THE Workflow_Builder SHALL display a confirmation prompt — "Loading a template will replace the current canvas. Continue?" — and SHALL only load the template if the user confirms; IF the canvas is empty, THE Workflow_Builder SHALL load the template without displaying the confirmation prompt.
4. WHEN a template is loaded, THE Workflow_Builder SHALL display an onboarding tooltip on each node whose required configuration fields are unset, indicating what configuration is required for that node type.

---

### Requirement 12: Navigation and Page Integration

**User Story:** As a NeuralOps user, I want to access the Workflow Builder from the main navigation, so that it is a first-class feature alongside Agents, Analytics, and Revenue.

#### Acceptance Criteria

1. THE Sidebar SHALL include a "Workflows" navigation item positioned between the "Agents" and "Analytics" entries in the navigation array, rendered with a pipeline or flow icon using a unicode symbol character consistent with the existing navigation icon style.
2. WHEN a user clicks "Workflows" in the Sidebar, THE App SHALL set `activeTab` to `'workflows'` and render the Workflow Builder component in the main content area, replacing the previously active page.
3. THE `renderPage()` function in `App.jsx` SHALL handle the case `activeTab === 'workflows'` by returning the Workflow Builder component, and `localStorage.setItem('aiDashboard_activeTab', 'workflows')` SHALL be called via the existing `handleTab` function so the active tab persists across page reloads.
4. WHEN `activeTab === 'workflows'`, THE Sidebar SHALL apply the same active state styling to the Workflows navigation item as is applied to other active items: a semi-transparent indigo background tint, indigo-coloured icon and label text, and an indigo left border accent.
