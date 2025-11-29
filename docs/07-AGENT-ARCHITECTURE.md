# FinBridge AI - Agent Architecture & Autonomy Loop

## Agent System Overview

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                           AUTONOMOUS AGENT ARCHITECTURE                                  │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐   │
│  │                              PERCEPTION LAYER                                     │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │   │
│  │  │ Transaction │  │   User      │  │   Time      │  │  External   │              │   │
│  │  │   Events    │  │ Messages    │  │  Triggers   │  │   Signals   │              │   │
│  │  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘              │   │
│  │         │                │                │                │                      │   │
│  └─────────┴────────────────┴────────────────┴────────────────┴──────────────────────┘   │
│                                        │                                                 │
│                                        ▼                                                 │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐   │
│  │                              REASONING ENGINE                                     │   │
│  │                                                                                    │   │
│  │  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐               │   │
│  │  │  Context        │    │   Planning      │    │   Decision      │               │   │
│  │  │  Assembly       │───▶│   Module        │───▶│   Maker         │               │   │
│  │  │                 │    │                 │    │                 │               │   │
│  │  └─────────────────┘    └─────────────────┘    └─────────────────┘               │   │
│  │          │                      │                      │                          │   │
│  │          ▼                      ▼                      ▼                          │   │
│  │  ┌─────────────────────────────────────────────────────────────────────────┐     │   │
│  │  │                          LLM BACKBONE                                    │     │   │
│  │  │                    (GPT-4 / Claude 3 / Local)                           │     │   │
│  │  └─────────────────────────────────────────────────────────────────────────┘     │   │
│  │                                                                                    │   │
│  └──────────────────────────────────────────────────────────────────────────────────┘   │
│                                        │                                                 │
│                                        ▼                                                 │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐   │
│  │                               ACTION LAYER                                        │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │   │
│  │  │  Response   │  │   Alert     │  │   Insight   │  │  Memory     │              │   │
│  │  │  Generator  │  │   Trigger   │  │   Creator   │  │   Update    │              │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘              │   │
│  └──────────────────────────────────────────────────────────────────────────────────┘   │
│                                                                                          │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐   │
│  │                               MEMORY SYSTEM                                       │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │   │
│  │  │  Working    │  │  Episodic   │  │  Semantic   │  │  Procedural │              │   │
│  │  │  Memory     │  │  Memory     │  │  Memory     │  │  Memory     │              │   │
│  │  │ (Session)   │  │ (Events)    │  │ (Facts)     │  │ (Patterns)  │              │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘              │   │
│  └──────────────────────────────────────────────────────────────────────────────────┘   │
│                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Agent State Machine

```
                              ┌─────────────────┐
                              │     IDLE        │
                              │  (Monitoring)   │
                              └────────┬────────┘
                                       │
                    ┌──────────────────┼──────────────────┐
                    │                  │                  │
                    ▼                  ▼                  ▼
          ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
          │   USER_CHAT     │ │   PROACTIVE     │ │   SCHEDULED     │
          │   (Reactive)    │ │   (Alert)       │ │   (Routine)     │
          └────────┬────────┘ └────────┬────────┘ └────────┬────────┘
                   │                   │                   │
                   └──────────────────┬┴───────────────────┘
                                      │
                                      ▼
                            ┌─────────────────┐
                            │   PROCESSING    │
                            │ (Reasoning)     │
                            └────────┬────────┘
                                     │
                    ┌────────────────┼────────────────┐
                    │                │                │
                    ▼                ▼                ▼
          ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
          │   EXECUTING     │ │   WAITING       │ │   ERROR         │
          │   (Action)      │ │   (User Input)  │ │   (Recovery)    │
          └────────┬────────┘ └────────┬────────┘ └────────┬────────┘
                   │                   │                   │
                   └───────────────────┴───────────────────┘
                                       │
                                       ▼
                              ┌─────────────────┐
                              │   COMPLETED     │
                              │  (Log & Learn)  │
                              └────────┬────────┘
                                       │
                                       ▼
                              ┌─────────────────┐
                              │     IDLE        │
                              └─────────────────┘
```

---

## Core Agent Implementation

### Agent Orchestrator

