"""
FinBridge AI - FastAPI Backend
Autonomous Financial Coaching Agent with Background Alert Generation
"""
import asyncio
import logging
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, delete
from datetime import datetime, timedelta
from contextlib import asynccontextmanager
from typing import Optional

from app.database import get_db, init_db, async_session_maker

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("finbridge.agent")
from app.models import User, Account, Transaction, ChatMessage, Alert, SavingsGoal, TaxEstimate, RecurringBill, Budget, IncomeEntry
from app.schemas import (
    ChatRequest, ChatResponse, 
    TransactionResponse, FinancialInsights, SpendingByCategory,
    AlertResponse, UserResponse,
    SavingsGoalCreate, SavingsGoalUpdate, SavingsGoalResponse,
    TaxEstimateResponse, QuarterlyTaxResponse,
    RecurringBillCreate, RecurringBillUpdate, RecurringBillResponse,
    BudgetCreate, BudgetUpdate, BudgetResponse, BudgetSummaryResponse, BudgetCategoryStatus,
    UserRegister, UserLogin, UserUpdate, Token,
    IncomeEntryCreate, IncomeEntryResponse, IncomeSummary
)
from app.agent import get_agent_response
from app.seed_data import seed_database, DEMO_USER, get_recurring_bills, get_budget_categories
from app.tax_calculator import calculate_tax_estimate, get_tax_saving_tips, get_next_quarterly_deadline
from app.alert_generator import run_alert_generation, GeneratedAlert
from app.auth import (
    get_password_hash, verify_password, create_access_token,
    get_current_user, get_current_user_optional, authenticate_user,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

# Background task handle
background_task = None

# Alert generation interval (in seconds) - runs every 5 minutes for demo
ALERT_CHECK_INTERVAL = 300  # 5 minutes


async def autonomous_alert_generator():
    """
    AGENTIC AI: Background task that autonomously monitors financial data
    and generates alerts without user prompting.
    
    This is the core "autonomous" behavior - the agent proactively:
    1. Monitors account balances
    2. Detects spending anomalies
    3. Tracks goal progress
    4. Reminds about tax deadlines
    5. Identifies savings opportunities
    """
    logger.info("🤖 Autonomous Alert Generator started - FinBridge AI is now monitoring your finances")
    
    while True:
        try:
            # Wait before next check (immediate first run)
            await asyncio.sleep(ALERT_CHECK_INTERVAL)
            
            logger.info("🔍 Running autonomous financial analysis...")
            
            # Create a new database session for background task
            async with async_session_maker() as db:
                from app.seed_data import DEMO_USER
                user_id = DEMO_USER["id"]
                
                # Run alert generation
                new_alerts = await run_alert_generation(db, user_id)
                
                if new_alerts:
                    logger.info(f"🚨 Generated {len(new_alerts)} new proactive alerts")
                    for alert in new_alerts:
                        logger.info(f"   → {alert.title}")
                else:
                    logger.info("✅ No new alerts - finances looking good!")
                    
        except asyncio.CancelledError:
            logger.info("🛑 Autonomous Alert Generator stopping...")
            break
        except Exception as e:
            logger.error(f"❌ Error in autonomous alert generation: {e}")
            # Continue running despite errors
            await asyncio.sleep(60)  # Wait a bit before retrying


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database, seed data, and start autonomous agent on startup."""
    global background_task
    
    await init_db()
    await seed_database()
    
    # Start the autonomous alert generator (AGENTIC BEHAVIOR)
    background_task = asyncio.create_task(autonomous_alert_generator())
    logger.info("🚀 FinBridge AI Agent is now running autonomously")
    
    yield
    
    # Cleanup on shutdown
    if background_task:
        background_task.cancel()
        try:
            await background_task
        except asyncio.CancelledError:
            pass
    logger.info("👋 FinBridge AI Agent shutdown complete")


app = FastAPI(
    title="FinBridge AI",
    description="Autonomous Financial Coaching Agent API",
    version="0.1.0",
    lifespan=lifespan
)

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001", "http://127.0.0.1:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Demo user ID (hardcoded for hackathon)
DEMO_USER_ID = DEMO_USER["id"]


# ============== Health Check ==============

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}


@app.get("/api/agent/status")
async def get_agent_status():
    """
    Get the status of the autonomous agent.
    Shows that FinBridge AI is actively monitoring finances.
    """
    global background_task
    
    is_running = background_task is not None and not background_task.done()
    
    return {
        "agent_name": "FinBridge AI",
        "status": "active" if is_running else "inactive",
        "autonomous_monitoring": is_running,
        "check_interval_seconds": ALERT_CHECK_INTERVAL,
        "agentic_capabilities": {
            "observe": {
                "description": "Continuously monitors financial data",
                "tools": ["get_balance", "get_spending", "get_income", "get_goals", "get_bills"]
            },
            "orient": {
                "description": "Analyzes patterns, identifies risks and opportunities",
                "analyses": ["risk_detection", "anomaly_detection", "opportunity_identification", "health_scoring"]
            },
            "decide": {
                "description": "Creates multi-step plans to achieve user goals",
                "planning": ["prioritize_actions", "respect_permissions", "estimate_impact"]
            },
            "act": {
                "description": "Executes actions autonomously (with appropriate permissions)",
                "actions": ["send_alerts", "suggest_budgets", "auto_categorize", "auto_save", "schedule_reminders"]
            }
        },
        "autonomy_levels": {
            "passive": "Observes and sends alerts only",
            "suggestive": "Provides recommendations that need approval",
            "autonomous": "Takes action within user-defined boundaries (requires explicit consent)"
        },
        "current_level": "suggestive",
        "capabilities": [
            "low_balance_detection",
            "overspending_alerts", 
            "tax_deadline_reminders",
            "goal_progress_tracking",
            "income_variability_analysis",
            "savings_opportunity_detection",
            "distress_detection_and_support",
            "personalized_tips",
            "multi_step_planning",
            "tool_use"
        ],
        "description": "Agentic financial coaching AI that uses the OODA loop (Observe-Orient-Decide-Act) to proactively manage your finances.",
        "timestamp": datetime.utcnow().isoformat()
    }


@app.post("/api/agent/run-cycle")
async def run_agent_cycle(db: AsyncSession = Depends(get_db)):
    """
    Manually trigger one OODA cycle of the agentic engine.
    Shows the agent's observation, analysis, planning, and actions.
    """
    from app.agentic_engine import get_agentic_engine
    
    engine = get_agentic_engine(async_session_maker)
    result = await engine.run_cycle(DEMO_USER_ID)
    
    return {
        "agent": "FinBridge AI",
        "cycle_type": "OODA (Observe-Orient-Decide-Act)",
        **result
    }


@app.get("/api/agent/observe")
async def agent_observe(db: AsyncSession = Depends(get_db)):
    """
    Show what the agent observes about the user's financial state.
    This is the agent's perception of the environment.
    """
    from app.agentic_engine import get_agentic_engine
    
    engine = get_agentic_engine(async_session_maker)
    observation = await engine.observe(DEMO_USER_ID)
    
    return {
        "stage": "OBSERVE",
        "description": "The agent gathers all relevant information about your finances",
        "observation": observation
    }


@app.get("/api/agent/analyze")
async def agent_analyze(db: AsyncSession = Depends(get_db)):
    """
    Show the agent's analysis of risks and opportunities.
    """
    from app.agentic_engine import get_agentic_engine
    
    engine = get_agentic_engine(async_session_maker)
    observation = await engine.observe(DEMO_USER_ID)
    analysis = await engine.orient(observation)
    
    return {
        "stage": "ORIENT",
        "description": "The agent analyzes patterns to identify risks and opportunities",
        "analysis": analysis
    }


# ============== Authentication Endpoints ==============

@app.post("/api/auth/register", response_model=Token)
async def register_user(
    user_data: UserRegister,
    db: AsyncSession = Depends(get_db)
):
    """Register a new user."""
    # Check if email already exists
    result = await db.execute(select(User).where(User.email == user_data.email))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password_hash=get_password_hash(user_data.password),
        phone=user_data.phone,
        occupation=user_data.occupation,
        gig_platforms=user_data.gig_platforms,
        monthly_income=user_data.monthly_income,
        income_type=user_data.income_type,
        city=user_data.city,
        is_active=True,
        created_at=datetime.utcnow()
    )
    
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    
    # Create default account for user
    default_account = Account(
        user_id=new_user.id,
        name="Main Account",
        type="checking",
        balance=0,
        institution="HDFC Bank"
    )
    db.add(default_account)
    
    # Create default budget categories
    default_budgets = [
        Budget(user_id=new_user.id, category="Food", monthly_limit=8000, priority="essential"),
        Budget(user_id=new_user.id, category="Transportation", monthly_limit=5000, priority="essential"),
        Budget(user_id=new_user.id, category="Utilities", monthly_limit=4000, priority="essential"),
        Budget(user_id=new_user.id, category="Housing", monthly_limit=15000, priority="essential"),
        Budget(user_id=new_user.id, category="Entertainment", monthly_limit=2000, priority="discretionary"),
        Budget(user_id=new_user.id, category="Shopping", monthly_limit=3000, priority="discretionary"),
        Budget(user_id=new_user.id, category="Health", monthly_limit=2000, priority="essential"),
    ]
    for budget in default_budgets:
        db.add(budget)
    
    await db.commit()
    
    # Generate access token
    access_token = create_access_token(data={"sub": new_user.id})
    
    logger.info(f"New user registered: {new_user.email}")
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(new_user)
    )


@app.post("/api/auth/login", response_model=Token)
async def login_user(
    credentials: UserLogin,
    db: AsyncSession = Depends(get_db)
):
    """Login with email and password."""
    user = await authenticate_user(db, credentials.email, credentials.password)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Update last login
    user.last_login = datetime.utcnow()
    await db.commit()
    
    access_token = create_access_token(data={"sub": user.id})
    
    logger.info(f"User logged in: {user.email}")
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(user)
    )


@app.get("/api/auth/me", response_model=UserResponse)
async def get_authenticated_user(
    current_user: User = Depends(get_current_user)
):
    """Get current authenticated user's profile."""
    return current_user


@app.put("/api/auth/profile", response_model=UserResponse)
async def update_user_profile(
    profile: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update user profile."""
    if profile.name is not None:
        current_user.name = profile.name
    if profile.phone is not None:
        current_user.phone = profile.phone
    if profile.occupation is not None:
        current_user.occupation = profile.occupation
    if profile.gig_platforms is not None:
        current_user.gig_platforms = profile.gig_platforms
    if profile.monthly_income is not None:
        current_user.monthly_income = profile.monthly_income
    if profile.income_type is not None:
        current_user.income_type = profile.income_type
    if profile.city is not None:
        current_user.city = profile.city
    
    await db.commit()
    await db.refresh(current_user)
    
    return current_user


# ============== Income Entry Endpoints ==============

@app.post("/api/income", response_model=IncomeEntryResponse)
async def add_income_entry(
    entry: IncomeEntryCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Add a manual income entry."""
    income_entry = IncomeEntry(
        user_id=current_user.id,
        amount=entry.amount,
        source=entry.source,
        date=entry.date,
        description=entry.description,
        payment_mode=entry.payment_mode
    )
    
    db.add(income_entry)
    
    # Also create a transaction for this income
    result = await db.execute(
        select(Account).where(Account.user_id == current_user.id).limit(1)
    )
    account = result.scalar_one_or_none()
    
    if account:
        transaction = Transaction(
            user_id=current_user.id,
            account_id=account.id,
            amount=entry.amount,
            category="Income",
            subcategory=entry.source,
            merchant=entry.source,
            description=entry.description or f"Income from {entry.source}",
            transaction_date=entry.date,
            is_income=True
        )
        db.add(transaction)
        
        # Update account balance
        account.balance += entry.amount
    
    await db.commit()
    await db.refresh(income_entry)
    
    return income_entry


@app.get("/api/income", response_model=list[IncomeEntryResponse])
async def get_income_entries(
    days: int = 30,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get income entries for the specified period."""
    cutoff = datetime.utcnow() - timedelta(days=days)
    
    result = await db.execute(
        select(IncomeEntry)
        .where(IncomeEntry.user_id == current_user.id)
        .where(IncomeEntry.date >= cutoff)
        .order_by(IncomeEntry.date.desc())
    )
    
    return result.scalars().all()


@app.get("/api/income/summary", response_model=IncomeSummary)
async def get_income_summary(
    days: int = 30,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get income summary for the specified period."""
    cutoff = datetime.utcnow() - timedelta(days=days)
    
    result = await db.execute(
        select(IncomeEntry)
        .where(IncomeEntry.user_id == current_user.id)
        .where(IncomeEntry.date >= cutoff)
    )
    entries = result.scalars().all()
    
    # Calculate summaries
    total_income = sum(e.amount for e in entries)
    by_source = {}
    by_payment_mode = {}
    
    for entry in entries:
        by_source[entry.source] = by_source.get(entry.source, 0) + entry.amount
        if entry.payment_mode:
            by_payment_mode[entry.payment_mode] = by_payment_mode.get(entry.payment_mode, 0) + entry.amount
    
    return IncomeSummary(
        total_income=total_income,
        by_source=by_source,
        by_payment_mode=by_payment_mode,
        entry_count=len(entries),
        average_daily=total_income / days if days > 0 else 0,
        period_days=days
    )


@app.delete("/api/income/{entry_id}")
async def delete_income_entry(
    entry_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete an income entry."""
    result = await db.execute(
        select(IncomeEntry)
        .where(IncomeEntry.id == entry_id)
        .where(IncomeEntry.user_id == current_user.id)
    )
    entry = result.scalar_one_or_none()
    
    if not entry:
        raise HTTPException(status_code=404, detail="Income entry not found")
    
    await db.delete(entry)
    await db.commit()
    
    return {"message": "Income entry deleted"}


# ============== User Endpoints (Legacy - for demo mode) ==============

@app.get("/api/user", response_model=UserResponse)
async def get_demo_user(db: AsyncSession = Depends(get_db)):
    """Get demo user profile (for unauthenticated demo mode)."""
    result = await db.execute(select(User).where(User.id == DEMO_USER_ID))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


# ============== Transaction Endpoints ==============

@app.get("/api/transactions", response_model=list[TransactionResponse])
async def get_transactions(
    days: int = 30,
    limit: int = 100,
    db: AsyncSession = Depends(get_db)
):
    """Get user transactions."""
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    result = await db.execute(
        select(Transaction)
        .where(Transaction.user_id == DEMO_USER_ID)
        .where(Transaction.transaction_date >= cutoff_date)
        .order_by(Transaction.transaction_date.desc())
        .limit(limit)
    )
    return result.scalars().all()


# ============== Insights Endpoints ==============

@app.get("/api/insights", response_model=FinancialInsights)
async def get_financial_insights(
    days: int = 30,
    db: AsyncSession = Depends(get_db)
):
    """Get financial insights and spending analysis."""
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    
    # Get transactions
    result = await db.execute(
        select(Transaction)
        .where(Transaction.user_id == DEMO_USER_ID)
        .where(Transaction.transaction_date >= cutoff_date)
    )
    transactions = result.scalars().all()
    
    # Calculate totals
    total_income = sum(t.amount for t in transactions if t.is_income)
    total_expenses = abs(sum(t.amount for t in transactions if not t.is_income))
    net_cashflow = total_income - total_expenses
    
    # Spending by category
    category_spending = {}
    for t in transactions:
        if not t.is_income:
            cat = t.category
            category_spending[cat] = category_spending.get(cat, 0) + abs(t.amount)
    
    spending_by_category = [
        SpendingByCategory(
            category=cat,
            amount=round(amount, 2),
            percentage=round(amount / total_expenses * 100, 1) if total_expenses > 0 else 0,
            trend="stable"  # Simplified for demo
        )
        for cat, amount in sorted(category_spending.items(), key=lambda x: -x[1])
    ]
    
    # Top merchants
    merchant_spending = {}
    for t in transactions:
        if not t.is_income and t.merchant:
            merchant_spending[t.merchant] = merchant_spending.get(t.merchant, 0) + abs(t.amount)
    
    top_merchants = [
        {"merchant": m, "amount": round(a, 2)}
        for m, a in sorted(merchant_spending.items(), key=lambda x: -x[1])[:5]
    ]
    
    # Determine cashflow health
    if net_cashflow > total_income * 0.2:
        health = "healthy"
    elif net_cashflow > 0:
        health = "warning"
    else:
        health = "critical"
    
    # Generate AI summary
    top_cat = spending_by_category[0].category if spending_by_category else "Unknown"
    ai_summary = f"This month you've earned ₹{total_income:,.0f} and spent ₹{total_expenses:,.0f}. "
    if health == "healthy":
        ai_summary += f"Great job! You're saving {net_cashflow/total_income*100:.0f}% of your income. "
    elif health == "warning":
        ai_summary += f"You're just breaking even. Consider cutting back on {top_cat}. "
    else:
        ai_summary += f"You're spending more than you earn. Let's find ways to reduce {top_cat} expenses. "
    
    return FinancialInsights(
        total_income=round(total_income, 2),
        total_expenses=round(total_expenses, 2),
        net_cashflow=round(net_cashflow, 2),
        spending_by_category=spending_by_category,
        top_merchants=top_merchants,
        cashflow_health=health,
        ai_summary=ai_summary
    )


# ============== Chat Endpoints ==============

@app.post("/api/chat", response_model=ChatResponse)
async def chat_with_agent(
    request: ChatRequest,
    db: AsyncSession = Depends(get_db)
):
    """Chat with the FinBridge AI agent."""
    
    # Get user context
    user_result = await db.execute(select(User).where(User.id == DEMO_USER_ID))
    user = user_result.scalar_one_or_none()
    
    # Get account balance
    account_result = await db.execute(
        select(Account).where(Account.user_id == DEMO_USER_ID)
    )
    accounts = account_result.scalars().all()
    current_balance = sum(a.balance for a in accounts)
    
    # Get recent transactions for context
    cutoff_30d = datetime.utcnow() - timedelta(days=30)
    cutoff_7d = datetime.utcnow() - timedelta(days=7)
    
    txn_result = await db.execute(
        select(Transaction)
        .where(Transaction.user_id == DEMO_USER_ID)
        .where(Transaction.transaction_date >= cutoff_30d)
    )
    transactions = txn_result.scalars().all()
    
    # Calculate context metrics
    monthly_spending = abs(sum(t.amount for t in transactions if not t.is_income))
    monthly_income = sum(t.amount for t in transactions if t.is_income)
    
    # Top category
    category_spending = {}
    for t in transactions:
        if not t.is_income:
            category_spending[t.category] = category_spending.get(t.category, 0) + abs(t.amount)
    top_category = max(category_spending, key=category_spending.get) if category_spending else "None"
    
    # Recent transactions (last 7 days) as text
    recent_txns = [t for t in transactions if t.transaction_date >= cutoff_7d]
    recent_text = "\n".join([
        f"- {t.merchant}: ₹{abs(t.amount):.2f} ({t.category})" 
        for t in sorted(recent_txns, key=lambda x: x.transaction_date, reverse=True)[:10]
    ])
    
    # Get savings goals
    goals_result = await db.execute(
        select(SavingsGoal).where(SavingsGoal.user_id == DEMO_USER_ID)
    )
    goals = goals_result.scalars().all()
    goals_context = [
        {"name": g.name, "target": g.target_amount, "current": g.current_amount, "category": g.category}
        for g in goals
    ]
    
    # Get tax estimate
    year_start = datetime(datetime.now().year, 1, 1)
    year_txns = [t for t in transactions if t.transaction_date >= year_start]
    income_txns = [{"amount": t.amount, "is_income": True} for t in year_txns if t.is_income]
    expense_txns = [{"amount": t.amount, "category": t.category, "is_income": False} for t in year_txns if not t.is_income]
    
    tax_context = None
    if income_txns:
        tax_summary = calculate_tax_estimate(income_txns, expense_txns)
        tax_context = {
            "total_liability": tax_summary.total_tax_liability,
            "quarterly_payment": tax_summary.quarterly_payment,
            "next_due_date": tax_summary.next_due_date.strftime("%B %d, %Y"),
            "effective_rate": tax_summary.effective_tax_rate
        }
    
    # Get recent alerts
    alerts_result = await db.execute(
        select(Alert)
        .where(Alert.user_id == DEMO_USER_ID)
        .where(Alert.is_read == False)
        .order_by(Alert.created_at.desc())
        .limit(5)
    )
    alerts = alerts_result.scalars().all()
    alerts_context = [
        {"title": a.title, "severity": a.severity, "type": a.type}
        for a in alerts
    ]
    
    # Build financial context
    financial_context = {
        "user_name": user.name if user else "Friend",
        "income_type": user.income_type if user else "variable",
        "monthly_income": user.monthly_income if user else 0,
        "current_balance": current_balance,
        "monthly_spending": monthly_spending,
        "monthly_income_actual": monthly_income,
        "top_category": top_category,
        "cashflow_status": "positive" if monthly_income > monthly_spending else "negative",
        "recent_transactions": recent_text or "No recent transactions",
        "savings_goals": goals_context,
        "tax_estimate": tax_context,
        "recent_alerts": alerts_context
    }
    
    # Get chat history
    history_result = await db.execute(
        select(ChatMessage)
        .where(ChatMessage.user_id == DEMO_USER_ID)
        .order_by(ChatMessage.created_at.desc())
        .limit(10)
    )
    history_messages = history_result.scalars().all()
    chat_history = [
        {"role": m.role, "content": m.content}
        for m in reversed(history_messages)
    ]
    
    # Get agent response
    response = await get_agent_response(
        request.message,
        financial_context,
        chat_history
    )
    
    # Save messages to database
    user_msg = ChatMessage(
        user_id=DEMO_USER_ID,
        role="user",
        content=request.message,
        distress_score=response["distress_score"]
    )
    assistant_msg = ChatMessage(
        user_id=DEMO_USER_ID,
        role="assistant",
        content=response["response"],
        distress_score=0
    )
    db.add(user_msg)
    db.add(assistant_msg)
    await db.commit()
    
    return ChatResponse(
        response=response["response"],
        distress_detected=response["distress_detected"],
        distress_score=response["distress_score"],
        suggestions=response["suggestions"]
    )


@app.get("/api/chat/history")
async def get_chat_history(
    limit: int = 50,
    db: AsyncSession = Depends(get_db)
):
    """Get chat history."""
    result = await db.execute(
        select(ChatMessage)
        .where(ChatMessage.user_id == DEMO_USER_ID)
        .order_by(ChatMessage.created_at.asc())
        .limit(limit)
    )
    messages = result.scalars().all()
    return [
        {
            "id": m.id,
            "role": m.role,
            "content": m.content,
            "created_at": m.created_at.isoformat()
        }
        for m in messages
    ]


# ============== Alert Endpoints ==============

@app.get("/api/alerts", response_model=list[AlertResponse])
async def get_alerts(
    unread_only: bool = False,
    db: AsyncSession = Depends(get_db)
):
    """Get user alerts."""
    query = select(Alert).where(Alert.user_id == DEMO_USER_ID)
    if unread_only:
        query = query.where(Alert.is_read == False)
    query = query.order_by(Alert.created_at.desc())
    
    result = await db.execute(query)
    return result.scalars().all()


@app.put("/api/alerts/{alert_id}/read")
async def mark_alert_read(
    alert_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Mark alert as read."""
    result = await db.execute(
        select(Alert).where(Alert.id == alert_id)
    )
    alert = result.scalar_one_or_none()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    alert.is_read = True
    await db.commit()
    return {"status": "ok"}


@app.delete("/api/alerts/{alert_id}")
async def delete_alert(
    alert_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Delete an alert."""
    result = await db.execute(
        select(Alert).where(Alert.id == alert_id)
    )
    alert = result.scalar_one_or_none()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    await db.delete(alert)
    await db.commit()
    return {"status": "ok"}


@app.post("/api/alerts/generate")
async def generate_alerts(db: AsyncSession = Depends(get_db)):
    """Generate proactive alerts based on user's financial data."""
    
    # Get all transactions
    result = await db.execute(
        select(Transaction)
        .where(Transaction.user_id == DEMO_USER_ID)
        .order_by(Transaction.transaction_date.desc())
    )
    transactions = result.scalars().all()
    txn_dicts = [
        {
            "amount": t.amount,
            "category": t.category,
            "merchant": t.merchant,
            "is_income": t.is_income,
            "transaction_date": t.transaction_date.isoformat()
        }
        for t in transactions
    ]
    
    # Get accounts
    acc_result = await db.execute(
        select(Account).where(Account.user_id == DEMO_USER_ID)
    )
    accounts = acc_result.scalars().all()
    acc_dicts = [{"balance": a.balance, "type": a.type} for a in accounts]
    
    # Get goals
    goals_result = await db.execute(
        select(SavingsGoal).where(SavingsGoal.user_id == DEMO_USER_ID)
    )
    goals = goals_result.scalars().all()
    goal_dicts = [
        {
            "name": g.name,
            "target_amount": g.target_amount,
            "current_amount": g.current_amount,
            "category": g.category,
            "deadline": g.deadline.isoformat() if g.deadline else None
        }
        for g in goals
    ]
    
    # Get existing alert types (last 7 days)
    week_ago = datetime.utcnow() - timedelta(days=7)
    existing_result = await db.execute(
        select(Alert.type)
        .where(Alert.user_id == DEMO_USER_ID)
        .where(Alert.created_at >= week_ago)
    )
    existing_types = [r[0] for r in existing_result.fetchall()]
    
    # Calculate tax estimate
    income_txns = [t for t in txn_dicts if t.get("is_income")]
    expense_txns = [t for t in txn_dicts if not t.get("is_income")]
    tax_summary = calculate_tax_estimate(income_txns, expense_txns)
    tax_dict = {
        "quarterly_payment": tax_summary.quarterly_payment,
        "next_due_date": tax_summary.next_due_date.isoformat(),
        "next_quarter": tax_summary.next_quarter
    }
    
    # Generate alerts
    generated = await run_alert_generation(
        user_id=DEMO_USER_ID,
        transactions=txn_dicts,
        accounts=acc_dicts,
        goals=goal_dicts,
        tax_estimate=tax_dict,
        existing_alert_types=existing_types
    )
    
    # Save new alerts to database
    new_alerts = []
    for alert in generated:
        db_alert = Alert(
            user_id=DEMO_USER_ID,
            type=alert.type.value if hasattr(alert.type, 'value') else alert.type,
            severity=alert.severity.value if hasattr(alert.severity, 'value') else alert.severity,
            title=alert.title,
            message=alert.message,
            action_url=alert.action_url,
            action_text=alert.action_text,
            is_read=False
        )
        db.add(db_alert)
        new_alerts.append({
            "type": db_alert.type,
            "severity": db_alert.severity,
            "title": db_alert.title,
            "message": db_alert.message
        })
    
    await db.commit()
    
    return {
        "status": "ok",
        "new_alerts_count": len(new_alerts),
        "alerts": new_alerts
    }


# ============== Tax Endpoints ==============

@app.get("/api/tax/estimate", response_model=TaxEstimateResponse)
async def get_tax_estimate(db: AsyncSession = Depends(get_db)):
    """Get estimated quarterly taxes for the current year."""
    
    # Get all income transactions for the year
    year_start = datetime(datetime.now().year, 1, 1)
    result = await db.execute(
        select(Transaction)
        .where(Transaction.user_id == DEMO_USER_ID)
        .where(Transaction.transaction_date >= year_start)
    )
    transactions = result.scalars().all()
    
    # Separate income and expenses
    income_txns = [
        {
            "amount": t.amount,
            "is_income": t.is_income,
            "transaction_date": t.transaction_date.isoformat()
        }
        for t in transactions if t.is_income
    ]
    
    expense_txns = [
        {
            "amount": t.amount,
            "category": t.category,
            "is_income": False
        }
        for t in transactions if not t.is_income
    ]
    
    # Calculate estimate
    summary = calculate_tax_estimate(income_txns, expense_txns)
    tips = get_tax_saving_tips(summary)
    
    # Build quarterly responses
    quarters = [
        QuarterlyTaxResponse(
            id=f"tax-{summary.year}-q{q.quarter}",
            year=q.year,
            quarter=q.quarter,
            gross_income=q.gross_income,
            deductions=q.deductions,
            self_employment_tax=q.self_employment_tax,
            income_tax=q.income_tax,
            total_tax=q.total_tax,
            is_paid=q.is_paid,
            due_date=datetime.combine(q.due_date, datetime.min.time())
        )
        for q in summary.quarters
    ]
    
    return TaxEstimateResponse(
        year=summary.year,
        total_income_ytd=summary.total_gross_income,
        total_deductions_ytd=summary.total_deductions,
        estimated_annual_income=summary.total_gross_income,
        self_employment_tax=summary.total_self_employment_tax,
        income_tax=summary.total_income_tax,
        total_tax_liability=summary.total_tax_liability,
        quarterly_payment=summary.quarterly_payment,
        next_due_date=datetime.combine(summary.next_due_date, datetime.min.time()),
        next_quarter=summary.next_quarter,
        tax_rate_effective=summary.effective_tax_rate,
        quarters=quarters,
        tips=tips
    )


# ============== Savings Goals Endpoints ==============

@app.get("/api/goals", response_model=list[SavingsGoalResponse])
async def get_savings_goals(db: AsyncSession = Depends(get_db)):
    """Get all savings goals for the user."""
    result = await db.execute(
        select(SavingsGoal)
        .where(SavingsGoal.user_id == DEMO_USER_ID)
        .order_by(SavingsGoal.created_at.desc())
    )
    goals = result.scalars().all()
    
    # Calculate additional fields
    response_goals = []
    for goal in goals:
        progress = (goal.current_amount / goal.target_amount * 100) if goal.target_amount > 0 else 0
        
        days_remaining = None
        monthly_needed = None
        if goal.deadline and not goal.is_completed:
            days_remaining = max(0, (goal.deadline - datetime.utcnow()).days)
            remaining_amount = goal.target_amount - goal.current_amount
            if days_remaining > 0:
                months_remaining = days_remaining / 30
                monthly_needed = remaining_amount / months_remaining if months_remaining > 0 else remaining_amount
        
        response_goals.append(SavingsGoalResponse(
            id=goal.id,
            user_id=goal.user_id,
            name=goal.name,
            target_amount=goal.target_amount,
            current_amount=goal.current_amount,
            category=goal.category,
            deadline=goal.deadline,
            is_completed=goal.is_completed,
            created_at=goal.created_at,
            updated_at=goal.updated_at,
            progress_percentage=round(progress, 1),
            days_remaining=days_remaining,
            monthly_contribution_needed=round(monthly_needed, 2) if monthly_needed else None
        ))
    
    return response_goals


@app.post("/api/goals", response_model=SavingsGoalResponse)
async def create_savings_goal(
    goal: SavingsGoalCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create a new savings goal."""
    db_goal = SavingsGoal(
        user_id=DEMO_USER_ID,
        name=goal.name,
        target_amount=goal.target_amount,
        current_amount=goal.current_amount,
        category=goal.category,
        deadline=goal.deadline
    )
    db.add(db_goal)
    await db.commit()
    await db.refresh(db_goal)
    
    progress = (db_goal.current_amount / db_goal.target_amount * 100) if db_goal.target_amount > 0 else 0
    
    return SavingsGoalResponse(
        id=db_goal.id,
        user_id=db_goal.user_id,
        name=db_goal.name,
        target_amount=db_goal.target_amount,
        current_amount=db_goal.current_amount,
        category=db_goal.category,
        deadline=db_goal.deadline,
        is_completed=db_goal.is_completed,
        created_at=db_goal.created_at,
        updated_at=db_goal.updated_at,
        progress_percentage=round(progress, 1),
        days_remaining=None,
        monthly_contribution_needed=None
    )


@app.put("/api/goals/{goal_id}", response_model=SavingsGoalResponse)
async def update_savings_goal(
    goal_id: str,
    update: SavingsGoalUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update a savings goal."""
    result = await db.execute(
        select(SavingsGoal).where(SavingsGoal.id == goal_id)
    )
    goal = result.scalar_one_or_none()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    # Update fields
    if update.name is not None:
        goal.name = update.name
    if update.target_amount is not None:
        goal.target_amount = update.target_amount
    if update.current_amount is not None:
        goal.current_amount = update.current_amount
    if update.category is not None:
        goal.category = update.category
    if update.deadline is not None:
        goal.deadline = update.deadline
    if update.is_completed is not None:
        goal.is_completed = update.is_completed
    
    # Check if goal is completed
    if goal.current_amount >= goal.target_amount:
        goal.is_completed = True
    
    await db.commit()
    await db.refresh(goal)
    
    progress = (goal.current_amount / goal.target_amount * 100) if goal.target_amount > 0 else 0
    
    days_remaining = None
    monthly_needed = None
    if goal.deadline and not goal.is_completed:
        days_remaining = max(0, (goal.deadline - datetime.utcnow()).days)
        remaining_amount = goal.target_amount - goal.current_amount
        if days_remaining > 0:
            months_remaining = days_remaining / 30
            monthly_needed = remaining_amount / months_remaining if months_remaining > 0 else remaining_amount
    
    return SavingsGoalResponse(
        id=goal.id,
        user_id=goal.user_id,
        name=goal.name,
        target_amount=goal.target_amount,
        current_amount=goal.current_amount,
        category=goal.category,
        deadline=goal.deadline,
        is_completed=goal.is_completed,
        created_at=goal.created_at,
        updated_at=goal.updated_at,
        progress_percentage=round(progress, 1),
        days_remaining=days_remaining,
        monthly_contribution_needed=round(monthly_needed, 2) if monthly_needed else None
    )


@app.delete("/api/goals/{goal_id}")
async def delete_savings_goal(
    goal_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Delete a savings goal."""
    result = await db.execute(
        select(SavingsGoal).where(SavingsGoal.id == goal_id)
    )
    goal = result.scalar_one_or_none()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    await db.delete(goal)
    await db.commit()
    return {"status": "ok"}


# ============== Bill Reminders Endpoints ==============

@app.get("/api/bills", response_model=list[RecurringBillResponse])
async def get_recurring_bills_endpoint(db: AsyncSession = Depends(get_db)):
    """Get all recurring bills for user."""
    result = await db.execute(
        select(RecurringBill)
        .where(RecurringBill.user_id == DEMO_USER_ID)
        .where(RecurringBill.is_active == True)
        .order_by(RecurringBill.due_day)
    )
    bills = result.scalars().all()
    
    today = datetime.now()
    current_day = today.day
    
    response_bills = []
    for bill in bills:
        # Calculate days until due
        if bill.due_day >= current_day:
            days_until = bill.due_day - current_day
        else:
            # Due date is in next month
            import calendar
            days_in_month = calendar.monthrange(today.year, today.month)[1]
            days_until = (days_in_month - current_day) + bill.due_day
        
        is_due_soon = days_until <= bill.reminder_days_before
        
        response_bills.append(RecurringBillResponse(
            id=bill.id,
            name=bill.name,
            amount=bill.amount,
            due_day=bill.due_day,
            category=bill.category,
            merchant=bill.merchant,
            is_autopay=bill.is_autopay,
            reminder_days_before=bill.reminder_days_before,
            is_active=bill.is_active,
            last_paid_date=bill.last_paid_date,
            days_until_due=days_until,
            is_due_soon=is_due_soon
        ))
    
    return response_bills


@app.post("/api/bills", response_model=RecurringBillResponse)
async def create_recurring_bill(
    bill: RecurringBillCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create a new recurring bill."""
    db_bill = RecurringBill(
        user_id=DEMO_USER_ID,
        name=bill.name,
        amount=bill.amount,
        due_day=bill.due_day,
        category=bill.category,
        merchant=bill.merchant,
        is_autopay=bill.is_autopay,
        reminder_days_before=bill.reminder_days_before
    )
    db.add(db_bill)
    await db.commit()
    await db.refresh(db_bill)
    
    return RecurringBillResponse(
        id=db_bill.id,
        name=db_bill.name,
        amount=db_bill.amount,
        due_day=db_bill.due_day,
        category=db_bill.category,
        merchant=db_bill.merchant,
        is_autopay=db_bill.is_autopay,
        reminder_days_before=db_bill.reminder_days_before,
        is_active=db_bill.is_active,
        last_paid_date=db_bill.last_paid_date,
        days_until_due=None,
        is_due_soon=False
    )


@app.put("/api/bills/{bill_id}/paid")
async def mark_bill_paid(bill_id: str, db: AsyncSession = Depends(get_db)):
    """Mark a bill as paid for this month."""
    result = await db.execute(
        select(RecurringBill).where(RecurringBill.id == bill_id)
    )
    bill = result.scalar_one_or_none()
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")
    
    bill.last_paid_date = datetime.now()
    await db.commit()
    return {"status": "ok", "message": f"Bill '{bill.name}' marked as paid"}


@app.delete("/api/bills/{bill_id}")
async def delete_recurring_bill(bill_id: str, db: AsyncSession = Depends(get_db)):
    """Delete a recurring bill."""
    result = await db.execute(
        select(RecurringBill).where(RecurringBill.id == bill_id)
    )
    bill = result.scalar_one_or_none()
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")
    
    await db.delete(bill)
    await db.commit()
    return {"status": "ok"}


@app.post("/api/bills/seed")
async def seed_recurring_bills(db: AsyncSession = Depends(get_db)):
    """Seed default recurring bills from config."""
    # Check if bills already exist
    result = await db.execute(
        select(RecurringBill).where(RecurringBill.user_id == DEMO_USER_ID)
    )
    existing = result.scalars().all()
    if existing:
        return {"status": "ok", "message": "Bills already seeded", "count": len(existing)}
    
    # Add default bills
    bills = get_recurring_bills()
    for bill_data in bills:
        bill = RecurringBill(
            user_id=DEMO_USER_ID,
            name=bill_data["name"],
            amount=bill_data["amount"],
            due_day=bill_data["due_day"],
            category=bill_data["category"],
            merchant=bill_data["merchant"],
            is_autopay=bill_data["is_autopay"],
            reminder_days_before=bill_data["reminder_days_before"]
        )
        db.add(bill)
    
    await db.commit()
    return {"status": "ok", "message": f"Seeded {len(bills)} recurring bills"}


# ============== Budget Planner Endpoints ==============

@app.get("/api/budget", response_model=BudgetSummaryResponse)
async def get_budget_summary(db: AsyncSession = Depends(get_db)):
    """Get budget summary with spending vs limits."""
    # Get budgets
    result = await db.execute(
        select(Budget)
        .where(Budget.user_id == DEMO_USER_ID)
        .where(Budget.is_active == True)
    )
    budgets = result.scalars().all()
    
    # No auto-seeding - users create their own budgets
    # Return empty if no budgets exist
    
    # Get this month's spending by category
    now = datetime.now()
    start_of_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    
    result = await db.execute(
        select(Transaction)
        .where(Transaction.user_id == DEMO_USER_ID)
        .where(Transaction.transaction_date >= start_of_month)
        .where(Transaction.is_income == False)
    )
    transactions = result.scalars().all()
    
    # Calculate spending by category
    spending_by_category = {}
    for txn in transactions:
        cat = txn.category
        spending_by_category[cat] = spending_by_category.get(cat, 0) + abs(txn.amount)
    
    # Build category statuses
    categories = []
    total_budget = 0
    total_spent = 0
    
    for budget in budgets:
        spent = spending_by_category.get(budget.category, 0)
        remaining = budget.monthly_limit - spent
        percentage = (spent / budget.monthly_limit * 100) if budget.monthly_limit > 0 else 0
        
        # Determine status
        if percentage >= 100:
            status = "over_budget"
        elif percentage >= 80:
            status = "near_limit"
        else:
            status = "under_budget"
        
        categories.append(BudgetCategoryStatus(
            category=budget.category,
            monthly_limit=budget.monthly_limit,
            spent=round(spent, 2),
            remaining=round(remaining, 2),
            percentage_used=round(percentage, 1),
            priority=budget.priority,
            status=status
        ))
        
        total_budget += budget.monthly_limit
        total_spent += spent
    
    # Calculate health score
    budget_usage = (total_spent / total_budget * 100) if total_budget > 0 else 0
    over_budget_count = sum(1 for c in categories if c.status == "over_budget")
    
    health_score = 100
    health_score -= min(30, budget_usage - 80) if budget_usage > 80 else 0
    health_score -= over_budget_count * 15
    health_score = max(0, min(100, health_score))
    
    # Generate recommendations
    recommendations = []
    for cat in categories:
        if cat.status == "over_budget":
            recommendations.append(f"⚠️ {cat.category} is ₹{abs(cat.remaining):.0f} over budget. Review spending.")
        elif cat.status == "near_limit":
            recommendations.append(f"⚡ {cat.category} at {cat.percentage_used:.0f}% - only ₹{cat.remaining:.0f} left.")
    
    if not recommendations:
        recommendations.append("✅ Great job! All categories are within budget.")
    
    # Add savings tip
    if total_spent < total_budget * 0.7:
        savings = total_budget - total_spent
        recommendations.append(f"💰 You can save ₹{savings:.0f} this month by maintaining current spending!")
    
    return BudgetSummaryResponse(
        total_budget=round(total_budget, 2),
        total_spent=round(total_spent, 2),
        total_remaining=round(total_budget - total_spent, 2),
        categories=categories,
        health_score=int(health_score),
        recommendations=recommendations
    )


@app.post("/api/budget", response_model=BudgetResponse)
async def create_or_update_budget(
    budget: BudgetCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create or update a budget category."""
    # Check if budget exists for this category
    result = await db.execute(
        select(Budget)
        .where(Budget.user_id == DEMO_USER_ID)
        .where(Budget.category == budget.category)
    )
    existing = result.scalar_one_or_none()
    
    if existing:
        existing.monthly_limit = budget.monthly_limit
        existing.priority = budget.priority
        existing.is_active = True
        await db.commit()
        await db.refresh(existing)
        return existing
    
    db_budget = Budget(
        user_id=DEMO_USER_ID,
        category=budget.category,
        monthly_limit=budget.monthly_limit,
        priority=budget.priority
    )
    db.add(db_budget)
    await db.commit()
    await db.refresh(db_budget)
    return db_budget


@app.delete("/api/budget/{category}")
async def delete_budget(category: str, db: AsyncSession = Depends(get_db)):
    """Delete a budget category."""
    result = await db.execute(
        select(Budget)
        .where(Budget.user_id == DEMO_USER_ID)
        .where(Budget.category == category)
    )
    budget = result.scalar_one_or_none()
    if not budget:
        raise HTTPException(status_code=404, detail="Budget not found")
    
    budget.is_active = False
    await db.commit()
    return {"status": "ok"}


@app.put("/api/budget/{category}", response_model=BudgetResponse)
async def update_budget_limit(
    category: str,
    update: BudgetUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update a specific budget category's limit."""
    result = await db.execute(
        select(Budget)
        .where(Budget.user_id == DEMO_USER_ID)
        .where(Budget.category == category)
    )
    budget = result.scalar_one_or_none()
    if not budget:
        raise HTTPException(status_code=404, detail="Budget category not found")
    
    if update.monthly_limit is not None:
        budget.monthly_limit = update.monthly_limit
    if update.priority is not None:
        budget.priority = update.priority
    if update.is_active is not None:
        budget.is_active = update.is_active
    
    await db.commit()
    await db.refresh(budget)
    return budget


@app.post("/api/goals/{goal_id}/contribute")
async def contribute_to_goal(
    goal_id: str,
    amount: float,
    db: AsyncSession = Depends(get_db)
):
    """Add a contribution to a savings goal."""
    result = await db.execute(
        select(SavingsGoal).where(SavingsGoal.id == goal_id)
    )
    goal = result.scalar_one_or_none()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    goal.current_amount += amount
    
    # Check if goal is now completed
    if goal.current_amount >= goal.target_amount:
        goal.is_completed = True
    
    await db.commit()
    await db.refresh(goal)
    
    progress = (goal.current_amount / goal.target_amount * 100) if goal.target_amount > 0 else 0
    
    return {
        "id": goal.id,
        "name": goal.name,
        "current_amount": goal.current_amount,
        "target_amount": goal.target_amount,
        "progress_percentage": round(progress, 1),
        "is_completed": goal.is_completed,
        "amount_added": amount
    }


# ============== Income Boost Tips ==============

INCOME_BOOST_TIPS = {
    "delivery": {
        "platforms": ["Swiggy", "Zomato", "Dunzo", "Blinkit", "Zepto", "BigBasket"],
        "tips": [
            {
                "title": "Multi-App Strategy",
                "description": "Sign up for multiple delivery platforms and switch based on demand and surge pricing.",
                "potential_earning": "₹2,000-5,000/month extra",
                "difficulty": "Easy",
                "icon": "📱"
            },
            {
                "title": "Peak Hours Optimization", 
                "description": "Focus on lunch (12-2 PM) and dinner rush (7-10 PM). Weekends and rainy days have higher demand.",
                "potential_earning": "₹3,000-6,000/month extra",
                "difficulty": "Medium",
                "icon": "⏰"
            },
            {
                "title": "Strategic Positioning",
                "description": "Park near IT parks during lunch, residential areas during dinner. Know your city's hotspots.",
                "potential_earning": "₹1,500-3,000/month extra",
                "difficulty": "Medium",
                "icon": "📍"
            },
            {
                "title": "Maintain High Ratings",
                "description": "Be polite, deliver carefully. Higher ratings = priority orders on most platforms.",
                "potential_earning": "More consistent orders",
                "difficulty": "Easy",
                "icon": "⭐"
            },
            {
                "title": "Referral Bonuses",
                "description": "Refer other delivery partners. Most platforms offer ₹500-2000 per successful referral.",
                "potential_earning": "₹1,000-3,000/month passive",
                "difficulty": "Easy",
                "icon": "👥"
            }
        ]
    },
    "ride_hailing": {
        "platforms": ["Ola", "Uber", "Rapido", "BluSmart"],
        "tips": [
            {
                "title": "Airport & Railway Runs",
                "description": "Position near airports and railway stations for long-distance, higher-fare rides.",
                "potential_earning": "₹3,000-8,000/month extra",
                "difficulty": "Medium",
                "icon": "✈️"
            },
            {
                "title": "Corporate Tie-ups",
                "description": "Build relationships with corporate employees for regular office commute bookings.",
                "potential_earning": "₹4,000-7,000/month fixed",
                "difficulty": "Medium",
                "icon": "🏢"
            },
            {
                "title": "Event Days",
                "description": "Work during IPL matches, concerts, festivals. Surge pricing can be 2-3x normal rates.",
                "potential_earning": "₹2,000-5,000/event day",
                "difficulty": "Easy",
                "icon": "🎉"
            },
            {
                "title": "Outstation Trips",
                "description": "Accept outstation bookings for higher per-trip earnings. Plan return trips wisely.",
                "potential_earning": "₹5,000-15,000/trip",
                "difficulty": "Medium",
                "icon": "🚗"
            }
        ]
    },
    "general": {
        "platforms": [],
        "tips": [
            {
                "title": "Add Complementary Services",
                "description": "Combine delivery with ride-hailing, or add Urban Company skills (AC repair, cleaning).",
                "potential_earning": "₹5,000-10,000/month extra",
                "difficulty": "Medium",
                "icon": "🔧"
            },
            {
                "title": "Reduce Fuel Costs",
                "description": "Maintain tire pressure, avoid aggressive driving. Use fuel cashback apps.",
                "potential_earning": "₹1,500-2,500/month saved",
                "difficulty": "Easy",
                "icon": "⛽"
            },
            {
                "title": "Track Expenses for Tax",
                "description": "Log all expenses (fuel, maintenance, phone). Claim deductions under Section 44AD.",
                "potential_earning": "₹5,000-15,000/year tax savings",
                "difficulty": "Easy",
                "icon": "📊"
            },
            {
                "title": "Side Hustles During Off-Peak",
                "description": "Try Meesho reselling, local shop deliveries, or errand services in slow hours.",
                "potential_earning": "₹3,000-8,000/month extra",
                "difficulty": "Medium",
                "icon": "💼"
            },
            {
                "title": "Upskill for Premium Roles",
                "description": "Get food safety certification, learn basic English, improve customer skills.",
                "potential_earning": "Access to premium/priority orders",
                "difficulty": "Medium",
                "icon": "📚"
            },
            {
                "title": "Vehicle Upgrade Planning",
                "description": "Save for EV bike/scooter. Lower running costs and some platforms offer EV bonuses.",
                "potential_earning": "₹3,000-5,000/month saved long-term",
                "difficulty": "Hard",
                "icon": "🔋"
            }
        ]
    }
}

@app.get("/api/income-boost-tips")
async def get_income_boost_tips(
    category: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """Get personalized income boost tips for gig workers."""
    
    # Get user profile to personalize tips
    result = await db.execute(
        select(User).where(User.id == DEMO_USER_ID)
    )
    user = result.scalar_one_or_none()
    
    user_platforms = []
    occupation = "general"
    
    if user:
        if user.gig_platforms:
            user_platforms = [p.strip().lower() for p in user.gig_platforms.split(",")]
        if user.occupation:
            occ_lower = user.occupation.lower()
            if any(word in occ_lower for word in ["delivery", "swiggy", "zomato", "dunzo"]):
                occupation = "delivery"
            elif any(word in occ_lower for word in ["driver", "cab", "ola", "uber", "rapido"]):
                occupation = "ride_hailing"
    
    # Override with category if provided
    if category and category in INCOME_BOOST_TIPS:
        occupation = category
    
    # Get tips for the occupation
    tips_data = INCOME_BOOST_TIPS.get(occupation, INCOME_BOOST_TIPS["general"])
    general_tips = INCOME_BOOST_TIPS["general"]["tips"]
    
    # Combine occupation-specific tips with general tips
    all_tips = tips_data["tips"] + [t for t in general_tips if t not in tips_data["tips"]]
    
    # Calculate potential total boost
    total_min = 0
    total_max = 0
    for tip in all_tips[:6]:  # Top 6 tips
        earning = tip["potential_earning"]
        if "₹" in earning and "-" in earning:
            try:
                parts = earning.replace("₹", "").replace(",", "").split("/")[0]
                if "-" in parts:
                    min_val, max_val = parts.split("-")
                    total_min += int(min_val.strip())
                    total_max += int(max_val.strip())
            except:
                pass
    
    return {
        "occupation": occupation,
        "user_platforms": user_platforms,
        "recommended_platforms": tips_data.get("platforms", []),
        "tips": all_tips,
        "potential_monthly_boost": {
            "min": total_min,
            "max": total_max,
            "formatted": f"₹{total_min:,} - ₹{total_max:,}/month"
        },
        "categories": list(INCOME_BOOST_TIPS.keys())
    }


# ============== Run Server ==============

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
