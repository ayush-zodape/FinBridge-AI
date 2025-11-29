# FinBridge AI - Technical Stack

## Stack Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            TECHNOLOGY STACK                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  FRONTEND                                                                    │
│  ────────                                                                    │
│  Mobile:     React Native 0.73+ with Expo                                   │
│  Web:        Next.js 14+ (App Router)                                       │
│  Admin:      React Admin 4.x                                                │
│  UI:         Tailwind CSS + shadcn/ui                                       │
│  State:      Zustand + React Query                                          │
│  Charts:     Recharts / Victory Native                                      │
│                                                                              │
│  BACKEND                                                                     │
│  ───────                                                                     │
│  Primary:    Python 3.11+ with FastAPI                                      │
│  Auth:       Node.js 20+ with Express                                       │
│  API Spec:   OpenAPI 3.1                                                    │
│  Validation: Pydantic v2                                                    │
│                                                                              │
│  DATABASES                                                                   │
│  ─────────                                                                   │
│  Primary:    PostgreSQL 16                                                  │
│  Cache:      Redis 7.x (Cluster)                                            │
│  Vector:     Qdrant 1.7+ or Pinecone                                        │
│  Time-series: TimescaleDB (PostgreSQL extension)                            │
│  Search:     Elasticsearch 8.x (optional)                                   │
│                                                                              │
│  AI/ML                                                                       │
│  ─────                                                                       │
│  LLM:        OpenAI GPT-4 / Anthropic Claude 3                              │
│  Embeddings: text-embedding-3-small                                         │
│  Agent:      LangChain / LangGraph                                          │
│  ML Models:  scikit-learn, LightGBM, PyTorch                                │
│  Inference:  ONNX Runtime                                                   │
│                                                                              │
│  MESSAGING                                                                   │
│  ─────────                                                                   │
│  Queue:      Apache Kafka or RabbitMQ                                       │
│  Realtime:   WebSockets (Socket.io)                                         │
│                                                                              │
│  INFRASTRUCTURE                                                              │
│  ──────────────                                                              │
│  Cloud:      AWS or GCP                                                     │
│  Container:  Docker + Kubernetes (EKS/GKE)                                  │
│  CI/CD:      GitHub Actions                                                 │
│  IaC:        Terraform                                                      │
│  Monitoring: Prometheus + Grafana + Datadog                                 │
│                                                                              │
│  EXTERNAL SERVICES                                                           │
│  ─────────────────                                                           │
│  Banking:    Plaid or Yodlee                                                │
│  Push:       Firebase Cloud Messaging                                       │
│  Email:      SendGrid                                                       │
│  SMS:        Twilio                                                         │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Frontend Stack

### Mobile Application (React Native + Expo)

```json
// package.json (mobile)
{
  "name": "finbridge-mobile",
  "version": "1.0.0",
  "dependencies": {
    "expo": "~50.0.0",
    "react": "18.2.0",
    "react-native": "0.73.0",
    
    "// Navigation": "",
    "@react-navigation/native": "^6.1.9",
    "@react-navigation/native-stack": "^6.9.17",
    "@react-navigation/bottom-tabs": "^6.5.11",
    
    "// State Management": "",
    "zustand": "^4.4.7",
    "@tanstack/react-query": "^5.17.0",
    
    "// UI Components": "",
    "nativewind": "^4.0.0",
    "react-native-reanimated": "~3.6.0",
    "react-native-gesture-handler": "~2.14.0",
    "react-native-safe-area-context": "^4.8.0",
    
    "// Charts": "",
    "victory-native": "^37.0.0",
    
    "// Authentication": "",
    "expo-secure-store": "~12.5.0",
    "expo-auth-session": "~5.4.0",
    "expo-web-browser": "~12.5.0",
    
    "// Notifications": "",
    "expo-notifications": "~0.25.0",
    "@react-native-firebase/messaging": "^18.7.0",
    
    "// Networking": "",
    "axios": "^1.6.0",
    
    "// Utilities": "",
    "date-fns": "^3.0.0",
    "zod": "^3.22.0",
    "react-hook-form": "^7.49.0",
    "@hookform/resolvers": "^3.3.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "@types/react": "~18.2.0",
    "tailwindcss": "^3.4.0",
    "jest": "^29.7.0",
    "@testing-library/react-native": "^12.4.0"
  }
}
```

### Web Application (Next.js 14)

