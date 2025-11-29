# FinBridge AI - DevOps & Deployment Strategy

## Infrastructure Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              PRODUCTION INFRASTRUCTURE                                   │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│                                   ┌─────────────────┐                                   │
│                                   │   CloudFlare    │                                   │
│                                   │   (CDN/WAF)     │                                   │
│                                   └────────┬────────┘                                   │
│                                            │                                             │
│                     ┌──────────────────────┼──────────────────────┐                     │
│                     │                      │                      │                      │
│                     ▼                      ▼                      ▼                      │
│            ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐             │
│            │   Web App       │   │   Mobile API    │   │   Admin API     │             │
│            │   (Next.js)     │   │   (Gateway)     │   │   (Gateway)     │             │
│            └────────┬────────┘   └────────┬────────┘   └────────┬────────┘             │
│                     │                     │                      │                      │
│                     └──────────────────┬──┴──────────────────────┘                      │
│                                        │                                                 │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐   │
│  │                           KUBERNETES CLUSTER (EKS)                                │   │
│  │                                                                                    │   │
│  │   ┌─────────────────────────────────────────────────────────────────────────┐    │   │
│  │   │                        APPLICATION TIER                                  │    │   │
│  │   │                                                                          │    │   │
│  │   │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐           │    │   │
│  │   │  │  Auth   │ │  User   │ │ Account │ │  Trans  │ │ Budget  │           │    │   │
│  │   │  │ Service │ │ Service │ │ Service │ │ Service │ │ Service │           │    │   │
│  │   │  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘           │    │   │
│  │   │                                                                          │    │   │
│  │   │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐           │    │   │
│  │   │  │  Goal   │ │  Alert  │ │  Agent  │ │   ML    │ │ Safety  │           │    │   │
│  │   │  │ Service │ │ Service │ │ Service │ │ Service │ │ Service │           │    │   │
│  │   │  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘           │    │   │
│  │   │                                                                          │    │   │
│  │   └─────────────────────────────────────────────────────────────────────────┘    │   │
│  │                                                                                    │   │
│  │   ┌─────────────────────────────────────────────────────────────────────────┐    │   │
│  │   │                        WORKER TIER                                       │    │   │
│  │   │                                                                          │    │   │
│  │   │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                     │    │   │
│  │   │  │ Transaction  │ │   ML         │ │   Alert      │                     │    │   │
│  │   │  │   Worker     │ │  Inference   │ │   Worker     │                     │    │   │
│  │   │  └──────────────┘ └──────────────┘ └──────────────┘                     │    │   │
│  │   │                                                                          │    │   │
│  │   └─────────────────────────────────────────────────────────────────────────┘    │   │
│  │                                                                                    │   │
│  └──────────────────────────────────────────────────────────────────────────────────┘   │
│                                                                                          │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐   │
│  │                              DATA TIER                                            │   │
│  │                                                                                    │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │   │
│  │  │ PostgreSQL  │  │   Redis     │  │   Qdrant    │  │Elasticsearch│              │   │
│  │  │   (RDS)     │  │ (Elasticache│  │  (Vector)   │  │   (Logs)    │              │   │
│  │  │             │  │             │  │             │  │             │              │   │
│  │  │  Primary    │  │  Primary    │  │  Primary    │  │  Primary    │              │   │
│  │  │    │        │  │    │        │  │    │        │  │    │        │              │   │
│  │  │  Replica    │  │  Replica    │  │  Replica    │  │  Replica    │              │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘              │   │
│  │                                                                                    │   │
│  └──────────────────────────────────────────────────────────────────────────────────┘   │
│                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Kubernetes Configuration

### Namespace Structure

```yaml
# k8s/namespaces.yaml

apiVersion: v1
kind: Namespace
metadata:
  name: finbridge-prod
  labels:
    app: finbridge
    env: production
---
apiVersion: v1
kind: Namespace
metadata:
  name: finbridge-staging
  labels:
    app: finbridge
    env: staging
---
apiVersion: v1
kind: Namespace
metadata:
  name: finbridge-monitoring
  labels:
    app: finbridge
    env: monitoring
```

### Service Deployment Template

```yaml
# k8s/templates/service-deployment.yaml

apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .serviceName }}
  namespace: {{ .namespace }}
  labels:
    app: {{ .serviceName }}
    version: {{ .version }}
spec:
  replicas: {{ .replicas }}
  selector:
    matchLabels:
      app: {{ .serviceName }}
  template:
    metadata:
      labels:
        app: {{ .serviceName }}
        version: {{ .version }}
      annotations:
        prometheus.io/scrape: "true"
        prometheus.io/port: "{{ .metricsPort }}"
    spec:
      serviceAccountName: {{ .serviceName }}
      
      containers:
        - name: {{ .serviceName }}
          image: {{ .image }}:{{ .tag }}
          imagePullPolicy: Always
          
          ports:
            - name: http
              containerPort: {{ .port }}
            - name: metrics
              containerPort: {{ .metricsPort }}
          
          env:
            - name: ENVIRONMENT
              value: {{ .environment }}
            - name: SERVICE_NAME
              value: {{ .serviceName }}
            - name: LOG_LEVEL
              value: {{ .logLevel }}
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: database-credentials
                  key: url
            - name: REDIS_URL
              valueFrom:
                secretKeyRef:
                  name: redis-credentials
                  key: url
          
          resources:
            requests:
              cpu: {{ .resources.requests.cpu }}
              memory: {{ .resources.requests.memory }}
            limits:
              cpu: {{ .resources.limits.cpu }}
              memory: {{ .resources.limits.memory }}
          
          livenessProbe:
            httpGet:
              path: /health/live
              port: http
            initialDelaySeconds: 15
            periodSeconds: 20
            timeoutSeconds: 5
            failureThreshold: 3
          
          readinessProbe:
            httpGet:
              path: /health/ready
              port: http
            initialDelaySeconds: 5
            periodSeconds: 10
            timeoutSeconds: 3
            failureThreshold: 3
          
          volumeMounts:
            - name: config
              mountPath: /app/config
              readOnly: true
      
      volumes:
        - name: config
          configMap:
            name: {{ .serviceName }}-config
      
      affinity:
        podAntiAffinity:
          preferredDuringSchedulingIgnoredDuringExecution:
            - weight: 100
              podAffinityTerm:
                labelSelector:
                  matchExpressions:
                    - key: app
                      operator: In
                      values:
                        - {{ .serviceName }}
                topologyKey: kubernetes.io/hostname
      
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels:
              app: {{ .serviceName }}

---
apiVersion: v1
kind: Service
metadata:
  name: {{ .serviceName }}
  namespace: {{ .namespace }}
spec:
  selector:
    app: {{ .serviceName }}
  ports:
    - name: http
      port: 80
      targetPort: {{ .port }}
  type: ClusterIP

---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: {{ .serviceName }}
  namespace: {{ .namespace }}
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: {{ .serviceName }}
  minReplicas: {{ .hpa.minReplicas }}
  maxReplicas: {{ .hpa.maxReplicas }}
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: {{ .hpa.targetCPU }}
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: {{ .hpa.targetMemory }}
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - type: Percent
          value: 10
          periodSeconds: 60
    scaleUp:
      stabilizationWindowSeconds: 0
      policies:
        - type: Percent
          value: 100
          periodSeconds: 15
        - type: Pods
          value: 4
          periodSeconds: 15
      selectPolicy: Max
```

### API Gateway (Kong) Configuration

```yaml
# k8s/kong/kong-config.yaml

apiVersion: configuration.konghq.com/v1
kind: KongPlugin
metadata:
  name: rate-limiting
  namespace: finbridge-prod
config:
  minute: 100
  hour: 1000
  policy: local
plugin: rate-limiting

---
apiVersion: configuration.konghq.com/v1
kind: KongPlugin
metadata:
  name: jwt-auth
  namespace: finbridge-prod
plugin: jwt

---
apiVersion: configuration.konghq.com/v1
kind: KongPlugin
metadata:
  name: cors
  namespace: finbridge-prod
config:
  origins:
    - https://app.finbridge.ai
    - https://admin.finbridge.ai
  methods:
    - GET
    - POST
    - PUT
    - PATCH
    - DELETE
    - OPTIONS
  headers:
    - Accept
    - Authorization
    - Content-Type
    - X-Request-ID
  exposed_headers:
    - X-Request-ID
  credentials: true
  max_age: 3600
plugin: cors

---
apiVersion: configuration.konghq.com/v1
kind: KongPlugin
metadata:
  name: request-transformer
  namespace: finbridge-prod
config:
  add:
    headers:
      - X-Request-ID:$(uuid)
      - X-Forwarded-Proto:https
plugin: request-transformer

---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: api-gateway
  namespace: finbridge-prod
  annotations:
    kubernetes.io/ingress.class: kong
    konghq.com/plugins: rate-limiting,jwt-auth,cors,request-transformer
    konghq.com/strip-path: "false"
spec:
  tls:
    - hosts:
        - api.finbridge.ai
      secretName: finbridge-tls
  rules:
    - host: api.finbridge.ai
      http:
        paths:
          - path: /v1/auth
            pathType: Prefix
            backend:
              service:
                name: auth-service
                port:
                  number: 80
          - path: /v1/users
            pathType: Prefix
            backend:
              service:
                name: user-service
                port:
                  number: 80
          - path: /v1/accounts
            pathType: Prefix
            backend:
              service:
                name: account-service
                port:
                  number: 80
          - path: /v1/transactions
            pathType: Prefix
            backend:
              service:
                name: transaction-service
                port:
                  number: 80
          - path: /v1/budgets
            pathType: Prefix
            backend:
              service:
                name: budget-service
                port:
                  number: 80
          - path: /v1/goals
            pathType: Prefix
            backend:
              service:
                name: goal-service
                port:
                  number: 80
          - path: /v1/agent
            pathType: Prefix
            backend:
              service:
                name: agent-service
                port:
                  number: 80
          - path: /v1/health
            pathType: Prefix
            backend:
              service:
                name: financial-health-service
                port:
                  number: 80
```

---

## CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yaml

name: Build and Deploy

on:
  push:
    branches: [main, staging]
  pull_request:
    branches: [main]

env:
  AWS_REGION: us-east-1
  ECR_REGISTRY: 123456789.dkr.ecr.us-east-1.amazonaws.com
  EKS_CLUSTER: finbridge-production

jobs:
  # ====================
  # Test Job
  # ====================
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: finbridge_test
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
      redis:
        image: redis:7
        ports:
          - 6379:6379
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v4

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'

      - name: Install dependencies
        run: |
          pip install -r requirements.txt
          pip install -r requirements-dev.txt

      - name: Run linting
        run: |
          ruff check .
          mypy .

      - name: Run tests
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/finbridge_test
          REDIS_URL: redis://localhost:6379/0
        run: |
          pytest --cov=app --cov-report=xml -v

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage.xml

  # ====================
  # Build Job
  # ====================
  build:
    needs: test
    runs-on: ubuntu-latest
    if: github.event_name == 'push'
    
    strategy:
      matrix:
        service:
          - auth-service
          - user-service
          - account-service
          - transaction-service
          - budget-service
          - goal-service
          - agent-service
          - ml-service

    steps:
      - uses: actions/checkout@v4

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ${{ env.AWS_REGION }}

      - name: Login to Amazon ECR
        id: login-ecr
        uses: aws-actions/amazon-ecr-login@v2

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Build and push
        uses: docker/build-push-action@v5
        with:
          context: ./services/${{ matrix.service }}
          push: true
          tags: |
            ${{ env.ECR_REGISTRY }}/${{ matrix.service }}:${{ github.sha }}
            ${{ env.ECR_REGISTRY }}/${{ matrix.service }}:latest
          cache-from: type=gha
          cache-to: type=gha,mode=max

  # ====================
  # Deploy Staging
  # ====================
  deploy-staging:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/staging'
    environment: staging
    
    steps:
      - uses: actions/checkout@v4

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ${{ env.AWS_REGION }}

      - name: Update kubeconfig
        run: |
          aws eks update-kubeconfig --name finbridge-staging --region ${{ env.AWS_REGION }}

      - name: Deploy to staging
        run: |
          helm upgrade --install finbridge ./helm/finbridge \
            --namespace finbridge-staging \
            --set image.tag=${{ github.sha }} \
            --set environment=staging \
            -f ./helm/values-staging.yaml

      - name: Wait for rollout
        run: |
          kubectl rollout status deployment --namespace finbridge-staging --timeout=300s

      - name: Run smoke tests
        run: |
          ./scripts/smoke-tests.sh staging

  # ====================
  # Deploy Production
  # ====================
  deploy-production:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    environment: production
    
    steps:
      - uses: actions/checkout@v4

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ${{ env.AWS_REGION }}

      - name: Update kubeconfig
        run: |
          aws eks update-kubeconfig --name ${{ env.EKS_CLUSTER }} --region ${{ env.AWS_REGION }}

      # Canary deployment - 10%
      - name: Deploy canary (10%)
        run: |
          helm upgrade --install finbridge-canary ./helm/finbridge \
            --namespace finbridge-prod \
            --set image.tag=${{ github.sha }} \
            --set replicaCount=1 \
            --set canary.enabled=true \
            --set canary.weight=10 \
            -f ./helm/values-production.yaml

      - name: Wait and validate canary
        run: |
          sleep 300  # Wait 5 minutes
          ./scripts/validate-canary.sh

      # Progressive rollout - 50%
      - name: Deploy 50%
        run: |
          helm upgrade --install finbridge ./helm/finbridge \
            --namespace finbridge-prod \
            --set image.tag=${{ github.sha }} \
            --set rollout.percentage=50 \
            -f ./helm/values-production.yaml

      - name: Wait and validate 50%
        run: |
          sleep 300
          ./scripts/validate-deployment.sh 50

      # Full rollout - 100%
      - name: Deploy 100%
        run: |
          helm upgrade --install finbridge ./helm/finbridge \
            --namespace finbridge-prod \
            --set image.tag=${{ github.sha }} \
            -f ./helm/values-production.yaml

      - name: Remove canary
        run: |
          helm uninstall finbridge-canary --namespace finbridge-prod

      - name: Notify deployment
        uses: slackapi/slack-github-action@v1
        with:
          payload: |
            {
              "text": "🚀 FinBridge deployed to production: ${{ github.sha }}"
            }
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK }}
```

### Database Migration Workflow

```yaml
# .github/workflows/migrations.yaml

