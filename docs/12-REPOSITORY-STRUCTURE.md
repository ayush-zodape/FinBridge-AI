# FinBridge AI - Repository Structure

## Monorepo Overview

```
finbridge-ai/
├── .github/                          # GitHub configuration
│   ├── workflows/                    # CI/CD workflows
│   │   ├── deploy.yaml              # Main deployment pipeline
│   │   ├── migrations.yaml          # Database migrations
│   │   ├── pr-checks.yaml           # Pull request checks
│   │   ├── security-scan.yaml       # Security scanning
│   │   └── release.yaml             # Release automation
│   ├── ISSUE_TEMPLATE/              # Issue templates
│   │   ├── bug_report.md
│   │   ├── feature_request.md
│   │   └── security_vulnerability.md
│   ├── PULL_REQUEST_TEMPLATE.md
│   ├── CODEOWNERS
│   └── dependabot.yml
│
├── apps/                             # Application packages
│   ├── mobile/                       # React Native mobile app
│   ├── web/                          # Next.js web application
│   └── admin/                        # React Admin dashboard
│
├── services/                         # Backend microservices
│   ├── api-gateway/                  # Kong API Gateway config
│   ├── auth-service/                 # Authentication service
│   ├── user-service/                 # User management
│   ├── account-service/              # Bank account management
│   ├── transaction-service/          # Transaction processing
│   ├── budget-service/               # Budget management
│   ├── goal-service/                 # Goal tracking
│   ├── alert-service/                # Notifications
│   ├── agent-service/                # AI agent orchestration
│   ├── ml-service/                   # ML inference
│   └── safety-service/               # Distress detection
│
├── packages/                         # Shared packages
│   ├── shared-types/                 # TypeScript type definitions
│   ├── shared-utils/                 # Common utilities
│   ├── ui-components/                # Shared UI components
│   ├── api-client/                   # API client library
│   └── config/                       # Shared configuration
│
├── ml/                               # Machine learning
│   ├── models/                       # Model definitions
│   ├── training/                     # Training scripts
│   ├── evaluation/                   # Evaluation scripts
│   ├── data/                         # Data processing
│   └── notebooks/                    # Jupyter notebooks
│
├── infrastructure/                   # Infrastructure as Code
│   ├── terraform/                    # Terraform modules
│   ├── k8s/                          # Kubernetes manifests
│   └── helm/                         # Helm charts
│
├── docs/                             # Documentation
│   ├── architecture/                 # Architecture docs
│   ├── api/                          # API documentation
│   ├── guides/                       # Developer guides
│   └── runbooks/                     # Operations runbooks
│
├── scripts/                          # Utility scripts
│   ├── setup/                        # Setup scripts
│   ├── deploy/                       # Deployment scripts
│   └── utils/                        # Utility scripts
│
├── tests/                            # Integration/E2E tests
│   ├── integration/                  # Integration tests
│   ├── e2e/                          # End-to-end tests
│   └── load/                         # Load tests
│
├── .husky/                           # Git hooks
├── .vscode/                          # VS Code settings
├── docker-compose.yml                # Local development
├── docker-compose.test.yml           # Test environment
├── package.json                      # Root package.json
├── pnpm-workspace.yaml               # PNPM workspace config
├── turbo.json                        # Turborepo config
├── .env.example                      # Environment template
├── .gitignore
├── .prettierrc
├── .eslintrc.js
├── LICENSE
└── README.md
```

---

## Application Structure

### Mobile App (`apps/mobile/`)