```python
# agent/orchestrator.py

from enum import Enum
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Any
from datetime import datetime
import asyncio
import json

class AgentState(Enum):
    IDLE = "idle"
    USER_CHAT = "user_chat"
    PROACTIVE = "proactive"
    SCHEDULED = "scheduled"
    PROCESSING = "processing"
    EXECUTING = "executing"
    WAITING = "waiting"
    ERROR = "error"
    COMPLETED = "completed"

class TriggerType(Enum):
    USER_MESSAGE = "user_message"
    TRANSACTION_EVENT = "transaction_event"
    BALANCE_CHANGE = "balance_change"
    SCHEDULED_CHECK = "scheduled_check"
    BUDGET_THRESHOLD = "budget_threshold"
    GOAL_MILESTONE = "goal_milestone"
    RISK_ALERT = "risk_alert"
    DISTRESS_DETECTED = "distress_detected"

@dataclass
class AgentContext:
    """Complete context for agent reasoning."""
    
    # User context
    user_id: str
    user_profile: Dict
    user_preferences: Dict
    
    # Financial context
    current_balance: float
    accounts: List[Dict]
    recent_transactions: List[Dict]
    budgets: List[Dict]
    goals: List[Dict]
    
    # Computed context
    financial_health: Dict
    income_forecast: Dict
    spend_forecast: Dict
    cashflow_risk: Dict
    
    # Conversation context
    conversation_id: Optional[str] = None
    recent_messages: List[Dict] = field(default_factory=list)
    
    # Trigger context
    trigger_type: Optional[TriggerType] = None
    trigger_data: Dict = field(default_factory=dict)
    
    # Memory context
    relevant_memories: List[Dict] = field(default_factory=list)
    user_behavioral_profile: Dict = field(default_factory=dict)

@dataclass
class AgentAction:
    """Action to be executed by the agent."""
    
    action_type: str  # "respond", "alert", "insight", "update_memory", "escalate"
    payload: Dict
    priority: int = 5  # 1 (highest) to 10 (lowest)
    requires_confirmation: bool = False

class FinBridgeAgent:
    """Main autonomous agent orchestrator."""
    
    def __init__(
        self,
        llm_client,
        memory_service,
        ml_service,
        notification_service,
        safety_service
    ):
        self.llm = llm_client
        self.memory = memory_service
        self.ml = ml_service
        self.notifications = notification_service
        self.safety = safety_service
        
        self.state = AgentState.IDLE
        self.tools = self._register_tools()
    
    def _register_tools(self) -> Dict:
        """Register available tools/functions for the agent."""
        return {
            "get_account_balance": self._tool_get_balance,
            "get_recent_transactions": self._tool_get_transactions,
            "get_budget_status": self._tool_get_budget_status,
            "get_goal_progress": self._tool_get_goal_progress,
            "get_spending_breakdown": self._tool_get_spending_breakdown,
            "get_income_forecast": self._tool_get_income_forecast,
            "get_cashflow_projection": self._tool_get_cashflow_projection,
            "create_budget": self._tool_create_budget,
            "update_budget": self._tool_update_budget,
            "create_goal": self._tool_create_goal,
            "set_alert": self._tool_set_alert,
            "search_transactions": self._tool_search_transactions,
            "get_financial_advice": self._tool_get_advice,
            "calculate_savings_plan": self._tool_calculate_savings,
            "compare_spending_periods": self._tool_compare_spending,
        }
    
    async def process_trigger(
        self,
        trigger_type: TriggerType,
        trigger_data: Dict,
        user_id: str
    ) -> List[AgentAction]:
        """Main entry point for agent processing."""
        
        try:
            self.state = AgentState.PROCESSING
            
            # 1. Build context
            context = await self._build_context(user_id, trigger_type, trigger_data)
            
            # 2. Safety check
            safety_result = await self.safety.check_context(context)
            if safety_result.requires_intervention:
                return await self._handle_safety_intervention(context, safety_result)
            
            # 3. Determine intent and plan
            plan = await self._plan_response(context)
            
            # 4. Execute plan
            actions = await self._execute_plan(context, plan)
            
            # 5. Update memory
            await self._update_memory(context, actions)
            
            self.state = AgentState.COMPLETED
            return actions
            
        except Exception as e:
            self.state = AgentState.ERROR
            return await self._handle_error(e, user_id)
        finally:
            self.state = AgentState.IDLE
    
    async def _build_context(
        self,
        user_id: str,
        trigger_type: TriggerType,
        trigger_data: Dict
    ) -> AgentContext:
        """Assemble complete context for reasoning."""
        
        # Parallel data fetching
        user_data, financial_data, memory_data = await asyncio.gather(
            self._fetch_user_data(user_id),
            self._fetch_financial_data(user_id),
            self._fetch_memory_data(user_id, trigger_data)
        )
        
        # Build ML-computed features
        ml_features = await self._compute_ml_features(user_id, financial_data)
        
        return AgentContext(
            user_id=user_id,
            user_profile=user_data['profile'],
            user_preferences=user_data['preferences'],
            current_balance=financial_data['total_balance'],
            accounts=financial_data['accounts'],
            recent_transactions=financial_data['recent_transactions'],
            budgets=financial_data['budgets'],
            goals=financial_data['goals'],
            financial_health=ml_features['health'],
            income_forecast=ml_features['income_forecast'],
            spend_forecast=ml_features['spend_forecast'],
            cashflow_risk=ml_features['cashflow_risk'],
            conversation_id=trigger_data.get('conversation_id'),
            recent_messages=trigger_data.get('recent_messages', []),
            trigger_type=trigger_type,
            trigger_data=trigger_data,
            relevant_memories=memory_data['memories'],
            user_behavioral_profile=memory_data['behavioral_profile']
        )
    
    async def _plan_response(self, context: AgentContext) -> Dict:
        """Use LLM to plan the response strategy."""
        
        system_prompt = self._build_system_prompt(context)
        
        planning_prompt = f"""
Based on the current context, determine the best response strategy.

TRIGGER: {context.trigger_type.value}
TRIGGER DATA: {json.dumps(context.trigger_data, default=str)}

USER FINANCIAL SNAPSHOT:
- Balance: ${context.current_balance:,.2f}
- Cashflow Risk: {context.cashflow_risk.get('risk_level', 'unknown')}
- Active Budgets: {len(context.budgets)}
- Active Goals: {len(context.goals)}

RECENT CONVERSATION:
{self._format_recent_messages(context.recent_messages)}

RELEVANT MEMORIES:
{self._format_memories(context.relevant_memories)}

Respond with a JSON plan:
{{
    "intent": "what the user/trigger is asking for",
    "tools_needed": ["list of tools to call"],
    "response_type": "chat|alert|insight|action",
    "tone": "supportive|celebratory|cautious|urgent",
    "key_points": ["main points to address"],
    "personalization_notes": "how to personalize based on user profile"
}}
"""
        
        response = await self.llm.chat(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": planning_prompt}
            ],
            response_format={"type": "json_object"}
        )
        
        return json.loads(response.content)
    
    async def _execute_plan(
        self,
        context: AgentContext,
        plan: Dict
    ) -> List[AgentAction]:
        """Execute the planned response."""
        
        self.state = AgentState.EXECUTING
        actions = []
        
        # Execute required tools
        tool_results = {}
        for tool_name in plan.get('tools_needed', []):
            if tool_name in self.tools:
                tool_results[tool_name] = await self.tools[tool_name](context)
        
        # Generate response using LLM with tool results
        response = await self._generate_response(context, plan, tool_results)
        
        # Create appropriate actions
        if plan['response_type'] == 'chat':
            actions.append(AgentAction(
                action_type="respond",
                payload={
                    "message": response['message'],
                    "conversation_id": context.conversation_id,
                    "suggestions": response.get('suggestions', [])
                }
            ))
        
        elif plan['response_type'] == 'alert':
            actions.append(AgentAction(
                action_type="alert",
                payload={
                    "title": response['alert_title'],
                    "body": response['alert_body'],
                    "severity": response['severity'],
                    "action_url": response.get('action_url')
                },
                priority=self._get_alert_priority(response['severity'])
            ))
        
        elif plan['response_type'] == 'insight':
            actions.append(AgentAction(
                action_type="insight",
                payload={
                    "insight_type": response['insight_type'],
                    "title": response['title'],
                    "description": response['description'],
                    "data": response.get('data', {})
                }
            ))
        
        return actions
    
    def _build_system_prompt(self, context: AgentContext) -> str:
        """Build the system prompt for the LLM."""
        
        return f"""You are FinBridge AI, a compassionate and knowledgeable financial coaching assistant.

CORE IDENTITY:
- You help users understand and improve their financial health
- You are empathetic, especially with users facing financial stress
- You never judge spending decisions, only help optimize
- You celebrate wins, no matter how small
- You provide actionable, personalized advice

USER PROFILE:
- Name: {context.user_profile.get('display_name', 'there')}
- Income Type: {context.user_profile.get('income_type', 'unknown')}
- Financial Goals: {', '.join(g['name'] for g in context.goals[:3]) if context.goals else 'Not set'}
- Behavioral Profile: {context.user_behavioral_profile.get('cluster_name', 'unknown')}

COMMUNICATION PREFERENCES:
- Notification Frequency: {context.user_preferences.get('notification_frequency', 'normal')}
- Coaching Style: {context.user_preferences.get('coaching_style', 'balanced')}
- Language: Simple, clear, actionable

GUARDRAILS:
- Never provide specific investment advice
- Never recommend specific financial products
- If user mentions self-harm or severe distress, follow safety protocols
- Always respect user's financial autonomy
- Be honest about limitations

AVAILABLE TOOLS: {list(self.tools.keys())}

Respond naturally and helpfully while staying within these guidelines."""
    
    async def _generate_response(
        self,
        context: AgentContext,
        plan: Dict,
        tool_results: Dict
    ) -> Dict:
        """Generate the final response content."""
        
        generation_prompt = f"""
Generate a response based on this plan and data:

PLAN: {json.dumps(plan)}

TOOL RESULTS:
{json.dumps(tool_results, default=str, indent=2)}

USER MESSAGE (if any): {context.trigger_data.get('message', 'N/A')}

Generate a response that is:
1. {plan.get('tone', 'supportive')} in tone
2. Addresses: {', '.join(plan.get('key_points', []))}
3. Personalized: {plan.get('personalization_notes', '')}

Return JSON with appropriate fields for response_type: {plan['response_type']}
"""
        
        response = await self.llm.chat(
            messages=[
                {"role": "system", "content": self._build_system_prompt(context)},
                {"role": "user", "content": generation_prompt}
            ],
            response_format={"type": "json_object"}
        )
        
        return json.loads(response.content)
    
    # Tool implementations
    async def _tool_get_balance(self, context: AgentContext) -> Dict:
        return {
            "total_balance": context.current_balance,
            "by_account": [
                {"name": a['name'], "balance": a['current_balance']}
                for a in context.accounts
            ]
        }
    
    async def _tool_get_transactions(self, context: AgentContext) -> Dict:
        return {
            "transactions": context.recent_transactions[:20],
            "total_count": len(context.recent_transactions)
        }
    
    async def _tool_get_budget_status(self, context: AgentContext) -> Dict:
        return {
            "budgets": [
                {
                    "name": b['name'],
                    "limit": b['amount'],
                    "spent": b.get('current_spent', 0),
                    "remaining": b['amount'] - b.get('current_spent', 0),
                    "percent_used": (b.get('current_spent', 0) / b['amount'] * 100) if b['amount'] > 0 else 0
                }
                for b in context.budgets
            ]
        }
    
    async def _tool_get_goal_progress(self, context: AgentContext) -> Dict:
        return {
            "goals": [
                {
                    "name": g['name'],
                    "target": g['target_amount'],
                    "current": g['current_amount'],
                    "percent": (g['current_amount'] / g['target_amount'] * 100) if g['target_amount'] > 0 else 0,
                    "target_date": g.get('target_date')
                }
                for g in context.goals
            ]
        }
    
    async def _tool_get_spending_breakdown(self, context: AgentContext) -> Dict:
        # Aggregate spending by category
        breakdown = {}
        for txn in context.recent_transactions:
            if txn['amount'] < 0:
                cat = txn.get('category_name', 'Other')
                breakdown[cat] = breakdown.get(cat, 0) + abs(txn['amount'])
        
        return {
            "period": "last_30_days",
            "by_category": breakdown,
            "total": sum(breakdown.values())
        }
    
    async def _tool_get_income_forecast(self, context: AgentContext) -> Dict:
        return context.income_forecast
    
    async def _tool_get_cashflow_projection(self, context: AgentContext) -> Dict:
        return {
            "current_balance": context.current_balance,
            "risk_score": context.cashflow_risk.get('score'),
            "risk_level": context.cashflow_risk.get('risk_level'),
            "projected_shortfall": context.cashflow_risk.get('projected_shortfall'),
            "days_until_shortfall": context.cashflow_risk.get('days_until_shortfall'),
            "recommendations": context.cashflow_risk.get('recommendations', [])
        }
    
    # Additional tool stubs
    async def _tool_create_budget(self, context: AgentContext) -> Dict:
        # Would integrate with budget service
        return {"status": "tool_available", "requires_params": ["category", "amount", "period"]}
    
    async def _tool_update_budget(self, context: AgentContext) -> Dict:
        return {"status": "tool_available", "requires_params": ["budget_id", "updates"]}
    
    async def _tool_create_goal(self, context: AgentContext) -> Dict:
        return {"status": "tool_available", "requires_params": ["name", "target_amount", "target_date"]}
    
    async def _tool_set_alert(self, context: AgentContext) -> Dict:
        return {"status": "tool_available", "requires_params": ["alert_type", "threshold"]}
    
    async def _tool_search_transactions(self, context: AgentContext) -> Dict:
        return {"status": "tool_available", "requires_params": ["query"]}
    
    async def _tool_get_advice(self, context: AgentContext) -> Dict:
        return {"status": "tool_available", "topic": "general_financial_advice"}
    
    async def _tool_calculate_savings(self, context: AgentContext) -> Dict:
        return {"status": "tool_available", "requires_params": ["goal_amount", "timeline"]}
    
    async def _tool_compare_spending(self, context: AgentContext) -> Dict:
        return {"status": "tool_available", "requires_params": ["period1", "period2"]}
```

