# FinBridge AI - Data Models & Schema

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                    ENTITY RELATIONSHIP DIAGRAM                                               │
├─────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                              │
│  ┌──────────────┐         ┌──────────────┐         ┌──────────────┐         ┌──────────────┐               │
│  │    users     │────────<│   accounts   │────────<│ transactions │────────<│    tags      │               │
│  │              │ 1     N │              │ 1     N │              │ N     M │              │               │
│  └──────┬───────┘         └──────────────┘         └───────┬──────┘         └──────────────┘               │
│         │                                                   │                                                │
│         │ 1                                                 │ N                                              │
│         │                                                   │                                                │
│         │         ┌──────────────┐                         │ 1                                              │
│         ├────────<│   budgets    │                  ┌──────┴───────┐                                        │
│         │ 1     N │              │                  │  categories  │                                        │
│         │         └──────┬───────┘                  │              │                                        │
│         │                │ 1                        └──────────────┘                                        │
│         │                │                                                                                   │
│         │                │ N                                                                                 │
│         │         ┌──────┴───────┐                                                                          │
│         │         │budget_periods│                                                                          │
│         │         │              │                                                                          │
│         │         └──────────────┘                                                                          │
│         │                                                                                                    │
│         │ 1       ┌──────────────┐         ┌──────────────┐                                                 │
│         ├────────<│    goals     │────────<│goal_contribu │                                                 │
│         │       N │              │ 1     N │    tions     │                                                 │
│         │         └──────┬───────┘         └──────────────┘                                                 │
│         │                │ 1                                                                                 │
│         │                │ N                                                                                 │
│         │         ┌──────┴───────┐                                                                          │
│         │         │goal_mileston │                                                                          │
│         │         │      es      │                                                                          │
│         │         └──────────────┘                                                                          │
│         │                                                                                                    │
│         │ 1       ┌──────────────┐                                                                          │
│         ├────────<│    alerts    │                                                                          │
│         │       N │              │                                                                          │
│         │         └──────────────┘                                                                          │
│         │                                                                                                    │
│         │ 1       ┌──────────────┐         ┌──────────────┐                                                 │
│         ├────────<│conversations │────────<│   messages   │                                                 │
│         │       N │              │ 1     N │              │                                                 │
│         │         └──────────────┘         └──────────────┘                                                 │
│         │                                                                                                    │
│         │ 1       ┌──────────────┐                                                                          │
│         ├────────<│income_foreca │                                                                          │
│         │       N │     sts      │                                                                          │
│         │         └──────────────┘                                                                          │
│         │                                                                                                    │
│         │ 1       ┌──────────────┐                                                                          │
│         ├────────<│behavioral_fe │                                                                          │
│         │       N │    atures    │                                                                          │
│         │         └──────────────┘                                                                          │
│         │                                                                                                    │
│         │ 1       ┌──────────────┐                                                                          │
│         ├────────<│distress_logs │                                                                          │
│         │       N │              │                                                                          │
│         │         └──────────────┘                                                                          │
│         │                                                                                                    │
│         │ 1       ┌──────────────┐                                                                          │
│         └────────<│agent_memory  │                                                                          │
│               N   │              │                                                                          │
│                   └──────────────┘                                                                          │
│                                                                                                              │
└─────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Complete Database Schema

### 1. Users Table

```sql
-- Core user identity and profile
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Authentication (reference to auth service)
    auth_id VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    email_verified BOOLEAN DEFAULT FALSE,
    phone_number VARCHAR(20),
    phone_verified BOOLEAN DEFAULT FALSE,
    
    -- Profile
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    avatar_url VARCHAR(500),
    
    -- Financial Profile
    income_type VARCHAR(50) NOT NULL DEFAULT 'mixed',
        -- ENUM: 'salaried', 'gig_worker', 'freelancer', 'business_owner', 
        --       'mixed', 'informal', 'retired', 'student'
    estimated_monthly_income DECIMAL(12, 2),
    income_currency VARCHAR(3) DEFAULT 'USD',
    risk_tolerance VARCHAR(20) DEFAULT 'moderate',
        -- ENUM: 'conservative', 'moderate', 'aggressive'
    
    -- Onboarding
    onboarding_completed BOOLEAN DEFAULT FALSE,
    onboarding_step INTEGER DEFAULT 0,
    
    -- Status
    status VARCHAR(20) DEFAULT 'active',
        -- ENUM: 'active', 'suspended', 'deleted'
    deleted_at TIMESTAMPTZ,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_auth_id ON users(auth_id);
CREATE INDEX idx_users_status ON users(status);
```

### 2. User Preferences Table