```
apps/mobile/
├── src/
│   ├── app/                          # Expo Router app directory
│   │   ├── (auth)/                   # Auth stack
│   │   │   ├── login.tsx
│   │   │   ├── register.tsx
│   │   │   └── forgot-password.tsx
│   │   ├── (tabs)/                   # Main tab navigator
│   │   │   ├── index.tsx             # Home/Dashboard
│   │   │   ├── insights.tsx          # Spending insights
│   │   │   ├── chat.tsx              # AI chat
│   │   │   └── settings.tsx          # Settings
│   │   ├── accounts/                 # Account screens
│   │   │   ├── index.tsx
│   │   │   ├── [id].tsx
│   │   │   └── link.tsx
│   │   ├── transactions/
│   │   │   ├── index.tsx
│   │   │   └── [id].tsx
│   │   ├── budgets/
│   │   │   ├── index.tsx
│   │   │   ├── [id].tsx
│   │   │   └── create.tsx
│   │   ├── goals/
│   │   │   ├── index.tsx
│   │   │   ├── [id].tsx
│   │   │   └── create.tsx
│   │   ├── _layout.tsx               # Root layout
│   │   └── +not-found.tsx
│   │
│   ├── components/                   # UI Components
│   │   ├── ui/                       # Base UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── index.ts
│   │   ├── charts/                   # Chart components
│   │   │   ├── SpendingChart.tsx
│   │   │   ├── BalanceChart.tsx
│   │   │   └── ProgressRing.tsx
│   │   ├── finance/                  # Finance-specific
│   │   │   ├── BalanceCard.tsx
│   │   │   ├── TransactionItem.tsx
│   │   │   ├── BudgetProgress.tsx
│   │   │   ├── GoalCard.tsx
│   │   │   └── CashflowRisk.tsx
│   │   ├── chat/                     # Chat components
│   │   │   ├── ChatInterface.tsx
│   │   │   ├── MessageBubble.tsx
│   │   │   ├── TypingIndicator.tsx
│   │   │   └── QuickActions.tsx
│   │   └── layout/                   # Layout components
│   │       ├── Header.tsx
│   │       ├── TabBar.tsx
│   │       └── SafeArea.tsx
│   │
│   ├── features/                     # Feature modules
│   │   ├── auth/
│   │   │   ├── hooks/
│   │   │   │   ├── useAuth.ts
│   │   │   │   └── useSession.ts
│   │   │   ├── store/
│   │   │   │   └── authStore.ts
│   │   │   └── api/
│   │   │       └── authApi.ts
│   │   ├── accounts/
│   │   │   ├── hooks/
│   │   │   ├── store/
│   │   │   └── api/
│   │   ├── transactions/
│   │   ├── budgets/
│   │   ├── goals/
│   │   ├── insights/
│   │   └── chat/
│   │
│   ├── hooks/                        # Global hooks
│   │   ├── useAppState.ts
│   │   ├── useNotifications.ts
│   │   └── useBiometrics.ts
│   │
│   ├── lib/                          # Utilities
│   │   ├── api/
│   │   │   ├── client.ts
│   │   │   └── interceptors.ts
│   │   ├── storage/
│   │   │   ├── secure.ts
│   │   │   └── async.ts
│   │   ├── analytics/
│   │   │   └── track.ts
│   │   └── utils/
│   │       ├── format.ts
│   │       ├── date.ts
│   │       └── currency.ts
│   │
│   ├── styles/                       # Global styles
│   │   ├── colors.ts
│   │   ├── typography.ts
│   │   ├── spacing.ts
│   │   └── theme.ts
│   │
│   └── types/                        # TypeScript types
│       └── index.ts
│
├── assets/                           # Static assets
│   ├── images/
│   ├── fonts/
│   └── animations/
│
├── __tests__/                        # Tests
│   ├── components/
│   └── features/
│
├── app.json                          # Expo config
├── babel.config.js
├── metro.config.js
├── tsconfig.json
├── package.json
└── README.md
```

### Backend Service (`services/*/`)