```json
// package.json (web)
{
  "name": "finbridge-web",
  "version": "1.0.0",
  "dependencies": {
    "next": "14.0.4",
    "react": "18.2.0",
    "react-dom": "18.2.0",
    
    "// State Management": "",
    "zustand": "^4.4.7",
    "@tanstack/react-query": "^5.17.0",
    
    "// UI Components": "",
    "tailwindcss": "^3.4.0",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-tabs": "^1.0.4",
    "@radix-ui/react-toast": "^1.1.5",
    "@radix-ui/react-tooltip": "^1.0.7",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "lucide-react": "^0.303.0",
    
    "// Charts": "",
    "recharts": "^2.10.0",
    
    "// Forms": "",
    "react-hook-form": "^7.49.0",
    "@hookform/resolvers": "^3.3.0",
    "zod": "^3.22.0",
    
    "// Authentication": "",
    "next-auth": "^5.0.0-beta.4",
    
    "// Utilities": "",
    "date-fns": "^3.0.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "@types/node": "^20.10.0",
    "@types/react": "^18.2.0",
    "eslint": "^8.56.0",
    "eslint-config-next": "14.0.4",
    "postcss": "^8.4.32",
    "autoprefixer": "^10.4.16",
    "jest": "^29.7.0",
    "@testing-library/react": "^14.1.0",
    "cypress": "^13.6.0"
  }
}
```

### Admin Portal (React Admin)

```json
// package.json (admin)
{
  "name": "finbridge-admin",
  "version": "1.0.0",
  "dependencies": {
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "react-admin": "^4.16.0",
    "ra-data-simple-rest": "^4.16.0",
    
    "// UI Extensions": "",
    "@mui/material": "^5.15.0",
    "@emotion/react": "^11.11.0",
    "@emotion/styled": "^11.11.0",
    
    "// Charts": "",
    "recharts": "^2.10.0",
    
    "// Utilities": "",
    "date-fns": "^3.0.0"
  }
}
```

---

## Backend Stack

### Python Services (FastAPI)

```txt
# requirements.txt (backend services)

# Framework
fastapi==0.108.0
uvicorn[standard]==0.25.0
pydantic==2.5.3
pydantic-settings==2.1.0

# Database
sqlalchemy==2.0.25
asyncpg==0.29.0
alembic==1.13.1
psycopg2-binary==2.9.9

# Redis
redis==5.0.1
aioredis==2.0.1

# HTTP Client
httpx==0.26.0
aiohttp==3.9.1

# Authentication
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.6

# Validation
email-validator==2.1.0
phonenumbers==8.13.27

# Date/Time
python-dateutil==2.8.2
pytz==2023.3

# Background Tasks
celery==5.3.4
flower==2.0.1

# Message Queue
kafka-python==2.0.2
confluent-kafka==2.3.0

# Logging & Monitoring
structlog==24.1.0
python-json-logger==2.0.7
prometheus-client==0.19.0
opentelemetry-api==1.22.0
opentelemetry-sdk==1.22.0
opentelemetry-instrumentation-fastapi==0.43b0

# Testing
pytest==7.4.4
pytest-asyncio==0.23.3
pytest-cov==4.1.0
httpx==0.26.0
factory-boy==3.3.0

# Code Quality
black==23.12.1
isort==5.13.2
mypy==1.8.0
ruff==0.1.9
```

### ML/AI Requirements

```txt
# requirements-ml.txt

# Core ML
numpy==1.26.3
pandas==2.1.4
scikit-learn==1.3.2
scipy==1.11.4

# Deep Learning
torch==2.1.2
transformers==4.36.2

# Gradient Boosting
lightgbm==4.2.0
xgboost==2.0.3

# Time Series
statsmodels==0.14.1
prophet==1.1.5

# NLP
nltk==3.8.1
spacy==3.7.2

# Model Serving
onnx==1.15.0
onnxruntime==1.16.3

# LLM & Agents
openai==1.6.1
anthropic==0.8.1
langchain==0.1.0
langchain-openai==0.0.2
langchain-anthropic==0.0.1
langgraph==0.0.20

# Vector Store
qdrant-client==1.7.0
pinecone-client==3.0.0

# Feature Engineering
featuretools==1.28.0

# Experiment Tracking
mlflow==2.9.2
wandb==0.16.2
```

### Node.js Auth Service

