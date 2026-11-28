# Group 12A · SentinelAI

[![CI](https://github.com/farhadabbasiamiri/sentinalai/actions/workflows/ci.yml/badge.svg)](https://github.com/farhadabbasiamiri/sentinalai/actions/workflows/ci.yml)

SentinelAI is the AI Agent Governance and Permission Monitoring System for Group 12A at Laurentian University. It helps a security analyst see which agents exist, what their tools and scopes allow, and where human approval is required. Analysts can review policy findings, propose a fix, decide whether to approve it, and confirm a simulated change to the agent's local record.

- **Authors** · Rohith Reddy Thodima, Ayush Nain, Sanam Ghimire, Amit Kafle, Sagar Poudel, and Praveen Reddy Guttikonda
- **Supervisor** · Farhad Abbasi Amiri

![SentinelAI dashboard showing synthetic agent risk and governance activity](docs/screenshots/overview.png)

[Demo walkthrough](docs/demo.md) · [Dashboard screenshots](docs/screenshots/README.md) · [Architecture](docs/architecture.md) · [Data card](docs/data-card.md)

## What the dashboard shows

- **Agent registry** with 36 seeded profiles, including owner, business purpose, tools, permissions, API scopes, data sensitivity, approval configuration, and synthetic activity. The registry supports filters by owner, risk, tool, and sensitivity.
- **Governance findings** with a 0–100 risk score per agent, finding severity, evidence, and recommended fixes. The ten rules cover least privilege, broad scopes, stale access, missing owners, restricted data, administrative tools, conflicting duties, and sensitive activity.
- **Review workspace** with structured results, the profile and evaluation tool outputs, and citations to the local Markdown policy. An optional local Ollama model can write narrative text. The deterministic rule engine supplies the score and findings in both modes.
- **Approval queue and audit** with a pending proposal, a human approval or rejection, and a separate confirmation before applying an approved proposal to SQLite. The audit view records the workflow.
- **Reports and cyber logs** with labeled evaluation results, findings exports, and a separate collection of generated cybersecurity events for browsing and reporting.

## Architecture

```mermaid
flowchart LR
    Reviewer[Security analyst] --> React[React governance dashboard]
    Reviewer --> Gradio[Optional Gradio review demo]
    React --> API[FastAPI]
    Gradio --> API
    API --> Review[Profile review]
    API --> DB[(SQLite)]
    Review --> DB
    Review --> Rules[Deterministic scoring]
    Review --> Policy[Local Markdown policy search]
    Review -. optional narrative .-> Ollama[Local Ollama]
    API --> Approval[Proposal, decision, confirmation]
    Approval --> DB
```

The review retrieves the synthetic agent profile, runs rules GOV-001 through GOV-010, and searches policy sections using keyword overlap. The API returns rule IDs, evidence, recommendations, policy excerpts, and a record of the tools used. The application stores governance audit records and approvals in SQLite. The React dashboard exposes the full approval workflow. The Gradio demo exposes the summary and structured review. [Architecture and data model](docs/architecture.md) · [Governance policy](backend/app/policies/governance.md)

## Run locally

Use Python 3.10 or newer and Node.js 20.19 or newer in the 20.x line, or Node.js 22.12 or newer. Run the commands from the repository root.

Create and activate a virtual environment on Windows PowerShell.

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
npm --prefix frontend ci
python scripts/check_setup.py
```

On macOS or Linux, create and activate the environment with `python3 -m venv .venv` and `source .venv/bin/activate`, then use the same install and setup commands.

Start the API in a terminal with the virtual environment active.

```powershell
python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000
```

In a second terminal at the repository root, start the dashboard.

```powershell
npm --prefix frontend run dev
```

Startup creates `backend/sentinelai.db` and seeds it with the sample records. Set `SENTINEL_DB_PATH` before starting the API to use a fresh, separate database for a demo. [React dashboard](http://127.0.0.1:5173) · [API readiness](http://127.0.0.1:8000/api/ready) · [Interactive API docs](http://127.0.0.1:8000/docs)

### Optional Gradio demo

Use a Python 3.11 or newer environment for the optional Gradio demo so pip can install the patched Gradio dependencies. With the API running, activate that environment in another terminal, then install and launch Gradio. [Dependency notes](docs/testing.md#4-security-review-results)

```powershell
python -m pip install -r requirements-gradio.txt
python backend/gradio_app.py
```

Enter `SA-1002` and select **Review agent** to see the result from the same API that serves React. [Gradio dashboard](http://127.0.0.1:7860)

### Optional local Ollama narrative

Start Ollama with an installed model and set these environment variables before starting the API. The default review runs locally in deterministic mode. If the configured model is unavailable or its reply cannot be used, the API returns a deterministic report.

```powershell
$env:OLLAMA_URL = "http://127.0.0.1:11434"
$env:OLLAMA_MODEL = "llama3.2"
```

### Docker Compose

With Docker running, `docker compose up --build` starts the API and React dashboard. The app uses the same local URLs and persists its SQLite database in the Compose volume.

## Test and evaluate

Run these commands from the repository root with the virtual environment active and the frontend dependencies installed.

```powershell
python -m pytest backend/tests -q --cov=backend/app
python scripts/run_evaluation.py
npm --prefix frontend run build
```

The evaluation writes `reports/evaluation/results.json`. Reload **Reports & evaluation** to see that result in the dashboard. The runner checks exact rule matches on labeled synthetic profiles and exercises local review and approval endpoints. CI also runs dependency scans, static analysis, and a Docker image build and smoke test. [Evaluation method and CI checks](docs/testing.md)

The submission run passed 129 backend tests with 82% statement coverage. On the 20 labeled synthetic cases, the 14 profile cases produced 14 expected rule matches with zero false positives and zero false negatives. The other six cases exercise workflow checks. [Recorded results](reports/evaluation/results.json)

## Limitations

- The demo uses synthetic profiles and events. Institutional names are display labels. The project contains no institutional records, credentials, or live integrations.
- Approval and audit model a governance process on local synthetic data. Reviewer labels are illustrative. The API has no user authentication or role enforcement and is intended for a trusted local environment.
- The rule engine evaluates declared metadata and synthetic activity. Its scores and evaluation results are specific to this dataset.
- Policy retrieval searches one local Markdown document using keyword matches. Optional model text can vary by model and installation. [Security boundaries](docs/security.md)

## License

Released under the [MIT License](LICENSE).
