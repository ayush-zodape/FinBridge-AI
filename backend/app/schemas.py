from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List


# ============== Authentication Schemas ==============

class UserRegister(BaseModel):
    """User registration request."""
    name: str
    email: str
    password: str
    phone: Optional[str] = None
    occupation: Optional[str] = None
    gig_platforms: Optional[str] = None  # Comma-separated: "Swiggy,Zomato"
    monthly_income: float = 0
    income_type: str = "gig"  # fixed, variable, gig
    city: str = "Mumbai"


class UserLogin(BaseModel):
    """User login request."""
    email: str
    password: str


class Token(BaseModel):
    """JWT token response."""
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"


class UserUpdate(BaseModel):
    """Update user profile."""
    name: Optional[str] = None
    phone: Optional[str] = None
    occupation: Optional[str] = None
    gig_platforms: Optional[str] = None
    monthly_income: Optional[float] = None
    income_type: Optional[str] = None
    city: Optional[str] = None


# ============== Income Entry Schemas ==============

class IncomeEntryCreate(BaseModel):
    """Create income entry."""
    amount: float
    source: str  # e.g., "Swiggy", "Zomato", "Ola", "Salary", "Other"
    date: datetime
    description: Optional[str] = None
    payment_mode: Optional[str] = "UPI"  # UPI, Cash, Bank Transfer


class IncomeEntryResponse(BaseModel):
    """Income entry response."""
    id: str
    amount: float
    source: str
    date: datetime
    description: Optional[str]
    payment_mode: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True


class IncomeSummary(BaseModel):
    """Income summary for a period."""
    total_income: float
    by_source: dict  # {"Swiggy": 12000, "Zomato": 8000}
    by_payment_mode: dict
    entry_count: int
    average_daily: float
    period_days: int


# ============== User Schemas ==============

class UserBase(BaseModel):
    name: str
    email: str
    monthly_income: float = 0
    income_type: str = "variable"


class UserResponse(UserBase):
    id: str
    phone: Optional[str] = None
    occupation: Optional[str] = None
    gig_platforms: Optional[str] = None
    city: Optional[str] = None
    is_active: bool = True
    created_at: datetime
    last_login: Optional[datetime] = None
    
    class Config:
        from_attributes = True


# Update Token to avoid forward reference issues
Token.model_rebuild()


# Transaction Schemas
class TransactionBase(BaseModel):
    amount: float
    category: str
    subcategory: Optional[str] = None
    merchant: Optional[str] = None
    description: Optional[str] = None
    transaction_date: datetime
    is_income: bool = False


class TransactionResponse(TransactionBase):
    id: str
    user_id: str
    account_id: str
    created_at: datetime
    
    class Config:
        from_attributes = True


# Chat Schemas
class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    response: str
    distress_detected: bool = False
    distress_score: float = 0
    suggestions: List[str] = []


# Insights Schemas
class SpendingByCategory(BaseModel):
    category: str
    amount: float
    percentage: float
    trend: str  # up, down, stable


class FinancialInsights(BaseModel):
    total_income: float
    total_expenses: float
    net_cashflow: float
    spending_by_category: List[SpendingByCategory]
    top_merchants: List[dict]
    cashflow_health: str  # healthy, warning, critical
    ai_summary: str


# Alert Schemas
class AlertResponse(BaseModel):
    id: str
    type: str
    severity: str
    title: str
    message: str
    action_url: Optional[str] = None
    action_text: Optional[str] = None
    is_read: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


# Savings Goal Schemas
class SavingsGoalCreate(BaseModel):
    name: str
    target_amount: float
    current_amount: float = 0
    category: Optional[str] = None
    deadline: Optional[datetime] = None


class SavingsGoalUpdate(BaseModel):
    name: Optional[str] = None
    target_amount: Optional[float] = None
    current_amount: Optional[float] = None
    category: Optional[str] = None
    deadline: Optional[datetime] = None
    is_completed: Optional[bool] = None


class SavingsGoalResponse(BaseModel):
    id: str
    user_id: str
    name: str
    target_amount: float
    current_amount: float
    category: Optional[str]
    deadline: Optional[datetime]
    is_completed: bool
    created_at: datetime
    updated_at: datetime
    progress_percentage: float = 0
    days_remaining: Optional[int] = None
    monthly_contribution_needed: Optional[float] = None
    
    class Config:
        from_attributes = True


# Tax Estimate Schemas
class QuarterlyTaxResponse(BaseModel):
    id: str
    year: int
    quarter: int
    gross_income: float
    deductions: float
    self_employment_tax: float
    income_tax: float
    total_tax: float
    is_paid: bool
    due_date: datetime


class TaxEstimateResponse(BaseModel):
    year: int
    total_income_ytd: float
    total_deductions_ytd: float
    estimated_annual_income: float
    self_employment_tax: float
    income_tax: float
    total_tax_liability: float
    quarterly_payment: float
    next_due_date: datetime
    next_quarter: int
    tax_rate_effective: float
    quarters: List[QuarterlyTaxResponse]
    tips: Optional[List[str]] = None


# Recurring Bill Schemas
class RecurringBillCreate(BaseModel):
    name: str
    amount: float
    due_day: int
    category: str
    merchant: Optional[str] = None
    is_autopay: bool = False
    reminder_days_before: int = 3


class RecurringBillUpdate(BaseModel):
    name: Optional[str] = None
    amount: Optional[float] = None
    due_day: Optional[int] = None
    category: Optional[str] = None
    merchant: Optional[str] = None
    is_autopay: Optional[bool] = None
    reminder_days_before: Optional[int] = None
    is_active: Optional[bool] = None


class RecurringBillResponse(BaseModel):
    id: str
    name: str
    amount: float
    due_day: int
    category: str
    merchant: Optional[str]
    is_autopay: bool
    reminder_days_before: int
    is_active: bool
    last_paid_date: Optional[datetime]
    days_until_due: Optional[int] = None
    is_due_soon: bool = False
    
    class Config:
        from_attributes = True


# Budget Schemas
class BudgetCreate(BaseModel):
    category: str
    monthly_limit: float
    priority: str = "discretionary"


class BudgetUpdate(BaseModel):
    monthly_limit: Optional[float] = None
    priority: Optional[str] = None
    is_active: Optional[bool] = None


class BudgetCategoryStatus(BaseModel):
    category: str
    monthly_limit: float
    spent: float
    remaining: float
    percentage_used: float
    priority: str
    status: str  # under_budget, near_limit, over_budget
    
    class Config:
        from_attributes = True


class BudgetResponse(BaseModel):
    id: str
    category: str
    monthly_limit: float
    priority: str
    is_active: bool
    
    class Config:
        from_attributes = True


class BudgetSummaryResponse(BaseModel):
    total_budget: float
    total_spent: float
    total_remaining: float
    categories: List[BudgetCategoryStatus]
    health_score: int  # 0-100
    recommendations: List[str]