---

## Proactive Agent Triggers

### Trigger Definitions

```python
# agent/triggers.py

from dataclasses import dataclass
from typing import Callable, Dict, Any, Optional
from enum import Enum
from datetime import datetime, time

class TriggerPriority(Enum):
    CRITICAL = 1
    HIGH = 2
    MEDIUM = 3
    LOW = 4

@dataclass
class ProactiveTrigger:
    """Definition of a proactive agent trigger."""
    
    name: str
    description: str
    priority: TriggerPriority
    condition: Callable[[Dict], bool]
    cooldown_hours: int  # Minimum hours between triggers
    notification_channel: str  # push, email, in_app
    
# Trigger Definitions
PROACTIVE_TRIGGERS = [
    # Critical triggers
    ProactiveTrigger(
        name="low_balance_critical",
        description="Balance dropped below emergency threshold",
        priority=TriggerPriority.CRITICAL,
        condition=lambda ctx: ctx['balance'] < ctx.get('emergency_threshold', 100),
        cooldown_hours=4,
        notification_channel="push"
    ),
    
    ProactiveTrigger(
        name="upcoming_bill_insufficient_funds",
        description="Upcoming bill may cause overdraft",
        priority=TriggerPriority.CRITICAL,
        condition=lambda ctx: (
            ctx.get('upcoming_bill_amount', 0) > ctx['balance'] and
            ctx.get('days_until_bill', 999) <= 3
        ),
        cooldown_hours=12,
        notification_channel="push"
    ),
    
    # High priority triggers
    ProactiveTrigger(
        name="budget_exceeded",
        description="Budget limit exceeded",
        priority=TriggerPriority.HIGH,
        condition=lambda ctx: any(
            b['spent'] > b['limit'] for b in ctx.get('budgets', [])
        ),
        cooldown_hours=24,
        notification_channel="push"
    ),
    
    ProactiveTrigger(
        name="unusual_spending_detected",
        description="Spending significantly higher than usual",
        priority=TriggerPriority.HIGH,
        condition=lambda ctx: (
            ctx.get('weekly_spend', 0) > ctx.get('avg_weekly_spend', 0) * 1.5
        ),
        cooldown_hours=48,
        notification_channel="push"
    ),
    
    ProactiveTrigger(
        name="large_transaction",
        description="Unusually large transaction detected",
        priority=TriggerPriority.HIGH,
        condition=lambda ctx: ctx.get('transaction_amount', 0) > ctx.get('large_txn_threshold', 500),
        cooldown_hours=0,  # Always notify for large transactions
        notification_channel="push"
    ),
    
    # Medium priority triggers
    ProactiveTrigger(
        name="budget_warning",
        description="Approaching budget limit (80%)",
        priority=TriggerPriority.MEDIUM,
        condition=lambda ctx: any(
            0.8 <= (b['spent'] / b['limit']) < 1.0 
            for b in ctx.get('budgets', []) if b['limit'] > 0
        ),
        cooldown_hours=24,
        notification_channel="push"
    ),
    
    ProactiveTrigger(
        name="goal_milestone_reached",
        description="Goal milestone achieved",
        priority=TriggerPriority.MEDIUM,
        condition=lambda ctx: ctx.get('milestone_reached', False),
        cooldown_hours=0,
        notification_channel="push"
    ),
    
    ProactiveTrigger(
        name="income_received",
        description="Income deposit detected",
        priority=TriggerPriority.MEDIUM,
        condition=lambda ctx: ctx.get('is_income_transaction', False),
        cooldown_hours=0,
        notification_channel="push"
    ),
    
    ProactiveTrigger(
        name="recurring_payment_upcoming",
        description="Reminder for upcoming recurring payment",
        priority=TriggerPriority.MEDIUM,
        condition=lambda ctx: (
            ctx.get('has_upcoming_recurring', False) and
            ctx.get('days_until_recurring', 999) <= 2
        ),
        cooldown_hours=48,
        notification_channel="push"
    ),
    
    # Low priority triggers  
    ProactiveTrigger(
        name="weekly_summary",
        description="Weekly financial summary",
        priority=TriggerPriority.LOW,
        condition=lambda ctx: ctx.get('is_weekly_summary_time', False),
        cooldown_hours=168,  # Weekly
        notification_channel="push"
    ),
    
    ProactiveTrigger(
        name="savings_opportunity",
        description="Identified potential savings opportunity",
        priority=TriggerPriority.LOW,
        condition=lambda ctx: ctx.get('savings_opportunity_amount', 0) > 50,
        cooldown_hours=72,
        notification_channel="in_app"
    ),
    
    ProactiveTrigger(
        name="spending_insight",
        description="New spending pattern insight available",
        priority=TriggerPriority.LOW,
        condition=lambda ctx: ctx.get('has_new_insight', False),
        cooldown_hours=48,
        notification_channel="in_app"
    ),
]

class TriggerEvaluator:
    """Evaluates triggers against current context."""
    
    def __init__(self, triggers: list[ProactiveTrigger]):
        self.triggers = triggers
        self.last_triggered: Dict[str, datetime] = {}
    
    def evaluate(self, context: Dict) -> list[ProactiveTrigger]:
        """Evaluate all triggers and return those that should fire."""
        
        triggered = []
        now = datetime.utcnow()
        
        for trigger in self.triggers:
            # Check cooldown
            last_time = self.last_triggered.get(trigger.name)
            if last_time:
                hours_since = (now - last_time).total_seconds() / 3600
                if hours_since < trigger.cooldown_hours:
                    continue
            
            # Evaluate condition
            try:
                if trigger.condition(context):
                    triggered.append(trigger)
                    self.last_triggered[trigger.name] = now
            except Exception:
                continue  # Skip triggers that fail evaluation
        
        # Sort by priority
        triggered.sort(key=lambda t: t.priority.value)
        
        return triggered
```

