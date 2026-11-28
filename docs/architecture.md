# SentinelAI architecture

## Application flow

```mermaid
flowchart LR
    Analyst[Security analyst] --> UI[React dashboard]
    Analyst --> Gradio[Optional Gradio review demo]
    UI --> API[FastAPI REST API]
    Gradio --> API
    API --> Review[Bounded review workflow]
    API --> Approvals[Proposal, decision, confirmation]
    API --> Reports[Audit, log and evaluation reports]
    Review --> Profile[Load synthetic agent profile]
    Review --> Engine[Deterministic policy engine]
    Review --> Search[Keyword policy retrieval]
    Profile --> DB[(SQLite)]
    Engine --> DB
    Search --> Policy[Local Markdown policy corpus]
    Review -. optional evidence summary .-> Ollama[Local Ollama]
    Approvals --> DB
    Reports --> DB
    Reports --> Evaluation[Evaluation JSON]
```

For a profile review, the API loads the agent, evaluates ten governance rules, and retrieves matching sections of the local policy. The structured response includes tool inputs and outputs, risk score, findings, recommendations, and policy citations. The rule engine assigns the score by summing finding severity weights of 5, 12, 22, or 32 and capping the total at 100. An optional Ollama model can summarize structured evidence, while the deterministic report supplies the narrative when the model is unavailable. Scores and findings always come from the rule engine. [Governance policy](../backend/app/policies/governance.md)

## Data model

```mermaid
erDiagram
    AGENT ||--o{ FINDING : produces
    AGENT ||--o{ APPROVAL : has_proposal
    AGENT {
      string agent_id PK
      string owner
      string status
      json tools
      json permissions
      json scopes
      json data_categories
      json events
      int risk_score
      string risk_level
    }
    FINDING {
      string finding_id PK
      string agent_id FK
      string rule_id
      string severity
      json evidence
      string status
    }
    APPROVAL {
      string approval_id PK
      string agent_id FK
      string status
      json current_configuration
      json proposed_change
      string reviewer
      datetime decision_at
      datetime applied_at
    }
    AUDIT_EVENT {
      string event_id PK
      string action
      string object_type
      string object_id
      json details
      datetime created_at
    }
    CYBER_LOG {
      string log_id PK
      datetime timestamp
      string organization_name
      string event_type
      string severity
      string mitre_id
    }
```

SQLite initializes at `backend/sentinelai.db` by default. Audit events use an object type and ID to identify workflow activity. Cyber logs are a separate synthetic dataset for the log tab and exports. [Data card](data-card.md)

## Human approval

```mermaid
stateDiagram-v2
    [*] --> Pending: analyst proposes a supported change
    Pending --> Rejected: reviewer rejects
    Pending --> Approved: reviewer approves
    Approved --> Applied: reviewer explicitly confirms
    Rejected --> [*]
    Applied --> [*]
```

The review agent uses three fixed tools for profile lookup, rule evaluation, and local policy search. Proposals hold the intended change and evidence. From a supported finding, analysts can propose removing the flagged permission or broad scope, or enabling human approval. Other findings provide recommendations for manual review. The API requires a human decision followed by explicit confirmation and records the resulting action in the local audit trail. Reviewer labels are for demonstration and the local API has no user authentication. [Security boundaries](security.md)
