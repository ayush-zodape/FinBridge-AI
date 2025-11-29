# FinBridge AI - High-Level Architecture

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                    CLIENT LAYER                                          │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐                   │
│  │   Mobile App     │    │    Web App       │    │   Admin Portal   │                   │
│  │  (React Native)  │    │   (Next.js)      │    │   (React Admin)  │                   │
│  └────────┬─────────┘    └────────┬─────────┘    └────────┬─────────┘                   │
│           │                       │                       │                              │
│           └───────────────────────┼───────────────────────┘                              │
│                                   │                                                      │
│                          ┌────────▼────────┐                                             │
│                          │   API Gateway   │                                             │
│                          │    (Kong/AWS)   │                                             │
│                          └────────┬────────┘                                             │
└───────────────────────────────────┼─────────────────────────────────────────────────────┘
                                    │
┌───────────────────────────────────┼─────────────────────────────────────────────────────┐
│                           SERVICE LAYER                                                  │
├───────────────────────────────────┼─────────────────────────────────────────────────────┤
│                                   │                                                      │
│  ┌────────────────────────────────┼────────────────────────────────────────┐            │
│  │                         CORE SERVICES                                    │            │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │            │
│  │  │    Auth     │  │ Transaction │  │   Budget    │  │    User     │    │            │
│  │  │  Service    │  │   Service   │  │  Service    │  │   Service   │    │            │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘    │            │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │            │
│  │  │   Account   │  │    Alert    │  │    Goal     │  │  Analytics  │    │            │
│  │  │  Service    │  │   Service   │  │   Service   │  │   Service   │    │            │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘    │            │
│  └─────────────────────────────────────────────────────────────────────────┘            │
│                                                                                          │
│  ┌─────────────────────────────────────────────────────────────────────────┐            │
│  │                      AI/ML SERVICES                                      │            │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │            │
│  │  │   Income    │  │   Spend     │  │  Anomaly    │  │  Sentiment  │    │            │
│  │  │ Forecaster  │  │ Predictor   │  │  Detector   │  │  Analyzer   │    │            │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘    │            │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                     │            │
│  │  │  Cashflow   │  │   User      │  │  Distress   │                     │            │
│  │  │   Scorer    │  │ Clustering  │  │  Classifier │                     │            │
│  │  └─────────────┘  └─────────────┘  └─────────────┘                     │            │
│  └─────────────────────────────────────────────────────────────────────────┘            │
│                                                                                          │
│  ┌─────────────────────────────────────────────────────────────────────────┐            │
│  │                    AUTONOMOUS AGENT ENGINE                               │            │
│  │  ┌───────────────────────────────────────────────────────────────┐      │            │
│  │  │                    Agent Orchestrator                          │      │            │
│  │  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐          │      │            │
│  │  │  │ Observe │──▶│ Analyze │──▶│  Plan   │──▶│   Act   │          │      │            │
│  │  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘          │      │            │
│  │  └───────────────────────────────────────────────────────────────┘      │            │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                     │            │
│  │  │    LLM      │  │   Memory    │  │    Tools    │                     │            │
│  │  │  Interface  │  │   Manager   │  │   Registry  │                     │            │
│  │  └─────────────┘  └─────────────┘  └─────────────┘                     │            │
│  └─────────────────────────────────────────────────────────────────────────┘            │
│                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
                                    │
┌───────────────────────────────────┼─────────────────────────────────────────────────────┐
│                            DATA LAYER                                                    │
├───────────────────────────────────┼─────────────────────────────────────────────────────┤
│                                   │                                                      │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐    │
│  │   PostgreSQL    │  │     Redis       │  │   Pinecone/     │  │   TimescaleDB   │    │
│  │  (Primary DB)   │  │   (Cache/Queue) │  │   Qdrant        │  │   (Time-series) │    │
│  └─────────────────┘  └─────────────────┘  │  (Vector Store) │  └─────────────────┘    │
│                                             └─────────────────┘                          │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                          │
│  │   Amazon S3     │  │   Kafka/        │  │   Elasticsearch │                          │
│  │  (Object Store) │  │   RabbitMQ      │  │   (Search/Logs) │                          │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                          │
│                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
                                    │
