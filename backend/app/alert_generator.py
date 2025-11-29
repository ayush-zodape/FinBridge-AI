"""
Proactive Alert Generation Engine for FinBridge AI

Analyzes real transaction data and user behavior to generate smart, 
contextual alerts that help users make better financial decisions.
"""
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from dataclasses import dataclass
from enum import Enum


class AlertType(str, Enum):
    LOW_BALANCE = "low_balance"
    OVERSPEND = "overspend"
    UNUSUAL_ACTIVITY = "unusual"
    TAX_REMINDER = "tax_reminder"
    GOAL_PROGRESS = "goal_progress"
    GOAL_MILESTONE = "goal_milestone"
    INCOME_DROP = "income_drop"
    INCOME_BOOST = "income_boost"
    SPENDING_TIP = "tip"
    SAVINGS_OPPORTUNITY = "savings_opportunity"


class AlertSeverity(str, Enum):
    INFO = "info"
    WARNING = "warning"
    CRITICAL = "critical"


@dataclass
class GeneratedAlert:
    """A proactively generated alert."""
    type: AlertType
    severity: AlertSeverity
    title: str
    message: str
    action_url: Optional[str] = None
    action_text: Optional[str] = None


def analyze_spending_patterns(
    transactions: List[dict],
    days: int = 30
) -> Dict[str, Any]:
    """Analyze spending patterns from transactions."""
    cutoff = datetime.now() - timedelta(days=days)
    recent_txns = [
        t for t in transactions 
        if not t.get("is_income") and 
        datetime.fromisoformat(str(t.get("transaction_date", "")).replace("Z", "")) > cutoff
    ]
    
    # Category breakdown
    category_spending = {}
    for txn in recent_txns:
        cat = txn.get("category", "Other")
        category_spending[cat] = category_spending.get(cat, 0) + abs(txn.get("amount", 0))
    
    # Daily average
    total_spending = sum(category_spending.values())
    daily_avg = total_spending / days if days > 0 else 0
    
    return {
        "total": total_spending,
        "daily_avg": daily_avg,
        "by_category": category_spending,
        "transaction_count": len(recent_txns)
    }


def analyze_income_patterns(
    transactions: List[dict],
    days: int = 30
) -> Dict[str, Any]:
    """Analyze income patterns from transactions."""
    cutoff = datetime.now() - timedelta(days=days)
    income_txns = [
        t for t in transactions 
        if t.get("is_income") and 
        datetime.fromisoformat(str(t.get("transaction_date", "")).replace("Z", "")) > cutoff
    ]
    
    # Source breakdown
    source_income = {}
    for txn in income_txns:
        source = txn.get("merchant", "Other")
        source_income[source] = source_income.get(source, 0) + txn.get("amount", 0)
    
    total_income = sum(source_income.values())
    
    return {
        "total": total_income,
        "by_source": source_income,
        "transaction_count": len(income_txns)
    }


def generate_low_balance_alert(
    current_balance: float,
    monthly_expenses: float,
    emergency_fund_target: float = None
) -> Optional[GeneratedAlert]:
    """Generate alert if balance is dangerously low."""
    
    # Critical: Less than 1 week of expenses
    weekly_expenses = monthly_expenses / 4
    
    if current_balance < weekly_expenses:
        return GeneratedAlert(
            type=AlertType.LOW_BALANCE,
            severity=AlertSeverity.CRITICAL,
            title="🚨 Balance critically low",
            message=f"Your balance (₹{current_balance:,.0f}) covers less than a week of expenses. "
                   f"Consider reducing non-essential spending until your next income.",
            action_text="View Budget",
            action_url="/dashboard"
        )
    
    # Warning: Less than 2 weeks of expenses
    if current_balance < weekly_expenses * 2:
        return GeneratedAlert(
            type=AlertType.LOW_BALANCE,
            severity=AlertSeverity.WARNING,
            title="⚠️ Balance getting low",
            message=f"Your balance (₹{current_balance:,.0f}) will cover about {current_balance/weekly_expenses:.0f} weeks "
                   f"of typical expenses. Plan your spending carefully.",
            action_text="See Spending",
            action_url="/dashboard"
        )
    
    # Emergency fund check
    if emergency_fund_target and current_balance < emergency_fund_target * 0.25:
        return GeneratedAlert(
            type=AlertType.LOW_BALANCE,
            severity=AlertSeverity.INFO,
            title="💰 Emergency fund below target",
            message=f"Your emergency fund is at ₹{current_balance:,.0f}, which is "
                   f"{(current_balance/emergency_fund_target)*100:.0f}% of your ₹{emergency_fund_target:,.0f} target. "
                   f"Try to add a little each week.",
            action_text="Set Goal",
            action_url="/goals"
        )
    
    return None