---

## Memory System

### Memory Structure

```python
# agent/memory.py

from dataclasses import dataclass, field
from typing import List, Dict, Optional, Any
from datetime import datetime
from enum import Enum
import json

class MemoryType(Enum):
    EPISODIC = "episodic"      # Specific events/conversations
    SEMANTIC = "semantic"      # Facts about the user
    PROCEDURAL = "procedural"  # Learned patterns/preferences
    WORKING = "working"        # Current session context

@dataclass
class Memory:
    """Individual memory unit."""
    
    id: str
    memory_type: MemoryType
    content: str
    metadata: Dict = field(default_factory=dict)
    embedding: Optional[List[float]] = None
    importance: float = 0.5  # 0-1 scale
    created_at: datetime = field(default_factory=datetime.utcnow)
    last_accessed: datetime = field(default_factory=datetime.utcnow)
    access_count: int = 0
    decay_rate: float = 0.01  # Per day

class AgentMemoryService:
    """Manages agent memory storage and retrieval."""
    
    def __init__(self, vector_store, db_connection):
        self.vector_store = vector_store
        self.db = db_connection
    
    async def store_memory(
        self,
        user_id: str,
        content: str,
        memory_type: MemoryType,
        metadata: Dict = None,
        importance: float = 0.5
    ) -> Memory:
        """Store a new memory."""
        
        # Generate embedding
        embedding = await self._generate_embedding(content)
        
        # Create memory object
        memory = Memory(
            id=self._generate_id(),
            memory_type=memory_type,
            content=content,
            metadata=metadata or {},
            embedding=embedding,
            importance=importance
        )
        
        # Store in vector database
        await self.vector_store.upsert(
            collection=f"memories_{user_id}",
            id=memory.id,
            vector=embedding,
            metadata={
                "memory_type": memory_type.value,
                "content": content,
                "importance": importance,
                "created_at": memory.created_at.isoformat(),
                **metadata
            }
        )
        
        # Store in relational database for durability
        await self.db.execute(
            """
            INSERT INTO agent_memory (id, user_id, memory_type, content, metadata, importance)
            VALUES ($1, $2, $3, $4, $5, $6)
            """,
            memory.id, user_id, memory_type.value, content, json.dumps(metadata), importance
        )
        
        return memory
    
    async def retrieve_relevant(
        self,
        user_id: str,
        query: str,
        memory_types: List[MemoryType] = None,
        limit: int = 10,
        min_importance: float = 0.0
    ) -> List[Memory]:
        """Retrieve memories relevant to a query."""
        
        # Generate query embedding
        query_embedding = await self._generate_embedding(query)
        
        # Build filter
        filter_conditions = {"importance": {"$gte": min_importance}}
        if memory_types:
            filter_conditions["memory_type"] = {"$in": [mt.value for mt in memory_types]}
        
        # Vector similarity search
        results = await self.vector_store.query(
            collection=f"memories_{user_id}",
            vector=query_embedding,
            filter=filter_conditions,
            limit=limit
        )
        
        # Update access metadata
        memories = []
        for result in results:
            memory = Memory(
                id=result.id,
                memory_type=MemoryType(result.metadata['memory_type']),
                content=result.metadata['content'],
                metadata=result.metadata,
                importance=result.metadata['importance']
            )
            memories.append(memory)
            
            # Update access count
            await self.db.execute(
                """
                UPDATE agent_memory 
                SET access_count = access_count + 1, 
                    last_accessed_at = NOW()
                WHERE id = $1
                """,
                memory.id
            )
        
        return memories
    
    async def store_conversation_summary(
        self,
        user_id: str,
        conversation_id: str,
        messages: List[Dict]
    ) -> Memory:
        """Summarize and store a conversation."""
        
        # Generate summary using LLM
        summary = await self._summarize_conversation(messages)
        
        # Extract key facts
        facts = await self._extract_facts(messages)
        
        # Store episodic memory (conversation happened)
        episodic = await self.store_memory(
            user_id=user_id,
            content=summary,
            memory_type=MemoryType.EPISODIC,
            metadata={
                "conversation_id": conversation_id,
                "message_count": len(messages),
                "topics": facts.get('topics', [])
            },
            importance=0.6
        )
        
        # Store semantic memories (facts learned)
        for fact in facts.get('user_facts', []):
            await self.store_memory(
                user_id=user_id,
                content=fact['content'],
                memory_type=MemoryType.SEMANTIC,
                metadata={"source_conversation": conversation_id},
                importance=fact.get('importance', 0.5)
            )
        
        return episodic
    
    async def get_user_facts(self, user_id: str) -> Dict:
        """Get all semantic facts about a user."""
        
        memories = await self.retrieve_relevant(
            user_id=user_id,
            query="user facts preferences goals concerns",
            memory_types=[MemoryType.SEMANTIC],
            limit=50
        )
        
        # Organize facts by category
        facts = {
            "financial_goals": [],
            "concerns": [],
            "preferences": [],
            "life_events": [],
            "other": []
        }
        
        for memory in memories:
            category = memory.metadata.get('category', 'other')
            if category in facts:
                facts[category].append(memory.content)
            else:
                facts['other'].append(memory.content)
        
        return facts
    
    async def decay_memories(self, user_id: str):
        """Apply memory decay to reduce importance over time."""
        
        await self.db.execute(
            """
            UPDATE agent_memory
            SET importance = GREATEST(0.1, importance * (1 - decay_rate * 
                EXTRACT(DAY FROM NOW() - last_accessed_at)))
            WHERE user_id = $1
              AND importance > 0.1
              AND last_accessed_at < NOW() - INTERVAL '1 day'
            """,
            user_id
        )
```

