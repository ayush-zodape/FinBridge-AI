# FinBridge AI - API Specification

## API Overview

Base URL: `https://api.finbridge.ai/v1`

All APIs use JSON for request/response bodies and follow RESTful conventions.

### Authentication

All endpoints (except auth) require a valid JWT token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### Common Response Format

```json
{
  "success": true,
  "data": { },
  "meta": {
    "request_id": "req_abc123",
    "timestamp": "2025-11-27T10:30:00Z"
  }
}
```

### Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request parameters",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ]
  },
  "meta": {
    "request_id": "req_abc123",
    "timestamp": "2025-11-27T10:30:00Z"
  }
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| VALIDATION_ERROR | 400 | Invalid request parameters |
| UNAUTHORIZED | 401 | Missing or invalid authentication |
| FORBIDDEN | 403 | Insufficient permissions |
| NOT_FOUND | 404 | Resource not found |
| CONFLICT | 409 | Resource conflict |
| RATE_LIMITED | 429 | Too many requests |
| INTERNAL_ERROR | 500 | Server error |
| SERVICE_UNAVAILABLE | 503 | Service temporarily unavailable |

---

## 1. Authentication APIs

### POST /auth/register

Create a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecureP@ss123",
  "first_name": "John",
  "last_name": "Doe",
  "phone_number": "+1234567890",
  "income_type": "gig_worker",
  "terms_accepted": true
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_abc123",
      "email": "user@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "email_verified": false,
      "created_at": "2025-11-27T10:30:00Z"
    },
    "tokens": {
      "access_token": "eyJhbGciOiJSUzI1NiIs...",
      "refresh_token": "rt_xyz789...",
      "expires_in": 900,
      "token_type": "Bearer"
    }
  }
}
```

**Errors:**
- `VALIDATION_ERROR`: Invalid input data
- `CONFLICT`: Email already registered

---

### POST /auth/login

Authenticate user and get tokens.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecureP@ss123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_abc123",
      "email": "user@example.com",
      "first_name": "John",
      "last_name": "Doe"
    },
    "tokens": {
      "access_token": "eyJhbGciOiJSUzI1NiIs...",
      "refresh_token": "rt_xyz789...",
      "expires_in": 900,
      "token_type": "Bearer"
    }
  }
}
```

**Errors:**
- `UNAUTHORIZED`: Invalid credentials
- `FORBIDDEN`: Account suspended

---

### POST /auth/refresh

Refresh access token using refresh token.

**Request:**
```json
{
  "refresh_token": "rt_xyz789..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJSUzI1NiIs...",
    "refresh_token": "rt_new123...",
    "expires_in": 900,
    "token_type": "Bearer"
  }
}
```

**Errors:**
- `UNAUTHORIZED`: Invalid or expired refresh token

---

### POST /auth/logout

Invalidate current session.

**Request:**
```json
{
  "refresh_token": "rt_xyz789..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "Successfully logged out"
  }
}
```

---

### POST /auth/password/reset-request

Request password reset email.

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "If an account exists, a reset email has been sent"
  }
}
```

---

### POST /auth/password/reset

Reset password with token.

**Request:**
```json
{
  "token": "reset_token_abc123",
  "new_password": "NewSecureP@ss456"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "Password successfully reset"
  }
}
```

---

## 2. User APIs

### GET /users/me

Get current user profile.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "usr_abc123",
    "email": "user@example.com",
    "email_verified": true,
    "phone_number": "+1234567890",
    "phone_verified": false,
    "first_name": "John",
    "last_name": "Doe",
    "date_of_birth": "1990-05-15",
    "avatar_url": "https://cdn.finbridge.ai/avatars/usr_abc123.jpg",
    "income_type": "gig_worker",
    "estimated_monthly_income": 3500.00,
    "risk_tolerance": "moderate",
    "onboarding_completed": true,
    "created_at": "2025-11-27T10:30:00Z",
    "updated_at": "2025-11-27T12:00:00Z"
  }
}
```

---

### PUT /users/me

Update user profile.

**Request:**
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "date_of_birth": "1990-05-15",
  "income_type": "freelancer",
  "estimated_monthly_income": 4000.00,
  "risk_tolerance": "moderate"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "usr_abc123",
    "first_name": "John",
    "last_name": "Doe",
    "income_type": "freelancer",
    "estimated_monthly_income": 4000.00,
    "updated_at": "2025-11-27T14:00:00Z"
  }
}
```

---

### GET /users/me/preferences

Get user preferences.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "currency": "USD",
    "locale": "en-US",
    "timezone": "America/New_York",
    "dark_mode": false,
    "compact_view": false,
    "weekly_summary_enabled": true,
    "ai_coaching_enabled": true,
    "proactive_alerts_enabled": true,
    "data_sharing_analytics": false
  }
}
```