def generate_overspend_alerts(
    current_spending: Dict[str, float],
    previous_spending: Dict[str, float],
    threshold_pct: float = 0.20
) -> List[GeneratedAlert]:
    """Generate alerts for categories where spending increased significantly."""
    alerts = []
    
    for category, current_amount in current_spending.items():
        previous_amount = previous_spending.get(category, 0)
        
        if previous_amount > 500:  # Only alert on meaningful categories (₹500+)
            increase_pct = (current_amount - previous_amount) / previous_amount if previous_amount > 0 else 0
            
            if increase_pct > threshold_pct:
                increase_rupees = current_amount - previous_amount
                alerts.append(GeneratedAlert(
                    type=AlertType.OVERSPEND,
                    severity=AlertSeverity.WARNING if increase_pct > 0.5 else AlertSeverity.INFO,
                    title=f"📊 {category} spending up {increase_pct*100:.0f}%",
                    message=f"You've spent ₹{increase_rupees:,.0f} more on {category.lower()} than last month. "
                           f"Total: ₹{current_amount:,.0f} vs ₹{previous_amount:,.0f} previously.",
                    action_text="Get Tips",
                    action_url="/chat"
                ))
    
    return alerts[:3]  # Limit to top 3 overspend alerts


def generate_income_alerts(
    current_income: Dict[str, float],
    previous_income: Dict[str, float],
    threshold_pct: float = 0.15
) -> List[GeneratedAlert]:
    """Generate alerts for significant income changes."""
    alerts = []
    
    current_total = sum(current_income.values())
    previous_total = sum(previous_income.values())
    
    if previous_total > 0:
        change_pct = (current_total - previous_total) / previous_total
        
        if change_pct < -threshold_pct:
            # Income dropped
            alerts.append(GeneratedAlert(
                type=AlertType.INCOME_DROP,
                severity=AlertSeverity.WARNING,
                title=f"📉 Income down {abs(change_pct)*100:.0f}% this period",
                message=f"Your income is ₹{abs(current_total - previous_total):,.0f} lower than last period. "
                       f"Consider picking up extra gigs or reducing discretionary spending.",
                action_text="Get Advice",
                action_url="/chat"
            ))
        elif change_pct > threshold_pct:
            # Income increased
            extra = current_total - previous_total
            alerts.append(GeneratedAlert(
                type=AlertType.INCOME_BOOST,
                severity=AlertSeverity.INFO,
                title=f"📈 Great week! Income up {change_pct*100:.0f}%",
                message=f"You earned ₹{extra:,.0f} more than usual! Consider putting "
                       f"₹{extra*0.5:,.0f} toward savings or your emergency fund.",
                action_text="Set Goal",
                action_url="/goals"
            ))
    
    return alerts


def generate_tax_reminder_alert(
    quarterly_amount: float,
    due_date: datetime,
    days_until_due: int
) -> Optional[GeneratedAlert]:
    """Generate tax payment reminder alerts."""
    
    if days_until_due <= 0:
        return GeneratedAlert(
            type=AlertType.TAX_REMINDER,
            severity=AlertSeverity.CRITICAL,
            title="🚨 Advance tax payment OVERDUE",
            message=f"Your estimated tax payment of ₹{quarterly_amount:,.0f} was due "
                   f"{due_date.strftime('%B %d')}. Pay ASAP to avoid penalties and interest.",
            action_text="View Tax Info",
            action_url="/dashboard"
        )
    
    if days_until_due <= 7:
        return GeneratedAlert(
            type=AlertType.TAX_REMINDER,
            severity=AlertSeverity.WARNING,
            title=f"⏰ Tax payment due in {days_until_due} days",
            message=f"Your Q{(due_date.month-1)//3 + 1} advance tax payment of ₹{quarterly_amount:,.0f} "
                   f"is due {due_date.strftime('%B %d')}. Make sure you have funds set aside.",
            action_text="View Tax Estimate",
            action_url="/dashboard"
        )
    
    if days_until_due <= 30:
        return GeneratedAlert(
            type=AlertType.TAX_REMINDER,
            severity=AlertSeverity.INFO,
            title=f"🔔 Tax payment coming up",
            message=f"Your advance tax payment of ~₹{quarterly_amount:,.0f} is due "
                   f"{due_date.strftime('%B %d')} ({days_until_due} days). Start setting aside funds now.",
            action_text="See Details",
            action_url="/dashboard"
        )
    
    return None