---

## Decision Rules & Guardrails

### Rule Engine

```python
# agent/rules.py

from dataclasses import dataclass
from typing import Callable, Dict, Any, List, Optional
from enum import Enum

class RuleAction(Enum):
    BLOCK = "block"           # Prevent action entirely
    MODIFY = "modify"         # Modify the action
    WARN = "warn"             # Allow but add warning
    ALLOW = "allow"           # Allow without modification
    ESCALATE = "escalate"     # Require human review

@dataclass
class GuardrailRule:
    """Rule for agent behavior guardrails."""
    
    name: str
    description: str
    check: Callable[[Dict], bool]
    action: RuleAction
    message: Optional[str] = None
    modify_fn: Optional[Callable[[Dict], Dict]] = None

# Financial Advice Guardrails
FINANCIAL_GUARDRAILS = [
    GuardrailRule(
        name="no_investment_advice",
        description="Block specific investment recommendations",
        check=lambda ctx: any(kw in ctx.get('response', '').lower() 
                             for kw in ['buy stock', 'invest in', 'this stock', 'bitcoin']),
        action=RuleAction.BLOCK,
        message="I can't provide specific investment advice. Consider consulting a licensed financial advisor."
    ),
    
    GuardrailRule(
        name="no_product_recommendations",
        description="Block specific financial product recommendations",
        check=lambda ctx: any(kw in ctx.get('response', '').lower()
                             for kw in ['sign up for', 'this credit card', 'this loan']),
        action=RuleAction.MODIFY,
        modify_fn=lambda ctx: {**ctx, 'response': ctx['response'] + "\n\n*Note: This is general information, not a product recommendation.*"}
    ),
    
    GuardrailRule(
        name="emergency_fund_priority",
        description="Prioritize emergency fund advice when user has low savings",
        check=lambda ctx: (
            ctx.get('savings_rate', 0) < 0.05 and
            'savings' in ctx.get('query', '').lower()
        ),
        action=RuleAction.MODIFY,
        modify_fn=lambda ctx: {**ctx, 'additional_context': "User has low savings rate - emphasize emergency fund importance"}
    ),
]

# Communication Guardrails
COMMUNICATION_GUARDRAILS = [
    GuardrailRule(
        name="avoid_judgment",
        description="Ensure responses don't judge spending choices",
        check=lambda ctx: any(kw in ctx.get('response', '').lower()
                             for kw in ['you shouldn\'t have', 'bad decision', 'waste of money']),
        action=RuleAction.BLOCK,
        message="Response blocked: Contains judgmental language"
    ),
    
    GuardrailRule(
        name="max_response_length",
        description="Limit response length for readability",
        check=lambda ctx: len(ctx.get('response', '')) > 2000,
        action=RuleAction.MODIFY,
        modify_fn=lambda ctx: {**ctx, 'response': ctx['response'][:1900] + "...\n\nWould you like me to continue?"}
    ),
    
    GuardrailRule(
        name="include_disclaimer_for_predictions",
        description="Add disclaimer when making predictions",
        check=lambda ctx: any(kw in ctx.get('response', '').lower()
                             for kw in ['predict', 'forecast', 'expect', 'will be']),
        action=RuleAction.MODIFY,
        modify_fn=lambda ctx: {**ctx, 'response': ctx['response'] + "\n\n*Predictions are estimates based on your historical patterns and may vary.*"}
    ),
]

# Safety Guardrails (see 08-DISTRESS-DETECTION-SAFETY.md for full implementation)
SAFETY_GUARDRAILS = [
    GuardrailRule(
        name="distress_detection",
        description="Detect and respond to emotional distress",
        check=lambda ctx: ctx.get('distress_score', 0) > 0.7,
        action=RuleAction.ESCALATE,
        message="Distress detected - activating safety protocols"
    ),
    
    GuardrailRule(
        name="crisis_keywords",
        description="Immediate response to crisis keywords",
        check=lambda ctx: any(kw in ctx.get('message', '').lower()
                             for kw in ['suicide', 'end my life', 'kill myself', 'don\'t want to live']),
        action=RuleAction.ESCALATE,
        message="Crisis keywords detected - immediate safety response required"
    ),
]

class GuardrailEngine:
    """Applies guardrail rules to agent actions."""
    
    def __init__(self):
        self.rules = (
            FINANCIAL_GUARDRAILS +
            COMMUNICATION_GUARDRAILS +
            SAFETY_GUARDRAILS
        )
    
    def apply(self, context: Dict) -> tuple[RuleAction, Dict, List[str]]:
        """Apply all guardrails to context."""
        
        messages = []
        final_action = RuleAction.ALLOW
        modified_context = context.copy()
        
        for rule in self.rules:
            try:
                if rule.check(modified_context):
                    messages.append(f"[{rule.name}] {rule.message or rule.description}")
                    
                    # Escalate takes highest priority
                    if rule.action == RuleAction.ESCALATE:
                        final_action = RuleAction.ESCALATE
                    elif rule.action == RuleAction.BLOCK and final_action != RuleAction.ESCALATE:
                        final_action = RuleAction.BLOCK
                    elif rule.action == RuleAction.MODIFY:
                        if rule.modify_fn:
                            modified_context = rule.modify_fn(modified_context)
                        if final_action == RuleAction.ALLOW:
                            final_action = RuleAction.MODIFY
                    elif rule.action == RuleAction.WARN:
                        if final_action == RuleAction.ALLOW:
                            final_action = RuleAction.WARN
                            
            except Exception as e:
                messages.append(f"[{rule.name}] Rule check failed: {str(e)}")
        
        return final_action, modified_context, messages
```