---

### PUT /users/me/preferences

Update user preferences.

**Request:**
```json
{
  "currency": "USD",
  "timezone": "America/Los_Angeles",
  "dark_mode": true,
  "ai_coaching_enabled": true
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "currency": "USD",
    "timezone": "America/Los_Angeles",
    "dark_mode": true,
    "ai_coaching_enabled": true,
    "updated_at": "2025-11-27T14:00:00Z"
  }
}
```

---

### GET /users/me/notifications

Get notification settings.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "push_enabled": true,
    "email_enabled": true,
    "sms_enabled": false,
    "transaction_alerts": true,
    "budget_alerts": true,
    "goal_progress": true,
    "weekly_summary": true,
    "agent_insights": true,
    "security_alerts": true,
    "marketing": false,
    "quiet_hours_enabled": true,
    "quiet_hours_start": "22:00",
    "quiet_hours_end": "08:00"
  }
}
```

---

### PUT /users/me/notifications

Update notification settings.

**Request:**
```json
{
  "push_enabled": true,
  "budget_alerts": true,
  "quiet_hours_enabled": true,
  "quiet_hours_start": "23:00",
  "quiet_hours_end": "07:00"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "push_enabled": true,
    "budget_alerts": true,
    "quiet_hours_enabled": true,
    "quiet_hours_start": "23:00",
    "quiet_hours_end": "07:00",
    "updated_at": "2025-11-27T14:00:00Z"
  }
}
```

---

## 3. Account APIs

### POST /accounts/link/create-token

Create Plaid link token.

**Request:**
```json
{
  "products": ["transactions", "auth"]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "link_token": "link-sandbox-abc123...",
    "expiration": "2025-11-27T11:30:00Z"
  }
}
```

---

### POST /accounts/link/exchange

Exchange public token after Plaid Link completion.

**Request:**
```json
{
  "public_token": "public-sandbox-xyz789..."
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "item_id": "item_abc123",
    "institution": {
      "id": "ins_109508",
      "name": "Chase"
    },
    "accounts": [
      {
        "id": "acc_def456",
        "name": "Chase Checking",
        "type": "checking",
        "subtype": "standard",
        "mask": "1234",
        "current_balance": 2450.50,
        "available_balance": 2400.00,
        "currency": "USD"
      },
      {
        "id": "acc_ghi789",
        "name": "Chase Savings",
        "type": "savings",
        "subtype": "standard",
        "mask": "5678",
        "current_balance": 5000.00,
        "available_balance": 5000.00,
        "currency": "USD"
      }
    ]
  }
}
```

---

### GET /accounts

List all accounts.

**Query Parameters:**
- `type` (optional): Filter by account type
- `is_active` (optional): Filter by active status

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "accounts": [
      {
        "id": "acc_def456",
        "name": "Chase Checking",
        "official_name": "CHASE TOTAL CHECKING",
        "institution_name": "Chase",
        "type": "checking",
        "subtype": "standard",
        "mask": "1234",
        "current_balance": 2450.50,
        "available_balance": 2400.00,
        "currency": "USD",
        "is_active": true,
        "last_synced_at": "2025-11-27T10:00:00Z"
      }
    ],
    "summary": {
      "total_balance": 7450.50,
      "total_available": 7400.00,
      "by_type": {
        "checking": 2450.50,
        "savings": 5000.00
      }
    }
  }
}
```

---

### GET /accounts/{account_id}

Get account details.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "acc_def456",
    "name": "Chase Checking",
    "official_name": "CHASE TOTAL CHECKING",
    "institution_name": "Chase",
    "type": "checking",
    "subtype": "standard",
    "mask": "1234",
    "current_balance": 2450.50,
    "available_balance": 2400.00,
    "credit_limit": null,
    "currency": "USD",
    "is_active": true,
    "is_hidden": false,
    "color": "#1E40AF",
    "icon": "building-bank",
    "last_synced_at": "2025-11-27T10:00:00Z",
    "created_at": "2025-10-15T08:00:00Z"
  }
}
```

---

### PUT /accounts/{account_id}

Update account settings.

**Request:**
```json
{
  "name": "Primary Checking",
  "color": "#059669",
  "is_hidden": false
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "acc_def456",
    "name": "Primary Checking",
    "color": "#059669",
    "is_hidden": false,
    "updated_at": "2025-11-27T14:00:00Z"
  }
}
```

---

### DELETE /accounts/{account_id}

Remove account (and associated Plaid item if last account).

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "Account successfully removed"
  }
}
```

