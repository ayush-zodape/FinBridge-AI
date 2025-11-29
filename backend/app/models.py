from sqlalchemy import Column, String, Float, DateTime, Integer, Text, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid

from app.database import Base


def generate_uuid():
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    phone = Column(String(15))
    occupation = Column(String(100))  # e.g., "Delivery Partner", "Cab Driver"
    gig_platforms = Column(String(255))  # Comma-separated: "Swiggy,Zomato,Ola"
    monthly_income = Column(Float, default=0)
    income_type = Column(String(50), default="variable")  # fixed, variable, gig
    city = Column(String(100), default="Mumbai")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime)
    
    # Relationships
    accounts = relationship("Account", back_populates="user")
    transactions = relationship("Transaction", back_populates="user")
    chat_messages = relationship("ChatMessage", back_populates="user")
    income_entries = relationship("IncomeEntry", back_populates="user")


class IncomeEntry(Base):
    """Manual income entries by users."""
    __tablename__ = "income_entries"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    amount = Column(Float, nullable=False)
    source = Column(String(100), nullable=False)  # e.g., "Swiggy", "Zomato", "Ola", "Salary"
    date = Column(DateTime, nullable=False)
    description = Column(String(255))
    payment_mode = Column(String(50))  # UPI, Cash, Bank Transfer
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="income_entries")


class Account(Base):
    __tablename__ = "accounts"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String(100), nullable=False)
    type = Column(String(50), nullable=False)  # checking, savings, credit
    balance = Column(Float, default=0)
    institution = Column(String(100))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="accounts")
    transactions = relationship("Transaction", back_populates="account")


class Transaction(Base):
    __tablename__ = "transactions"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    account_id = Column(String, ForeignKey("accounts.id"), nullable=False)
    amount = Column(Float, nullable=False)
    category = Column(String(50), nullable=False)
    subcategory = Column(String(50))
    merchant = Column(String(100))
    description = Column(String(255))
    transaction_date = Column(DateTime, nullable=False)
    is_income = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="transactions")
    account = relationship("Account", back_populates="transactions")


class ChatMessage(Base):
    __tablename__ = "chat_messages"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    role = Column(String(20), nullable=False)  # user, assistant
    content = Column(Text, nullable=False)
    distress_score = Column(Float, default=0)  # 0-1 scale
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="chat_messages")


class Alert(Base):
    __tablename__ = "alerts"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    type = Column(String(50), nullable=False)  # overspend, low_balance, unusual, distress, tax_reminder, goal_progress
    severity = Column(String(20), nullable=False)  # info, warning, critical
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    action_url = Column(String(200))  # Optional action link
    action_text = Column(String(50))  # Optional action button text
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class SavingsGoal(Base):
    """User savings goals with progress tracking."""
    __tablename__ = "savings_goals"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String(100), nullable=False)
    target_amount = Column(Float, nullable=False)
    current_amount = Column(Float, default=0)
    category = Column(String(50))  # emergency, vacation, car, education, other
    deadline = Column(DateTime)
    is_completed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class TaxEstimate(Base):
    """Quarterly tax estimates for self-employed users."""
    __tablename__ = "tax_estimates"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    year = Column(Integer, nullable=False)
    quarter = Column(Integer, nullable=False)  # 1-4
    gross_income = Column(Float, default=0)
    deductions = Column(Float, default=0)
    self_employment_tax = Column(Float, default=0)
    income_tax = Column(Float, default=0)
    total_tax = Column(Float, default=0)
    is_paid = Column(Boolean, default=False)
    due_date = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class RecurringBill(Base):
    """Recurring bills for auto-pay reminders."""
    __tablename__ = "recurring_bills"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String(100), nullable=False)
    amount = Column(Float, nullable=False)
    due_day = Column(Integer, nullable=False)  # Day of month (1-31)
    category = Column(String(50), nullable=False)
    merchant = Column(String(100))
    is_autopay = Column(Boolean, default=False)
    reminder_days_before = Column(Integer, default=3)
    is_active = Column(Boolean, default=True)
    last_paid_date = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Budget(Base):
    """Monthly budget categories with spending limits."""
    __tablename__ = "budgets"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    category = Column(String(50), nullable=False)
    monthly_limit = Column(Float, nullable=False)
    priority = Column(String(20), default="discretionary")  # essential, discretionary
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class BillReminder(Base):
    """Bill reminders with due dates and auto-pay tracking."""
    __tablename__ = "bill_reminders"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String(100), nullable=False)
    category = Column(String(50), nullable=False)
    amount = Column(Float, nullable=False)
    due_date = Column(DateTime, nullable=False)
    frequency = Column(String(20), default="monthly")  # monthly, quarterly, yearly
    is_auto_pay = Column(Boolean, default=False)
    reminder_days_before = Column(Integer, default=3)
    is_paid = Column(Boolean, default=False)
    last_paid_date = Column(DateTime)
    merchant = Column(String(100))
    account_number = Column(String(50))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class BudgetCategory(Base):
    """Budget tracking per category per month."""
    __tablename__ = "budget_categories"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    category = Column(String(50), nullable=False)
    budgeted_amount = Column(Float, nullable=False)
    spent_amount = Column(Float, default=0)
    month = Column(Integer, nullable=False)
    year = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