---

## Complete Agent Pipeline Pseudo-Code

```python
# agent/pipeline.py - Complete agent pipeline

async def agent_pipeline(
    trigger: TriggerType,
    trigger_data: Dict,
    user_id: str
) -> AgentResponse:
    """
    Complete agent processing pipeline.
    
    PHASE 1: PERCEPTION
    - Receive trigger (user message, transaction event, scheduled check)
    - Gather all relevant context
    
    PHASE 2: MEMORY RETRIEVAL
    - Query vector store for relevant past interactions
    - Load user facts and preferences
    - Retrieve behavioral patterns
    
    PHASE 3: SAFETY CHECK
    - Analyze input for distress signals
    - Check for crisis keywords
    - Apply pre-processing guardrails
    
    PHASE 4: REASONING
    - Build prompt with context, memories, and instructions
    - Send to LLM for planning
    - Receive structured plan
    
    PHASE 5: TOOL EXECUTION
    - Execute required tools from plan
    - Gather tool results
    
    PHASE 6: RESPONSE GENERATION
    - Generate response using LLM with tool results
    - Apply post-processing guardrails
    - Format for delivery channel
    
    PHASE 7: ACTION EXECUTION
    - Send response/notification
    - Update memory with interaction
    - Log for analytics
    
    PHASE 8: LEARNING
    - Store conversation summary
    - Extract new facts about user
    - Update behavioral model
    """
    
    # Initialize services
    agent = FinBridgeAgent(...)
    memory = AgentMemoryService(...)
    safety = SafetyService(...)
    guardrails = GuardrailEngine()
    
    # ========== PHASE 1: PERCEPTION ==========
    log.info(f"Agent triggered: {trigger.value} for user {user_id}")
    
    # Gather context
    user_profile = await fetch_user_profile(user_id)
    financial_data = await fetch_financial_data(user_id)
    
    context = {
        "user_id": user_id,
        "trigger": trigger.value,
        "trigger_data": trigger_data,
        "user_profile": user_profile,
        "financial_data": financial_data,
        "timestamp": datetime.utcnow()
    }
    
    # ========== PHASE 2: MEMORY RETRIEVAL ==========
    query = trigger_data.get("message", trigger.value)
    
    relevant_memories = await memory.retrieve_relevant(
        user_id=user_id,
        query=query,
        limit=10
    )
    
    user_facts = await memory.get_user_facts(user_id)
    
    context["memories"] = relevant_memories
    context["user_facts"] = user_facts
    
    # ========== PHASE 3: SAFETY CHECK ==========
    if trigger == TriggerType.USER_MESSAGE:
        message = trigger_data.get("message", "")
        
        # Distress detection
        distress_result = await safety.analyze_message(message)
        context["distress_score"] = distress_result.score
        
        if distress_result.requires_intervention:
            # Immediate safety response
            safety_response = await safety.generate_safety_response(
                distress_result,
                user_profile
            )
            
            # Log incident
            await safety.log_incident(user_id, distress_result, message)
            
            return AgentResponse(
                message=safety_response,
                is_safety_response=True,
                resources=safety.get_crisis_resources()
            )
    
    # Apply input guardrails
    guard_action, context, guard_messages = guardrails.apply(context)
    
    if guard_action == RuleAction.BLOCK:
        return AgentResponse(
            message="I'm not able to help with that specific request. Is there something else I can assist you with?",
            guardrail_triggered=True
        )
    
    # ========== PHASE 4: REASONING ==========
    system_prompt = build_system_prompt(context)
    
    planning_prompt = f"""
    Analyze the following context and create a response plan.
    
    TRIGGER: {trigger.value}
    USER MESSAGE: {trigger_data.get('message', 'N/A')}
    
    USER CONTEXT:
    - Name: {user_profile.get('display_name')}
    - Balance: ${financial_data.get('total_balance', 0):,.2f}
    - Income Type: {user_profile.get('income_type')}
    - Behavioral Cluster: {user_facts.get('cluster_name')}
    
    RELEVANT MEMORIES:
    {format_memories(relevant_memories)}
    
    Create a plan with:
    1. Intent classification
    2. Required tools
    3. Response tone
    4. Key points to address
    
    Return as JSON.
    """
    
    plan = await llm.generate(
        system_prompt=system_prompt,
        user_prompt=planning_prompt,
        response_format="json"
    )
    
    # ========== PHASE 5: TOOL EXECUTION ==========
    tool_results = {}
    
    for tool_name in plan.get("tools_needed", []):
        if tool_name in AVAILABLE_TOOLS:
            tool_fn = AVAILABLE_TOOLS[tool_name]
            tool_results[tool_name] = await tool_fn(context)
    
    # ========== PHASE 6: RESPONSE GENERATION ==========
    generation_prompt = f"""
    Generate a response based on this plan and data.
    
    PLAN: {json.dumps(plan)}
    TOOL RESULTS: {json.dumps(tool_results)}
    
    Guidelines:
    - Tone: {plan.get('tone', 'supportive')}
    - Address: {plan.get('key_points', [])}
    - Keep under 300 words unless complex query
    - Include actionable next steps when appropriate
    - Be empathetic but not patronizing
    
    Return the response message.
    """
    
    response_text = await llm.generate(
        system_prompt=system_prompt,
        user_prompt=generation_prompt
    )
    
    # Apply output guardrails
    output_context = {"response": response_text, **context}
    guard_action, output_context, guard_messages = guardrails.apply(output_context)
    
    response_text = output_context.get("response", response_text)
    
    # ========== PHASE 7: ACTION EXECUTION ==========
    # Determine delivery channel
    if trigger == TriggerType.USER_MESSAGE:
        # Send as chat response
        await send_chat_response(
            user_id=user_id,
            conversation_id=trigger_data.get("conversation_id"),
            message=response_text
        )
    elif trigger in [TriggerType.TRANSACTION_EVENT, TriggerType.BUDGET_THRESHOLD]:
        # Send as push notification
        await send_notification(
            user_id=user_id,
            title=plan.get("notification_title", "FinBridge Update"),
            body=response_text[:200],
            data={"full_message": response_text}
        )
    
    # Log interaction
    await log_agent_action(
        user_id=user_id,
        trigger=trigger,
        plan=plan,
        response=response_text,
        tool_results=tool_results
    )
    
    # ========== PHASE 8: LEARNING ==========
    # Store interaction memory
    await memory.store_memory(
        user_id=user_id,
        content=f"User asked about: {trigger_data.get('message', trigger.value)}. I responded with advice about {plan.get('intent', 'general')}.",
        memory_type=MemoryType.EPISODIC,
        metadata={
            "trigger": trigger.value,
            "tools_used": plan.get("tools_needed", []),
            "intent": plan.get("intent")
        }
    )
    
    # Extract and store any new facts
    if trigger == TriggerType.USER_MESSAGE:
        new_facts = await extract_user_facts(
            message=trigger_data.get("message"),
            response=response_text
        )
        
        for fact in new_facts:
            await memory.store_memory(
                user_id=user_id,
                content=fact["content"],
                memory_type=MemoryType.SEMANTIC,
                metadata={"category": fact.get("category")},
                importance=fact.get("importance", 0.5)
            )
    
    return AgentResponse(
        message=response_text,
        plan=plan,
        tools_used=list(tool_results.keys()),
        guardrail_triggered=len(guard_messages) > 0
    )
```