---

### POST /accounts/{account_id}/sync

Manually trigger account sync.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "sync_started": true,
    "estimated_completion": "2025-11-27T14:01:00Z"
  }
}
```

---

## 4. Transaction APIs

### GET /transactions

List transactions with filtering and pagination.

**Query Parameters:**
- `account_id` (optional): Filter by account
- `category_id` (optional): Filter by category
- `start_date` (optional): Start date (YYYY-MM-DD)
- `end_date` (optional): End date (YYYY-MM-DD)
- `min_amount` (optional): Minimum amount
- `max_amount` (optional): Maximum amount
- `search` (optional): Search in merchant/description
- `is_recurring` (optional): Filter recurring transactions
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 50, max: 200)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": "txn_abc123",
        "account_id": "acc_def456",
        "amount": -45.99,
        "transaction_type": "debit",
        "status": "posted",
        "transaction_date": "2025-11-27",
        "merchant_name": "Uber Eats",
        "merchant_name_normalized": "uber eats",
        "description": "UBER EATS PENDING",
        "category": {
          "id": "cat_food",
          "name": "food_delivery",
          "display_name": "Food Delivery",
          "icon": "truck",
          "color": "#EAB308"
        },
        "category_confidence": 0.94,
        "location": {
          "city": "San Francisco",
          "region": "CA",
          "country": "US"
        },
        "is_recurring": false,
        "tags": ["dining", "delivery"],
        "user_notes": null,
        "created_at": "2025-11-27T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total_items": 342,
      "total_pages": 7,
      "has_next": true,
      "has_prev": false
    },
    "summary": {
      "total_income": 3500.00,
      "total_expenses": 1250.75,
      "net": 2249.25,
      "transaction_count": 45
    }
  }
}
```

---

### GET /transactions/{transaction_id}

Get transaction details.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "txn_abc123",
    "account_id": "acc_def456",
    "account_name": "Chase Checking",
    "amount": -45.99,
    "transaction_type": "debit",
    "status": "posted",
    "transaction_date": "2025-11-27",
    "authorized_date": "2025-11-26",
    "datetime_posted": "2025-11-27T08:30:00Z",
    "merchant_name": "Uber Eats",
    "merchant_name_normalized": "uber eats",
    "merchant_category_code": "5812",
    "description": "UBER EATS PENDING",
    "original_description": "UBER   *EATS PENDING",
    "category": {
      "id": "cat_food",
      "name": "food_delivery",
      "display_name": "Food Delivery",
      "icon": "truck",
      "color": "#EAB308"
    },
    "category_confidence": 0.94,
    "category_source": "ml_model",
    "location": {
      "address": null,
      "city": "San Francisco",
      "region": "CA",
      "postal_code": "94105",
      "country": "US",
      "lat": 37.7749,
      "lon": -122.4194
    },
    "is_recurring": false,
    "recurring_transaction_id": null,
    "tags": [
      {
        "id": "tag_123",
        "name": "dining",
        "color": "#F59E0B"
      }
    ],
    "user_notes": null,
    "is_hidden": false,
    "created_at": "2025-11-27T10:30:00Z",
    "updated_at": "2025-11-27T10:30:00Z"
  }
}
```

---

### PUT /transactions/{transaction_id}

Update transaction (category, notes, tags).

**Request:**
```json
{
  "category_id": "cat_entertainment",
  "user_notes": "Birthday dinner with friends",
  "tags": ["personal", "special-occasion"]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "txn_abc123",
    "category": {
      "id": "cat_entertainment",
      "name": "entertainment",
      "display_name": "Entertainment"
    },
    "category_source": "user_override",
    "user_notes": "Birthday dinner with friends",
    "tags": ["personal", "special-occasion"],
    "updated_at": "2025-11-27T14:00:00Z"
  }
}
```

---

### POST /transactions/{transaction_id}/split

Split a transaction into multiple categories.

**Request:**
```json
{
  "splits": [
    {
      "category_id": "cat_groceries",
      "amount": 30.00,
      "notes": "Groceries portion"
    },
    {
      "category_id": "cat_household",
      "amount": 15.99,
      "notes": "Cleaning supplies"
    }
  ]
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "original_transaction_id": "txn_abc123",
    "splits": [
      {
        "id": "txn_split_1",
        "category_id": "cat_groceries",
        "amount": -30.00,
        "notes": "Groceries portion"
      },
      {
        "id": "txn_split_2",
        "category_id": "cat_household",
        "amount": -15.99,
        "notes": "Cleaning supplies"
      }
    ]
  }
}
```

---

### GET /transactions/recurring

List detected recurring transactions.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "recurring": [
      {
        "id": "rec_abc123",
        "merchant_name": "Netflix",
        "category": {
          "id": "cat_streaming",
          "name": "streaming",
          "display_name": "Streaming Services"
        },
        "frequency": "monthly",
        "average_amount": 15.99,
        "last_amount": 15.99,
        "next_expected_date": "2025-12-15",
        "last_occurrence_date": "2025-11-15",
        "occurrence_count": 8,
        "confidence_score": 0.98,
        "is_income": false,
        "is_subscription": true,
        "is_active": true
      },
      {
        "id": "rec_def456",
        "merchant_name": "Uber",
        "category": {
          "id": "cat_gig_income",
          "name": "gig_income",
          "display_name": "Gig Income"
        },
        "frequency": "weekly",
        "average_amount": 450.00,
        "last_amount": 475.50,
        "next_expected_date": "2025-12-04",
        "last_occurrence_date": "2025-11-27",
        "occurrence_count": 24,
        "confidence_score": 0.85,
        "is_income": true,
        "is_subscription": false,
        "is_active": true
      }
    ],
    "summary": {
      "total_monthly_subscriptions": 89.96,
      "total_monthly_income_recurring": 1800.00
    }
  }
}
```

