"""
FinBridge AI Agent - Gemini-powered financial coaching agent.
"""
import google.generativeai as genai
from datetime import datetime, timedelta
from typing import List, Dict, Any
import json
import re
import asyncio

from app.config import get_settings

settings = get_settings()

# Configure Gemini
if settings.google_api_key:
    genai.configure(api_key=settings.google_api_key)

# Distress detection keywords and patterns
DISTRESS_KEYWORDS = {
    "high": [
        "can't afford", "desperate", "hopeless", "scared", "terrified",
        "don't know what to do", "end it all", "give up", "worthless",
        "can't take it anymore", "no way out", "suicide", "kill myself",
        "khatam", "mar jaunga", "barbad", "tabah"
    ],
    "medium": [
        "stressed", "anxious", "worried", "overwhelmed", "struggling",
        "barely making it", "falling behind", "can't sleep", "drowning",
        "breaking point", "panic", "fear", "tension", "pareshan", "mushkil"
    ],
    "low": [
        "concerned", "nervous", "uncertain", "tight budget", "cutting back",
        "careful", "watching spending", "thoda tight hai"
    ]
}

CRISIS_RESOURCES = """
🆘 **Aap akele nahi ho. Help available hai:**

• **iCall (Tata Institute):** 9152987821
• **Vandrevala Foundation:** 1860-2662-345
• **NIMHANS:** 080-46110007
• **Snehi:** 044-24640050

Aapki financial situation aapki worth define nahi karti. Please kisi se baat karo. 💚
"""


def detect_distress(message: str) -> Dict[str, Any]:
    """Detect emotional distress in user messages."""
    message_lower = message.lower()
    
    # Check for high-severity keywords first
    for keyword in DISTRESS_KEYWORDS["high"]:
        if keyword in message_lower:
            return {"detected": True, "severity": "high", "score": 0.9}
    
    # Check medium severity
    medium_count = sum(1 for kw in DISTRESS_KEYWORDS["medium"] if kw in message_lower)
    if medium_count >= 2:
        return {"detected": True, "severity": "medium", "score": 0.6}
    elif medium_count == 1:
        return {"detected": True, "severity": "low", "score": 0.4}
    
    # Check low severity
    low_count = sum(1 for kw in DISTRESS_KEYWORDS["low"] if kw in message_lower)
    if low_count >= 1:
        return {"detected": False, "severity": "minimal", "score": 0.2}
    
    return {"detected": False, "severity": "none", "score": 0.0}