---

## Agent Configuration

```yaml
# config/agent.yaml

agent:
  name: "FinBridge AI"
  version: "1.0.0"
  
  llm:
    provider: "openai"  # or "anthropic"
    model: "gpt-4-turbo-preview"
    temperature: 0.7
    max_tokens: 1000
    timeout_seconds: 30
    retry_attempts: 3
  
  memory:
    vector_store: "qdrant"
    embedding_model: "text-embedding-3-small"
    max_memories_per_query: 10
    decay_enabled: true
    decay_rate: 0.01
  
  triggers:
    transaction_processing_delay_seconds: 5
    min_balance_check_interval_minutes: 60
    scheduled_summary_day: "sunday"
    scheduled_summary_hour: 9
  
  guardrails:
    max_response_length: 2000
    enable_financial_guardrails: true
    enable_safety_guardrails: true
    log_blocked_responses: true
  
  notifications:
    default_channel: "push"
    quiet_hours_start: "22:00"
    quiet_hours_end: "08:00"
    max_daily_notifications: 10
    
  personalization:
    use_behavioral_clustering: true
    adapt_tone_to_distress: true
    remember_preferences: true
```

---

*Next: [08-DISTRESS-DETECTION-SAFETY.md](./08-DISTRESS-DETECTION-SAFETY.md)*