---

### GET /categories

List all categories.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "id": "cat_salary",
        "name": "salary",
        "display_name": "Salary",
        "parent_id": null,
        "icon": "briefcase",
        "color": "#22C55E",
        "is_income": true,
        "is_essential": false,
        "is_system": true
      },
      {
        "id": "cat_groceries",
        "name": "groceries",
        "display_name": "Groceries",
        "parent_id": null,
        "icon": "shopping-cart",
        "color": "#F59E0B",
        "is_income": false,
        "is_essential": true,
        "is_system": true
      }
    ]
  }
}
```

---

## 5. Budget APIs

### GET /budgets

List all budgets.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "budgets": [
      {
        "id": "bud_abc123",
        "name": "Monthly Budget",
        "budget_type": "category",
        "period": "monthly",
        "total_amount": 3000.00,
        "currency": "USD",
        "current_period": {
          "period_start": "2025-11-01",
          "period_end": "2025-11-30",
          "total_budgeted": 3000.00,
          "total_spent": 1850.45,
          "remaining": 1149.55,
          "percentage_used": 61.68,
          "days_remaining": 3,
          "daily_allowance": 383.18,
          "is_on_track": true
        },
        "categories": [
          {
            "category_id": "cat_groceries",
            "category_name": "Groceries",
            "allocated_amount": 400.00,
            "spent_amount": 325.50,
            "remaining": 74.50,
            "percentage_used": 81.38
          }
        ],
        "is_active": true
      }
    ]
  }
}
```

---

### POST /budgets

Create a new budget.

**Request:**
```json
{
  "name": "Monthly Budget",
  "budget_type": "category",
  "period": "monthly",
  "total_amount": 3000.00,
  "rollover_type": "positive",
  "start_date": "2025-12-01",
  "categories": [
    {
      "category_id": "cat_groceries",
      "allocated_amount": 400.00
    },
    {
      "category_id": "cat_restaurants",
      "allocated_amount": 200.00
    },
    {
      "category_id": "cat_transportation",
      "allocated_amount": 150.00
    }
  ]
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "bud_abc123",
    "name": "Monthly Budget",
    "budget_type": "category",
    "period": "monthly",
    "total_amount": 3000.00,
    "start_date": "2025-12-01",
    "categories": [
      {
        "id": "bc_123",
        "category_id": "cat_groceries",
        "allocated_amount": 400.00
      }
    ],
    "created_at": "2025-11-27T14:00:00Z"
  }
}
```

---

### GET /budgets/{budget_id}