```
services/transaction-service/
├── src/
│   ├── main.py                       # Application entry point
│   │
│   ├── api/                          # API layer
│   │   ├── __init__.py
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── transactions.py
│   │   │   ├── categories.py
│   │   │   └── recurring.py
│   │   ├── dependencies.py           # FastAPI dependencies
│   │   └── middleware.py             # Custom middleware
│   │
│   ├── core/                         # Core configuration
│   │   ├── __init__.py
│   │   ├── config.py                 # Settings/config
│   │   ├── security.py               # Auth/security
│   │   └── exceptions.py             # Custom exceptions
│   │
│   ├── models/                       # Database models
│   │   ├── __init__.py
│   │   ├── transaction.py
│   │   ├── category.py
│   │   └── recurring.py
│   │
│   ├── schemas/                      # Pydantic schemas
│   │   ├── __init__.py
│   │   ├── transaction.py
│   │   ├── category.py
│   │   └── common.py
│   │
│   ├── services/                     # Business logic
│   │   ├── __init__.py
│   │   ├── transaction_service.py
│   │   ├── categorization_service.py
│   │   ├── recurring_detector.py
│   │   └── plaid_sync.py
│   │
│   ├── repositories/                 # Data access
│   │   ├── __init__.py
│   │   ├── transaction_repo.py
│   │   └── category_repo.py
│   │
│   ├── workers/                      # Background workers
│   │   ├── __init__.py
│   │   ├── sync_worker.py
│   │   └── categorization_worker.py
│   │
│   ├── integrations/                 # External integrations
│   │   ├── __init__.py
│   │   ├── plaid/
│   │   │   ├── __init__.py
│   │   │   ├── client.py
│   │   │   └── webhooks.py
│   │   └── ml/
│   │       ├── __init__.py
│   │       └── categorizer_client.py
│   │
│   └── utils/                        # Utilities
│       ├── __init__.py
│       ├── pagination.py
│       └── validators.py
│
├── tests/                            # Tests
│   ├── __init__.py
│   ├── conftest.py                   # Test fixtures
│   ├── unit/
│   │   ├── test_transaction_service.py
│   │   └── test_categorization.py
│   ├── integration/
│   │   └── test_api.py
│   └── fixtures/
│       └── transactions.json
│
├── alembic/                          # Database migrations
│   ├── versions/
│   ├── env.py
│   └── alembic.ini
│
├── Dockerfile
├── docker-compose.yaml               # Service-specific compose
├── pyproject.toml                    # Poetry config
├── requirements.txt                  # Pip requirements
├── .env.example
└── README.md
```

### ML Package (`ml/`)

```
ml/
├── models/                           # Model definitions
│   ├── categorization/
│   │   ├── __init__.py
│   │   ├── model.py
│   │   ├── config.yaml
│   │   └── tokenizer/
│   ├── income_forecast/
│   │   ├── __init__.py
│   │   ├── model.py
│   │   └── config.yaml
│   ├── spend_prediction/
│   │   ├── __init__.py
│   │   ├── model.py
│   │   └── config.yaml
│   ├── distress_detection/
│   │   ├── __init__.py
│   │   ├── model.py
│   │   └── config.yaml
│   └── clustering/
│       ├── __init__.py
│       └── model.py
│
├── training/                         # Training pipelines
│   ├── categorization/
│   │   ├── train.py
│   │   ├── data_prep.py
│   │   └── config.yaml
│   ├── income_forecast/
│   │   ├── train.py
│   │   └── config.yaml
│   ├── spend_prediction/
│   │   └── train.py
│   └── distress_detection/
│       ├── train.py
│       └── data_prep.py
│
├── evaluation/                       # Model evaluation
│   ├── categorization/
│   │   └── evaluate.py
│   ├── forecasting/
│   │   └── evaluate.py
│   └── metrics/
│       ├── __init__.py
│       └── custom_metrics.py
│
├── data/                             # Data processing
│   ├── pipelines/
│   │   ├── __init__.py
│   │   ├── transaction_pipeline.py
│   │   └── user_features_pipeline.py
│   ├── loaders/
│   │   ├── __init__.py
│   │   └── dataset.py
│   └── preprocessing/
│       ├── __init__.py
│       ├── text_cleaning.py
│       └── feature_engineering.py
│
├── notebooks/                        # Jupyter notebooks
│   ├── exploration/
│   │   ├── transaction_analysis.ipynb
│   │   └── user_clustering.ipynb
│   ├── experiments/
│   │   ├── categorization_experiments.ipynb
│   │   └── forecasting_experiments.ipynb
│   └── reports/
│       └── model_performance.ipynb
│
├── serving/                          # Model serving
│   ├── __init__.py
│   ├── predictor.py
│   ├── batch_predictor.py
│   └── model_registry.py
│
├── tests/
│   ├── test_models.py
│   ├── test_pipelines.py
│   └── test_serving.py
│
├── artifacts/                        # Model artifacts (gitignored)
│   └── .gitkeep
│
├── pyproject.toml
├── requirements.txt
├── Dockerfile
└── README.md
```