┌───────────────────────────────────┼─────────────────────────────────────────────────────┐
│                        EXTERNAL INTEGRATIONS                                             │
├───────────────────────────────────┼─────────────────────────────────────────────────────┤
│                                   │                                                      │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐    │
│  │   Plaid/Yodlee  │  │   OpenAI/       │  │   Twilio/       │  │   SendGrid      │    │
│  │  (Bank Connect) │  │   Anthropic     │  │   Firebase      │  │   (Email)       │    │
│  └─────────────────┘  └─────────────────┘  │   (Push/SMS)    │  └─────────────────┘    │
│                                             └─────────────────┘                          │
│  ┌─────────────────┐  ┌─────────────────┐                                               │
│  │   Crisis        │  │   Identity      │                                               │
│  │   Hotlines API  │  │   Verification  │                                               │
│  └─────────────────┘  └─────────────────┘                                               │
│                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

## Data Flow Architecture

### 1. Transaction Ingestion Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Bank API  │────▶│  Ingestion  │────▶│   Kafka     │────▶│ Transaction │
│   (Plaid)   │     │   Worker    │     │   Queue     │     │  Processor  │
└─────────────┘     └─────────────┘     └─────────────┘     └──────┬──────┘
                                                                    │
                    ┌───────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  PostgreSQL │◀────│ Categorizer │◀────│   Feature   │◀────│  Enrichment │
│   (Store)   │     │    (ML)     │     │  Extractor  │     │   Service   │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
                           │
                           ▼
                    ┌─────────────┐     ┌─────────────┐
                    │   Anomaly   │────▶│    Alert    │
                    │  Detector   │     │   Service   │
                    └─────────────┘     └─────────────┘
