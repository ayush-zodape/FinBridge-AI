# FinBridge AI - System Components

## Component Overview Matrix

| Component | Purpose | Technology | Scaling Strategy | SLA Target |
|-----------|---------|------------|------------------|------------|
| API Gateway | Request routing, auth, rate limiting | Kong / AWS API Gateway | Horizontal | 99.99% |
| Auth Service | Authentication, authorization, tokens | Node.js + Passport | Horizontal | 99.99% |
| User Service | User profile management | Python FastAPI | Horizontal | 99.95% |
| Account Service | Bank account linking, balance tracking | Python FastAPI | Horizontal | 99.95% |
| Transaction Service | Transaction ingestion, categorization | Python FastAPI | Horizontal | 99.9% |
| Budget Service | Budget creation, tracking, alerts | Python FastAPI | Horizontal | 99.9% |
| Goal Service | Financial goal management | Python FastAPI | Horizontal | 99.9% |
| Alert Service | Notification dispatch | Node.js | Horizontal | 99.95% |
| Agent Orchestrator | Autonomous agent coordination | Python + LangChain | Horizontal | 99.9% |
| ML Inference Service | Model serving | Python + FastAPI + ONNX | Horizontal + GPU | 99.9% |
| Vector Memory Service | Embedding storage and retrieval | Python + Qdrant | Horizontal | 99.9% |
| Analytics Service | Usage analytics, reporting | Python + ClickHouse | Horizontal | 99.5% |
| Safety Service | Distress detection, escalation | Python FastAPI | Horizontal | 99.99% |

---

## 1. API Gateway

### Purpose
Central entry point for all client requests. Handles routing, authentication verification, rate limiting, request/response transformation, and logging.

### Configuration

```yaml
# kong.yml
_format_version: "3.0"

services:
  - name: auth-service
    url: http://auth-service:3000
    routes:
      - name: auth-routes
        paths:
          - /api/v1/auth
        strip_path: true

  - name: user-service
    url: http://user-service:8000
    routes:
      - name: user-routes
        paths:
          - /api/v1/users
        strip_path: true

  - name: transaction-service
    url: http://transaction-service:8000
    routes:
      - name: transaction-routes
        paths:
          - /api/v1/transactions
        strip_path: true

  - name: budget-service
    url: http://budget-service:8000
    routes:
      - name: budget-routes
        paths:
          - /api/v1/budgets
        strip_path: true

  - name: agent-service
    url: http://agent-service:8000
    routes:
      - name: agent-routes
        paths:
          - /api/v1/agent
        strip_path: true

  - name: ml-service
    url: http://ml-service:8000
    routes:
      - name: ml-routes
        paths:
          - /api/v1/ml
        strip_path: true

plugins:
  - name: jwt
    config:
      secret_is_base64: false
      claims_to_verify:
        - exp
      
  - name: rate-limiting
    config:
      minute: 100
      hour: 5000
      policy: redis
      redis_host: redis
      redis_port: 6379

  - name: cors
    config:
      origins:
        - "https://app.finbridge.ai"
        - "http://localhost:3000"
      methods:
        - GET
        - POST
        - PUT
        - DELETE
        - PATCH
      headers:
        - Authorization
        - Content-Type
      credentials: true
      max_age: 3600

  - name: request-transformer
    config:
      add:
        headers:
          - "X-Request-ID:$(uuid)"

  - name: response-transformer
    config:
      remove:
        headers:
          - X-Powered-By
```

### Rate Limiting Rules