def generate_goal_alerts(
    goals: List[dict]
) -> List[GeneratedAlert]:
    """Generate alerts for savings goal progress and milestones."""
    alerts = []
    
    for goal in goals:
        name = goal.get("name", "Goal")
        target = goal.get("target_amount", 0)
        current = goal.get("current_amount", 0)
        deadline = goal.get("deadline")
        
        if target <= 0:
            continue
            
        progress = (current / target) * 100
        
        # Milestone alerts
        if 49 < progress <= 51:
            alerts.append(GeneratedAlert(
                type=AlertType.GOAL_MILESTONE,
                severity=AlertSeverity.INFO,
                title=f"🎯 Halfway to {name}!",
                message=f"You've saved ₹{current:,.0f} of your ₹{target:,.0f} goal - that's 50%! "
                       f"Keep up the great work!",
                action_text="View Goals",
                action_url="/goals"
            ))
        elif 74 < progress <= 76:
            alerts.append(GeneratedAlert(
                type=AlertType.GOAL_MILESTONE,
                severity=AlertSeverity.INFO,
                title=f"🔥 75% of the way to {name}!",
                message=f"Only ₹{target - current:,.0f} left to reach your ₹{target:,.0f} goal! "
                       f"You're almost there!",
                action_text="View Goals",
                action_url="/goals"
            ))
        elif progress >= 100:
            alerts.append(GeneratedAlert(
                type=AlertType.GOAL_MILESTONE,
                severity=AlertSeverity.INFO,
                title=f"🎉 {name} goal achieved!",
                message=f"Congratulations! You've reached your ₹{target:,.0f} savings goal! "
                       f"Time to set a new target?",
                action_text="Set New Goal",
                action_url="/goals"
            ))
        
        # Deadline warning
        if deadline and progress < 100:
            try:
                deadline_date = datetime.fromisoformat(str(deadline).replace("Z", ""))
                days_left = (deadline_date - datetime.now()).days
                
                if 0 < days_left <= 30:
                    remaining = target - current
                    weekly_needed = remaining / (days_left / 7) if days_left > 0 else remaining
                    
                    if weekly_needed > 0:
                        alerts.append(GeneratedAlert(
                            type=AlertType.GOAL_PROGRESS,
                            severity=AlertSeverity.WARNING if days_left <= 14 else AlertSeverity.INFO,
                            title=f"⏳ {days_left} days left for {name}",
                            message=f"You need to save ₹{weekly_needed:,.0f}/week to reach your "
                                   f"₹{target:,.0f} goal by the deadline.",
                            action_text="View Goal",
                            action_url="/goals"
                        ))
            except (ValueError, TypeError):
                pass
    
    return alerts[:2]  # Limit goal alerts


def generate_spending_tip(
    spending_by_category: Dict[str, float],
    total_income: float
) -> Optional[GeneratedAlert]:
    """Generate smart spending tips based on patterns."""
    
    if not spending_by_category or total_income <= 0:
        return None
    
    tips = []
    
    # Food spending tip
    food_spending = spending_by_category.get("Food", 0)
    if food_spending > total_income * 0.15:
        tips.append(GeneratedAlert(
            type=AlertType.SPENDING_TIP,
            severity=AlertSeverity.INFO,
            title="🍽️ Food spending tip",
            message=f"Food is {food_spending/total_income*100:.0f}% of your income (₹{food_spending:,.0f}). "
                   f"Cooking at home could save you ₹3,000+/month.",
            action_text="Get More Tips",
            action_url="/chat"
        ))
    
    # Entertainment/subscriptions tip
    entertainment = spending_by_category.get("Entertainment", 0)
    if entertainment > 1000:
        tips.append(GeneratedAlert(
            type=AlertType.SPENDING_TIP,
            severity=AlertSeverity.INFO,
            title="🎬 Subscription check",
            message=f"You're spending ₹{entertainment:,.0f} on entertainment. "
                   f"Review your subscriptions - are you using them all?",
            action_text="Review Spending",
            action_url="/dashboard"
        ))
    
    # Transportation tip for gig workers
    transport = spending_by_category.get("Transportation", 0)
    if transport > total_income * 0.20:
        tips.append(GeneratedAlert(
            type=AlertType.SPENDING_TIP,
            severity=AlertSeverity.INFO,
            title="🚗 High transportation costs",
            message=f"Transportation is {transport/total_income*100:.0f}% of income. "
                   f"Track fuel expenses for tax deductions - you could save ₹{transport*0.15:,.0f}+ on taxes.",
            action_text="Tax Info",
            action_url="/dashboard"
        ))
    
    # Return random tip to avoid repetition
    if tips:
        import random
        return random.choice(tips)
    
    return None