name: Database Migrations

on:
  workflow_dispatch:
    inputs:
      environment:
        description: 'Environment to migrate'
        required: true
        default: 'staging'
        type: choice
        options:
          - staging
          - production
      action:
        description: 'Migration action'
        required: true
        default: 'upgrade'
        type: choice
        options:
          - upgrade
          - downgrade
          - status

jobs:
  migrate:
    runs-on: ubuntu-latest
    environment: ${{ github.event.inputs.environment }}
    
    steps:
      - uses: actions/checkout@v4

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1

      - name: Get database credentials
        run: |
          DB_SECRET=$(aws secretsmanager get-secret-value \
            --secret-id finbridge-${{ github.event.inputs.environment }}-db \
            --query SecretString --output text)
          echo "DATABASE_URL=$(echo $DB_SECRET | jq -r .url)" >> $GITHUB_ENV

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'

      - name: Install dependencies
        run: pip install alembic psycopg2-binary

      - name: Run migration
        run: |
          cd backend
          if [ "${{ github.event.inputs.action }}" == "upgrade" ]; then
            alembic upgrade head
          elif [ "${{ github.event.inputs.action }}" == "downgrade" ]; then
            alembic downgrade -1
          else
            alembic current
          fi

      - name: Notify completion
        uses: slackapi/slack-github-action@v1
        with:
          payload: |
            {
              "text": "📊 Database migration completed: ${{ github.event.inputs.action }} on ${{ github.event.inputs.environment }}"
            }
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK }}
```

---

## Terraform Infrastructure

### Main Configuration

```hcl
# terraform/main.tf