```json
// package.json (auth-service)
{
  "name": "finbridge-auth",
  "version": "1.0.0",
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "compression": "^1.7.4",
    
    "// Authentication": "",
    "passport": "^0.7.0",
    "passport-local": "^1.0.0",
    "passport-jwt": "^4.0.1",
    "passport-google-oauth20": "^2.0.0",
    "jsonwebtoken": "^9.0.2",
    "bcryptjs": "^2.4.3",
    
    "// Database": "",
    "pg": "^8.11.3",
    "redis": "^4.6.12",
    
    "// Validation": "",
    "joi": "^17.11.0",
    "express-validator": "^7.0.1",
    
    "// Security": "",
    "express-rate-limit": "^7.1.5",
    "hpp": "^0.2.3",
    
    "// Logging": "",
    "winston": "^3.11.0",
    "morgan": "^1.10.0",
    
    "// Utilities": "",
    "uuid": "^9.0.1",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "typescript": "^5.3.3",
    "@types/node": "^20.10.0",
    "@types/express": "^4.17.21",
    "nodemon": "^3.0.2",
    "jest": "^29.7.0",
    "supertest": "^6.3.3"
  }
}
```

---

## Database Stack

### PostgreSQL Configuration

```sql
-- postgresql.conf optimizations

# Memory
shared_buffers = 4GB                    # 25% of RAM
effective_cache_size = 12GB             # 75% of RAM
work_mem = 256MB
maintenance_work_mem = 1GB

# Write Ahead Log
wal_level = replica
max_wal_size = 4GB
min_wal_size = 1GB

# Query Planning
random_page_cost = 1.1                  # SSD optimization
effective_io_concurrency = 200

# Connections
max_connections = 200

# Logging
log_statement = 'ddl'
log_duration = on
log_min_duration_statement = 1000       # Log queries > 1s
```

### Redis Configuration

```conf
# redis.conf

# Memory
maxmemory 2gb
maxmemory-policy allkeys-lru

# Persistence
appendonly yes
appendfsync everysec
auto-aof-rewrite-percentage 100
auto-aof-rewrite-min-size 64mb

# Cluster (for production)
cluster-enabled yes
cluster-config-file nodes.conf
cluster-node-timeout 5000

# Security
requirepass your-redis-password
```

### Qdrant Configuration

```yaml
# qdrant_config.yaml

storage:
  storage_path: /qdrant/storage
  
  # Indexing
  optimizers:
    default_segment_number: 2
    max_segment_size_kb: 200000
    memmap_threshold_kb: 50000
    indexing_threshold_kb: 20000
    flush_interval_sec: 5
    max_optimization_threads: 1

  # HNSW Index Configuration
  hnsw_index:
    m: 16
    ef_construct: 100
    full_scan_threshold: 10000

service:
  http_port: 6333
  grpc_port: 6334
  
  # Performance
  max_request_size_mb: 32
  
cluster:
  enabled: false  # Enable for production
```

---

## Infrastructure Stack

### Docker Base Images

```dockerfile
# Dockerfile.python (base for Python services)
FROM python:3.11-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```dockerfile
# Dockerfile.node (base for Node.js services)
FROM node:20-alpine

ENV NODE_ENV=production

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "dist/server.js"]
```

### Kubernetes Resource Configurations

```yaml
# k8s/base/deployment-template.yaml

apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${SERVICE_NAME}
  labels:
    app: ${SERVICE_NAME}
    version: ${VERSION}
spec:
  replicas: ${REPLICAS}
  selector:
    matchLabels:
      app: ${SERVICE_NAME}
  template:
    metadata:
      labels:
        app: ${SERVICE_NAME}
        version: ${VERSION}
      annotations:
        prometheus.io/scrape: "true"
        prometheus.io/port: "8000"
        prometheus.io/path: "/metrics"
    spec:
      containers:
        - name: ${SERVICE_NAME}
          image: ${IMAGE}:${TAG}
          ports:
            - containerPort: 8000
          resources:
            requests:
              cpu: ${CPU_REQUEST}
              memory: ${MEMORY_REQUEST}
            limits:
              cpu: ${CPU_LIMIT}
              memory: ${MEMORY_LIMIT}
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: finbridge-secrets
                  key: database-url
            - name: REDIS_URL
              valueFrom:
                secretKeyRef:
                  name: finbridge-secrets
                  key: redis-url
          livenessProbe:
            httpGet:
              path: /health
              port: 8000
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /ready
              port: 8000
            initialDelaySeconds: 5
            periodSeconds: 5
```

### Terraform AWS Infrastructure

```hcl
# infrastructure/terraform/main.tf