---

## Infrastructure Structure

### Terraform (`infrastructure/terraform/`)

```
infrastructure/terraform/
├── environments/                     # Environment-specific configs
│   ├── development/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── terraform.tfvars
│   ├── staging/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── terraform.tfvars
│   └── production/
│       ├── main.tf
│       ├── variables.tf
│       └── terraform.tfvars
│
├── modules/                          # Reusable modules
│   ├── vpc/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   ├── eks/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   ├── rds/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   ├── elasticache/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   ├── s3/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   └── secrets/
│       ├── main.tf
│       └── variables.tf
│
├── global/                           # Global resources
│   ├── iam/
│   │   └── main.tf
│   ├── route53/
│   │   └── main.tf
│   └── acm/
│       └── main.tf
│
└── README.md
```

### Kubernetes (`infrastructure/k8s/`)

```
infrastructure/k8s/
├── base/                             # Base configurations
│   ├── namespaces.yaml
│   ├── resource-quotas.yaml
│   ├── network-policies.yaml
│   └── pod-security-policies.yaml
│
├── services/                         # Service deployments
│   ├── auth-service/
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   ├── hpa.yaml
│   │   └── configmap.yaml
│   ├── user-service/
│   ├── account-service/
│   ├── transaction-service/
│   ├── budget-service/
│   ├── goal-service/
│   ├── agent-service/
│   ├── ml-service/
│   └── safety-service/
│
├── ingress/                          # Ingress configurations
│   ├── kong/
│   │   ├── kong-config.yaml
│   │   └── plugins/
│   └── certificates/
│       └── cert-manager.yaml
│
├── monitoring/                       # Monitoring stack
│   ├── prometheus/
│   │   ├── prometheus.yaml
│   │   └── rules/
│   ├── grafana/
│   │   ├── grafana.yaml
│   │   └── dashboards/
│   └── alertmanager/
│       └── alertmanager.yaml
│
├── secrets/                          # Secret templates
│   ├── database-credentials.yaml
│   ├── api-keys.yaml
│   └── sealed-secrets.yaml
│
└── kustomization.yaml
```

---

## Shared Packages

### Shared Types (`packages/shared-types/`)

```
packages/shared-types/
├── src/
│   ├── models/
│   │   ├── user.ts
│   │   ├── account.ts
│   │   ├── transaction.ts
│   │   ├── budget.ts
│   │   ├── goal.ts
│   │   ├── alert.ts
│   │   └── index.ts
│   │
│   ├── api/
│   │   ├── requests.ts
│   │   ├── responses.ts
│   │   └── errors.ts
│   │
│   ├── events/
│   │   ├── transaction-events.ts
│   │   ├── user-events.ts
│   │   └── agent-events.ts
│   │
│   └── index.ts
│
├── package.json
├── tsconfig.json
└── README.md
```

### API Client (`packages/api-client/`)

```
packages/api-client/
├── src/
│   ├── client.ts                     # Main client
│   ├── config.ts                     # Client configuration
│   │
│   ├── services/
│   │   ├── auth.ts
│   │   ├── users.ts
│   │   ├── accounts.ts
│   │   ├── transactions.ts
│   │   ├── budgets.ts
│   │   ├── goals.ts
│   │   ├── agent.ts
│   │   └── index.ts
│   │
│   ├── hooks/                        # React Query hooks
│   │   ├── useAuth.ts
│   │   ├── useAccounts.ts
│   │   ├── useTransactions.ts
│   │   ├── useBudgets.ts
│   │   ├── useGoals.ts
│   │   ├── useAgent.ts
│   │   └── index.ts
│   │
│   └── index.ts
│
├── package.json
├── tsconfig.json
└── README.md
```