Get budget details.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "bud_abc123",
    "name": "Monthly Budget",
    "budget_type": "category",
    "period": "monthly",
    "total_amount": 3000.00,
    "rollover_type": "positive",
    "rollover_amount": 150.00,
    "start_date": "2025-11-01",
    "is_active": true,
    "current_period": {
      "id": "bp_abc123",
      "period_start": "2025-11-01",
      "period_end": "2025-11-30",
      "total_budgeted": 3000.00,
      "rollover_in": 150.00,
      "total_spent": 1850.45,
      "remaining": 1299.55,
      "percentage_used": 58.73,
      "days_in_period": 30,
      "days_elapsed": 27,
      "days_remaining": 3,
      "daily_allowance": 433.18,
      "projected_spend": 2055.06,
      "is_on_track": true
    },
    "categories": [
      {
        "id": "bc_123",
        "category_id": "cat_groceries",
        "category_name": "Groceries",
        "category_icon": "shopping-cart",
        "category_color": "#F59E0B",
        "allocated_amount": 400.00,
        "spent_amount": 325.50,
        "remaining": 74.50,
        "percentage_used": 81.38,
        "transactions_count": 12,
        "alert_threshold_reached": "75"
      }
    ],
    "history": [
      {
        "period_start": "2025-10-01",
        "period_end": "2025-10-31",
        "total_budgeted": 3000.00,
        "total_spent": 2850.00,
        "percentage_used": 95.00
      }
    ]
  }
}
```

---

### PUT /budgets/{budget_id}

Update budget.

**Request:**
```json
{
  "name": "Monthly Budget - Updated",
  "total_amount": 3200.00,
  "categories": [
    {
      "category_id": "cat_groceries",
      "allocated_amount": 450.00
    }
  ]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "bud_abc123",
    "name": "Monthly Budget - Updated",
    "total_amount": 3200.00,
    "updated_at": "2025-11-27T14:00:00Z"
  }
}
```

---

### DELETE /budgets/{budget_id}

Delete budget.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "Budget successfully deleted"
  }
}
```

---

## 6. Goal APIs

### GET /goals

List all goals.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "goals": [
      {
        "id": "goal_abc123",
        "name": "Emergency Fund",
        "goal_type": "emergency_fund",
        "target_amount": 10000.00,
        "current_amount": 3500.00,
        "currency": "USD",
        "percentage_complete": 35.00,
        "target_date": "2026-06-01",
        "status": "active",
        "priority": "high",
        "icon": "shield",
        "color": "#22C55E",
        "is_pinned": true,
        "estimated_completion_date": "2026-04-15",
        "required_monthly_contribution": 928.57,
        "milestones": [
          {
            "name": "25% Complete",
            "target_percentage": 25.00,
            "achieved": true,
            "achieved_at": "2025-09-15T10:00:00Z"
          },
          {
            "name": "50% Complete",
            "target_percentage": 50.00,
            "achieved": false
          }
        ]
      }
    ],
    "summary": {
      "total_goals": 3,
      "active_goals": 2,
      "total_target": 25000.00,
      "total_saved": 5500.00
    }
  }
}
```

---

### POST /goals

Create a new goal.

**Request:**
```json
{
  "name": "Vacation Fund",
  "description": "Trip to Japan",
  "goal_type": "savings",
  "target_amount": 5000.00,
  "target_date": "2026-03-01",
  "priority": "medium",
  "icon": "plane",
  "color": "#3B82F6",
  "auto_contribute": true,
  "auto_contribute_amount": 200.00,
  "auto_contribute_frequency": "monthly",
  "milestones": [
    {
      "name": "Flight booked",
      "target_percentage": 30.00
    },
    {
      "name": "Hotel reserved",
      "target_percentage": 60.00
    }
  ]
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "goal_xyz789",
    "name": "Vacation Fund",
    "goal_type": "savings",
    "target_amount": 5000.00,
    "current_amount": 0.00,
    "percentage_complete": 0.00,
    "target_date": "2026-03-01",
    "status": "active",
    "created_at": "2025-11-27T14:00:00Z"
  }
}
```

---

### GET /goals/{goal_id}

Get goal details.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "goal_abc123",
    "name": "Emergency Fund",
    "description": "3 months of expenses",
    "goal_type": "emergency_fund",
    "target_amount": 10000.00,
    "current_amount": 3500.00,
    "start_amount": 0.00,
    "currency": "USD",
    "start_date": "2025-06-01",
    "target_date": "2026-06-01",
    "priority": "high",
    "status": "active",
    "linked_account_id": "acc_def456",
    "linked_account_name": "Chase Savings",
    "percentage_complete": 35.00,
    "amount_remaining": 6500.00,
    "estimated_completion_date": "2026-04-15",
    "days_remaining": 186,
    "required_monthly_contribution": 928.57,
    "icon": "shield",
    "color": "#22C55E",
    "is_pinned": true,
    "auto_contribute": false,
    "milestones": [
      {
        "id": "ms_1",
        "name": "25% Complete",
        "target_amount": 2500.00,
        "target_percentage": 25.00,
        "achieved": true,
        "achieved_at": "2025-09-15T10:00:00Z"
      },
      {
        "id": "ms_2",
        "name": "50% Complete",
        "target_amount": 5000.00,
        "target_percentage": 50.00,
        "achieved": false
      }
    ],
    "contributions": [
      {
        "id": "contrib_1",
        "amount": 500.00,
        "contribution_type": "manual",
        "notes": "Monthly savings",
        "contributed_at": "2025-11-15T10:00:00Z"
      }
    ],
    "projection": {
      "scenarios": {
        "pessimistic": {
          "completion_date": "2026-08-01",
          "monthly_required": 750.00
        },
        "expected": {
          "completion_date": "2026-04-15",
          "monthly_required": 928.57
        },
        "optimistic": {
          "completion_date": "2026-02-01",
          "monthly_required": 1200.00
        }
      }
    },
    "created_at": "2025-06-01T10:00:00Z",
    "updated_at": "2025-11-27T10:00:00Z"
  }
}
```