terraform {
  required_version = ">= 1.5.0"
  
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.23"
    }
  }
  
  backend "s3" {
    bucket         = "finbridge-terraform-state"
    key            = "production/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "finbridge-terraform-lock"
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

# VPC Module
module "vpc" {
  source = "./modules/vpc"
  
  name                 = "finbridge-${var.environment}"
  cidr                 = var.vpc_cidr
  availability_zones   = var.availability_zones
  private_subnets     = var.private_subnet_cidrs
  public_subnets      = var.public_subnet_cidrs
  enable_nat_gateway  = true
  single_nat_gateway  = var.environment != "production"
}

# EKS Module
module "eks" {
  source = "./modules/eks"
  
  cluster_name    = "finbridge-${var.environment}"
  cluster_version = "1.28"
  
  vpc_id          = module.vpc.vpc_id
  subnet_ids      = module.vpc.private_subnet_ids
  
  node_groups = {
    general = {
      instance_types = ["t3.large"]
      min_size       = 2
      max_size       = 10
      desired_size   = 3
      disk_size      = 50
    }
    ml = {
      instance_types = ["g4dn.xlarge"]
      min_size       = 0
      max_size       = 4
      desired_size   = 1
      disk_size      = 100
      labels = {
        workload = "ml"
      }
      taints = [
        {
          key    = "workload"
          value  = "ml"
          effect = "NO_SCHEDULE"
        }
      ]
    }
  }
}

# RDS Module
module "rds" {
  source = "./modules/rds"
  
  identifier        = "finbridge-${var.environment}"
  engine            = "postgres"
  engine_version    = "16.1"
  instance_class    = var.environment == "production" ? "db.r6g.xlarge" : "db.t3.medium"
  allocated_storage = 100
  
  vpc_id             = module.vpc.vpc_id
  subnet_ids         = module.vpc.private_subnet_ids
  
  multi_az                = var.environment == "production"
  backup_retention_period = var.environment == "production" ? 30 : 7
  
  performance_insights_enabled = true
  monitoring_interval         = 60
}

# ElastiCache Module
module "elasticache" {
  source = "./modules/elasticache"
  
  cluster_id         = "finbridge-${var.environment}"
  engine             = "redis"
  engine_version     = "7.0"
  node_type          = var.environment == "production" ? "cache.r6g.large" : "cache.t3.medium"
  num_cache_nodes    = var.environment == "production" ? 3 : 1
  
  vpc_id     = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnet_ids
}

# S3 Buckets
module "s3" {
  source = "./modules/s3"
  
  buckets = {
    "finbridge-${var.environment}-assets" = {
      versioning = true
      lifecycle_rules = [
        {
          id      = "archive"
          status  = "Enabled"
          transition = {
            days          = 90
            storage_class = "GLACIER"
          }
        }
      ]
    }
    "finbridge-${var.environment}-ml-models" = {
      versioning = true
    }
    "finbridge-${var.environment}-backups" = {
      versioning = true
      lifecycle_rules = [
        {
          id     = "expire"
          status = "Enabled"
          expiration = {
            days = 365
          }
        }
      ]
    }
  }
}

# Secrets Manager
resource "aws_secretsmanager_secret" "db_credentials" {
  name = "finbridge-${var.environment}-db"
}

resource "aws_secretsmanager_secret" "api_keys" {
  name = "finbridge-${var.environment}-api-keys"
}
```

### Variables

```hcl
# terraform/variables.tf

variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  description = "Environment name"
  type        = string
  validation {
    condition     = contains(["development", "staging", "production"], var.environment)
    error_message = "Environment must be development, staging, or production."
  }
}