```sql
CREATE TABLE user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Display Preferences
    currency VARCHAR(3) DEFAULT 'USD',
    locale VARCHAR(10) DEFAULT 'en-US',
    timezone VARCHAR(50) DEFAULT 'America/New_York',
    dark_mode BOOLEAN DEFAULT FALSE,
    compact_view BOOLEAN DEFAULT FALSE,
    
    -- Feature Preferences
    weekly_summary_enabled BOOLEAN DEFAULT TRUE,
    ai_coaching_enabled BOOLEAN DEFAULT TRUE,
    proactive_alerts_enabled BOOLEAN DEFAULT TRUE,
    
    -- Privacy
    data_sharing_analytics BOOLEAN DEFAULT FALSE,
    data_sharing_improvement BOOLEAN DEFAULT FALSE,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(user_id)
);
```

### 3. Notification Settings Table

```sql
CREATE TABLE notification_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Channel Settings
    push_enabled BOOLEAN DEFAULT TRUE,
    email_enabled BOOLEAN DEFAULT TRUE,
    sms_enabled BOOLEAN DEFAULT FALSE,
    
    -- Notification Types
    transaction_alerts BOOLEAN DEFAULT TRUE,
    budget_alerts BOOLEAN DEFAULT TRUE,
    goal_progress BOOLEAN DEFAULT TRUE,
    weekly_summary BOOLEAN DEFAULT TRUE,
    agent_insights BOOLEAN DEFAULT TRUE,
    security_alerts BOOLEAN DEFAULT TRUE,
    marketing BOOLEAN DEFAULT FALSE,
    
    -- Quiet Hours
    quiet_hours_enabled BOOLEAN DEFAULT FALSE,
    quiet_hours_start TIME DEFAULT '22:00',
    quiet_hours_end TIME DEFAULT '08:00',
    quiet_hours_timezone VARCHAR(50) DEFAULT 'America/New_York',
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(user_id)
);
```

### 4. Plaid Items Table

```sql
-- Stores Plaid connection information
CREATE TABLE plaid_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Plaid Identifiers
    plaid_item_id VARCHAR(255) UNIQUE NOT NULL,
    plaid_access_token_encrypted TEXT NOT NULL, -- AES-256 encrypted
    
    -- Institution Info
    institution_id VARCHAR(50) NOT NULL,
    institution_name VARCHAR(255) NOT NULL,
    
    -- Status
    status VARCHAR(30) DEFAULT 'good',
        -- ENUM: 'good', 'needs_attention', 'login_required', 'error'
    error_code VARCHAR(50),
    error_message TEXT,
    
    -- Consent
    consent_expiration_time TIMESTAMPTZ,
    
    -- Sync Status
    last_successful_sync TIMESTAMPTZ,
    last_sync_attempt TIMESTAMPTZ,
    consecutive_failures INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_plaid_items_user_id ON plaid_items(user_id);
CREATE INDEX idx_plaid_items_status ON plaid_items(status);
```

### 5. Accounts Table

```sql
CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plaid_item_id UUID REFERENCES plaid_items(id) ON DELETE SET NULL,
    
    -- Plaid Identifiers
    plaid_account_id VARCHAR(255) UNIQUE,
    
    -- Account Info
    name VARCHAR(255) NOT NULL,
    official_name VARCHAR(255),
    institution_name VARCHAR(255),
    
    -- Type
    account_type VARCHAR(30) NOT NULL,
        -- ENUM: 'checking', 'savings', 'credit_card', 'loan', 
        --       'investment', 'mortgage', 'other'
    account_subtype VARCHAR(50),
    
    -- Display
    mask VARCHAR(10), -- Last 4 digits
    color VARCHAR(7), -- Hex color for UI
    icon VARCHAR(50),
    
    -- Balances
    current_balance DECIMAL(14, 2) DEFAULT 0,
    available_balance DECIMAL(14, 2),
    credit_limit DECIMAL(14, 2),
    currency VARCHAR(3) DEFAULT 'USD',
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    is_hidden BOOLEAN DEFAULT FALSE,
    is_manual BOOLEAN DEFAULT FALSE, -- For manually added accounts
    
    -- Sync
    last_synced_at TIMESTAMPTZ,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_accounts_user_id ON accounts(user_id);
CREATE INDEX idx_accounts_type ON accounts(account_type);
CREATE INDEX idx_accounts_active ON accounts(is_active);
```

### 6. Balance History Table (TimescaleDB)

```sql
-- For time-series balance tracking
CREATE TABLE balance_history (
    id UUID DEFAULT gen_random_uuid(),
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    
    -- Balance Snapshot
    current_balance DECIMAL(14, 2) NOT NULL,
    available_balance DECIMAL(14, 2),
    
    -- Timestamp (used for partitioning)
    recorded_at TIMESTAMPTZ NOT NULL,
    
    PRIMARY KEY (id, recorded_at)
);

-- Convert to TimescaleDB hypertable
SELECT create_hypertable('balance_history', 'recorded_at');

-- Create compression policy (compress data older than 7 days)
ALTER TABLE balance_history SET (
    timescaledb.compress,
    timescaledb.compress_segmentby = 'account_id'
);
SELECT add_compression_policy('balance_history', INTERVAL '7 days');

-- Retention policy (keep 2 years of data)
SELECT add_retention_policy('balance_history', INTERVAL '2 years');

CREATE INDEX idx_balance_history_account ON balance_history(account_id, recorded_at DESC);
```