---

### PUT /goals/{goal_id}

Update goal.

**Request:**
```json
{
  "name": "Emergency Fund - Updated",
  "target_amount": 12000.00,
  "target_date": "2026-09-01",
  "priority": "critical"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "goal_abc123",
    "name": "Emergency Fund - Updated",
    "target_amount": 12000.00,
    "target_date": "2026-09-01",
    "priority": "critical",
    "updated_at": "2025-11-27T14:00:00Z"
  }
}
```

---

### POST /goals/{goal_id}/contribute

Add contribution to goal.

**Request:**
```json
{
  "amount": 500.00,
  "notes": "Bonus allocation"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "contrib_xyz",
    "goal_id": "goal_abc123",
    "amount": 500.00,
    "contribution_type": "manual",
    "notes": "Bonus allocation",
    "new_current_amount": 4000.00,
    "new_percentage_complete": 40.00,
    "contributed_at": "2025-11-27T14:00:00Z"
  }
}
```

---

## 7. Financial Health APIs

### GET /health/summary

Get financial health summary.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "overall_score": 72,
    "score_trend": "improving",
    "components": {
      "savings_rate": {
        "score": 65,
        "value": 0.15,
        "benchmark": 0.20,
        "status": "below_target"
      },
      "emergency_fund": {
        "score": 45,
        "months_covered": 1.5,
        "target_months": 3,
        "status": "needs_attention"
      },
      "debt_to_income": {
        "score": 85,
        "ratio": 0.18,
        "benchmark": 0.36,
        "status": "good"
      },
      "budget_adherence": {
        "score": 78,
        "on_track_categories": 8,
        "total_categories": 10,
        "status": "good"
      },
      "income_stability": {
        "score": 60,
        "volatility": 0.25,
        "status": "moderate"
      }
    },
    "insights": [
      {
        "type": "improvement",
        "title": "Savings Rate Opportunity",
        "message": "Increasing your savings rate by 5% would improve your score by 10 points",
        "priority": "high"
      }
    ],
    "last_updated": "2025-11-27T10:00:00Z"
  }
}
```

---

### GET /health/cashflow

Get cashflow analysis.

**Query Parameters:**
- `period` (optional): "7d", "14d", "30d", "90d" (default: "30d")

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "period": {
      "start": "2025-10-28",
      "end": "2025-11-27"
    },
    "summary": {
      "total_income": 4250.00,
      "total_expenses": 3150.75,
      "net_cashflow": 1099.25,
      "average_daily_spend": 105.03
    },
    "income_breakdown": [
      {
        "source": "Gig Income",
        "amount": 2800.00,
        "percentage": 65.88
      },
      {
        "source": "Freelance",
        "amount": 1450.00,
        "percentage": 34.12
      }
    ],
    "expense_breakdown": [
      {
        "category": "Housing",
        "amount": 1200.00,
        "percentage": 38.08
      },
      {
        "category": "Food",
        "amount": 650.50,
        "percentage": 20.64
      }
    ],
    "daily_trend": [
      {
        "date": "2025-11-27",
        "income": 0,
        "expenses": 45.99,
        "balance": 2450.50
      }
    ]
  }
}
```

---

### GET /health/forecast