```

### 2. Autonomous Agent Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         AUTONOMY LOOP                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌──────────┐                                                               │
│   │ TRIGGER  │ ◀─── Scheduled (hourly/daily)                                │
│   │          │ ◀─── Event-driven (new transaction, user query)              │
│   │          │ ◀─── Threshold breach (low balance, anomaly)                 │
│   └────┬─────┘                                                               │
│        │                                                                     │
│        ▼                                                                     │
│   ┌──────────┐     ┌────────────────────────────────────────────────────┐   │
│   │ OBSERVE  │────▶│ Gather context:                                     │   │
│   │          │     │  • Recent transactions (last 30 days)              │   │
│   │          │     │  • Current balances across accounts                │   │
│   │          │     │  • Active goals and progress                       │   │
│   │          │     │  • User behavioral profile                         │   │
│   │          │     │  • Recent chat history (if any)                    │   │
│   │          │     │  • Upcoming known expenses                         │   │
│   └────┬─────┘     └────────────────────────────────────────────────────┘   │
│        │                                                                     │
│        ▼                                                                     │
│   ┌──────────┐     ┌────────────────────────────────────────────────────┐   │
│   │ ANALYZE  │────▶│ Run ML models:                                      │   │
│   │          │     │  • Income forecast (next 7/14/30 days)             │   │
│   │          │     │  • Spend prediction by category                    │   │
│   │          │     │  • Cash flow risk score                            │   │
│   │          │     │  • Budget variance analysis                        │   │
│   │          │     │  • Anomaly detection results                       │   │
│   │          │     │  • Sentiment/distress signals                      │   │
│   └────┬─────┘     └────────────────────────────────────────────────────┘   │
│        │                                                                     │
│        ▼                                                                     │
│   ┌──────────┐     ┌────────────────────────────────────────────────────┐   │
│   │   PLAN   │────▶│ LLM reasoning with tools:                           │   │
│   │          │     │  • Evaluate financial health status                │   │
│   │          │     │  • Identify priority concerns                      │   │
│   │          │     │  • Generate recommendation candidates              │   │
│   │          │     │  • Rank by impact and feasibility                  │   │
│   │          │     │  • Check guardrails and constraints                │   │
│   │          │     │  • Select action(s) to take                        │   │
│   └────┬─────┘     └────────────────────────────────────────────────────┘   │
│        │                                                                     │
│        ▼                                                                     │
│   ┌──────────┐     ┌────────────────────────────────────────────────────┐   │
│   │   ACT    │────▶│ Execute selected actions:                           │   │
│   │          │     │  • Send proactive notification                     │   │
│   │          │     │  • Update user's goal milestone                    │   │
│   │          │     │  • Trigger budget adjustment suggestion            │   │
│   │          │     │  • Log insight for dashboard                       │   │
│   │          │     │  • Initiate distress protocol (if needed)          │   │
│   │          │     │  • Store action in memory for learning             │   │
│   └────┬─────┘     └────────────────────────────────────────────────────┘   │
│        │                                                                     │
│        ▼                                                                     │
│   ┌──────────┐                                                               │
│   │  LEARN   │ ───▶ Store outcome, update memory, refine future actions    │
│   └──────────┘                                                               │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3. LLM Interaction Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         LLM INTERACTION ARCHITECTURE                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  User Query                                                                  │
│      │                                                                       │
│      ▼                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐           │
│  │                    CONTEXT ASSEMBLY                           │           │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │           │
│  │  │   Vector    │  │   Recent    │  │   User      │          │           │
│  │  │  Memory     │  │   Txns      │  │  Profile    │          │           │
│  │  │  Search     │  │   Summary   │  │  Features   │          │           │
│  │  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘          │           │
│  │         │                │                │                   │           │
│  │         └────────────────┼────────────────┘                   │           │
│  │                          │                                    │           │
│  │                          ▼                                    │           │
│  │              ┌───────────────────────┐                        │           │
│  │              │   Context Document    │                        │           │
│  │              │   (Structured JSON)   │                        │           │
│  │              └───────────────────────┘                        │           │
│  └──────────────────────────┬───────────────────────────────────┘           │
│                             │                                                │
│                             ▼                                                │
│  ┌──────────────────────────────────────────────────────────────┐           │
│  │                      PROMPT CONSTRUCTION                      │           │
│  │                                                               │           │
│  │   System Prompt (role, guidelines, safety rules)              │           │
│  │           +                                                   │           │
│  │   Tool Definitions (functions available)                      │           │
│  │           +                                                   │           │
│  │   Context Document                                            │           │
│  │           +                                                   │           │
│  │   User Query                                                  │           │
│  │           +                                                   │           │
│  │   Conversation History (last N turns)                         │           │
│  │                                                               │           │
│  └──────────────────────────┬───────────────────────────────────┘           │
│                             │                                                │
│                             ▼                                                │
│  ┌──────────────────────────────────────────────────────────────┐           │
│  │                         LLM API                               │           │
│  │                   (GPT-4 / Claude 3)                          │           │
│  └──────────────────────────┬───────────────────────────────────┘           │
│                             │                                                │
│                             ▼                                                │
│  ┌──────────────────────────────────────────────────────────────┐           │
│  │                    RESPONSE PROCESSING                        │           │
│  │                                                               │           │
│  │   ┌─────────────┐                                             │           │
│  │   │Tool Calls?  │──Yes──▶ Execute Tool ──▶ Return to LLM     │           │
│  │   └──────┬──────┘                                             │           │
│  │          │ No                                                 │           │
│  │          ▼                                                    │           │
│  │   ┌─────────────┐                                             │           │
│  │   │ Distress    │──Yes──▶ Trigger Safety Protocol            │           │
│  │   │ Detected?   │                                             │           │
│  │   └──────┬──────┘                                             │           │
│  │          │ No                                                 │           │
│  │          ▼                                                    │           │
│  │   ┌─────────────┐                                             │           │
│  │   │  Guardrail  │──Fail──▶ Apply Safety Response             │           │
│  │   │   Check     │                                             │           │
│  │   └──────┬──────┘                                             │           │
│  │          │ Pass                                               │           │
│  │          ▼                                                    │           │
│  │   Return Response to User                                     │           │
│  │          │                                                    │           │
│  │          ▼                                                    │           │
│  │   Store in Vector Memory                                      │           │
│  │                                                               │           │
│  └──────────────────────────────────────────────────────────────┘           │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Event Flow Architecture

### Event Types and Handlers

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           EVENT BUS (Kafka/Redis)                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  EVENT PRODUCERS                         EVENT CONSUMERS                     │
│  ────────────────                        ────────────────                    │
│                                                                              │
│  ┌─────────────────┐                     ┌─────────────────┐                │
│  │ transaction.new │────────────────────▶│ TransactionSvc  │                │
│  │                 │                     │ AnomalyDetector │                │
│  │                 │                     │ BudgetService   │                │
│  └─────────────────┘                     └─────────────────┘                │
│                                                                              │
│  ┌─────────────────┐                     ┌─────────────────┐                │
│  │ balance.updated │────────────────────▶│ AgentOrchestrat │                │
│  │                 │                     │ AlertService    │                │
│  └─────────────────┘                     └─────────────────┘                │
│                                                                              │
│  ┌─────────────────┐                     ┌─────────────────┐                │
│  │ alert.triggered │────────────────────▶│ NotificationSvc │                │
│  │                 │                     │ DistressHandler │                │
│  └─────────────────┘                     └─────────────────┘                │
│                                                                              │
│  ┌─────────────────┐                     ┌─────────────────┐                │
│  │ user.message    │────────────────────▶│ AgentOrchestrat │                │
│  │                 │                     │ SentimentAnalyz │                │
│  └─────────────────┘                     └─────────────────┘                │
│                                                                              │
│  ┌─────────────────┐                     ┌─────────────────┐                │
│  │ goal.progress   │────────────────────▶│ GoalService     │                │
│  │                 │                     │ AgentOrchestrat │                │
│  └─────────────────┘                     └─────────────────┘                │
│                                                                              │
│  ┌─────────────────┐                     ┌─────────────────┐                │
│  │ forecast.ready  │────────────────────▶│ AgentOrchestrat │                │
│  │                 │                     │ AlertService    │                │
│  │                 │                     │ DashboardCache  │                │
│  └─────────────────┘                     └─────────────────┘                │
│                                                                              │
│  ┌─────────────────┐                     ┌─────────────────┐                │
│  │ distress.detect │────────────────────▶│ SafetyProtocol  │                │
│  │                 │                     │ AuditLogger     │                │
│  └─────────────────┘                     └─────────────────┘                │
│                                                                              │
│  ┌─────────────────┐                     ┌─────────────────┐                │
│  │ scheduled.daily │────────────────────▶│ IncomeForecaster│                │
│  │                 │                     │ SpendPredictor  │                │
│  │                 │                     │ ReportGenerator │                │
│  └─────────────────┘                     └─────────────────┘                │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Event Schema Examples

```json
// transaction.new
{
  "event_id": "evt_txn_123456",
  "event_type": "transaction.new",
  "timestamp": "2025-11-27T10:30:00Z",
  "payload": {
    "user_id": "usr_789",
    "account_id": "acc_456",
    "transaction": {
      "id": "txn_123",
      "amount": -45.99,
      "merchant": "Uber Eats",
      "category_predicted": "food_delivery",
      "confidence": 0.94,
      "timestamp": "2025-11-27T10:29:45Z"
    }
  },
  "metadata": {
    "source": "plaid_webhook",
    "processing_time_ms": 45
  }
}