### 7. Categories Table

```sql
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Hierarchy
    parent_id UUID REFERENCES categories(id),
    
    -- Category Info
    name VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    
    -- Display
    icon VARCHAR(50) NOT NULL,
    color VARCHAR(7) NOT NULL, -- Hex color
    
    -- Classification
    is_income BOOLEAN DEFAULT FALSE,
    is_essential BOOLEAN DEFAULT FALSE,
    is_system BOOLEAN DEFAULT TRUE, -- System categories can't be deleted
    
    -- Ordering
    sort_order INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default categories
INSERT INTO categories (id, name, display_name, icon, color, is_income, is_essential, is_system, sort_order) VALUES
    -- Income categories
    (gen_random_uuid(), 'salary', 'Salary', 'briefcase', '#22C55E', TRUE, FALSE, TRUE, 1),
    (gen_random_uuid(), 'gig_income', 'Gig Income', 'car', '#22C55E', TRUE, FALSE, TRUE, 2),
    (gen_random_uuid(), 'freelance', 'Freelance', 'laptop', '#22C55E', TRUE, FALSE, TRUE, 3),
    (gen_random_uuid(), 'investments', 'Investment Income', 'trending-up', '#22C55E', TRUE, FALSE, TRUE, 4),
    (gen_random_uuid(), 'other_income', 'Other Income', 'plus-circle', '#22C55E', TRUE, FALSE, TRUE, 5),
    
    -- Expense categories
    (gen_random_uuid(), 'rent', 'Rent/Mortgage', 'home', '#EF4444', FALSE, TRUE, TRUE, 10),
    (gen_random_uuid(), 'utilities', 'Utilities', 'zap', '#F97316', FALSE, TRUE, TRUE, 11),
    (gen_random_uuid(), 'groceries', 'Groceries', 'shopping-cart', '#F59E0B', FALSE, TRUE, TRUE, 12),
    (gen_random_uuid(), 'restaurants', 'Restaurants', 'utensils', '#EAB308', FALSE, FALSE, TRUE, 13),
    (gen_random_uuid(), 'food_delivery', 'Food Delivery', 'truck', '#EAB308', FALSE, FALSE, TRUE, 14),
    (gen_random_uuid(), 'transportation', 'Transportation', 'car', '#84CC16', FALSE, TRUE, TRUE, 15),
    (gen_random_uuid(), 'fuel', 'Fuel', 'fuel', '#84CC16', FALSE, TRUE, TRUE, 16),
    (gen_random_uuid(), 'public_transit', 'Public Transit', 'train', '#84CC16', FALSE, TRUE, TRUE, 17),
    (gen_random_uuid(), 'rideshare', 'Rideshare', 'map-pin', '#84CC16', FALSE, FALSE, TRUE, 18),
    (gen_random_uuid(), 'healthcare', 'Healthcare', 'heart', '#EC4899', FALSE, TRUE, TRUE, 20),
    (gen_random_uuid(), 'pharmacy', 'Pharmacy', 'pill', '#EC4899', FALSE, TRUE, TRUE, 21),
    (gen_random_uuid(), 'insurance', 'Insurance', 'shield', '#8B5CF6', FALSE, TRUE, TRUE, 22),
    (gen_random_uuid(), 'clothing', 'Clothing', 'shirt', '#6366F1', FALSE, FALSE, TRUE, 25),
    (gen_random_uuid(), 'electronics', 'Electronics', 'smartphone', '#6366F1', FALSE, FALSE, TRUE, 26),
    (gen_random_uuid(), 'shopping', 'General Shopping', 'shopping-bag', '#6366F1', FALSE, FALSE, TRUE, 27),
    (gen_random_uuid(), 'entertainment', 'Entertainment', 'film', '#A855F7', FALSE, FALSE, TRUE, 30),
    (gen_random_uuid(), 'streaming', 'Streaming Services', 'tv', '#A855F7', FALSE, FALSE, TRUE, 31),
    (gen_random_uuid(), 'subscriptions', 'Subscriptions', 'repeat', '#A855F7', FALSE, FALSE, TRUE, 32),
    (gen_random_uuid(), 'fitness', 'Fitness', 'dumbbell', '#14B8A6', FALSE, FALSE, TRUE, 35),
    (gen_random_uuid(), 'personal_care', 'Personal Care', 'scissors', '#14B8A6', FALSE, FALSE, TRUE, 36),
    (gen_random_uuid(), 'education', 'Education', 'book', '#0EA5E9', FALSE, FALSE, TRUE, 40),
    (gen_random_uuid(), 'fees', 'Bank Fees', 'alert-circle', '#64748B', FALSE, FALSE, TRUE, 45),
    (gen_random_uuid(), 'transfers', 'Transfers', 'arrow-right-left', '#64748B', FALSE, FALSE, TRUE, 46),
    (gen_random_uuid(), 'other', 'Other', 'more-horizontal', '#64748B', FALSE, FALSE, TRUE, 99);

CREATE INDEX idx_categories_parent ON categories(parent_id);
CREATE INDEX idx_categories_income ON categories(is_income);
```