| Endpoint Pattern | Limit (per minute) | Limit (per hour) | Burst |
|-----------------|-------------------|------------------|-------|
| /api/v1/auth/* | 20 | 200 | 5 |
| /api/v1/transactions/* | 100 | 5000 | 20 |
| /api/v1/agent/chat | 30 | 500 | 5 |
| /api/v1/ml/* | 50 | 1000 | 10 |
| Default | 100 | 5000 | 20 |

---

## 2. Auth Service

### Purpose
Handles user authentication, JWT token generation/validation, OAuth flows, and session management.

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        AUTH SERVICE                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │   Login     │  │  Register   │  │   OAuth     │             │
│  │  Controller │  │ Controller  │  │  Controller │             │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘             │
│         │                │                │                      │
│         └────────────────┼────────────────┘                      │
│                          │                                       │
│                          ▼                                       │
│  ┌─────────────────────────────────────────────────────┐        │
│  │                  AUTH SERVICE LAYER                  │        │
│  │                                                      │        │
│  │  • Password hashing (bcrypt, cost=12)               │        │
│  │  • JWT generation (RS256, 15min access, 7d refresh) │        │
│  │  • Token validation and refresh                      │        │
│  │  • Session management                                │        │
│  │  • MFA verification (TOTP)                          │        │
│  │                                                      │        │
│  └──────────────────────────┬──────────────────────────┘        │
│                             │                                    │
│              ┌──────────────┼──────────────┐                    │
│              │              │              │                    │
│              ▼              ▼              ▼                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │ PostgreSQL  │  │   Redis     │  │   SendGrid  │             │
│  │ (Users)     │  │ (Sessions)  │  │  (Email)    │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Key Functions

```typescript
// auth.service.ts

interface AuthService {
  // Registration
  register(data: RegisterDTO): Promise<AuthResponse>;
  verifyEmail(token: string): Promise<void>;
  
  // Authentication
  login(credentials: LoginDTO): Promise<TokenPair>;
  logout(userId: string, sessionId: string): Promise<void>;
  logoutAll(userId: string): Promise<void>;
  
  // Token Management
  refreshTokens(refreshToken: string): Promise<TokenPair>;
  validateAccessToken(token: string): Promise<TokenPayload>;
  revokeRefreshToken(token: string): Promise<void>;
  
  // OAuth
  initiateOAuth(provider: OAuthProvider): Promise<string>;
  handleOAuthCallback(provider: OAuthProvider, code: string): Promise<TokenPair>;
  
  // MFA
  enableMFA(userId: string): Promise<MFASetup>;
  verifyMFA(userId: string, code: string): Promise<boolean>;
  disableMFA(userId: string, code: string): Promise<void>;
  
  // Password Management
  requestPasswordReset(email: string): Promise<void>;
  resetPassword(token: string, newPassword: string): Promise<void>;
  changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void>;
}

interface TokenPair {
  accessToken: string;   // JWT, expires in 15 minutes
  refreshToken: string;  // Opaque token, expires in 7 days
  expiresIn: number;     // Seconds until access token expires
  tokenType: 'Bearer';
}

interface TokenPayload {
  sub: string;           // User ID
  email: string;
  roles: string[];
  iat: number;           // Issued at
  exp: number;           // Expiration
  jti: string;           // JWT ID
}
```

---

## 3. User Service

### Purpose
Manages user profiles, preferences, notification settings, and user-related data.

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER SERVICE                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Endpoints:                                                      │
│  ──────────                                                      │
│  GET    /users/me              - Get current user profile        │
│  PUT    /users/me              - Update profile                  │
│  DELETE /users/me              - Delete account                  │
│  GET    /users/me/preferences  - Get preferences                 │
│  PUT    /users/me/preferences  - Update preferences              │
│  GET    /users/me/notifications- Get notification settings       │
│  PUT    /users/me/notifications- Update notification settings    │
│  POST   /users/me/export       - Request data export (GDPR)      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Data Models

```python
# user/models.py

from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List
from enum import Enum

class IncomeType(str, Enum):
    SALARIED = "salaried"
    GIG_WORKER = "gig_worker"
    FREELANCER = "freelancer"
    BUSINESS_OWNER = "business_owner"
    MIXED = "mixed"
    INFORMAL = "informal"
    RETIRED = "retired"
    STUDENT = "student"

class RiskTolerance(str, Enum):
    CONSERVATIVE = "conservative"
    MODERATE = "moderate"
    AGGRESSIVE = "aggressive"

class UserProfile(BaseModel):
    id: str
    email: EmailStr
    phone_number: Optional[str]
    first_name: str
    last_name: str
    date_of_birth: Optional[datetime]
    income_type: IncomeType
    estimated_monthly_income: Optional[float]
    risk_tolerance: RiskTolerance
    financial_goals: List[str]
    onboarding_completed: bool
    created_at: datetime
    updated_at: datetime

class UserPreferences(BaseModel):
    user_id: str
    currency: str = "USD"
    locale: str = "en-US"
    timezone: str = "America/New_York"
    dark_mode: bool = False
    compact_view: bool = False
    weekly_summary_enabled: bool = True
    ai_coaching_enabled: bool = True
    data_sharing_analytics: bool = False

class NotificationSettings(BaseModel):
    user_id: str
    push_enabled: bool = True
    email_enabled: bool = True
    sms_enabled: bool = False
    
    # Notification types
    transaction_alerts: bool = True
    budget_alerts: bool = True
    goal_progress: bool = True
    weekly_summary: bool = True
    agent_insights: bool = True
    security_alerts: bool = True
    marketing: bool = False
    
    # Quiet hours
    quiet_hours_enabled: bool = False
    quiet_hours_start: str = "22:00"
    quiet_hours_end: str = "08:00"
```

---

## 4. Account Service

### Purpose
Manages bank account connections via Plaid/Yodlee, syncs account balances, and maintains account metadata.

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      ACCOUNT SERVICE                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │              PLAID INTEGRATION LAYER                 │        │
│  │                                                      │        │
│  │  • Link token generation                            │        │
│  │  • Public token exchange                            │        │
│  │  • Access token management (encrypted)              │        │
│  │  • Webhook handling                                 │        │
│  │  • Item status monitoring                           │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │              ACCOUNT MANAGEMENT LAYER                │        │
│  │                                                      │        │
│  │  • Account CRUD operations                          │        │
│  │  • Balance synchronization                          │        │
│  │  • Account type classification                      │        │
│  │  • Multi-account aggregation                        │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Plaid Integration Flow

```
┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐
│ Client  │     │ Account │     │  Plaid  │     │   DB    │
│  App    │     │ Service │     │   API   │     │         │
└────┬────┘     └────┬────┘     └────┬────┘     └────┬────┘
     │               │               │               │
     │ Request Link  │               │               │
     │──────────────▶│               │               │
     │               │ Create Link   │               │
     │               │──────────────▶│               │
     │               │               │               │
     │               │◀──────────────│               │
     │               │  Link Token   │               │
     │◀──────────────│               │               │
     │  Link Token   │               │               │
     │               │               │               │
     │ User completes Plaid Link UI  │               │
     │───────────────────────────────▶               │
     │               │               │               │
     │◀──────────────│               │               │
     │ Public Token  │               │               │
     │               │               │               │
     │ Exchange Token│               │               │
     │──────────────▶│               │               │
     │               │ Exchange      │               │
     │               │──────────────▶│               │
     │               │               │               │
     │               │◀──────────────│               │
     │               │ Access Token  │               │
     │               │               │               │
     │               │ Store (encrypted)             │
     │               │──────────────────────────────▶│
     │               │               │               │
     │               │ Fetch Accounts│               │
     │               │──────────────▶│               │
     │               │               │               │
     │               │◀──────────────│               │
     │               │   Accounts    │               │
     │               │               │               │
     │               │ Store Accounts│               │
     │               │──────────────────────────────▶│
     │               │               │               │
     │◀──────────────│               │               │
     │   Success     │               │               │
     │               │               │               │
```

### Account Models

```python
# account/models.py

from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from enum import Enum

class AccountType(str, Enum):
    CHECKING = "checking"
    SAVINGS = "savings"
    CREDIT_CARD = "credit_card"
    LOAN = "loan"
    INVESTMENT = "investment"
    MORTGAGE = "mortgage"
    OTHER = "other"

class AccountSubtype(str, Enum):
    # Checking
    CHECKING_STANDARD = "standard"
    CHECKING_PREMIUM = "premium"
    # Savings
    SAVINGS_STANDARD = "standard"
    SAVINGS_HIGH_YIELD = "high_yield"
    SAVINGS_MONEY_MARKET = "money_market"
    # Credit
    CREDIT_STANDARD = "standard"
    CREDIT_REWARDS = "rewards"
    CREDIT_SECURED = "secured"

class Account(BaseModel):
    id: str
    user_id: str
    plaid_account_id: str
    plaid_item_id: str
    institution_id: str
    institution_name: str
    name: str
    official_name: Optional[str]
    type: AccountType
    subtype: Optional[AccountSubtype]
    mask: str  # Last 4 digits
    current_balance: float
    available_balance: Optional[float]
    credit_limit: Optional[float]
    currency: str
    is_active: bool
    last_synced_at: datetime
    created_at: datetime
    updated_at: datetime

class PlaidItem(BaseModel):
    id: str
    user_id: str
    plaid_item_id: str
    access_token_encrypted: str  # AES-256 encrypted
    institution_id: str
    institution_name: str
    status: str  # "good", "needs_attention", "error"
    error_code: Optional[str]
    consent_expiration: Optional[datetime]
    created_at: datetime
    updated_at: datetime

class BalanceHistory(BaseModel):
    id: str
    account_id: str
    balance: float
    available_balance: Optional[float]
    recorded_at: datetime
```

---

## 5. Transaction Service

### Purpose
Ingests transactions from bank connections, categorizes them using ML, detects recurring patterns, and maintains transaction history.

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    TRANSACTION SERVICE                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │                INGESTION PIPELINE                    │        │
│  │                                                      │        │
│  │  Plaid ──▶ Normalize ──▶ Enrich ──▶ Categorize ──▶ Store    │
│  │  Webhook          │            │           │                  │
│  │                   │            │           │                  │
│  │                   ▼            ▼           ▼                  │
│  │              Clean text   Add merchant  ML model              │
│  │              Parse date   metadata      prediction            │
│  │              Convert      Geo info      + confidence          │
│  │              currency                                         │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │              CATEGORIZATION ENGINE                   │        │
│  │                                                      │        │
│  │  Primary Model: Fine-tuned BERT classifier          │        │
│  │  Fallback: Rule-based merchant mapping              │        │
│  │  User Override: Manual category selection           │        │
│  │                                                      │        │
│  │  Categories (hierarchical):                         │        │
│  │  ├── Income                                         │        │
│  │  │   ├── salary                                     │        │
│  │  │   ├── gig_income                                 │        │
│  │  │   ├── freelance                                  │        │
│  │  │   ├── investments                                │        │
│  │  │   └── other_income                               │        │
│  │  ├── Housing                                        │        │
│  │  │   ├── rent                                       │        │
│  │  │   ├── mortgage                                   │        │
│  │  │   └── utilities                                  │        │
│  │  ├── Transportation                                 │        │
│  │  │   ├── fuel                                       │        │
│  │  │   ├── public_transit                             │        │
│  │  │   ├── rideshare                                  │        │
│  │  │   └── vehicle_maintenance                        │        │
│  │  ├── Food                                           │        │
│  │  │   ├── groceries                                  │        │
│  │  │   ├── restaurants                                │        │
│  │  │   └── food_delivery                              │        │
│  │  ├── Shopping                                       │        │
│  │  │   ├── clothing                                   │        │
│  │  │   ├── electronics                                │        │
│  │  │   └── general_merchandise                        │        │
│  │  ├── Entertainment                                  │        │
│  │  │   ├── streaming                                  │        │
│  │  │   ├── gaming                                     │        │
│  │  │   └── events                                     │        │
│  │  ├── Health                                         │        │
│  │  │   ├── medical                                    │        │
│  │  │   ├── pharmacy                                   │        │
│  │  │   └── fitness                                    │        │
│  │  ├── Financial                                      │        │
│  │  │   ├── transfers                                  │        │
│  │  │   ├── fees                                       │        │
│  │  │   └── investments                                │        │
│  │  └── Other                                          │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │              RECURRING DETECTION                     │        │
│  │                                                      │        │
│  │  Algorithm: Pattern matching + statistical analysis │        │
│  │                                                      │        │
│  │  Detects:                                           │        │
│  │  • Fixed subscriptions (Netflix, Spotify)           │        │
│  │  • Variable recurring (utilities, insurance)        │        │
│  │  • Income patterns (payroll, gig payments)          │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Transaction Models

```python
# transaction/models.py

from pydantic import BaseModel
from datetime import datetime, date
from typing import Optional, List
from enum import Enum

class TransactionType(str, Enum):
    DEBIT = "debit"
    CREDIT = "credit"

class TransactionStatus(str, Enum):
    PENDING = "pending"
    POSTED = "posted"
    CANCELLED = "cancelled"

class RecurringFrequency(str, Enum):
    DAILY = "daily"
    WEEKLY = "weekly"
    BIWEEKLY = "biweekly"
    MONTHLY = "monthly"
    QUARTERLY = "quarterly"
    ANNUAL = "annual"
    IRREGULAR = "irregular"

class Transaction(BaseModel):
    id: str
    user_id: str
    account_id: str
    plaid_transaction_id: str
    
    # Core transaction data
    amount: float  # Positive = credit, Negative = debit
    transaction_type: TransactionType
    status: TransactionStatus
    date: date
    datetime_posted: Optional[datetime]
    
    # Merchant info
    merchant_name: Optional[str]
    merchant_name_normalized: Optional[str]
    merchant_category_code: Optional[str]
    
    # Location (if available)
    location_city: Optional[str]
    location_region: Optional[str]
    location_country: Optional[str]
    location_lat: Optional[float]
    location_lon: Optional[float]
    
    # Categorization
    category_id: str
    category_name: str
    category_confidence: float
    category_source: str  # "ml_model", "rule_based", "user_override"
    
    # Metadata
    description: str
    original_description: str
    notes: Optional[str]
    tags: List[str]
    
    # Recurring
    is_recurring: bool
    recurring_id: Optional[str]
    
    # Timestamps
    created_at: datetime
    updated_at: datetime

class RecurringTransaction(BaseModel):
    id: str
    user_id: str
    merchant_name: str
    category_id: str
    frequency: RecurringFrequency
    average_amount: float
    last_amount: float
    next_expected_date: date
    confidence_score: float
    is_active: bool
    transactions_count: int
    first_seen: date
    last_seen: date
    created_at: datetime
    updated_at: datetime

class Category(BaseModel):
    id: str
    name: str
    display_name: str
    parent_id: Optional[str]
    icon: str
    color: str
    is_income: bool
    is_essential: bool
    is_system: bool  # System categories can't be deleted
```

---

## 6. Budget Service

### Purpose
Manages budget creation, tracks spending against budgets, generates alerts when thresholds are approached or exceeded.

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                       BUDGET SERVICE                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │                  BUDGET ENGINE                       │        │
│  │                                                      │        │
│  │  Budget Types:                                      │        │
│  │  • Category budget (e.g., $400/month for groceries) │        │
│  │  • Envelope budget (allocate income to buckets)     │        │
│  │  • Goal-based budget (save $X for vacation)         │        │
│  │  • Zero-based budget (every dollar assigned)        │        │
│  │                                                      │        │
│  │  Periods:                                           │        │
│  │  • Weekly, Bi-weekly, Monthly, Quarterly, Annual    │        │
│  │                                                      │        │
│  │  Rollover Options:                                  │        │
│  │  • No rollover (reset each period)                  │        │
│  │  • Positive rollover (unused carries forward)       │        │
│  │  • Full rollover (over/under carries forward)       │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │                  TRACKING ENGINE                     │        │
│  │                                                      │        │
│  │  Real-time spend aggregation:                       │        │
│  │  • Listens to transaction.new events                │        │
│  │  • Updates budget spend in Redis (fast)             │        │
│  │  • Persists to PostgreSQL (durable)                 │        │
│  │                                                      │        │
│  │  Calculations:                                      │        │
│  │  • spent_amount = SUM(transactions in period)       │        │
│  │  • remaining = budget_amount - spent_amount         │        │
│  │  • percentage_used = spent_amount / budget_amount   │        │
│  │  • daily_allowance = remaining / days_left          │        │
│  │  • projected_spend = based on current run rate      │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │                   ALERT ENGINE                       │        │
│  │                                                      │        │
│  │  Threshold Alerts:                                  │        │
│  │  • 50% used: Informational (no push)                │        │
│  │  • 75% used: Warning (push notification)            │        │
│  │  • 90% used: Urgent (push + in-app)                 │        │
│  │  • 100% exceeded: Critical (push + email)           │        │
│  │                                                      │        │
│  │  Smart Alerts:                                      │        │
│  │  • Pace alert (spending faster than usual)          │        │
│  │  • Projection alert (will exceed by month end)      │        │
│  │  • Anomaly alert (unusual spending pattern)         │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Budget Models

```python
# budget/models.py

from pydantic import BaseModel
from datetime import datetime, date
from typing import Optional, List
from enum import Enum

class BudgetPeriod(str, Enum):
    WEEKLY = "weekly"
    BIWEEKLY = "biweekly"
    MONTHLY = "monthly"
    QUARTERLY = "quarterly"
    ANNUAL = "annual"

class BudgetType(str, Enum):
    CATEGORY = "category"
    ENVELOPE = "envelope"
    GOAL = "goal"
    ZERO_BASED = "zero_based"

class RolloverType(str, Enum):
    NONE = "none"
    POSITIVE = "positive"
    FULL = "full"

class AlertSeverity(str, Enum):
    INFO = "info"
    WARNING = "warning"
    URGENT = "urgent"
    CRITICAL = "critical"

class Budget(BaseModel):
    id: str
    user_id: str
    name: str
    budget_type: BudgetType
    period: BudgetPeriod
    amount: float
    rollover_type: RolloverType
    rollover_amount: float = 0.0
    start_date: date
    end_date: Optional[date]  # None = ongoing
    is_active: bool
    created_at: datetime
    updated_at: datetime

class BudgetCategory(BaseModel):
    id: str
    budget_id: str
    category_id: str
    allocated_amount: float
    spent_amount: float = 0.0
    created_at: datetime
    updated_at: datetime

class BudgetPeriodSummary(BaseModel):
    id: str
    budget_id: str
    period_start: date
    period_end: date
    total_budgeted: float
    total_spent: float
    remaining: float
    percentage_used: float
    days_in_period: int
    days_elapsed: int
    days_remaining: int
    daily_allowance: float
    projected_spend: float
    is_on_track: bool
    created_at: datetime
    updated_at: datetime

class BudgetAlert(BaseModel):
    id: str
    user_id: str
    budget_id: str
    budget_category_id: Optional[str]
    alert_type: str  # "threshold", "pace", "projection", "anomaly"
    severity: AlertSeverity
    threshold_percentage: Optional[float]
    current_percentage: float
    message: str
    is_read: bool
    is_dismissed: bool
    triggered_at: datetime
    created_at: datetime
```

---

## 7. Goal Service

### Purpose
Manages user financial goals, tracks progress, provides milestone updates, and integrates with the agent for proactive coaching.

### Goal Types

| Goal Type | Description | Tracking Method |
|-----------|-------------|-----------------|
| Savings | Save specific amount | Balance growth |
| Debt Payoff | Pay off debt | Liability reduction |
| Emergency Fund | Build safety net | Balance vs target |
| Purchase | Save for item | Balance growth |
| Income | Reach income target | Income aggregation |
| Net Worth | Achieve net worth | Assets - Liabilities |

### Goal Models

```python
# goal/models.py

from pydantic import BaseModel
from datetime import datetime, date
from typing import Optional, List
from enum import Enum

class GoalType(str, Enum):
    SAVINGS = "savings"
    DEBT_PAYOFF = "debt_payoff"
    EMERGENCY_FUND = "emergency_fund"
    PURCHASE = "purchase"
    INCOME = "income"
    NET_WORTH = "net_worth"
    CUSTOM = "custom"

class GoalStatus(str, Enum):
    ACTIVE = "active"
    PAUSED = "paused"
    COMPLETED = "completed"
    ABANDONED = "abandoned"

class GoalPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class Goal(BaseModel):
    id: str
    user_id: str
    name: str
    description: Optional[str]
    goal_type: GoalType
    target_amount: float
    current_amount: float
    start_amount: float
    currency: str
    target_date: Optional[date]
    start_date: date
    priority: GoalPriority
    status: GoalStatus
    
    # Linked resources
    linked_account_id: Optional[str]  # For tracking specific account
    linked_budget_id: Optional[str]   # For goal-based budgets
    
    # Progress
    percentage_complete: float
    amount_remaining: float
    estimated_completion_date: Optional[date]
    days_remaining: Optional[int]
    required_monthly_contribution: Optional[float]
    
    # Metadata
    icon: str
    color: str
    is_pinned: bool
    created_at: datetime
    updated_at: datetime

class GoalMilestone(BaseModel):
    id: str
    goal_id: str
    name: str
    target_amount: float
    target_percentage: float
    achieved: bool
    achieved_at: Optional[datetime]
    notification_sent: bool
    created_at: datetime

class GoalContribution(BaseModel):
    id: str
    goal_id: str
    amount: float
    contribution_type: str  # "manual", "automatic", "transaction"
    source_transaction_id: Optional[str]
    notes: Optional[str]
    created_at: datetime

class GoalProjection(BaseModel):
    goal_id: str
    projection_date: date
    scenarios: dict  # "pessimistic", "expected", "optimistic"
    assumptions: dict
    generated_at: datetime
```

---

## 8. Alert Service

### Purpose
Central notification dispatch service handling push notifications, emails, SMS, and in-app alerts.

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        ALERT SERVICE                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │                 EVENT CONSUMER                       │        │
│  │                                                      │        │
│  │  Subscribes to:                                     │        │
│  │  • alert.triggered                                  │        │
│  │  • budget.threshold_reached                         │        │
│  │  • goal.milestone_achieved                          │        │
│  │  • distress.detected                                │        │
│  │  • agent.recommendation_ready                       │        │
│  │  • security.suspicious_activity                     │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │              NOTIFICATION ROUTER                     │        │
│  │                                                      │        │
│  │  Routes based on:                                   │        │
│  │  • User preferences (push/email/sms enabled)        │        │
│  │  • Alert severity                                   │        │
│  │  • Quiet hours                                      │        │
│  │  • Channel availability                             │        │
│  │                                                      │        │
│  │  Priority Queue:                                    │        │
│  │  Critical ──▶ Immediate (bypass quiet hours)        │        │
│  │  Urgent   ──▶ High priority queue                   │        │
│  │  Warning  ──▶ Normal queue                          │        │
│  │  Info     ──▶ Low priority / batched                │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │               DELIVERY CHANNELS                      │        │
│  │                                                      │        │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐          │        │
│  │  │  Push    │  │  Email   │  │   SMS    │          │        │
│  │  │ Firebase │  │ SendGrid │  │  Twilio  │          │        │
│  │  └──────────┘  └──────────┘  └──────────┘          │        │
│  │                                                      │        │
│  │  ┌──────────┐  ┌──────────┐                         │        │
│  │  │  In-App  │  │ Webhook  │                         │        │
│  │  │  (WS)    │  │ (custom) │                         │        │
│  │  └──────────┘  └──────────┘                         │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Alert Templates

```python
# alert/templates.py

TEMPLATES = {
    "budget_warning_75": {
        "title": "Budget Alert: {category_name}",
        "body": "You've used {percentage}% of your {category_name} budget. ${remaining} remaining for {days_left} days.",
        "action": "view_budget",
        "action_data": {"budget_id": "{budget_id}"}
    },
    
    "budget_exceeded": {
        "title": "Budget Exceeded: {category_name}",
        "body": "You've exceeded your {category_name} budget by ${over_amount}. Consider adjusting your spending.",
        "action": "view_budget",
        "action_data": {"budget_id": "{budget_id}"}
    },
    
    "goal_milestone": {
        "title": "🎉 Milestone Reached!",
        "body": "You've reached {percentage}% of your '{goal_name}' goal! Keep up the great work.",
        "action": "view_goal",
        "action_data": {"goal_id": "{goal_id}"}
    },
    
    "cashflow_warning": {
        "title": "Cash Flow Alert",
        "body": "Based on your upcoming expenses, you may be short ${shortfall} by {date}. Let's make a plan.",
        "action": "open_chat",
        "action_data": {"context": "cashflow_warning"}
    },
    
    "unusual_spending": {
        "title": "Unusual Activity Detected",
        "body": "We noticed ${amount} at {merchant}, which is higher than your usual spending. Was this you?",
        "action": "review_transaction",
        "action_data": {"transaction_id": "{transaction_id}"}
    },
    
    "income_received": {
        "title": "Income Received: ${amount}",
        "body": "Great news! ${amount} was deposited to your {account_name}. Want to allocate it to your goals?",
        "action": "allocate_income",
        "action_data": {"transaction_id": "{transaction_id}"}
    },
    
    "weekly_summary": {
        "title": "Your Weekly Financial Summary",
        "body": "You spent ${total_spent} this week across {transaction_count} transactions. Tap to see details.",
        "action": "view_summary",
        "action_data": {"period": "weekly"}
    },
    
    "agent_insight": {
        "title": "💡 Financial Insight",
        "body": "{insight_text}",
        "action": "open_chat",
        "action_data": {"insight_id": "{insight_id}"}
    },
    
    "distress_support": {
        "title": "We're Here for You",
        "body": "Managing finances can be stressful. Would you like to talk about what's on your mind?",
        "action": "open_chat",
        "action_data": {"context": "support", "tone": "empathetic"}
    }
}
```

---

## 9. Agent Orchestrator

### Purpose
Core autonomous agent that observes user financial state, analyzes patterns, plans interventions, and executes actions. This is the "brain" of FinBridge AI.

### Detailed Architecture

See [07-AGENT-ARCHITECTURE.md](./07-AGENT-ARCHITECTURE.md) for complete specification.

---

## 10. ML Inference Service

### Purpose
Serves trained machine learning models for real-time inference including categorization, forecasting, and anomaly detection.

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    ML INFERENCE SERVICE                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │                  MODEL REGISTRY                      │        │
│  │                                                      │        │
│  │  Model                  Version   Format   GPU      │        │
│  │  ──────────────────────────────────────────────────  │        │
│  │  transaction_categorizer v2.3    ONNX     No       │        │
│  │  income_forecaster       v1.8    ONNX     No       │        │
│  │  spend_predictor         v1.5    ONNX     No       │        │
│  │  anomaly_detector        v2.1    ONNX     No       │        │
│  │  sentiment_analyzer      v1.2    ONNX     No       │        │
│  │  distress_classifier     v1.0    ONNX     No       │        │
│  │  user_clusterer          v1.3    Pickle   No       │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │                  INFERENCE ENGINE                    │        │
│  │                                                      │        │
│  │  • ONNX Runtime for model execution                 │        │
│  │  • Request batching for efficiency                  │        │
│  │  • Model caching in memory                          │        │
│  │  • A/B testing support                              │        │
│  │  • Fallback to previous version on errors           │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │                  FEATURE STORE                       │        │
│  │                                                      │        │
│  │  Real-time features (Redis):                        │        │
│  │  • Recent transaction count                         │        │
│  │  • Rolling spending totals                          │        │
│  │  • Account balance snapshots                        │        │
│  │                                                      │        │
│  │  Batch features (PostgreSQL):                       │        │
│  │  • Historical aggregations                          │        │
│  │  • User behavior profiles                           │        │
│  │  • Seasonality patterns                             │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Model Endpoints

| Endpoint | Model | Input | Output | Latency Target |
|----------|-------|-------|--------|----------------|
| POST /ml/categorize | transaction_categorizer | Transaction text | Category + confidence | <50ms |
| POST /ml/forecast/income | income_forecaster | User features | 7/14/30 day predictions | <200ms |
| POST /ml/forecast/spend | spend_predictor | User + category features | Category spend predictions | <200ms |
| POST /ml/anomaly | anomaly_detector | Transaction features | Anomaly score | <30ms |
| POST /ml/sentiment | sentiment_analyzer | Text | Sentiment + scores | <100ms |
| POST /ml/distress | distress_classifier | Text + context | Risk level + indicators | <150ms |
| POST /ml/cluster | user_clusterer | User features | Cluster assignment | <100ms |

---

## 11. Vector Memory Service

### Purpose
Manages embedding storage and retrieval for the agent's long-term memory, enabling semantic search over past conversations and insights.

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                   VECTOR MEMORY SERVICE                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │                EMBEDDING GENERATOR                   │        │
│  │                                                      │        │
│  │  Model: text-embedding-3-small (OpenAI)             │        │
│  │  Dimensions: 1536                                    │        │
│  │  Batch size: 100                                    │        │
│  │                                                      │        │
│  │  Embeds:                                            │        │
│  │  • User messages                                    │        │
│  │  • Agent responses                                  │        │
│  │  • Financial insights                               │        │
│  │  • Transaction summaries                            │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │                  VECTOR STORE                        │        │
│  │                                                      │        │
│  │  Backend: Qdrant (self-hosted) or Pinecone (managed)│        │
│  │                                                      │        │
│  │  Collections:                                       │        │
│  │  • conversations (user_id indexed)                  │        │
│  │  • insights (user_id, date indexed)                 │        │
│  │  • financial_summaries (user_id, period indexed)    │        │
│  │                                                      │        │
│  │  Metadata stored with vectors:                      │        │
│  │  • user_id                                          │        │
│  │  • timestamp                                        │        │
│  │  • source_type                                      │        │
│  │  • content_summary                                  │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │                 RETRIEVAL ENGINE                     │        │
│  │                                                      │        │
│  │  • Semantic similarity search (cosine)              │        │
│  │  • Hybrid search (semantic + keyword)               │        │
│  │  • Filtered search (by date, type)                  │        │
│  │  • Top-K retrieval with relevance scoring           │        │
│  │                                                      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Memory Schema

```python
# memory/models.py

from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List, Dict

class MemoryEntry(BaseModel):
    id: str
    user_id: str
    content: str
    content_type: str  # "user_message", "agent_response", "insight", "summary"
    embedding: List[float]  # 1536 dimensions
    
    # Metadata
    metadata: Dict[str, any]
    source_id: Optional[str]  # Reference to original record
    importance_score: float  # 0-1, affects retrieval ranking
    
    # Temporal
    created_at: datetime
    expires_at: Optional[datetime]  # For time-limited memories
    
class ConversationMemory(MemoryEntry):
    conversation_id: str
    turn_number: int
    role: str  # "user" or "assistant"
    sentiment_score: Optional[float]
    topics: List[str]

class InsightMemory(MemoryEntry):
    insight_type: str  # "spending_pattern", "income_change", "goal_progress"
    confidence: float
    acted_upon: bool
    user_feedback: Optional[str]  # "helpful", "not_helpful", "ignored"
```

---

## 12. Safety Service

### Purpose
Dedicated service for distress detection, safety protocol execution, and ethical guardrails.

### Detailed Architecture

See [08-DISTRESS-DETECTION-SAFETY.md](./08-DISTRESS-DETECTION-SAFETY.md) for complete specification.

---

*Next: [03-TECH-STACK.md](./03-TECH-STACK.md)*