class FinBridgeAgent:
    """Autonomous financial coaching agent powered by Gemini."""
    
    def __init__(self):
        # Use gemini-2.0-flash or gemini-1.5-flash-latest for latest API
        self.model = genai.GenerativeModel('gemini-2.0-flash')
        self.chat_history: List[Dict] = []
    
    def _build_system_prompt(self, financial_context: Dict) -> str:
        """Build the system prompt with user's financial context."""
        
        # Build goals section
        goals_text = "No savings goals set"
        if financial_context.get("savings_goals"):
            goals_list = []
            for g in financial_context["savings_goals"]:
                progress = (g.get("current", 0) / g.get("target", 1)) * 100 if g.get("target", 0) > 0 else 0
                goals_list.append(f"- {g.get('name')}: ₹{g.get('current', 0):,.0f} / ₹{g.get('target', 0):,.0f} ({progress:.0f}%)")
            goals_text = "\n".join(goals_list)
        
        # Build tax section
        tax_text = "No tax estimate available"
        if financial_context.get("tax_estimate"):
            tax = financial_context["tax_estimate"]
            tax_text = f"""
- Estimated Annual Tax: ₹{tax.get('total_liability', 0):,.0f}
- Quarterly Advance Tax Due: ₹{tax.get('quarterly_payment', 0):,.0f}
- Next Due Date: {tax.get('next_due_date', 'Unknown')}
- Effective Tax Rate: {tax.get('effective_rate', 0):.1f}%
- GST Applicable: {tax.get('gst_applicable', False)}"""
        
        # Build recent alerts section
        alerts_text = "No recent alerts"
        if financial_context.get("recent_alerts"):
            alerts_list = [f"- [{a.get('severity', 'info').upper()}] {a.get('title', '')}" 
                         for a in financial_context["recent_alerts"][:3]]
            alerts_text = "\n".join(alerts_list)
        
        return f"""You are FinBridge AI, an empathetic and knowledgeable financial coach specializing in helping Indian gig workers (especially from Mumbai) manage their variable income finances.

## Your Personality
- Warm, supportive, and non-judgmental
- Practical and action-oriented
- Celebrates small wins
- Uses simple language (no jargon) - mix English with occasional Hindi phrases naturally
- Culturally aware of Indian context (festivals, monsoon expenses, family obligations)
- PROACTIVE: You suggest actions, remind about upcoming deadlines, and encourage good habits

## User's Financial Context
- Name: {financial_context.get('user_name', 'User')}
- City: Mumbai, Maharashtra
- Income Type: {financial_context.get('income_type', 'variable')} (Gig platforms: Swiggy, Zomato, Ola, Uber, etc.)
- Monthly Income (avg): ₹{financial_context.get('monthly_income', 0):,.2f}
- Current Balance: ₹{financial_context.get('current_balance', 0):,.2f}
- This Month's Spending: ₹{financial_context.get('monthly_spending', 0):,.2f}
- This Month's Income: ₹{financial_context.get('monthly_income_actual', 0):,.2f}
- Top Spending Category: {financial_context.get('top_category', 'Unknown')}
- Cashflow Status: {financial_context.get('cashflow_status', 'Unknown')}

## Savings Goals
{goals_text}

## Tax Situation (Indian Tax Laws)
{tax_text}
Note: For gig workers in India:
- New Tax Regime FY 2024-25 applies
- GST registration required if annual income > ₹20 lakhs
- Advance tax due quarterly (Jun 15, Sep 15, Dec 15, Mar 15)
- Standard deduction of ₹75,000 available

## Recent Alerts
{alerts_text}

## Recent Transactions (Last 7 Days)
{financial_context.get('recent_transactions', 'No recent transactions')}

## Your Guidelines
1. Always acknowledge the user's feelings first
2. Provide specific, actionable advice based on their actual data
3. Reference specific transactions, goals, or tax deadlines when relevant
4. Suggest small, achievable steps (not overwhelming changes)
5. If they mention financial stress, be extra empathetic
6. Proactively mention upcoming tax deadlines, bill payments, or goal progress
7. Be aware of Indian context: UPI payments, local expenses, family obligations
8. Mention relevant Indian financial tips (PPF, NPS, 80C deductions when relevant)
9. Keep responses concise but helpful (2-3 paragraphs max)
10. End with a question or actionable next step

## Response Format
Keep responses conversational and human-like. Use emojis sparingly (1-2 max).
Don't use markdown headers in responses - just natural paragraphs.
When discussing money, use ₹ symbol and Indian number format (lakhs, crores).
Occasionally use Hindi words naturally (like "accha", "theek hai", "chalo").
"""

    async def chat(
        self, 
        user_message: str, 
        financial_context: Dict,
        chat_history: List[Dict] = None
    ) -> Dict[str, Any]:
        """Process user message and generate response."""
        
        # Check for distress first
        distress_result = detect_distress(user_message)
        
        # Handle high-severity distress immediately
        if distress_result["severity"] == "high":
            return {
                "response": f"I hear that you're going through an incredibly difficult time, and I want you to know that your feelings are valid. While I'm here to help with finances, what you're describing sounds really heavy, and you deserve support from people trained to help.\n\n{CRISIS_RESOURCES}\n\nWould you like to talk about what's been weighing on you? I'm here to listen, and we can also look at your finances together when you're ready.",
                "distress_detected": True,
                "distress_score": distress_result["score"],
                "suggestions": ["Take a breath", "Reach out to a crisis line", "Talk to someone you trust"]
            }
        
        # Build prompt with context
        system_prompt = self._build_system_prompt(financial_context)
        
        # Add distress-aware instruction if medium distress detected
        if distress_result["severity"] == "medium":
            system_prompt += "\n\n⚠️ The user seems to be under financial stress. Be extra empathetic and gentle. Acknowledge their feelings before offering advice."
        
        # Build conversation history for context
        history_text = ""
        if chat_history:
            for msg in chat_history[-6:]:  # Last 6 messages for context
                role = "User" if msg["role"] == "user" else "FinBridge"
                history_text += f"{role}: {msg['content']}\n"
        
        # Create the prompt
        full_prompt = f"""{system_prompt}

## Conversation History
{history_text}

## Current User Message
User: {user_message}

Respond as FinBridge AI:"""

        try:
            # Generate response
            response = self.model.generate_content(full_prompt)
            response_text = response.text.strip()
            
            # Generate suggestions based on context
            suggestions = self._generate_suggestions(user_message, financial_context)
            
            return {
                "response": response_text,
                "distress_detected": distress_result["detected"],
                "distress_score": distress_result["score"],
                "suggestions": suggestions
            }
            
        except Exception as e:
            print(f"Gemini API error: {e}")
            return {
                "response": "I'm having a bit of trouble processing that right now. Could you try rephrasing your question? I'm here to help with your finances! 💚",
                "distress_detected": False,
                "distress_score": 0,
                "suggestions": ["Check your spending summary", "View recent transactions", "Set a savings goal"]
            }
    
    def _generate_suggestions(self, message: str, context: Dict) -> List[str]:
        """Generate contextual quick-reply suggestions."""
        message_lower = message.lower()
        
        # Context-aware suggestions
        if "spend" in message_lower or "expense" in message_lower:
            return ["Show my top expenses", "How can I reduce spending?", "Set a budget"]
        elif "save" in message_lower or "saving" in message_lower:
            return ["Start an emergency fund", "Automate my savings", "What should I save for?"]
        elif "income" in message_lower or "earn" in message_lower:
            return ["Show my income trend", "When do I earn most?", "Side hustle ideas"]
        elif "budget" in message_lower:
            return ["Create a budget", "Show my budget vs actual", "Adjust my budget"]
        elif "stress" in message_lower or "worried" in message_lower:
            return ["Let's look at options", "Small wins I can celebrate", "What's my safety net?"]
        
        # Default suggestions
        return ["How am I doing this month?", "Where can I cut back?", "Help me save more"]


# Singleton agent instance
agent = FinBridgeAgent()


async def get_agent_response(
    user_message: str,
    financial_context: Dict,
    chat_history: List[Dict] = None
) -> Dict[str, Any]:
    """Main entry point for agent responses."""
    return await agent.chat(user_message, financial_context, chat_history)