### 8. Transactions Table

```sql
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id),
    
    -- Plaid Identifiers
    plaid_transaction_id VARCHAR(255) UNIQUE,
    
    -- Transaction Details
    amount DECIMAL(12, 2) NOT NULL, -- Negative = debit, Positive = credit
    transaction_type VARCHAR(10) NOT NULL,
        -- ENUM: 'debit', 'credit'
    status VARCHAR(20) DEFAULT 'posted',
        -- ENUM: 'pending', 'posted', 'cancelled'
    
    -- Date/Time
    transaction_date DATE NOT NULL,
    authorized_date DATE,
    datetime_posted TIMESTAMPTZ,
    
    -- Merchant Info
    merchant_name VARCHAR(255),
    merchant_name_normalized VARCHAR(255),
    merchant_category_code VARCHAR(10),
    
    -- Location
    location_address VARCHAR(255),
    location_city VARCHAR(100),
    location_region VARCHAR(50),
    location_postal_code VARCHAR(20),
    location_country VARCHAR(2),
    location_lat DECIMAL(10, 7),
    location_lon DECIMAL(10, 7),
    
    -- Description
    description TEXT NOT NULL,
    original_description TEXT,
    
    -- Categorization
    category_confidence DECIMAL(3, 2), -- 0.00 to 1.00
    category_source VARCHAR(20) DEFAULT 'ml_model',
        -- ENUM: 'ml_model', 'rule_based', 'user_override', 'plaid'
    
    -- User Modifications
    user_notes TEXT,
    is_hidden BOOLEAN DEFAULT FALSE,
    is_duplicate BOOLEAN DEFAULT FALSE,
    
    -- Recurring
    is_recurring BOOLEAN DEFAULT FALSE,
    recurring_transaction_id UUID,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_transactions_user_date ON transactions(user_id, transaction_date DESC);
CREATE INDEX idx_transactions_account ON transactions(account_id);
CREATE INDEX idx_transactions_category ON transactions(category_id);
CREATE INDEX idx_transactions_merchant ON transactions(merchant_name_normalized);
CREATE INDEX idx_transactions_recurring ON transactions(is_recurring) WHERE is_recurring = TRUE;
CREATE INDEX idx_transactions_date ON transactions(transaction_date DESC);

-- Partial index for recent transactions (optimization)
CREATE INDEX idx_transactions_recent ON transactions(user_id, transaction_date DESC) 
    WHERE transaction_date > CURRENT_DATE - INTERVAL '90 days';
```

### 9. Transaction Tags Table (Many-to-Many)

```sql
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    color VARCHAR(7) DEFAULT '#6366F1',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(user_id, name)
);

CREATE TABLE transaction_tags (
    transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    PRIMARY KEY (transaction_id, tag_id)
);

CREATE INDEX idx_transaction_tags_tag ON transaction_tags(tag_id);
```

### 10. Recurring Transactions Table

```sql
CREATE TABLE recurring_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id),
    
    -- Pattern Info
    merchant_name VARCHAR(255) NOT NULL,
    merchant_pattern VARCHAR(255), -- Regex pattern for matching
    
    -- Frequency
    frequency VARCHAR(20) NOT NULL,
        -- ENUM: 'daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'annual', 'irregular'
    day_of_month INTEGER, -- For monthly
    day_of_week INTEGER, -- For weekly (0=Sunday)
    
    -- Amount
    average_amount DECIMAL(12, 2) NOT NULL,
    min_amount DECIMAL(12, 2),
    max_amount DECIMAL(12, 2),
    last_amount DECIMAL(12, 2),
    
    -- Schedule
    next_expected_date DATE,
    last_occurrence_date DATE,
    
    -- Statistics
    occurrence_count INTEGER DEFAULT 0,
    confidence_score DECIMAL(3, 2), -- 0.00 to 1.00
    
    -- Type
    is_income BOOLEAN DEFAULT FALSE,
    is_subscription BOOLEAN DEFAULT FALSE,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Timestamps
    first_seen_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_recurring_user ON recurring_transactions(user_id);
CREATE INDEX idx_recurring_active ON recurring_transactions(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_recurring_next_date ON recurring_transactions(next_expected_date);
```