---

## Configuration Files

### Root `package.json`

```json
{
  "name": "finbridge-ai",
  "private": true,
  "workspaces": [
    "apps/*",
    "packages/*",
    "services/*"
  ],
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint",
    "format": "prettier --write \"**/*.{ts,tsx,md}\"",
    "prepare": "husky install"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "eslint": "^8.50.0",
    "husky": "^8.0.0",
    "lint-staged": "^15.0.0",
    "prettier": "^3.0.0",
    "turbo": "^1.10.0",
    "typescript": "^5.2.0"
  },
  "engines": {
    "node": ">=20.0.0",
    "pnpm": ">=8.0.0"
  },
  "packageManager": "pnpm@8.10.0"
}
```

### `turbo.json`

```json
{
  "$schema": "https://turbo.build/schema.json",
  "globalDependencies": [".env"],
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**", "build/**"]
    },
    "test": {
      "dependsOn": ["build"],
      "outputs": ["coverage/**"],
      "inputs": ["src/**", "tests/**"]
    },
    "lint": {
      "outputs": []
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "type-check": {
      "dependsOn": ["^build"],
      "outputs": []
    }
  }
}
```

### `pnpm-workspace.yaml`

```yaml
packages:
  - 'apps/*'
  - 'packages/*'
  - 'services/*'
```

### `.env.example`

```bash
# Application
NODE_ENV=development
APP_NAME=FinBridge AI
APP_URL=http://localhost:3000
API_URL=http://localhost:8000

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/finbridge
DATABASE_POOL_SIZE=10

# Redis
REDIS_URL=redis://localhost:6379/0

# Authentication
JWT_SECRET=your-jwt-secret-here
JWT_EXPIRY=3600
REFRESH_TOKEN_EXPIRY=604800

# Plaid
PLAID_CLIENT_ID=your-plaid-client-id
PLAID_SECRET=your-plaid-secret
PLAID_ENV=sandbox

# OpenAI
OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL=gpt-4-turbo-preview

# Anthropic (optional)
ANTHROPIC_API_KEY=your-anthropic-api-key

# Vector Store
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=

# Firebase (Push Notifications)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email

# Email
SENDGRID_API_KEY=your-sendgrid-api-key
FROM_EMAIL=noreply@finbridge.ai

# Monitoring
SENTRY_DSN=your-sentry-dsn
LOG_LEVEL=debug

# Feature Flags
ENABLE_ML_CATEGORIZATION=true
ENABLE_PROACTIVE_ALERTS=true
ENABLE_DISTRESS_DETECTION=true
```

---

## Git Configuration

### `.gitignore`

```gitignore
# Dependencies
node_modules/
.pnpm-store/
__pycache__/
*.pyc
.venv/
venv/

# Build outputs
dist/
build/
.next/
*.egg-info/

# Environment
.env
.env.local
.env.*.local

# IDE
.idea/
.vscode/*
!.vscode/extensions.json
!.vscode/settings.json
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
*.log
logs/

# Test coverage
coverage/
.nyc_output/
htmlcov/
.pytest_cache/

# ML artifacts
ml/artifacts/*
!ml/artifacts/.gitkeep
*.onnx
*.pt
*.pkl

# Terraform
.terraform/
*.tfstate
*.tfstate.*
*.tfvars

# Secrets
*.pem
*.key
secrets/

# Misc
.turbo/
*.tsbuildinfo
```

### `.prettierrc`

```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100,
  "bracketSpacing": true,
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

### `.eslintrc.js`

```javascript
module.exports = {
  root: true,
  extends: [
    'eslint:recommended',
    '@react-native',
    'plugin:@typescript-eslint/recommended',
    'prettier',
  ],
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint'],
  rules: {
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/no-explicit-any': 'warn',
  },
  ignorePatterns: ['node_modules/', 'dist/', 'build/', '.turbo/'],
};
```

---

*Next: [13-RISKS-MITIGATIONS.md](./13-RISKS-MITIGATIONS.md)*
