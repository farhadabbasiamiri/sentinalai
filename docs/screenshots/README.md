# SentinelAI dashboard screenshots

These captures follow the [demo runbook](../demo.md) on a fresh synthetic database. The example removes the wildcard scope from agent `SA-1002` after a reviewer approves the proposal and separately confirms the simulation.

## Inventory and review

| View | What to look for |
| --- | --- |
| [Overview](overview.png) | 36 registered agents, risk distribution, rule matches, and pending approvals. |
| [Filtered registry](agent-registry.png) | Owner, risk, tool, and sensitivity filters combined to locate the example profile. |
| [Agent details](agent-details.png) | Declared purpose, assigned tools, risk score, and the evidence for the wildcard finding. |
| [Structured review](agent-review.png) | The deterministic decision, the `GOV-002` finding, and the three tool invocations. |
| [Policy evidence](policy-evidence.png) | The retrieved least-privilege passage and its local Markdown source. |
| [Governance findings](governance-findings.png) | Findings across the registry, with rule IDs, severity, and evidence. |

## Human approval and simulation

| View | What to look for |
| --- | --- |
| [Pending proposal](approval-pending.png) | The proposed scope removal, linked evidence, and approve or reject controls. |
| [Approved proposal](approval-confirm.png) | Separate confirmation is still required to apply the simulated change. |
| [Applied proposal](approval-applied.png) | The outcome is recorded after confirmation. |

## Evaluation and telemetry

| View | What to look for |
| --- | --- |
| [Reports and evaluation](reports-evaluation.png) | Export options and results from the labeled synthetic evaluation. |
| [Cyber logs](cyber-logs.png) | A separate set of 500 generated telemetry events. |