### 11. Budgets Table

```sql
CREATE TABLE budgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Budget Info
    name VARCHAR(100) NOT NULL,
    description TEXT,
    
    -- Type & Period
    budget_type VARCHAR(20) NOT NULL DEFAULT 'category',
        -- ENUM: 'category', 'envelope', 'goal', 'zero_based'
    period VARCHAR(20) NOT NULL DEFAULT 'monthly',
        -- ENUM: 'weekly', 'biweekly', 'monthly', 'quarterly', 'annual'
    
    -- Amount
    total_amount DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    
    -- Rollover
    rollover_type VARCHAR(20) DEFAULT 'none',
        -- ENUM: 'none', 'positive', 'full'
    rollover_amount DECIMAL(12, 2) DEFAULT 0,
    rollover_cap DECIMAL(12, 2), -- Maximum rollover allowed
    
    -- Schedule
    start_date DATE NOT NULL,
    end_date DATE, -- NULL for ongoing budgets
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_budgets_user ON budgets(user_id);
CREATE INDEX idx_budgets_active ON budgets(is_active) WHERE is_active = TRUE;
```

### 12. Budget Categories Table

```sql
CREATE TABLE budget_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    budget_id UUID NOT NULL REFERENCES budgets(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id),
    
    -- Allocation
    allocated_amount DECIMAL(12, 2) NOT NULL,
    
    -- Alert Thresholds
    alert_threshold_50 BOOLEAN DEFAULT FALSE,
    alert_threshold_75 BOOLEAN DEFAULT TRUE,
    alert_threshold_90 BOOLEAN DEFAULT TRUE,
    alert_threshold_100 BOOLEAN DEFAULT TRUE,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(budget_id, category_id)
);

CREATE INDEX idx_budget_categories_budget ON budget_categories(budget_id);
```

### 13. Budget Periods Table

```sql
CREATE TABLE budget_periods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    budget_id UUID NOT NULL REFERENCES budgets(id) ON DELETE CASCADE,
    
    -- Period Range
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    
    -- Totals
    total_budgeted DECIMAL(12, 2) NOT NULL,
    total_spent DECIMAL(12, 2) DEFAULT 0,
    rollover_in DECIMAL(12, 2) DEFAULT 0, -- Rollover from previous period
    rollover_out DECIMAL(12, 2) DEFAULT 0, -- Rollover to next period
    
    -- Calculated Fields (denormalized for performance)
    remaining DECIMAL(12, 2) GENERATED ALWAYS AS (total_budgeted + rollover_in - total_spent) STORED,
    percentage_used DECIMAL(5, 2) GENERATED ALWAYS AS (
        CASE WHEN total_budgeted + rollover_in > 0 
        THEN (total_spent / (total_budgeted + rollover_in)) * 100 
        ELSE 0 END
    ) STORED,
    
    -- Status
    is_current BOOLEAN DEFAULT FALSE,
    is_closed BOOLEAN DEFAULT FALSE,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(budget_id, period_start)
);

CREATE INDEX idx_budget_periods_current ON budget_periods(is_current) WHERE is_current = TRUE;
CREATE INDEX idx_budget_periods_budget ON budget_periods(budget_id);
```

### 14. Goals Table

```sql
CREATE TABLE goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    linked_account_id UUID REFERENCES accounts(id),
    linked_budget_id UUID REFERENCES budgets(id),
    
    -- Goal Info
    name VARCHAR(100) NOT NULL,
    description TEXT,
    goal_type VARCHAR(20) NOT NULL,
        -- ENUM: 'savings', 'debt_payoff', 'emergency_fund', 'purchase', 
        --       'income', 'net_worth', 'custom'
    
    -- Amounts
    target_amount DECIMAL(12, 2) NOT NULL,
    current_amount DECIMAL(12, 2) DEFAULT 0,
    start_amount DECIMAL(12, 2) DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'USD',
    
    -- Schedule
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    target_date DATE,
    
    -- Priority
    priority VARCHAR(10) DEFAULT 'medium',
        -- ENUM: 'low', 'medium', 'high', 'critical'
    
    -- Status
    status VARCHAR(20) DEFAULT 'active',
        -- ENUM: 'active', 'paused', 'completed', 'abandoned'
    completed_at TIMESTAMPTZ,
    
    -- Display
    icon VARCHAR(50) DEFAULT 'target',
    color VARCHAR(7) DEFAULT '#6366F1',
    is_pinned BOOLEAN DEFAULT FALSE,
    
    -- Auto-contribution
    auto_contribute BOOLEAN DEFAULT FALSE,
    auto_contribute_amount DECIMAL(12, 2),
    auto_contribute_frequency VARCHAR(20),
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_goals_user ON goals(user_id);
CREATE INDEX idx_goals_status ON goals(status);
CREATE INDEX idx_goals_active ON goals(user_id, status) WHERE status = 'active';
```