Get income and expense forecasts.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "income_forecast": {
      "next_7_days": {
        "predicted": 850.00,
        "confidence_lower": 650.00,
        "confidence_upper": 1100.00,
        "confidence_level": 0.80
      },
      "next_14_days": {
        "predicted": 1800.00,
        "confidence_lower": 1400.00,
        "confidence_upper": 2300.00,
        "confidence_level": 0.80
      },
      "next_30_days": {
        "predicted": 4100.00,
        "confidence_lower": 3200.00,
        "confidence_upper": 5200.00,
        "confidence_level": 0.80
      },
      "by_source": {
        "gig_income": 2700.00,
        "freelance": 1400.00
      }
    },
    "expense_forecast": {
      "next_7_days": {
        "predicted": 580.00,
        "by_category": {
          "groceries": 120.00,
          "food_delivery": 80.00,
          "transportation": 95.00
        }
      },
      "next_30_days": {
        "predicted": 2850.00,
        "by_category": {
          "housing": 1200.00,
          "groceries": 400.00,
          "transportation": 300.00
        }
      }
    },
    "cashflow_projection": {
      "current_balance": 2450.50,
      "projected_balance_7d": 2720.50,
      "projected_balance_14d": 3070.50,
      "projected_balance_30d": 3700.50,
      "risk_score": 25,
      "risk_level": "low",
      "potential_shortfall": null
    },
    "upcoming_bills": [
      {
        "name": "Netflix",
        "amount": 15.99,
        "expected_date": "2025-12-01"
      },
      {
        "name": "Rent",
        "amount": 1200.00,
        "expected_date": "2025-12-01"
      }
    ],
    "model_info": {
      "income_model_version": "v1.8",
      "expense_model_version": "v1.5",
      "generated_at": "2025-11-27T10:00:00Z"
    }
  }
}
```

---

## 8. Agent/Chat APIs

### POST /agent/chat

Send message to the financial coaching agent.

**Request:**
```json
{
  "message": "How am I doing with my budget this month?",
  "conversation_id": "conv_abc123",
  "context": {
    "screen": "dashboard",
    "selected_budget_id": "bud_xyz"
  }
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "conversation_id": "conv_abc123",
    "message": {
      "id": "msg_xyz789",
      "role": "assistant",
      "content": "Great question! Let me check your budget status.\n\nYou're doing well this month! Here's a quick summary:\n\n📊 **Overall Budget**: 62% used ($1,850 of $3,000)\n\n**By Category:**\n- 🛒 Groceries: 81% ($325 of $400) - Getting close!\n- 🍔 Restaurants: 45% ($90 of $200) - On track\n- 🚗 Transportation: 60% ($90 of $150) - On track\n\n💡 **Tip**: You have 3 days left in the month with $1,150 remaining. That's about $383/day, which is comfortable based on your usual spending.\n\nWant me to suggest ways to make that grocery budget stretch through the month?",
      "created_at": "2025-11-27T14:00:00Z"
    },
    "suggestions": [
      {
        "text": "Show me spending trends",
        "action": "view_trends"
      },
      {
        "text": "Help with groceries budget",
        "action": "budget_tips"
      }
    ]
  }
}
```

---

### POST /agent/chat/stream

Stream chat response (Server-Sent Events).

**Request:**
```json
{
  "message": "Can you help me plan for next month?",
  "conversation_id": "conv_abc123"
}
```

**Response (SSE Stream):**
```
event: start
data: {"conversation_id": "conv_abc123", "message_id": "msg_xyz789"}

event: delta
data: {"content": "Of course! "}

event: delta
data: {"content": "Let me analyze "}

event: delta
data: {"content": "your spending patterns..."}

event: done
data: {"message_id": "msg_xyz789", "tokens_used": 245}
```

---

### GET /agent/conversations

List conversations.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "conversations": [
      {
        "id": "conv_abc123",
        "title": "Budget Planning",
        "context_type": "budget_help",
        "last_message_at": "2025-11-27T14:00:00Z",
        "message_count": 12,
        "is_active": true
      }
    ]
  }
}
```

---

### GET /agent/conversations/{conversation_id}

Get conversation with messages.

**Query Parameters:**
- `limit` (optional): Number of messages (default: 50)
- `before` (optional): Message ID for pagination

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "conv_abc123",
    "title": "Budget Planning",
    "context_type": "budget_help",
    "started_at": "2025-11-27T10:00:00Z",
    "messages": [
      {
        "id": "msg_1",
        "role": "user",
        "content": "How am I doing with my budget this month?",
        "created_at": "2025-11-27T13:55:00Z"
      },
      {
        "id": "msg_2",
        "role": "assistant",
        "content": "Great question! Let me check your budget status...",
        "created_at": "2025-11-27T13:55:05Z"
      }
    ],
    "has_more": false
  }
}
```

---

### GET /agent/insights

Get proactive insights from the agent.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "insights": [
      {
        "id": "insight_abc123",
        "type": "spending_pattern",
        "priority": "medium",
        "title": "Food Delivery Spending Up",
        "message": "Your food delivery spending has increased 35% this month compared to last month. You've spent $180 vs $133 last month.",
        "recommendation": "Consider meal prepping on weekends to reduce delivery orders.",
        "data": {
          "current_amount": 180.00,
          "previous_amount": 133.00,
          "change_percentage": 35.34
        },
        "actions": [
          {
            "type": "view_transactions",
            "label": "View transactions",
            "params": {"category": "food_delivery"}
          },
          {
            "type": "set_budget",
            "label": "Set budget limit",
            "params": {"category": "food_delivery", "suggested_amount": 150}
          }
        ],
        "generated_at": "2025-11-27T06:00:00Z",
        "expires_at": "2025-11-28T06:00:00Z"
      },
      {
        "id": "insight_def456",
        "type": "income_alert",
        "priority": "high",
        "title": "Lower Than Expected Income",
        "message": "Your gig income this week ($450) is 25% below your weekly average ($600). This might affect your month-end balance.",
        "recommendation": "Consider picking up extra shifts or reviewing your schedule for the remaining days.",
        "data": {
          "current_week_income": 450.00,
          "average_week_income": 600.00,
          "projected_month_end_balance": 1200.00
        },
        "generated_at": "2025-11-27T06:00:00Z"
      }
    ]
  }
}
```