terraform {
  required_version = ">= 1.6.0"
  
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.24"
    }
  }
  
  backend "s3" {
    bucket         = "finbridge-terraform-state"
    key            = "prod/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "finbridge-terraform-locks"
  }
}

provider "aws" {
  region = var.aws_region
  
  default_tags {
    tags = {
      Project     = "FinBridge"
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}

# VPC
module "vpc" {
  source = "terraform-aws-modules/vpc/aws"
  version = "5.4.0"
  
  name = "finbridge-${var.environment}"
  cidr = "10.0.0.0/16"
  
  azs             = ["${var.aws_region}a", "${var.aws_region}b", "${var.aws_region}c"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24", "10.0.103.0/24"]
  
  enable_nat_gateway = true
  single_nat_gateway = var.environment != "prod"
  
  enable_dns_hostnames = true
  enable_dns_support   = true
}

# EKS Cluster
module "eks" {
  source  = "terraform-aws-modules/eks/aws"
  version = "19.21.0"
  
  cluster_name    = "finbridge-${var.environment}"
  cluster_version = "1.28"
  
  vpc_id     = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnets
  
  cluster_endpoint_public_access = true
  
  eks_managed_node_groups = {
    main = {
      min_size     = 2
      max_size     = 10
      desired_size = 3
      
      instance_types = ["t3.large"]
      capacity_type  = "ON_DEMAND"
    }
    
    ml = {
      min_size     = 1
      max_size     = 5
      desired_size = 2
      
      instance_types = ["t3.xlarge"]
      capacity_type  = "SPOT"
      
      labels = {
        workload = "ml"
      }
      
      taints = [{
        key    = "ml"
        value  = "true"
        effect = "NO_SCHEDULE"
      }]
    }
  }
}

# RDS PostgreSQL
module "rds" {
  source  = "terraform-aws-modules/rds/aws"
  version = "6.3.0"
  
  identifier = "finbridge-${var.environment}"
  
  engine               = "postgres"
  engine_version       = "16.1"
  family               = "postgres16"
  major_engine_version = "16"
  instance_class       = var.environment == "prod" ? "db.r6g.xlarge" : "db.t3.medium"
  
  allocated_storage     = 100
  max_allocated_storage = 500
  
  db_name  = "finbridge"
  username = "finbridge_admin"
  port     = 5432
  
  multi_az               = var.environment == "prod"
  db_subnet_group_name   = module.vpc.database_subnet_group_name
  vpc_security_group_ids = [module.security_group_rds.security_group_id]
  
  backup_retention_period = 7
  skip_final_snapshot     = var.environment != "prod"
  deletion_protection     = var.environment == "prod"
  
  performance_insights_enabled = true
  
  parameters = [
    {
      name  = "log_statement"
      value = "ddl"
    },
    {
      name  = "log_min_duration_statement"
      value = "1000"
    }
  ]
}

# ElastiCache Redis
module "elasticache" {
  source  = "terraform-aws-modules/elasticache/aws"
  version = "1.0.0"
  
  cluster_id           = "finbridge-${var.environment}"
  engine               = "redis"
  engine_version       = "7.1"
  node_type            = var.environment == "prod" ? "cache.r6g.large" : "cache.t3.medium"
  num_cache_nodes      = var.environment == "prod" ? 3 : 1
  parameter_group_name = "default.redis7"
  port                 = 6379
  
  subnet_group_name  = module.vpc.elasticache_subnet_group_name
  security_group_ids = [module.security_group_redis.security_group_id]
  
  at_rest_encryption_enabled = true
  transit_encryption_enabled = true
}

# S3 Bucket for ML Models
resource "aws_s3_bucket" "ml_models" {
  bucket = "finbridge-ml-models-${var.environment}"
}

resource "aws_s3_bucket_versioning" "ml_models" {
  bucket = aws_s3_bucket.ml_models.id
  versioning_configuration {
    status = "Enabled"
  }
}
```

---

## External Service Integrations

### Plaid Integration

```python
# integrations/plaid_client.py

from plaid.api import plaid_api
from plaid.model.link_token_create_request import LinkTokenCreateRequest
from plaid.model.link_token_create_request_user import LinkTokenCreateRequestUser
from plaid.model.products import Products
from plaid.model.country_code import CountryCode
from plaid.configuration import Configuration
from plaid.api_client import ApiClient
import os

class PlaidClient:
    def __init__(self):
        configuration = Configuration(
            host=os.getenv("PLAID_ENV", "https://sandbox.plaid.com"),
            api_key={
                "clientId": os.getenv("PLAID_CLIENT_ID"),
                "secret": os.getenv("PLAID_SECRET"),
            }
        )
        api_client = ApiClient(configuration)
        self.client = plaid_api.PlaidApi(api_client)
    
    async def create_link_token(self, user_id: str, products: list[str] = None) -> str:
        """Create a link token for Plaid Link initialization."""
        if products is None:
            products = [Products("transactions"), Products("auth")]
        
        request = LinkTokenCreateRequest(
            user=LinkTokenCreateRequestUser(client_user_id=user_id),
            client_name="FinBridge AI",
            products=products,
            country_codes=[CountryCode("US")],
            language="en",
            webhook=os.getenv("PLAID_WEBHOOK_URL"),
        )
        
        response = self.client.link_token_create(request)
        return response.link_token
    
    async def exchange_public_token(self, public_token: str) -> dict:
        """Exchange public token for access token."""
        from plaid.model.item_public_token_exchange_request import ItemPublicTokenExchangeRequest
        
        request = ItemPublicTokenExchangeRequest(public_token=public_token)
        response = self.client.item_public_token_exchange(request)
        
        return {
            "access_token": response.access_token,
            "item_id": response.item_id
        }
    
    async def get_accounts(self, access_token: str) -> list:
        """Get accounts for an item."""
        from plaid.model.accounts_get_request import AccountsGetRequest
        
        request = AccountsGetRequest(access_token=access_token)
        response = self.client.accounts_get(request)
        
        return [
            {
                "account_id": account.account_id,
                "name": account.name,
                "official_name": account.official_name,
                "type": account.type.value,
                "subtype": account.subtype.value if account.subtype else None,
                "mask": account.mask,
                "balances": {
                    "current": account.balances.current,
                    "available": account.balances.available,
                    "limit": account.balances.limit
                }
            }
            for account in response.accounts
        ]
    
    async def get_transactions(
        self, 
        access_token: str, 
        start_date: str, 
        end_date: str
    ) -> list:
        """Get transactions for a date range."""
        from plaid.model.transactions_get_request import TransactionsGetRequest
        from plaid.model.transactions_get_request_options import TransactionsGetRequestOptions
        
        transactions = []
        offset = 0
        
        while True:
            request = TransactionsGetRequest(
                access_token=access_token,
                start_date=start_date,
                end_date=end_date,
                options=TransactionsGetRequestOptions(
                    offset=offset,
                    count=500
                )
            )
            
            response = self.client.transactions_get(request)
            transactions.extend(response.transactions)
            
            if len(transactions) >= response.total_transactions:
                break
            
            offset = len(transactions)
        
        return transactions
```

### LLM Integration

```python
# integrations/llm_client.py

from abc import ABC, abstractmethod
from typing import AsyncGenerator, Optional
import openai
import anthropic
from pydantic import BaseModel

class Message(BaseModel):
    role: str  # "system", "user", "assistant"
    content: str

class LLMResponse(BaseModel):
    content: str
    model: str
    usage: dict
    finish_reason: str

class LLMClient(ABC):
    @abstractmethod
    async def chat(
        self, 
        messages: list[Message], 
        tools: Optional[list] = None,
        temperature: float = 0.7
    ) -> LLMResponse:
        pass
    
    @abstractmethod
    async def stream_chat(
        self, 
        messages: list[Message],
        temperature: float = 0.7
    ) -> AsyncGenerator[str, None]:
        pass

class OpenAIClient(LLMClient):
    def __init__(self, api_key: str, model: str = "gpt-4-turbo-preview"):
        self.client = openai.AsyncOpenAI(api_key=api_key)
        self.model = model
    
    async def chat(
        self, 
        messages: list[Message], 
        tools: Optional[list] = None,
        temperature: float = 0.7
    ) -> LLMResponse:
        kwargs = {
            "model": self.model,
            "messages": [m.model_dump() for m in messages],
            "temperature": temperature,
        }
        
        if tools:
            kwargs["tools"] = tools
            kwargs["tool_choice"] = "auto"
        
        response = await self.client.chat.completions.create(**kwargs)
        
        return LLMResponse(
            content=response.choices[0].message.content or "",
            model=response.model,
            usage={
                "prompt_tokens": response.usage.prompt_tokens,
                "completion_tokens": response.usage.completion_tokens,
                "total_tokens": response.usage.total_tokens
            },
            finish_reason=response.choices[0].finish_reason
        )
    
    async def stream_chat(
        self, 
        messages: list[Message],
        temperature: float = 0.7
    ) -> AsyncGenerator[str, None]:
        stream = await self.client.chat.completions.create(
            model=self.model,
            messages=[m.model_dump() for m in messages],
            temperature=temperature,
            stream=True
        )
        
        async for chunk in stream:
            if chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content

class AnthropicClient(LLMClient):
    def __init__(self, api_key: str, model: str = "claude-3-opus-20240229"):
        self.client = anthropic.AsyncAnthropic(api_key=api_key)
        self.model = model
    
    async def chat(
        self, 
        messages: list[Message], 
        tools: Optional[list] = None,
        temperature: float = 0.7
    ) -> LLMResponse:
        # Extract system message
        system_msg = next(
            (m.content for m in messages if m.role == "system"), 
            None
        )
        user_messages = [m for m in messages if m.role != "system"]
        
        kwargs = {
            "model": self.model,
            "max_tokens": 4096,
            "messages": [{"role": m.role, "content": m.content} for m in user_messages],
            "temperature": temperature,
        }
        
        if system_msg:
            kwargs["system"] = system_msg
        
        if tools:
            kwargs["tools"] = tools
        
        response = await self.client.messages.create(**kwargs)
        
        return LLMResponse(
            content=response.content[0].text,
            model=response.model,
            usage={
                "input_tokens": response.usage.input_tokens,
                "output_tokens": response.usage.output_tokens,
                "total_tokens": response.usage.input_tokens + response.usage.output_tokens
            },
            finish_reason=response.stop_reason
        )
    
    async def stream_chat(
        self, 
        messages: list[Message],
        temperature: float = 0.7
    ) -> AsyncGenerator[str, None]:
        system_msg = next(
            (m.content for m in messages if m.role == "system"), 
            None
        )
        user_messages = [m for m in messages if m.role != "system"]
        
        kwargs = {
            "model": self.model,
            "max_tokens": 4096,
            "messages": [{"role": m.role, "content": m.content} for m in user_messages],
            "temperature": temperature,
        }
        
        if system_msg:
            kwargs["system"] = system_msg
        
        async with self.client.messages.stream(**kwargs) as stream:
            async for text in stream.text_stream:
                yield text
```

---

## Development Tools

### Pre-commit Configuration

```yaml
# .pre-commit-config.yaml

repos:
  - repo: https://github.com/pre-commit/pre-commit-hooks
    rev: v4.5.0
    hooks:
      - id: trailing-whitespace
      - id: end-of-file-fixer
      - id: check-yaml
      - id: check-json
      - id: check-added-large-files
        args: ['--maxkb=1000']
      - id: detect-private-key
      - id: no-commit-to-branch
        args: ['--branch', 'main', '--branch', 'prod']

  - repo: https://github.com/psf/black
    rev: 23.12.1
    hooks:
      - id: black
        language_version: python3.11

  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.1.9
    hooks:
      - id: ruff
        args: ['--fix']

  - repo: https://github.com/pre-commit/mirrors-mypy
    rev: v1.8.0
    hooks:
      - id: mypy
        additional_dependencies:
          - pydantic>=2.0
          - types-redis

  - repo: local
    hooks:
      - id: pytest
        name: pytest
        entry: pytest --tb=short -q
        language: system
        pass_filenames: false
        always_run: true
```

### VS Code Settings

```json
// .vscode/settings.json
{
  "python.defaultInterpreterPath": ".venv/bin/python",
  "python.analysis.typeCheckingMode": "basic",
  "python.formatting.provider": "none",
  "[python]": {
    "editor.defaultFormatter": "ms-python.black-formatter",
    "editor.formatOnSave": true,
    "editor.codeActionsOnSave": {
      "source.organizeImports": true
    }
  },
  "editor.rulers": [88, 120],
  "files.exclude": {
    "**/__pycache__": true,
    "**/.pytest_cache": true,
    "**/*.pyc": true
  },
  "typescript.preferences.importModuleSpecifier": "relative",
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode",
    "editor.formatOnSave": true
  },
  "[typescriptreact]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode",
    "editor.formatOnSave": true
  }
}
```

---

*Next: [04-DATA-MODELS-SCHEMA.md](./04-DATA-MODELS-SCHEMA.md)*