### 15. Goal Milestones Table

```sql
CREATE TABLE goal_milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id UUID NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
    
    -- Milestone Info
    name VARCHAR(100) NOT NULL,
    target_amount DECIMAL(12, 2) NOT NULL,
    target_percentage DECIMAL(5, 2) NOT NULL, -- e.g., 25.00 for 25%
    
    -- Status
    achieved BOOLEAN DEFAULT FALSE,
    achieved_at TIMESTAMPTZ,
    notification_sent BOOLEAN DEFAULT FALSE,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_milestones_goal ON goal_milestones(goal_id);
```

### 16. Goal Contributions Table

```sql
CREATE TABLE goal_contributions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id UUID NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
    transaction_id UUID REFERENCES transactions(id),
    
    -- Contribution Details
    amount DECIMAL(12, 2) NOT NULL,
    contribution_type VARCHAR(20) NOT NULL,
        -- ENUM: 'manual', 'automatic', 'transaction', 'interest', 'adjustment'
    
    -- Notes
    notes TEXT,
    
    -- Timestamps
    contributed_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_contributions_goal ON goal_contributions(goal_id);
CREATE INDEX idx_contributions_date ON goal_contributions(contributed_at DESC);
```

### 17. Alerts Table

```sql
CREATE TABLE alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Source References
    budget_id UUID REFERENCES budgets(id) ON DELETE CASCADE,
    goal_id UUID REFERENCES goals(id) ON DELETE CASCADE,
    transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE,
    
    -- Alert Info
    alert_type VARCHAR(50) NOT NULL,
        -- ENUM: 'budget_threshold', 'budget_exceeded', 'goal_milestone', 
        --       'goal_at_risk', 'unusual_spending', 'low_balance', 
        --       'income_received', 'cashflow_warning', 'agent_insight',
        --       'security', 'subscription_due', 'bill_reminder'
    severity VARCHAR(20) NOT NULL,
        -- ENUM: 'info', 'warning', 'urgent', 'critical'
    
    -- Content
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    
    -- Action
    action_type VARCHAR(50),
    action_data JSONB,
    
    -- Status
    is_read BOOLEAN DEFAULT FALSE,
    is_dismissed BOOLEAN DEFAULT FALSE,
    is_actioned BOOLEAN DEFAULT FALSE,
    
    -- Delivery
    push_sent BOOLEAN DEFAULT FALSE,
    push_sent_at TIMESTAMPTZ,
    email_sent BOOLEAN DEFAULT FALSE,
    email_sent_at TIMESTAMPTZ,
    
    -- Timestamps
    triggered_at TIMESTAMPTZ DEFAULT NOW(),
    read_at TIMESTAMPTZ,
    dismissed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_alerts_user ON alerts(user_id);
CREATE INDEX idx_alerts_unread ON alerts(user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX idx_alerts_type ON alerts(alert_type);
CREATE INDEX idx_alerts_triggered ON alerts(triggered_at DESC);
```

### 18. Income Forecasts Table

```sql
CREATE TABLE income_forecasts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Forecast Period
    forecast_date DATE NOT NULL,
    period_type VARCHAR(10) NOT NULL,
        -- ENUM: 'daily', 'weekly', 'monthly'
    
    -- Predictions
    predicted_amount DECIMAL(12, 2) NOT NULL,
    confidence_lower DECIMAL(12, 2) NOT NULL, -- Lower bound (e.g., 10th percentile)
    confidence_upper DECIMAL(12, 2) NOT NULL, -- Upper bound (e.g., 90th percentile)
    confidence_level DECIMAL(3, 2) DEFAULT 0.80, -- e.g., 0.80 for 80% CI
    
    -- Breakdown by source (JSONB for flexibility)
    source_breakdown JSONB,
    -- Example: {"salary": 3000, "gig": 500, "other": 200}
    
    -- Model Info
    model_version VARCHAR(20) NOT NULL,
    features_used JSONB,
    
    -- Actual (filled after the fact)
    actual_amount DECIMAL(12, 2),
    prediction_error DECIMAL(12, 2),
    
    -- Timestamps
    generated_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_forecasts_user_date ON income_forecasts(user_id, forecast_date);
CREATE INDEX idx_forecasts_period ON income_forecasts(forecast_date, period_type);
```

### 19. Behavioral Features Table