variable "vpc_cidr" {
  description = "VPC CIDR block"
  type        = string
  default     = "10.0.0.0/16"
}

variable "availability_zones" {
  description = "Availability zones"
  type        = list(string)
  default     = ["us-east-1a", "us-east-1b", "us-east-1c"]
}

variable "private_subnet_cidrs" {
  description = "Private subnet CIDR blocks"
  type        = list(string)
  default     = ["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]
}

variable "public_subnet_cidrs" {
  description = "Public subnet CIDR blocks"
  type        = list(string)
  default     = ["10.0.101.0/24", "10.0.102.0/24", "10.0.103.0/24"]
}
```

---

## Monitoring & Observability

### Prometheus Configuration

```yaml
# monitoring/prometheus/prometheus.yaml

global:
  scrape_interval: 15s
  evaluation_interval: 15s

alerting:
  alertmanagers:
    - static_configs:
        - targets:
            - alertmanager:9093

rule_files:
  - /etc/prometheus/rules/*.yaml

scrape_configs:
  - job_name: 'kubernetes-pods'
    kubernetes_sd_configs:
      - role: pod
    relabel_configs:
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
        action: keep
        regex: true
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_path]
        action: replace
        target_label: __metrics_path__
        regex: (.+)
      - source_labels: [__address__, __meta_kubernetes_pod_annotation_prometheus_io_port]
        action: replace
        regex: ([^:]+)(?::\d+)?;(\d+)
        replacement: $1:$2
        target_label: __address__

  - job_name: 'kubernetes-services'
    kubernetes_sd_configs:
      - role: service
    relabel_configs:
      - source_labels: [__meta_kubernetes_service_annotation_prometheus_io_scrape]
        action: keep
        regex: true
```

### Alert Rules

```yaml
# monitoring/prometheus/rules/alerts.yaml

groups:
  - name: finbridge-alerts
    rules:
      # High error rate
      - alert: HighErrorRate
        expr: |
          sum(rate(http_requests_total{status=~"5.."}[5m])) by (service)
          /
          sum(rate(http_requests_total[5m])) by (service)
          > 0.01
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High error rate on {{ $labels.service }}"
          description: "Error rate is {{ $value | humanizePercentage }} on {{ $labels.service }}"

      # High latency
      - alert: HighLatency
        expr: |
          histogram_quantile(0.99, 
            sum(rate(http_request_duration_seconds_bucket[5m])) by (le, service)
          ) > 1
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High latency on {{ $labels.service }}"
          description: "P99 latency is {{ $value }}s on {{ $labels.service }}"

      # Pod crash looping
      - alert: PodCrashLooping
        expr: |
          rate(kube_pod_container_status_restarts_total[15m]) * 60 * 15 > 3
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "Pod {{ $labels.pod }} is crash looping"

      # Database connection pool exhausted
      - alert: DatabaseConnectionPoolExhausted
        expr: |
          pg_stat_activity_count / pg_settings_max_connections > 0.9
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "Database connection pool nearly exhausted"

      # Redis memory high
      - alert: RedisMemoryHigh
        expr: |
          redis_memory_used_bytes / redis_memory_max_bytes > 0.9
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Redis memory usage above 90%"

      # ML inference latency
      - alert: MLInferenceLatencyHigh
        expr: |
          histogram_quantile(0.95,
            sum(rate(ml_inference_duration_seconds_bucket[5m])) by (le, model)
          ) > 0.5
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "ML inference latency high for {{ $labels.model }}"

      # Safety incident rate
      - alert: HighDistressDetectionRate
        expr: |
          sum(rate(distress_detection_total{level="crisis"}[1h])) > 5
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "Elevated crisis-level distress detections"
          description: "{{ $value }} crisis-level detections in the last hour"
```

### Grafana Dashboards

```json
// monitoring/grafana/dashboards/overview.json

{
  "dashboard": {
    "title": "FinBridge Overview",
    "panels": [
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "sum(rate(http_requests_total[5m])) by (service)",
            "legendFormat": "{{ service }}"
          }
        ]
      },
      {
        "title": "Error Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "sum(rate(http_requests_total{status=~\"5..\"}[5m])) by (service) / sum(rate(http_requests_total[5m])) by (service) * 100",
            "legendFormat": "{{ service }}"
          }
        ]
      },
      {
        "title": "P99 Latency",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.99, sum(rate(http_request_duration_seconds_bucket[5m])) by (le, service))",
            "legendFormat": "{{ service }}"
          }
        ]
      },
      {
        "title": "Active Users",
        "type": "stat",
        "targets": [
          {
            "expr": "sum(active_users_total)"
          }
        ]
      },
      {
        "title": "Transactions Processed",
        "type": "stat",
        "targets": [
          {
            "expr": "sum(increase(transactions_processed_total[24h]))"
          }
        ]
      },
      {
        "title": "ML Inference Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "sum(rate(ml_inference_total[5m])) by (model)",
            "legendFormat": "{{ model }}"
          }
        ]
      },
      {
        "title": "Agent Conversations",
        "type": "graph",
        "targets": [
          {
            "expr": "sum(rate(agent_conversations_total[5m]))",
            "legendFormat": "Conversations"
          }
        ]
      },
      {
        "title": "Distress Detections",
        "type": "graph",
        "targets": [
          {
            "expr": "sum(rate(distress_detection_total[1h])) by (level)",
            "legendFormat": "{{ level }}"
          }
        ]
      }
    ]
  }
}
```

---

## Disaster Recovery

### Backup Strategy

| Resource | Backup Frequency | Retention | Recovery Time |
|----------|------------------|-----------|---------------|
| PostgreSQL | Continuous (WAL) + Daily snapshot | 30 days | <1 hour |
| Redis | Hourly snapshot | 7 days | <15 minutes |
| Qdrant | Daily snapshot | 14 days | <30 minutes |
| S3 (assets) | Cross-region replication | N/A | Instant |
| ML Models | Version controlled | All versions | <5 minutes |

### Recovery Procedures

```bash
#!/bin/bash
# scripts/disaster-recovery.sh

set -e

ENVIRONMENT=${1:-production}
RECOVERY_TYPE=${2:-full}

echo "Starting disaster recovery for $ENVIRONMENT..."

case $RECOVERY_TYPE in
  database)
    echo "Recovering database..."
    aws rds restore-db-instance-to-point-in-time \
      --source-db-instance-identifier finbridge-$ENVIRONMENT \
      --target-db-instance-identifier finbridge-$ENVIRONMENT-recovery \
      --restore-time $(date -u +%Y-%m-%dT%H:%M:%SZ -d '1 hour ago')
    ;;
    
  redis)
    echo "Recovering Redis..."
    aws elasticache create-replication-group \
      --replication-group-id finbridge-$ENVIRONMENT-recovery \
      --snapshot-name $(aws elasticache describe-snapshots \
        --replication-group-id finbridge-$ENVIRONMENT \
        --query 'Snapshots[0].SnapshotName' --output text)
    ;;
    
  full)
    echo "Full recovery..."
    # Deploy fresh infrastructure
    cd terraform
    terraform workspace select $ENVIRONMENT
    terraform apply -auto-approve
    
    # Restore database
    $0 $ENVIRONMENT database
    
    # Restore Redis
    $0 $ENVIRONMENT redis
    
    # Deploy applications
    kubectl apply -f k8s/
    ;;
    
  *)
    echo "Unknown recovery type: $RECOVERY_TYPE"
    exit 1
    ;;
esac

echo "Recovery complete!"
```

---

*Next: [12-REPOSITORY-STRUCTURE.md](./12-REPOSITORY-STRUCTURE.md)*
