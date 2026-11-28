# Synthetic data card

## Purpose

The datasets support demonstrations and repeatable tests of governance rules, analyst reviews, approval checkpoints, and activity reporting. All profiles and events are generated. Greater Sudbury institution names are display labels and imply no affiliation or observation of their systems.

## What ships with the repository

| Dataset | Contents | How the app uses it |
| --- | --- | --- |
| Agent registry | 36 synthetic profiles with purpose, owner, status, tools, permissions, API scopes, data categories, sensitivity, approval settings, and sample activity. | `backend/app/seed.py` constructs the initial SQLite registry. The JSON and CSV files in `data/` are portable snapshots. |
| Cyber logs | 500 synthetic events covering education, healthcare, finance, municipal operations, and industry. Each event includes a generated source address and user ID, event type, severity, response, network zone, and illustrative MITRE ATT&CK tags. | SQLite loads `data/cyber_logs.json` for the Cyber logs view. The CSV and summary can be used for offline analysis. |
| Evaluation cases | Labeled synthetic profiles and workflow cases that include both control and intentionally risky examples. | The evaluation runner compares rule IDs with expected labels and exercises the review and approval API. |

The profiles include injected wildcard scopes, restricted data without approval, stale access, administrative tooling, dangerous combinations, and sensitive actions without approval. An ownerless evaluation fixture covers the missing-owner rule. [Evaluation inputs](../data/evaluation_cases.json)

## Generate and export

To export the baseline registry, point `SENTINEL_DB_PATH` to a new SQLite file and run the first command. It writes `data/synthetic_agents.json` and `data/synthetic_agents.csv`. The second command regenerates `data/cyber_logs.json`, `data/cyber_logs.csv`, and `data/log_summary.json`. Run both from the repository root.

```powershell
python scripts/export_synthetic_data.py
python scripts/generate_synthetic_logs.py --count 500 --seed 42
```

The agent generator uses stable IDs and repeatable scenario assignments. Timestamps depend on the generation date. The log seed controls randomized selections, while generation timestamps and event IDs can vary.

## Limitations

The data models declared capabilities and illustrative events. It contains no institutional records, production credentials, or traffic captured from the organizations named in the dashboard. The dataset and labels were designed alongside the policy rules. Evaluation results apply to the supplied scenarios and do not estimate real-world risk or coverage. [Evaluation method](testing.md)