async def run_alert_generation(
    user_id: str,
    transactions: List[dict],
    accounts: List[dict],
    goals: List[dict] = None,
    tax_estimate: dict = None,
    existing_alert_types: List[str] = None
) -> List[GeneratedAlert]:
    """
    Main function to generate all proactive alerts for a user.
    
    Args:
        user_id: User identifier
        transactions: All user transactions
        accounts: User's accounts with balances
        goals: User's savings goals
        tax_estimate: Tax calculation results
        existing_alert_types: Types of alerts already shown (to avoid duplicates)
    
    Returns:
        List of generated alerts
    """
    alerts = []
    existing = existing_alert_types or []
    
    # Calculate current balance
    current_balance = sum(acc.get("balance", 0) for acc in accounts)
    
    # Analyze current and previous periods
    current_spending = analyze_spending_patterns(transactions, days=30)
    previous_spending = analyze_spending_patterns(transactions, days=60)
    # Subtract current from previous to get just the previous period
    for cat in previous_spending["by_category"]:
        previous_spending["by_category"][cat] -= current_spending["by_category"].get(cat, 0)
    
    current_income = analyze_income_patterns(transactions, days=14)
    previous_income = analyze_income_patterns(transactions, days=28)
    for src in previous_income["by_source"]:
        previous_income["by_source"][src] -= current_income["by_source"].get(src, 0)
    
    # 1. Low balance alerts
    if AlertType.LOW_BALANCE.value not in existing:
        emergency_target = None
        if goals:
            emergency_goals = [g for g in goals if "emergency" in g.get("name", "").lower() or g.get("category") == "emergency"]
            if emergency_goals:
                emergency_target = emergency_goals[0].get("target_amount", 5000)
        
        low_balance_alert = generate_low_balance_alert(
            current_balance,
            current_spending["total"],
            emergency_target
        )
        if low_balance_alert:
            alerts.append(low_balance_alert)
    
    # 2. Overspending alerts
    if AlertType.OVERSPEND.value not in existing:
        overspend_alerts = generate_overspend_alerts(
            current_spending["by_category"],
            previous_spending["by_category"]
        )
        alerts.extend(overspend_alerts)
    
    # 3. Income change alerts
    income_alerts = generate_income_alerts(
        current_income["by_source"],
        previous_income["by_source"]
    )
    alerts.extend(income_alerts)
    
    # 4. Tax reminders
    if tax_estimate and AlertType.TAX_REMINDER.value not in existing:
        next_due = tax_estimate.get("next_due_date")
        quarterly_amount = tax_estimate.get("quarterly_payment", 0)
        
        if next_due and quarterly_amount > 0:
            try:
                due_date = datetime.fromisoformat(str(next_due).replace("Z", ""))
                days_until = (due_date - datetime.now()).days
                
                tax_alert = generate_tax_reminder_alert(quarterly_amount, due_date, days_until)
                if tax_alert:
                    alerts.append(tax_alert)
            except (ValueError, TypeError):
                pass
    
    # 5. Goal progress alerts
    if goals and AlertType.GOAL_PROGRESS.value not in existing:
        goal_alerts = generate_goal_alerts(goals)
        alerts.extend(goal_alerts)
    
    # 6. Spending tips (occasional)
    if AlertType.SPENDING_TIP.value not in existing:
        tip = generate_spending_tip(
            current_spending["by_category"],
            current_income["total"] or current_spending["total"] * 1.2  # Estimate if no income data
        )
        if tip:
            alerts.append(tip)
    
    return alerts