---

### POST /agent/insights/{insight_id}/feedback

Provide feedback on an insight.

**Request:**
```json
{
  "feedback": "helpful",
  "action_taken": true,
  "comment": "Good reminder, I'll cook more this week"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "Thank you for your feedback!"
  }
}
```

---

## 9. Alert APIs

### GET /alerts

List alerts.

**Query Parameters:**
- `is_read` (optional): Filter by read status
- `type` (optional): Filter by alert type
- `severity` (optional): Filter by severity
- `limit` (optional): Number of alerts (default: 20)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "alerts": [
      {
        "id": "alert_abc123",
        "type": "budget_threshold",
        "severity": "warning",
        "title": "Budget Alert: Groceries",
        "message": "You've used 81% of your Groceries budget. $74.50 remaining for 3 days.",
        "action_type": "view_budget",
        "action_data": {"budget_id": "bud_xyz"},
        "is_read": false,
        "triggered_at": "2025-11-27T10:30:00Z"
      }
    ],
    "unread_count": 3
  }
}
```

---

### PUT /alerts/{alert_id}/read

Mark alert as read.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "alert_abc123",
    "is_read": true,
    "read_at": "2025-11-27T14:00:00Z"
  }
}
```

---

### PUT /alerts/read-all

Mark all alerts as read.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "marked_count": 5
  }
}
```

---

### DELETE /alerts/{alert_id}

Dismiss alert.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "Alert dismissed"
  }
}
```

---

## 10. Distress & Support APIs

### POST /support/crisis-resources

Get crisis support resources (non-authenticated access allowed).

**Request:**
```json
{
  "location": "US",
  "language": "en"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "You're not alone. Help is available.",
    "resources": [
      {
        "name": "National Suicide Prevention Lifeline",
        "phone": "988",
        "available": "24/7",
        "type": "hotline"
      },
      {
        "name": "Crisis Text Line",
        "contact": "Text HOME to 741741",
        "available": "24/7",
        "type": "text"
      },
      {
        "name": "SAMHSA National Helpline",
        "phone": "1-800-662-4357",
        "available": "24/7",
        "type": "hotline"
      }
    ],
    "financial_resources": [
      {
        "name": "National Foundation for Credit Counseling",
        "phone": "1-800-388-2227",
        "website": "https://www.nfcc.org"
      }
    ]
  }
}
```

---

### POST /support/feedback

Submit support feedback.

**Request:**
```json
{
  "type": "agent_interaction",
  "rating": 4,
  "message": "The advice was helpful but I'd like more specific tips",
  "context_id": "conv_abc123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "Thank you for your feedback"
  }
}
```

---

## Webhook Endpoints

### POST /webhooks/plaid

Handle Plaid webhooks.

**Headers:**
```
Plaid-Verification: <signature>
```

**Request (example - new transactions):**
```json
{
  "webhook_type": "TRANSACTIONS",
  "webhook_code": "SYNC_UPDATES_AVAILABLE",
  "item_id": "item_abc123",
  "initial_update_complete": true,
  "historical_update_complete": true
}
```

**Response (200 OK):**
```json
{
  "received": true
}
```

---

## Rate Limits Summary

| Endpoint | Limit | Window |
|----------|-------|--------|
| POST /auth/* | 20 | 1 minute |
| GET /transactions | 100 | 1 minute |
| POST /agent/chat | 30 | 1 minute |
| GET /* (default) | 100 | 1 minute |
| POST /* (default) | 50 | 1 minute |

---

*Next: [06-ML-AI-MODULES.md](./06-ML-AI-MODULES.md)*