```sql
CREATE TABLE behavioral_features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Feature Timestamp
    computed_at TIMESTAMPTZ NOT NULL,
    feature_window VARCHAR(20) NOT NULL,
        -- ENUM: '7d', '14d', '30d', '90d'
    
    -- Spending Patterns
    avg_daily_spend DECIMAL(10, 2),
    avg_weekly_spend DECIMAL(10, 2),
    avg_monthly_spend DECIMAL(10, 2),
    spend_volatility DECIMAL(5, 2), -- Standard deviation / mean
    
    -- Income Patterns
    avg_monthly_income DECIMAL(12, 2),
    income_volatility DECIMAL(5, 2),
    income_frequency VARCHAR(20),
    days_since_last_income INTEGER,
    
    -- Category Patterns (JSONB for flexibility)
    category_spend_ratios JSONB,
    -- Example: {"groceries": 0.15, "restaurants": 0.08, "entertainment": 0.05}
    
    top_merchants JSONB,
    -- Example: [{"name": "Amazon", "count": 12, "total": 450.00}, ...]
    
    -- Temporal Patterns
    weekend_spend_ratio DECIMAL(3, 2), -- Weekend spend / Total spend
    night_spend_ratio DECIMAL(3, 2), -- Night (10pm-6am) transactions ratio
    
    -- Transaction Patterns
    avg_transaction_amount DECIMAL(10, 2),
    transaction_count INTEGER,
    avg_transactions_per_day DECIMAL(5, 2),
    
    -- Savings Behavior
    savings_rate DECIMAL(5, 2), -- (Income - Spend) / Income
    has_emergency_fund BOOLEAN,
    
    -- Risk Indicators
    overdraft_count INTEGER DEFAULT 0,
    low_balance_days INTEGER DEFAULT 0,
    late_payment_count INTEGER DEFAULT 0,
    
    -- Clustering
    user_cluster VARCHAR(50),
    cluster_confidence DECIMAL(3, 2),
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(user_id, computed_at, feature_window)
);

CREATE INDEX idx_behavioral_user ON behavioral_features(user_id);
CREATE INDEX idx_behavioral_computed ON behavioral_features(computed_at DESC);
```

### 20. Conversations Table

```sql
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Conversation Info
    title VARCHAR(255),
    context_type VARCHAR(50),
        -- ENUM: 'general', 'budget_help', 'goal_planning', 'cashflow_concern',
        --       'spending_review', 'support', 'onboarding'
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Timestamps
    started_at TIMESTAMPTZ DEFAULT NOW(),
    last_message_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_conversations_user ON conversations(user_id);
CREATE INDEX idx_conversations_active ON conversations(user_id, is_active) WHERE is_active = TRUE;
```

### 21. Messages Table

```sql
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    
    -- Message Content
    role VARCHAR(20) NOT NULL,
        -- ENUM: 'user', 'assistant', 'system', 'tool'
    content TEXT NOT NULL,
    
    -- Tool Calls (for assistant messages)
    tool_calls JSONB,
    tool_call_id VARCHAR(100), -- For tool response messages
    
    -- Context Used
    context_summary JSONB, -- Summary of context provided to LLM
    
    -- Sentiment (for user messages)
    sentiment_score DECIMAL(3, 2), -- -1.00 to 1.00
    sentiment_label VARCHAR(20),
    
    -- Model Info (for assistant messages)
    model_used VARCHAR(50),
    tokens_used INTEGER,
    latency_ms INTEGER,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_created ON messages(created_at DESC);
```

### 22. Distress Logs Table (Encrypted & Sensitive)

```sql
CREATE TABLE distress_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message_id UUID REFERENCES messages(id),
    
    -- Detection Info
    detection_source VARCHAR(30) NOT NULL,
        -- ENUM: 'chat_sentiment', 'behavior_pattern', 'explicit_mention', 'manual_flag'
    
    -- Severity Assessment
    severity_level VARCHAR(20) NOT NULL,
        -- ENUM: 'low', 'moderate', 'high', 'critical'
    confidence_score DECIMAL(3, 2),
    
    -- Indicators (encrypted JSON)
    indicators_encrypted TEXT NOT NULL, -- AES-256 encrypted JSON
    -- Contains: detected phrases, patterns, context
    
    -- Response Taken
    response_type VARCHAR(30) NOT NULL,
        -- ENUM: 'empathetic_message', 'resource_provided', 'escalated', 'no_action'
    response_details_encrypted TEXT, -- Encrypted
    
    -- Escalation
    escalated BOOLEAN DEFAULT FALSE,
    escalated_to VARCHAR(50),
    escalation_acknowledged BOOLEAN DEFAULT FALSE,
    
    -- Outcome
    user_feedback VARCHAR(20),
        -- ENUM: 'helpful', 'not_helpful', 'no_feedback'
    
    -- Audit
    reviewed_by VARCHAR(255), -- Admin who reviewed (if any)
    reviewed_at TIMESTAMPTZ,
    review_notes_encrypted TEXT,
    
    -- Timestamps
    detected_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Minimal indexing for privacy
CREATE INDEX idx_distress_user ON distress_logs(user_id);
CREATE INDEX idx_distress_severity ON distress_logs(severity_level) WHERE severity_level IN ('high', 'critical');
```

### 23. Agent Memory Table

