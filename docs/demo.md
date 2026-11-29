# SentinelAI live demo

Allow about eight minutes. Work from the repository root and start FastAPI and the React dashboard using the [README](../README.md). The [screenshot gallery](screenshots/README.md) follows the same workflow.

## Prepare

1. Set `SENTINEL_DB_PATH` to a fresh SQLite file before starting the API. Use a different file if a previous demo already changed the example agent.

   ```powershell
   $env:SENTINEL_DB_PATH = Join-Path (Get-Location) "backend/sentinelai-demo.db"
   python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000
   ```

2. Open the [React dashboard](http://127.0.0.1:5173) and confirm that **Overview** shows 36 agents. If you plan to show fresh evaluation results, run `python scripts/run_evaluation.py` from the repository root before the demo.
3. To show the Gradio interface as well, follow the [Gradio setup](../README.md#optional-gradio-demo) and open [Gradio](http://127.0.0.1:7860).

## Walk through the workflow

| Time | What to show |
| --- | --- |
| 0:00–1:00 | Start on **Overview**. Introduce the analyst's task and show the inventory, risk distribution, open findings, and recent activity. |
| 1:00–2:00 | In **Agent registry**, search for `SA-1002` and open its details. Show its declared purpose, tools, data sensitivity, and wildcard API scope (`*`). |
| 2:00–3:30 | Return to **Agent registry** and select **Run governance review** to reach the review workspace. Submit `Review SA-1002 and explain its governance risks.`, and select **Run review**. Show the score, the `GOV-002` finding, and the evidence and recommendation. Expand the three tool invocations and identify the retrieved policy section. In Gradio, enter `SA-1002` and select **Review agent** to show the structured API result. |
| 3:30–5:30 | In **Governance findings**, find the `GOV-002` result for `SA-1002` and select **Propose remediation**. In **Approval queue**, inspect the current and proposed values for the pending proposal. Reject it to show that the record remains unchanged, then create a new proposal from the finding. Approve the new proposal and separately select **Confirm & apply simulation**. Confirm the dialog and show the applied status. |
| 5:30–6:30 | Reopen the profile and check that its wildcard scope is gone. In **Activity & audit**, show the proposal, decision, and apply events. |
| 6:30–8:00 | Open **Reports & evaluation** and explain what was measured against the synthetic labels. If time permits, open **Cyber logs** to show the separate synthetic event dataset. |

To show a sensitive-data approval recommendation, review `SA-1004` and open its `GOV-003` finding. For an example with no seeded finding, review `SA-1001` on a fresh database. [Governance policy](../backend/app/policies/governance.md)

## Local fallback

The demo works in deterministic mode with dependencies installed and the API running. If React is unavailable, open [interactive API docs](http://127.0.0.1:8000/docs) and use `POST /api/reviews` with `{"request":"Review SA-1002"}`. The [screenshot gallery](screenshots/README.md) shows the interface and approval states.

## Reproduce the screenshots

Run the following from the repository root while React and the API are running. The capture uses a fresh, disposable database from the preparation steps and applies one simulated change. Leave `OLLAMA_URL` unset for the deterministic walkthrough.

```powershell
npm ci
npx playwright install chromium
node scripts/capture_demo.js
```
