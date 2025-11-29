# FinBridge AI - Glossary

## A

### A/B Testing
A method of comparing two versions of a feature to determine which one performs better by exposing different user groups to each version and measuring outcomes.

### ACH (Automated Clearing House)
Electronic network for financial transactions in the United States used for direct deposits, bill payments, and bank transfers.

### AES-256
Advanced Encryption Standard with 256-bit key length. Industry-standard symmetric encryption algorithm used for data at rest encryption.

### API (Application Programming Interface)
A set of protocols and tools for building software applications. In FinBridge, RESTful APIs expose backend services to frontend clients.

### Auth0
Third-party authentication and authorization platform providing identity management services.

---

## B

### Behavioral Clustering
ML technique that groups users based on spending patterns, financial habits, and interaction behaviors to enable personalized experiences.

### BERT (Bidirectional Encoder Representations from Transformers)
Pre-trained language model used in FinBridge for sentiment analysis and distress detection in user messages.

### Budget Anomaly Detection
ML module using Isolation Forest algorithm to identify unusual spending patterns that deviate from a user's normal behavior.

---

## C

### Cashflow Risk Score
Numerical indicator (0-100) predicting the likelihood of a user experiencing negative cashflow within a specified timeframe.

### CDC (Change Data Capture)
Technique for tracking changes in database tables to enable real-time data synchronization and event streaming.

### CI/CD (Continuous Integration/Continuous Deployment)
Development practices where code changes are automatically tested and deployed to production environments.

### Circuit Breaker
Design pattern that prevents cascading failures by "breaking" connections to failing services and allowing them to recover.

### Claude
AI assistant developed by Anthropic, used as one of the LLM options for FinBridge's conversational AI capabilities.

### Cosine Similarity
Mathematical measure used in vector search to determine the similarity between two vectors, used in semantic caching and memory retrieval.

---

## D

### DAG (Directed Acyclic Graph)
Graph structure used in workflow orchestration (e.g., LangGraph) where nodes represent processing steps connected by directed edges without cycles.

### Data Drift
Phenomenon where the statistical properties of production data change over time compared to training data, potentially degrading ML model performance.

### DBA (Database Administrator)
Role responsible for database design, optimization, and maintenance.

### Debezium
Open-source platform for CDC (Change Data Capture) that captures row-level changes in databases.

### Distress Detection
Safety feature that identifies signs of financial stress, anxiety, or crisis in user communications to trigger appropriate support responses.

### Docker
Platform for developing, shipping, and running applications in isolated containers.

---

## E

### EKS (Elastic Kubernetes Service)
Amazon's managed Kubernetes service for running containerized applications.

### Elasticsearch
Distributed search and analytics engine used for full-text search and log analysis.

### Embeddings
Vector representations of text, images, or other data that capture semantic meaning, used for similarity search and ML features.

### Envelope Budgeting
Budgeting methodology where money is allocated to specific categories ("envelopes"), ensuring spending doesn't exceed allocated amounts.

### ETL (Extract, Transform, Load)
Data processing pattern for moving data between systems with transformations applied.

### Expo
Framework and platform for building cross-platform React Native applications.

---

## F

### FastAPI
Modern Python web framework for building APIs with automatic OpenAPI documentation and type hints support.

### Feature Engineering
Process of creating derived input variables for ML models from raw data to improve prediction accuracy.

### FinTech (Financial Technology)
Technology and innovation that aims to compete with traditional financial methods in delivering financial services.

### Flyway
Database migration tool for version-controlled schema changes.

---

## G

### GDPR (General Data Protection Regulation)
European Union regulation on data protection and privacy, relevant for user data handling practices.

### Gig Economy
Labor market characterized by short-term contracts or freelance work, a primary target user segment for FinBridge.

### GKE (Google Kubernetes Engine)
Google Cloud's managed Kubernetes service.

### GLBA (Gramm-Leach-Bliley Act)
US federal law requiring financial institutions to explain data-sharing practices and protect sensitive data.

### GPT-4
Large language model by OpenAI used for conversational AI and complex reasoning tasks.

### Grafana
Open-source analytics and monitoring platform for visualizing metrics.

### gRPC
High-performance RPC framework used for internal service-to-service communication.