```sql
CREATE TABLE agent_memory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Memory Type
    memory_type VARCHAR(30) NOT NULL,
        -- ENUM: 'conversation', 'insight', 'user_preference', 'financial_summary',
        --       'action_outcome', 'pattern_learned'
    
    -- Content
    content TEXT NOT NULL,
    content_summary VARCHAR(500), -- Short summary for quick retrieval
    
    -- Source Reference
    source_type VARCHAR(30),
    source_id UUID,
    
    -- Importance & Relevance
    importance_score DECIMAL(3, 2) DEFAULT 0.50, -- 0.00 to 1.00
    relevance_decay_rate DECIMAL(5, 4) DEFAULT 0.0001, -- Daily decay
    
    -- Metadata
    metadata JSONB,
    tags TEXT[], -- Array of tags for filtering
    
    -- Expiration
    expires_at TIMESTAMPTZ,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_accessed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_memory_user ON agent_memory(user_id);
CREATE INDEX idx_memory_type ON agent_memory(memory_type);
CREATE INDEX idx_memory_importance ON agent_memory(importance_score DESC);
CREATE INDEX idx_memory_tags ON agent_memory USING GIN(tags);
```

### 24. Agent Memory Embeddings Table (Vector Store Reference)

```sql
-- This table stores references to vectors in Qdrant/Pinecone
CREATE TABLE agent_memory_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    memory_id UUID NOT NULL REFERENCES agent_memory(id) ON DELETE CASCADE,
    
    -- Vector Store Reference
    vector_store VARCHAR(20) NOT NULL, -- 'qdrant' or 'pinecone'
    collection_name VARCHAR(100) NOT NULL,
    vector_id VARCHAR(255) NOT NULL, -- ID in the vector store
    
    -- Embedding Info
    embedding_model VARCHAR(50) NOT NULL,
    embedding_dimensions INTEGER NOT NULL,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(memory_id)
);

CREATE INDEX idx_embeddings_vector_id ON agent_memory_embeddings(vector_id);
```

### 25. Agent Actions Log Table

```sql
CREATE TABLE agent_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Trigger
    trigger_type VARCHAR(30) NOT NULL,
        -- ENUM: 'scheduled', 'event', 'user_request', 'threshold'
    trigger_event VARCHAR(100),
    
    -- Planning
    context_summary JSONB, -- Summary of context used
    analysis_results JSONB, -- Results from ML models
    reasoning TEXT, -- LLM's reasoning
    
    -- Action
    action_type VARCHAR(50) NOT NULL,
        -- ENUM: 'send_notification', 'update_insight', 'suggest_budget_change',
        --       'trigger_alert', 'update_goal', 'provide_recommendation',
        --       'initiate_distress_protocol', 'no_action'
    action_details JSONB,
    
    -- Outcome
    action_executed BOOLEAN DEFAULT FALSE,
    execution_result VARCHAR(20),
        -- ENUM: 'success', 'partial', 'failed', 'skipped'
    error_message TEXT,
    
    -- User Response
    user_engaged BOOLEAN,
    user_feedback VARCHAR(20),
    
    -- Performance
    total_latency_ms INTEGER,
    llm_latency_ms INTEGER,
    ml_latency_ms INTEGER,
    
    -- Timestamps
    triggered_at TIMESTAMPTZ DEFAULT NOW(),
    executed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_actions_user ON agent_actions(user_id);
CREATE INDEX idx_actions_triggered ON agent_actions(triggered_at DESC);
CREATE INDEX idx_actions_type ON agent_actions(action_type);
```

---

## Database Migrations

### Initial Migration Script

```sql
-- migrations/001_initial_schema.sql

BEGIN;

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create all tables (in order of dependencies)
-- [Tables defined above go here]

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables with updated_at
DO $$
DECLARE
    t text;
BEGIN
    FOR t IN 
        SELECT table_name 
        FROM information_schema.columns 
        WHERE column_name = 'updated_at' 
        AND table_schema = 'public'
    LOOP
        EXECUTE format('
            CREATE TRIGGER update_%I_updated_at
            BEFORE UPDATE ON %I
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at_column();
        ', t, t);
    END LOOP;
END;
$$ LANGUAGE plpgsql;

COMMIT;
```

---

## Data Retention Policies

| Table | Retention Period | Archive Strategy |
|-------|-----------------|------------------|
| transactions | Indefinite | Compress after 2 years |
| balance_history | 2 years | Auto-delete via TimescaleDB |
| messages | 1 year | Archive to S3 |
| alerts | 6 months | Archive to S3 |
| income_forecasts | 1 year | Delete |
| behavioral_features | 90 days | Delete |
| agent_actions | 6 months | Archive to S3 |
| distress_logs | 7 years (compliance) | Encrypted archive |

---

*Next: [05-API-SPECIFICATION.md](./05-API-SPECIFICATION.md)*
