"""
FinBridge AI - Agentic Engine
True autonomous agent capabilities with planning, tool use, and action execution.

This module transforms FinBridge from a reactive assistant to a proactive agent that:
1. Plans multi-step actions
2. Uses tools to gather information and take actions
3. Makes autonomous decisions within user-defined boundaries
4. Learns from user behavior patterns
5. Executes actions on behalf of the user
"""
import asyncio
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional, Callable
from dataclasses import dataclass, field
from enum import Enum
import json

logger = logging.getLogger("finbridge.agentic")


class ActionType(str, Enum):
    """Types of autonomous actions the agent can take."""
    # Information gathering
    ANALYZE_SPENDING = "analyze_spending"
    CHECK_BALANCE = "check_balance"
    REVIEW_GOALS = "review_goals"
    CALCULATE_TAX = "calculate_tax"
    
    # Recommendations (passive)
    SUGGEST_BUDGET = "suggest_budget"
    SUGGEST_SAVINGS = "suggest_savings"
    WARN_OVERSPEND = "warn_overspend"
    
    # Autonomous actions (with permission)
    AUTO_CATEGORIZE = "auto_categorize"  # Categorize transactions
    AUTO_SAVE = "auto_save"  # Move money to savings
    AUTO_BUDGET_ADJUST = "auto_budget_adjust"  # Adjust budget limits
    SCHEDULE_REMINDER = "schedule_reminder"  # Set bill reminders
    
    # Communication
    SEND_ALERT = "send_alert"
    SEND_SUMMARY = "send_summary"
    PROACTIVE_CHECK_IN = "proactive_check_in"


class AgentGoal(str, Enum):
    """High-level goals the agent works toward."""
    MAXIMIZE_SAVINGS = "maximize_savings"
    REDUCE_EXPENSES = "reduce_expenses"
    BUILD_EMERGENCY_FUND = "build_emergency_fund"
    PAY_OFF_DEBT = "pay_off_debt"
    ACHIEVE_GOAL = "achieve_goal"
    MAINTAIN_BUDGET = "maintain_budget"
    TAX_COMPLIANCE = "tax_compliance"


@dataclass
class AgentAction:
    """Represents a planned action."""
    action_type: ActionType
    description: str
    parameters: Dict[str, Any] = field(default_factory=dict)
    priority: int = 5  # 1-10, higher = more urgent
    requires_approval: bool = True
    estimated_impact: Optional[str] = None
    scheduled_for: Optional[datetime] = None


@dataclass
class AgentPlan:
    """A multi-step plan to achieve a goal."""
    goal: AgentGoal
    steps: List[AgentAction]
    created_at: datetime = field(default_factory=datetime.utcnow)
    status: str = "pending"  # pending, executing, completed, failed
    context: Dict[str, Any] = field(default_factory=dict)


@dataclass
class UserPreferences:
    """User's preferences for agent autonomy."""
    # What the agent is allowed to do automatically
    auto_categorize_transactions: bool = True
    auto_adjust_budgets: bool = False  # More intrusive, needs explicit consent
    auto_save_surplus: bool = False
    auto_save_percentage: float = 0.0  # % of surplus to auto-save
    
    # Notification preferences
    daily_summary: bool = True
    weekly_summary: bool = True
    instant_alerts_threshold: float = 0.0  # Alert if balance drops below
    
    # Goals
    primary_goal: AgentGoal = AgentGoal.MAINTAIN_BUDGET
    secondary_goals: List[AgentGoal] = field(default_factory=list)
    
    # Risk tolerance for suggestions
    risk_tolerance: str = "conservative"  # conservative, moderate, aggressive