// alert.triggered
{
  "event_id": "evt_alert_789012",
  "event_type": "alert.triggered",
  "timestamp": "2025-11-27T10:35:00Z",
  "payload": {
    "user_id": "usr_789",
    "alert_type": "budget_threshold",
    "severity": "warning",
    "details": {
      "category": "food_delivery",
      "budget_limit": 200.00,
      "current_spend": 185.50,
      "percentage_used": 92.75,
      "days_remaining": 4
    },
    "recommended_action": "reduce_spending"
  }
}

// distress.detected
{
  "event_id": "evt_distress_345678",
  "event_type": "distress.detected",
  "timestamp": "2025-11-27T11:00:00Z",
  "payload": {
    "user_id": "usr_789",
    "detection_source": "chat_sentiment",
    "severity_level": "moderate",
    "indicators": [
      "hopelessness_language",
      "financial_desperation"
    ],
    "confidence_score": 0.78,
    "requires_escalation": false
  },
  "metadata": {
    "message_id": "msg_456",
    "model_version": "distress_v2.1"
  }
}
```

## Component Interaction Matrix

| Component | Produces Events | Consumes Events | APIs Called | Data Stores |
|-----------|----------------|-----------------|-------------|-------------|
| Transaction Service | transaction.new, transaction.updated | balance.updated | Plaid, Categorizer | PostgreSQL, Redis |
| Budget Service | budget.alert | transaction.new, goal.progress | - | PostgreSQL |
| Agent Orchestrator | alert.triggered, action.executed | All events | LLM API, All ML models | PostgreSQL, Vector DB |
| Income Forecaster | forecast.ready | scheduled.daily, transaction.new | - | PostgreSQL, TimescaleDB |
| Alert Service | notification.sent | alert.triggered | Push, SMS, Email | PostgreSQL, Redis |
| Distress Handler | distress.escalated | distress.detected | Crisis API | PostgreSQL (encrypted) |
| Sentiment Analyzer | distress.detected | user.message | LLM API | Vector DB |

## Security Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         SECURITY LAYERS                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  LAYER 1: EDGE SECURITY                                                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   WAF       │  │    DDoS     │  │    SSL/     │  │    Rate     │        │
│  │  (AWS WAF)  │  │  Protection │  │    TLS      │  │   Limiting  │        │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘        │
│                                                                              │
│  LAYER 2: AUTHENTICATION & AUTHORIZATION                                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   JWT       │  │    OAuth    │  │    RBAC     │  │   MFA       │        │
│  │   Tokens    │  │    2.0      │  │   Policies  │  │  (Optional) │        │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘        │
│                                                                              │
│  LAYER 3: DATA SECURITY                                                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │  AES-256    │  │   Field     │  │    PII      │  │   Audit     │        │
│  │  Encryption │  │  Encryption │  │   Masking   │  │   Logging   │        │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘        │
│                                                                              │
│  LAYER 4: INFRASTRUCTURE SECURITY                                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   VPC       │  │   Security  │  │   Secrets   │  │   Container │        │
│  │  Isolation  │  │   Groups    │  │   Manager   │  │   Scanning  │        │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘        │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Scalability Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      HORIZONTAL SCALING STRATEGY                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────┐        │
│  │                    LOAD BALANCER (ALB)                           │        │
│  │                   Auto-scales based on traffic                   │        │
│  └───────────────────────────────┬─────────────────────────────────┘        │
│                                  │                                           │
│                    ┌─────────────┼─────────────┐                            │
│                    │             │             │                            │
│                    ▼             ▼             ▼                            │
│  ┌─────────────────────────────────────────────────────────────────┐        │
│  │              KUBERNETES CLUSTER (EKS/GKE)                        │        │
│  │                                                                   │        │
│  │   API Pods (HPA: 2-20)     Agent Pods (HPA: 2-10)                │        │
│  │   ┌───┐ ┌───┐ ┌───┐       ┌───┐ ┌───┐ ┌───┐                     │        │
│  │   │ P │ │ P │ │ P │       │ P │ │ P │ │ P │                     │        │
│  │   └───┘ └───┘ └───┘       └───┘ └───┘ └───┘                     │        │
│  │                                                                   │        │
│  │   ML Inference Pods (HPA: 1-5)     Worker Pods (HPA: 2-15)       │        │
│  │   ┌───┐ ┌───┐                      ┌───┐ ┌───┐ ┌───┐            │        │
│  │   │ P │ │ P │                      │ P │ │ P │ │ P │            │        │
│  │   └───┘ └───┘                      └───┘ └───┘ └───┘            │        │
│  │                                                                   │        │
│  └─────────────────────────────────────────────────────────────────┘        │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────┐        │
│  │                    DATA LAYER SCALING                            │        │
│  │                                                                   │        │
│  │   PostgreSQL         Redis Cluster        Kafka                  │        │
│  │   ┌─────────────┐    ┌─────────────┐     ┌─────────────┐        │        │
│  │   │   Primary   │    │   Master    │     │  Broker 1   │        │        │
│  │   │      +      │    │      +      │     │  Broker 2   │        │        │
│  │   │   Replica   │    │   Replicas  │     │  Broker 3   │        │        │
│  │   │      +      │    │   (3 nodes) │     │             │        │        │
│  │   │   Replica   │    └─────────────┘     └─────────────┘        │        │
│  │   └─────────────┘                                                │        │
│  │                                                                   │        │
│  └─────────────────────────────────────────────────────────────────┘        │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘

SCALING TRIGGERS:
─────────────────
• API Pods: CPU > 70% OR requests/sec > 1000
• Agent Pods: Queue depth > 100 OR processing latency > 2s
• ML Pods: Inference queue > 50 OR GPU utilization > 80%
• Worker Pods: Job queue depth > 500
```

---

*Next: [02-SYSTEM-COMPONENTS.md](./02-SYSTEM-COMPONENTS.md)*