### GRU (Gated Recurrent Unit)
Type of recurrent neural network architecture used in income forecasting models for time-series prediction.

---

## H

### Helm
Package manager for Kubernetes that simplifies deployment and management of applications.

### HNSW (Hierarchical Navigable Small World)
Algorithm used in vector databases for approximate nearest neighbor search with high performance.

### Hotline
Crisis support telephone number provided to users showing signs of distress, connecting them to professional help.

### Hypertable
TimescaleDB concept for a table automatically partitioned across time intervals for efficient time-series data handling.

---

## I

### Idempotency
Property ensuring that multiple identical requests produce the same result as a single request, important for payment processing.

### Informal Sector
Economic activity not monitored by government or included in GDP calculations, common among FinBridge's target users.

### Isolation Forest
Unsupervised ML algorithm used for anomaly detection by isolating observations in the feature space.

---

## J

### JSON (JavaScript Object Notation)
Lightweight data interchange format used for API requests and responses.

### JSON Schema
Vocabulary for annotating and validating JSON documents, used in API specifications.

### JWT (JSON Web Token)
Compact, URL-safe token format used for authentication and authorization between parties.

---

## K

### K-Means
Clustering algorithm that partitions data into K distinct groups based on feature similarity.

### Kafka
Distributed event streaming platform used for real-time data pipelines and event-driven architecture.

### Kubernetes (K8s)
Container orchestration platform for automating deployment, scaling, and management of containerized applications.

---

## L

### LangChain
Framework for developing applications powered by language models, providing tools for chains, agents, and memory.

### LangGraph
Library for building stateful, multi-step applications with language models using graph-based workflow orchestration.

### LightGBM
Gradient boosting framework using tree-based learning algorithms, used for spend prediction in FinBridge.

### LSTM (Long Short-Term Memory)
Type of recurrent neural network capable of learning long-term dependencies, used in income forecasting.

### LLM (Large Language Model)
AI models trained on vast text data capable of understanding and generating human-like text, such as GPT-4 and Claude.

---

## M

### mTLS (Mutual TLS)
Security protocol where both client and server authenticate each other using certificates.

### MCP (Model Context Protocol)
Protocol for connecting AI models to external tools and data sources.

### Merchant Category Code (MCC)
Four-digit code assigned by payment networks to classify businesses by type of goods or services provided.

### MLflow
Open-source platform for managing the ML lifecycle, including experimentation, reproducibility, and deployment.

### Monorepo
Software development strategy where multiple projects are stored in a single repository.

---

## N

### Next.js
React framework for building web applications with server-side rendering and static site generation.

### NLU (Natural Language Understanding)
Subtopic of NLP focused on machine reading comprehension and understanding user intent.

---

## O

### OAuth 2.0
Authorization framework enabling third-party applications to obtain limited access to user accounts.

### ONNX (Open Neural Network Exchange)
Open format for representing machine learning models, enabling model portability across frameworks.

### OpenTelemetry
Observability framework for collecting and exporting telemetry data (traces, metrics, logs).

---

## P

### PCA (Principal Component Analysis)
Dimensionality reduction technique used to reduce feature space while preserving variance.

### PgBouncer
Lightweight connection pooler for PostgreSQL databases.

### Plaid
Financial services company providing APIs for connecting applications to user bank accounts.

### Postgres/PostgreSQL
Open-source relational database system used as FinBridge's primary data store.

### Prometheus
Open-source systems monitoring and alerting toolkit.

### Pydantic
Data validation library for Python using type annotations.

---

## Q

### Qdrant
Vector database for storing and searching embeddings with high performance.

---

## R

### RAG (Retrieval-Augmented Generation)
Technique combining information retrieval with text generation to ground LLM responses in factual data.

### Random Forest
Ensemble ML algorithm using multiple decision trees for classification and regression tasks.

### Rate Limiting
Technique for controlling the rate of requests a user can make to prevent abuse and ensure fair usage.

### React Native
JavaScript framework for building native mobile applications using React.

### Redis
In-memory data structure store used for caching, session management, and message brokering.

### REST (Representational State Transfer)
Architectural style for designing networked applications using HTTP methods.

### RLS (Row-Level Security)
PostgreSQL feature enabling fine-grained access control at the row level.

### RPO (Recovery Point Objective)
Maximum acceptable amount of data loss measured in time before a disaster.