class FinBridgeAgenticEngine:
    """
    The core agentic AI engine that makes FinBridge truly autonomous.
    
    Key Capabilities:
    1. OBSERVE: Continuously monitors financial data
    2. ORIENT: Analyzes patterns and identifies opportunities/risks
    3. DECIDE: Creates plans to achieve user goals
    4. ACT: Executes actions (with appropriate permissions)
    """
    
    def __init__(self, db_session_maker):
        self.db_session_maker = db_session_maker
        self.tools: Dict[str, Callable] = {}
        self.active_plans: Dict[str, AgentPlan] = {}
        self.user_preferences: Dict[str, UserPreferences] = {}
        self._register_tools()
    
    def _register_tools(self):
        """Register the tools/capabilities the agent can use."""
        self.tools = {
            "get_balance": self._tool_get_balance,
            "get_spending_by_category": self._tool_get_spending,
            "get_income_sources": self._tool_get_income,
            "get_goals": self._tool_get_goals,
            "get_upcoming_bills": self._tool_get_bills,
            "calculate_savings_potential": self._tool_calc_savings,
            "create_budget_recommendation": self._tool_recommend_budget,
            "create_alert": self._tool_create_alert,
            "update_goal_progress": self._tool_update_goal,
            "transfer_to_savings": self._tool_transfer_savings,
            "adjust_budget": self._tool_adjust_budget,
        }
    
    # ==================== OBSERVE ====================
    
    async def observe(self, user_id: str) -> Dict[str, Any]:
        """
        Gather all relevant information about user's financial state.
        This is the agent's "perception" of the environment.
        """
        async with self.db_session_maker() as db:
            from app.models import User, Account, Transaction, SavingsGoal, Budget, RecurringBill
            from sqlalchemy import select
            from datetime import datetime, timedelta
            
            # Get user
            result = await db.execute(select(User).where(User.id == user_id))
            user = result.scalar_one_or_none()
            if not user:
                return {}
            
            # Get accounts
            result = await db.execute(select(Account).where(Account.user_id == user_id))
            accounts = result.scalars().all()
            total_balance = sum(a.balance for a in accounts)
            
            # Get recent transactions
            cutoff = datetime.utcnow() - timedelta(days=30)
            result = await db.execute(
                select(Transaction)
                .where(Transaction.user_id == user_id)
                .where(Transaction.transaction_date >= cutoff)
            )
            transactions = result.scalars().all()
            
            # Calculate spending
            spending_by_category = {}
            total_income = 0
            total_spending = 0
            
            for txn in transactions:
                if txn.is_income:
                    total_income += txn.amount
                else:
                    total_spending += abs(txn.amount)
                    cat = txn.category or "Other"
                    spending_by_category[cat] = spending_by_category.get(cat, 0) + abs(txn.amount)
            
            # Get goals
            result = await db.execute(
                select(SavingsGoal).where(SavingsGoal.user_id == user_id)
            )
            goals = result.scalars().all()
            
            # Get budgets
            result = await db.execute(
                select(Budget).where(Budget.user_id == user_id).where(Budget.is_active == True)
            )
            budgets = result.scalars().all()
            
            # Get upcoming bills
            result = await db.execute(
                select(RecurringBill).where(RecurringBill.user_id == user_id).where(RecurringBill.is_active == True)
            )
            bills = result.scalars().all()
            
            return {
                "user_id": user_id,
                "user_name": user.name,
                "income_type": user.income_type,
                "total_balance": total_balance,
                "total_income_30d": total_income,
                "total_spending_30d": total_spending,
                "net_cashflow": total_income - total_spending,
                "spending_by_category": spending_by_category,
                "savings_rate": (total_income - total_spending) / total_income if total_income > 0 else 0,
                "goals": [
                    {
                        "id": g.id,
                        "name": g.name,
                        "target": g.target_amount,
                        "current": g.current_amount,
                        "progress": g.current_amount / g.target_amount if g.target_amount > 0 else 0,
                        "deadline": g.deadline.isoformat() if g.deadline else None
                    }
                    for g in goals if not g.is_completed
                ],
                "budgets": {b.category: b.monthly_limit for b in budgets},
                "budget_status": {
                    b.category: {
                        "limit": b.monthly_limit,
                        "spent": spending_by_category.get(b.category, 0),
                        "remaining": b.monthly_limit - spending_by_category.get(b.category, 0),
                        "pct_used": spending_by_category.get(b.category, 0) / b.monthly_limit if b.monthly_limit > 0 else 0
                    }
                    for b in budgets
                },
                "upcoming_bills": [
                    {"name": b.name, "amount": b.amount, "due_day": b.due_day}
                    for b in bills
                ],
                "timestamp": datetime.utcnow().isoformat()
            }
    
    # ==================== ORIENT ====================
    
    async def orient(self, observation: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze the observation and identify:
        - Risks (things that need attention)
        - Opportunities (ways to improve)
        - Anomalies (unusual patterns)
        """
        analysis = {
            "risks": [],
            "opportunities": [],
            "anomalies": [],
            "health_score": 100
        }
        
        # Check balance risk
        balance = observation.get("total_balance", 0)
        monthly_spending = observation.get("total_spending_30d", 0)
        weekly_spending = monthly_spending / 4
        
        if balance < weekly_spending:
            analysis["risks"].append({
                "type": "critical_balance",
                "severity": "high",
                "message": f"Balance (₹{balance:,.0f}) covers less than 1 week of expenses",
                "suggested_action": ActionType.SEND_ALERT
            })
            analysis["health_score"] -= 30
        elif balance < weekly_spending * 2:
            analysis["risks"].append({
                "type": "low_balance",
                "severity": "medium",
                "message": f"Balance is getting low - only {balance/weekly_spending:.1f} weeks of expenses",
                "suggested_action": ActionType.WARN_OVERSPEND
            })
            analysis["health_score"] -= 15
        
        # Check budget violations
        for category, status in observation.get("budget_status", {}).items():
            if status["pct_used"] > 1.0:
                analysis["risks"].append({
                    "type": "budget_exceeded",
                    "severity": "medium",
                    "category": category,
                    "message": f"{category} budget exceeded by ₹{abs(status['remaining']):,.0f}",
                    "suggested_action": ActionType.AUTO_BUDGET_ADJUST
                })
                analysis["health_score"] -= 10
            elif status["pct_used"] > 0.8:
                analysis["risks"].append({
                    "type": "budget_warning",
                    "severity": "low",
                    "category": category,
                    "message": f"{category} at {status['pct_used']*100:.0f}% of budget",
                    "suggested_action": ActionType.WARN_OVERSPEND
                })
                analysis["health_score"] -= 5
        
        # Identify savings opportunities
        savings_rate = observation.get("savings_rate", 0)
        if savings_rate > 0.2:
            surplus = observation.get("net_cashflow", 0)
            analysis["opportunities"].append({
                "type": "surplus_savings",
                "message": f"You have ₹{surplus:,.0f} surplus this month - consider auto-saving",
                "suggested_action": ActionType.AUTO_SAVE,
                "potential_impact": f"₹{surplus * 0.5:,.0f} extra savings"
            })
        elif savings_rate < 0:
            analysis["risks"].append({
                "type": "negative_cashflow",
                "severity": "high",
                "message": "Spending more than earning this month",
                "suggested_action": ActionType.SUGGEST_BUDGET
            })
            analysis["health_score"] -= 20
        
        # Check goal progress
        for goal in observation.get("goals", []):
            if goal.get("deadline"):
                # Would need to calculate if on track
                if goal["progress"] < 0.5:
                    analysis["risks"].append({
                        "type": "goal_behind",
                        "severity": "low",
                        "goal": goal["name"],
                        "message": f"{goal['name']} only {goal['progress']*100:.0f}% complete",
                        "suggested_action": ActionType.SUGGEST_SAVINGS
                    })
        
        # Cap health score
        analysis["health_score"] = max(0, min(100, analysis["health_score"]))
        
        return analysis
    
    # ==================== DECIDE ====================
    
    async def decide(
        self, 
        user_id: str, 
        observation: Dict[str, Any], 
        analysis: Dict[str, Any]
    ) -> AgentPlan:
        """
        Create a plan of actions based on analysis.
        This is where the agent shows true decision-making.
        """
        prefs = self.user_preferences.get(user_id, UserPreferences())
        actions = []
        
        # Prioritize by severity
        high_risks = [r for r in analysis["risks"] if r.get("severity") == "high"]
        medium_risks = [r for r in analysis["risks"] if r.get("severity") == "medium"]
        opportunities = analysis["opportunities"]
        
        # Handle high-priority risks first
        for risk in high_risks:
            if risk["type"] == "critical_balance":
                actions.append(AgentAction(
                    action_type=ActionType.SEND_ALERT,
                    description=f"Send critical balance alert: {risk['message']}",
                    parameters={"severity": "critical", "message": risk["message"]},
                    priority=10,
                    requires_approval=False  # Critical alerts go immediately
                ))
            elif risk["type"] == "negative_cashflow":
                actions.append(AgentAction(
                    action_type=ActionType.SUGGEST_BUDGET,
                    description="Create budget reduction plan",
                    parameters={"current_spending": observation["spending_by_category"]},
                    priority=8,
                    requires_approval=True,
                    estimated_impact="Potential savings of ₹2,000-5,000/month"
                ))
        
        # Handle medium risks
        for risk in medium_risks:
            if risk["type"] == "budget_exceeded" and prefs.auto_adjust_budgets:
                actions.append(AgentAction(
                    action_type=ActionType.AUTO_BUDGET_ADJUST,
                    description=f"Adjust {risk.get('category')} budget based on actual spending",
                    parameters={"category": risk.get("category")},
                    priority=6,
                    requires_approval=not prefs.auto_adjust_budgets
                ))
            elif risk["type"] == "budget_warning":
                actions.append(AgentAction(
                    action_type=ActionType.WARN_OVERSPEND,
                    description=f"Warn about {risk.get('category')} spending",
                    parameters={"category": risk.get("category"), "message": risk["message"]},
                    priority=5,
                    requires_approval=False
                ))
        
        # Handle opportunities
        for opp in opportunities:
            if opp["type"] == "surplus_savings" and prefs.auto_save_surplus:
                surplus = observation.get("net_cashflow", 0)
                save_amount = surplus * prefs.auto_save_percentage
                if save_amount > 100:  # Only if meaningful amount
                    actions.append(AgentAction(
                        action_type=ActionType.AUTO_SAVE,
                        description=f"Auto-save ₹{save_amount:,.0f} from surplus",
                        parameters={"amount": save_amount},
                        priority=4,
                        requires_approval=not prefs.auto_save_surplus,
                        estimated_impact=opp.get("potential_impact")
                    ))
        
        # Proactive check-in if nothing urgent
        if not actions:
            actions.append(AgentAction(
                action_type=ActionType.PROACTIVE_CHECK_IN,
                description="Send positive check-in message",
                parameters={"health_score": analysis["health_score"]},
                priority=2,
                requires_approval=False
            ))
        
        # Sort by priority
        actions.sort(key=lambda a: a.priority, reverse=True)
        
        return AgentPlan(
            goal=prefs.primary_goal,
            steps=actions,
            context={"observation": observation, "analysis": analysis}
        )
    
    # ==================== ACT ====================
    
    async def act(self, user_id: str, plan: AgentPlan) -> List[Dict[str, Any]]:
        """
        Execute the plan, respecting approval requirements.
        Returns results of each action.
        """
        results = []
        
        for action in plan.steps:
            if action.requires_approval:
                # Queue for user approval
                results.append({
                    "action": action.action_type.value,
                    "status": "pending_approval",
                    "description": action.description,
                    "estimated_impact": action.estimated_impact
                })
            else:
                # Execute immediately
                try:
                    result = await self._execute_action(user_id, action)
                    results.append({
                        "action": action.action_type.value,
                        "status": "completed",
                        "result": result
                    })
                except Exception as e:
                    results.append({
                        "action": action.action_type.value,
                        "status": "failed",
                        "error": str(e)
                    })
        
        return results
    
    async def _execute_action(self, user_id: str, action: AgentAction) -> Dict[str, Any]:
        """Execute a single action."""
        if action.action_type == ActionType.SEND_ALERT:
            return await self._tool_create_alert(user_id, action.parameters)
        elif action.action_type == ActionType.WARN_OVERSPEND:
            return await self._tool_create_alert(user_id, {
                "type": "overspend",
                "severity": "warning",
                **action.parameters
            })
        elif action.action_type == ActionType.PROACTIVE_CHECK_IN:
            return await self._tool_create_alert(user_id, {
                "type": "check_in",
                "severity": "info",
                "title": "💚 Your finances are looking good!",
                "message": f"Health score: {action.parameters.get('health_score', 100)}/100. Keep it up!"
            })
        elif action.action_type == ActionType.AUTO_SAVE:
            return await self._tool_transfer_savings(user_id, action.parameters)
        elif action.action_type == ActionType.AUTO_BUDGET_ADJUST:
            return await self._tool_adjust_budget(user_id, action.parameters)
        
        return {"status": "no_handler"}
    
    # ==================== MAIN LOOP ====================
    
    async def run_cycle(self, user_id: str) -> Dict[str, Any]:
        """
        Run one complete OODA (Observe-Orient-Decide-Act) cycle.
        This is what makes the agent truly autonomous.
        """
        logger.info(f"🤖 Running agentic cycle for user {user_id}")
        
        # 1. OBSERVE
        observation = await self.observe(user_id)
        if not observation:
            return {"status": "error", "message": "Could not observe user state"}
        
        # 2. ORIENT
        analysis = await self.orient(observation)
        
        # 3. DECIDE
        plan = await self.decide(user_id, observation, analysis)
        
        # 4. ACT
        results = await self.act(user_id, plan)
        
        return {
            "status": "completed",
            "observation_summary": {
                "balance": observation.get("total_balance"),
                "health_score": analysis.get("health_score"),
                "risks_found": len(analysis.get("risks", [])),
                "opportunities_found": len(analysis.get("opportunities", []))
            },
            "actions_taken": len([r for r in results if r["status"] == "completed"]),
            "actions_pending": len([r for r in results if r["status"] == "pending_approval"]),
            "results": results
        }
    
    # ==================== TOOLS ====================
    
    async def _tool_get_balance(self, user_id: str, params: dict) -> float:
        """Tool: Get current balance."""
        obs = await self.observe(user_id)
        return obs.get("total_balance", 0)
    
    async def _tool_get_spending(self, user_id: str, params: dict) -> dict:
        """Tool: Get spending by category."""
        obs = await self.observe(user_id)
        return obs.get("spending_by_category", {})
    
    async def _tool_get_income(self, user_id: str, params: dict) -> float:
        """Tool: Get total income."""
        obs = await self.observe(user_id)
        return obs.get("total_income_30d", 0)
    
    async def _tool_get_goals(self, user_id: str, params: dict) -> list:
        """Tool: Get savings goals."""
        obs = await self.observe(user_id)
        return obs.get("goals", [])
    
    async def _tool_get_bills(self, user_id: str, params: dict) -> list:
        """Tool: Get upcoming bills."""
        obs = await self.observe(user_id)
        return obs.get("upcoming_bills", [])
    
    async def _tool_calc_savings(self, user_id: str, params: dict) -> dict:
        """Tool: Calculate savings potential."""
        obs = await self.observe(user_id)
        income = obs.get("total_income_30d", 0)
        spending = obs.get("total_spending_30d", 0)
        return {
            "current_savings": income - spending,
            "potential_savings": income * 0.2,  # Target 20% savings rate
            "gap": (income * 0.2) - (income - spending)
        }
    
    async def _tool_recommend_budget(self, user_id: str, params: dict) -> dict:
        """Tool: Create budget recommendation."""
        obs = await self.observe(user_id)
        income = obs.get("total_income_30d", 0)
        
        # 50/30/20 rule adapted for gig workers
        return {
            "needs": income * 0.50,  # Rent, food, transport
            "wants": income * 0.30,  # Entertainment, shopping
            "savings": income * 0.20,  # Emergency fund, goals
            "breakdown": {
                "Housing": income * 0.25,
                "Food": income * 0.15,
                "Transportation": income * 0.15,
                "Utilities": income * 0.05,
                "Entertainment": income * 0.10,
                "Shopping": income * 0.10,
                "Savings": income * 0.20
            }
        }
    
    async def _tool_create_alert(self, user_id: str, params: dict) -> dict:
        """Tool: Create an alert for the user."""
        async with self.db_session_maker() as db:
            from app.models import Alert
            
            alert = Alert(
                user_id=user_id,
                type=params.get("type", "tip"),
                severity=params.get("severity", "info"),
                title=params.get("title", "FinBridge AI Alert"),
                message=params.get("message", ""),
                is_read=False
            )
            db.add(alert)
            await db.commit()
            
            return {"alert_created": True, "title": alert.title}
    
    async def _tool_update_goal(self, user_id: str, params: dict) -> dict:
        """Tool: Update goal progress."""
        # Would update goal in database
        return {"updated": True}
    
    async def _tool_transfer_savings(self, user_id: str, params: dict) -> dict:
        """Tool: Transfer money to savings (simulated)."""
        amount = params.get("amount", 0)
        # In a real app, this would initiate a bank transfer
        # For now, we just log it
        logger.info(f"Would transfer ₹{amount:,.0f} to savings for user {user_id}")
        return {"transferred": amount, "status": "simulated"}
    
    async def _tool_adjust_budget(self, user_id: str, params: dict) -> dict:
        """Tool: Adjust budget limits."""
        category = params.get("category")
        # Would adjust budget in database
        return {"adjusted": True, "category": category}


# Singleton instance
_agentic_engine: Optional[FinBridgeAgenticEngine] = None


def get_agentic_engine(db_session_maker) -> FinBridgeAgenticEngine:
    """Get or create the agentic engine singleton."""
    global _agentic_engine
    if _agentic_engine is None:
        _agentic_engine = FinBridgeAgenticEngine(db_session_maker)
    return _agentic_engine