### RTO (Recovery Time Objective)
Maximum acceptable downtime after a disaster before systems must be restored.

---

## S

### S3 (Simple Storage Service)
Amazon's object storage service used for storing files, backups, and static assets.

### SAST (Static Application Security Testing)
Testing methodology that analyzes source code for security vulnerabilities without executing the program.

### Semantic Search
Search technique that considers the meaning and context of search queries rather than just keyword matching.

### Sentiment Analysis
NLP technique for determining the emotional tone or attitude expressed in text.

### Snowflake ID
Unique identifier format generating time-sorted, distributed IDs without central coordination.

### SQS (Simple Queue Service)
Amazon's managed message queue service for asynchronous communication between components.

---

## T

### Terraform
Infrastructure as Code tool for provisioning and managing cloud resources.

### Time-Series Data
Data points indexed in time order, such as transaction history or income over time.

### TimescaleDB
PostgreSQL extension for time-series data with automatic partitioning and specialized queries.

### TLS (Transport Layer Security)
Cryptographic protocol for securing communications over networks.

### Token (LLM)
Unit of text (roughly 4 characters or ¾ of a word) that LLMs process; basis for API pricing.

### Triton Inference Server
NVIDIA's inference serving software for deploying ML models at scale.

---

## U

### UUID (Universally Unique Identifier)
128-bit identifier standard used for database primary keys and distributed systems.

### UX (User Experience)
Overall experience of a person using a product, encompassing usability, accessibility, and satisfaction.

---

## V

### Variable Income
Income that fluctuates from period to period, common among gig workers and freelancers.

### Vector Database
Database optimized for storing and querying high-dimensional vectors (embeddings).

### Vector Memory
Memory system using embeddings to store and retrieve contextually similar past interactions.

---

## W

### WAF (Web Application Firewall)
Security solution that monitors and filters HTTP traffic between a web application and the internet.

### Webhook
HTTP callback triggered by specific events, used for real-time notifications between services.

### WebSocket
Communication protocol providing full-duplex communication channels over TCP.

---

## Y

### YAML (YAML Ain't Markup Language)
Human-readable data serialization format used for configuration files.

### YNAB (You Need A Budget)
Popular budgeting application and methodology, competitor in the personal finance space.

---

## Z

### Zero-Shot Learning
ML technique where a model makes predictions for classes not seen during training.

### Zustand
Lightweight state management library for React applications.

---

## Acronym Quick Reference

| Acronym | Full Term |
|---------|-----------|
| ACH | Automated Clearing House |
| AES | Advanced Encryption Standard |
| API | Application Programming Interface |
| CDC | Change Data Capture |
| CI/CD | Continuous Integration/Continuous Deployment |
| DAG | Directed Acyclic Graph |
| DBA | Database Administrator |
| EKS | Elastic Kubernetes Service |
| ETL | Extract, Transform, Load |
| GDPR | General Data Protection Regulation |
| GKE | Google Kubernetes Engine |
| GLBA | Gramm-Leach-Bliley Act |
| gRPC | Google Remote Procedure Call |
| GRU | Gated Recurrent Unit |
| HNSW | Hierarchical Navigable Small World |
| JWT | JSON Web Token |
| LLM | Large Language Model |
| LSTM | Long Short-Term Memory |
| MCC | Merchant Category Code |
| MCP | Model Context Protocol |
| ML | Machine Learning |
| mTLS | Mutual TLS |
| NLU | Natural Language Understanding |
| ONNX | Open Neural Network Exchange |
| PCA | Principal Component Analysis |
| RAG | Retrieval-Augmented Generation |
| REST | Representational State Transfer |
| RLS | Row-Level Security |
| RPO | Recovery Point Objective |
| RTO | Recovery Time Objective |
| S3 | Simple Storage Service |
| SAST | Static Application Security Testing |
| SQS | Simple Queue Service |
| TLS | Transport Layer Security |
| UUID | Universally Unique Identifier |
| UX | User Experience |
| WAF | Web Application Firewall |
| YAML | YAML Ain't Markup Language |

---

*This glossary is part of the FinBridge AI Technical Blueprint. For the complete documentation, see [00-EXECUTIVE-SUMMARY.md](./00-EXECUTIVE-SUMMARY.md).*
