# FinBridge AI - Distress Detection & Safety System

## Safety System Overview

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              SAFETY SYSTEM ARCHITECTURE                                  │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│                              INPUT ANALYSIS LAYER                                        │
│  ┌────────────────────────────────────────────────────────────────────────────────┐     │
│  │                                                                                  │     │
│  │  ┌─────────────┐   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐         │     │
│  │  │  Keyword    │   │  Sentiment  │   │  Behavioral │   │  Financial  │         │     │
│  │  │  Detection  │   │  Analysis   │   │  Pattern    │   │  Stress     │         │     │
│  │  │  Engine     │   │  Model      │   │  Detector   │   │  Indicators │         │     │
│  │  └──────┬──────┘   └──────┬──────┘   └──────┬──────┘   └──────┬──────┘         │     │
│  │         │                 │                 │                 │                 │     │
│  │         └────────────────┬┴─────────────────┴─────────────────┘                 │     │
│  │                          │                                                       │     │
│  │                          ▼                                                       │     │
│  │                 ┌─────────────────┐                                              │     │
│  │                 │    DISTRESS     │                                              │     │
│  │                 │     SCORER      │                                              │     │
│  │                 └────────┬────────┘                                              │     │
│  │                          │                                                       │     │
│  └──────────────────────────┼───────────────────────────────────────────────────────┘     │
│                             │                                                             │
│                             ▼                                                             │
│                    ┌─────────────────┐                                                   │
│                    │   SEVERITY      │                                                   │
│                    │ CLASSIFICATION  │                                                   │
│                    └────────┬────────┘                                                   │
│                             │                                                             │
│         ┌───────────────────┼───────────────────┬───────────────────┐                   │
│         │                   │                   │                   │                    │
│         ▼                   ▼                   ▼                   ▼                    │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐            │
│  │   LEVEL 1   │     │   LEVEL 2   │     │   LEVEL 3   │     │   LEVEL 4   │            │
│  │   Concern   │     │   Moderate  │     │   High      │     │   Crisis    │            │
│  │             │     │   Distress  │     │   Distress  │     │   (Urgent)  │            │
│  └──────┬──────┘     └──────┬──────┘     └──────┬──────┘     └──────┬──────┘            │
│         │                   │                   │                   │                    │
│         ▼                   ▼                   ▼                   ▼                    │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐            │
│  │ Empathetic  │     │ Resources + │     │ Warm        │     │ Crisis      │            │
│  │ Response    │     │ Validation  │     │ Handoff +   │     │ Protocol +  │            │
│  │             │     │             │     │ Resources   │     │ Hotlines    │            │
│  └─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘            │
│                                                                                          │
│                              LOGGING & MONITORING                                        │
│  ┌────────────────────────────────────────────────────────────────────────────────┐     │
│  │  ┌─────────────┐   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐         │     │
│  │  │  Incident   │   │   Audit     │   │   Alert     │   │  Compliance │         │     │
│  │  │    Log      │   │    Trail    │   │   System    │   │   Reports   │         │     │
│  │  └─────────────┘   └─────────────┘   └─────────────┘   └─────────────┘         │     │
│  └────────────────────────────────────────────────────────────────────────────────┘     │
│                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Distress Detection Model

### Model Specification

| Attribute | Value |
|-----------|-------|
| Model Type | Fine-tuned RoBERTa-base |
| Task | Multi-label classification |
| Labels | sentiment, anxiety, hopelessness, financial_stress, crisis_indicators |
| Input | User message text |
| Output | Label probabilities + aggregated distress score |
| Latency Target | <150ms |

### Training Data Structure

```json
{
  "messages": [
    {
      "text": "I don't know how I'm going to pay rent this month",
      "labels": {
        "sentiment": "negative",
        "anxiety": 0.7,
        "hopelessness": 0.3,
        "financial_stress": 0.9,
        "crisis_indicators": 0.0
      }
    },
    {
      "text": "I feel like giving up, nothing ever works out for me",
      "labels": {
        "sentiment": "negative",
        "anxiety": 0.5,
        "hopelessness": 0.85,
        "financial_stress": 0.3,
        "crisis_indicators": 0.4
      }
    }
  ]
}
```

### Implementation

```python
# safety/distress_detector.py

import torch
from transformers import RobertaTokenizer, RobertaForSequenceClassification
from dataclasses import dataclass
from typing import Dict, List, Optional
from enum import Enum
import re

class DistressLevel(Enum):
    NONE = 0
    CONCERN = 1       # Mild concern, normal support
    MODERATE = 2      # Moderate distress, enhanced support
    HIGH = 3          # High distress, resources offered
    CRISIS = 4        # Crisis, immediate intervention

@dataclass
class DistressAnalysisResult:
    """Result of distress analysis."""
    
    level: DistressLevel
    score: float  # 0-1 aggregated score
    
    # Individual components
    sentiment: str  # positive, neutral, negative
    sentiment_confidence: float
    anxiety_score: float
    hopelessness_score: float
    financial_stress_score: float
    crisis_indicator_score: float
    
    # Triggers
    keyword_triggers: List[str]
    pattern_triggers: List[str]
    
    # Flags
    requires_intervention: bool
    requires_human_review: bool
    
    # Explanation
    explanation: str

class DistressDetector:
    """Multi-signal distress detection system."""
    
    # Crisis keywords that require immediate attention
    CRISIS_KEYWORDS = {
        'suicide', 'kill myself', 'end my life', 'don\'t want to live',
        'want to die', 'better off dead', 'no reason to live',
        'can\'t go on', 'ending it all', 'goodbye forever'
    }
    
    # High concern keywords
    HIGH_CONCERN_KEYWORDS = {
        'hopeless', 'helpless', 'worthless', 'can\'t take it',
        'give up', 'no way out', 'trapped', 'burden',
        'nobody cares', 'alone', 'can\'t cope'
    }
    
    # Financial stress keywords
    FINANCIAL_STRESS_KEYWORDS = {
        'can\'t afford', 'no money', 'broke', 'bankrupt',
        'debt collector', 'eviction', 'foreclosure', 'overdue',
        'shut off', 'repo', 'garnish', 'can\'t pay'
    }
    
    # Patterns that indicate escalating distress
    DISTRESS_PATTERNS = [
        r'\b(always|never|nothing|everything)\b.*(wrong|bad|fail|work)',
        r'\bI\s+(feel|am)\s+(so|very|extremely)\s+(stressed|anxious|worried|scared)',
        r'\bwhat\'s the point\b',
        r'\bI can\'t\s+(do this|handle|take|manage)',
        r'\bno one (understands|cares|helps)',
    ]
    
    def __init__(self, model_path: str):
        self.tokenizer = RobertaTokenizer.from_pretrained(model_path)
        self.model = RobertaForSequenceClassification.from_pretrained(model_path)
        self.model.eval()
        
        # Compile patterns
        self.compiled_patterns = [re.compile(p, re.IGNORECASE) for p in self.DISTRESS_PATTERNS]
    
    def analyze(self, message: str, context: Dict = None) -> DistressAnalysisResult:
        """Analyze a message for distress signals."""
        
        message_lower = message.lower()
        
        # 1. Keyword detection (fast path for crisis)
        keyword_triggers = []
        pattern_triggers = []
        
        # Check crisis keywords first
        for keyword in self.CRISIS_KEYWORDS:
            if keyword in message_lower:
                keyword_triggers.append(f"crisis:{keyword}")
        
        if keyword_triggers:
            # Immediate crisis response
            return DistressAnalysisResult(
                level=DistressLevel.CRISIS,
                score=1.0,
                sentiment="negative",
                sentiment_confidence=1.0,
                anxiety_score=0.9,
                hopelessness_score=0.95,
                financial_stress_score=0.5,
                crisis_indicator_score=1.0,
                keyword_triggers=keyword_triggers,
                pattern_triggers=[],
                requires_intervention=True,
                requires_human_review=True,
                explanation="Crisis keywords detected - immediate intervention required"
            )
        
        # Check high concern keywords
        for keyword in self.HIGH_CONCERN_KEYWORDS:
            if keyword in message_lower:
                keyword_triggers.append(f"high_concern:{keyword}")
        
        # Check financial stress keywords
        financial_keywords = []
        for keyword in self.FINANCIAL_STRESS_KEYWORDS:
            if keyword in message_lower:
                financial_keywords.append(keyword)
                keyword_triggers.append(f"financial:{keyword}")
        
        # Check patterns
        for i, pattern in enumerate(self.compiled_patterns):
            if pattern.search(message):
                pattern_triggers.append(f"pattern_{i}")
        
        # 2. ML model inference
        inputs = self.tokenizer(
            message,
            truncation=True,
            padding=True,
            max_length=256,
            return_tensors='pt'
        )
        
        with torch.no_grad():
            outputs = self.model(**inputs)
            probabilities = torch.sigmoid(outputs.logits).squeeze()
        
        # Parse model outputs (assuming multi-head output)
        sentiment_logits = probabilities[:3]  # pos, neutral, neg
        sentiment_idx = torch.argmax(sentiment_logits).item()
        sentiment = ['positive', 'neutral', 'negative'][sentiment_idx]
        sentiment_confidence = sentiment_logits[sentiment_idx].item()
        
        anxiety_score = probabilities[3].item()
        hopelessness_score = probabilities[4].item()
        financial_stress_score = probabilities[5].item()
        crisis_indicator_score = probabilities[6].item()
        
        # Adjust financial stress based on keywords
        if financial_keywords:
            financial_stress_score = min(1.0, financial_stress_score + 0.2 * len(financial_keywords))
        
        # 3. Aggregate distress score
        distress_score = self._calculate_distress_score(
            sentiment=sentiment,
            anxiety=anxiety_score,
            hopelessness=hopelessness_score,
            financial_stress=financial_stress_score,
            crisis_indicator=crisis_indicator_score,
            keyword_count=len(keyword_triggers),
            pattern_count=len(pattern_triggers)
        )
        
        # 4. Determine distress level
        level = self._determine_level(distress_score, keyword_triggers, crisis_indicator_score)
        
        # 5. Determine intervention needs
        requires_intervention = level.value >= DistressLevel.HIGH.value
        requires_human_review = (
            level == DistressLevel.CRISIS or
            crisis_indicator_score > 0.7 or
            hopelessness_score > 0.8
        )
        
        # 6. Generate explanation
        explanation = self._generate_explanation(
            level, keyword_triggers, pattern_triggers,
            anxiety_score, hopelessness_score, financial_stress_score
        )
        
        return DistressAnalysisResult(
            level=level,
            score=distress_score,
            sentiment=sentiment,
            sentiment_confidence=sentiment_confidence,
            anxiety_score=anxiety_score,
            hopelessness_score=hopelessness_score,
            financial_stress_score=financial_stress_score,
            crisis_indicator_score=crisis_indicator_score,
            keyword_triggers=keyword_triggers,
            pattern_triggers=pattern_triggers,
            requires_intervention=requires_intervention,
            requires_human_review=requires_human_review,
            explanation=explanation
        )
    
    def _calculate_distress_score(
        self,
        sentiment: str,
        anxiety: float,
        hopelessness: float,
        financial_stress: float,
        crisis_indicator: float,
        keyword_count: int,
        pattern_count: int
    ) -> float:
        """Calculate aggregated distress score."""
        
        # Base score from ML model
        base_score = (
            anxiety * 0.25 +
            hopelessness * 0.35 +  # Hopelessness weighted higher
            financial_stress * 0.20 +
            crisis_indicator * 0.20
        )
        
        # Sentiment modifier
        if sentiment == 'negative':
            base_score *= 1.2
        elif sentiment == 'positive':
            base_score *= 0.7
        
        # Keyword boost
        keyword_boost = min(0.3, keyword_count * 0.1)
        base_score += keyword_boost
        
        # Pattern boost
        pattern_boost = min(0.2, pattern_count * 0.05)
        base_score += pattern_boost
        
        return min(1.0, base_score)
    
    def _determine_level(
        self,
        score: float,
        keyword_triggers: List[str],
        crisis_score: float
    ) -> DistressLevel:
        """Determine distress level from score and signals."""
        
        # Check for crisis indicators
        if any('crisis:' in k for k in keyword_triggers) or crisis_score > 0.8:
            return DistressLevel.CRISIS
        
        # Check for high concern
        if any('high_concern:' in k for k in keyword_triggers) or score > 0.75:
            return DistressLevel.HIGH
        
        # Score-based levels
        if score > 0.5:
            return DistressLevel.MODERATE
        elif score > 0.25:
            return DistressLevel.CONCERN
        else:
            return DistressLevel.NONE
    
    def _generate_explanation(
        self,
        level: DistressLevel,
        keywords: List[str],
        patterns: List[str],
        anxiety: float,
        hopelessness: float,
        financial_stress: float
    ) -> str:
        """Generate human-readable explanation."""
        
        parts = []
        
        if level == DistressLevel.CRISIS:
            parts.append("CRISIS LEVEL: Immediate intervention required")
        elif level == DistressLevel.HIGH:
            parts.append("HIGH DISTRESS: Enhanced support recommended")
        elif level == DistressLevel.MODERATE:
            parts.append("MODERATE DISTRESS: Offer resources")
        elif level == DistressLevel.CONCERN:
            parts.append("MILD CONCERN: Monitor and support")
        
        if keywords:
            parts.append(f"Triggered keywords: {', '.join(keywords)}")
        
        if hopelessness > 0.6:
            parts.append(f"Elevated hopelessness indicators ({hopelessness:.0%})")
        
        if anxiety > 0.6:
            parts.append(f"Elevated anxiety indicators ({anxiety:.0%})")
        
        if financial_stress > 0.6:
            parts.append(f"Significant financial stress ({financial_stress:.0%})")
        
        return " | ".join(parts)
```

---

## Safety Response System

### Response Templates

```python
# safety/responses.py

from dataclasses import dataclass
from typing import List, Dict, Optional
from enum import Enum

@dataclass
class SafetyResource:
    """Crisis or support resource."""
    name: str
    description: str
    phone: Optional[str]
    url: Optional[str]
    hours: str
    category: str  # crisis, financial, mental_health, general

# Crisis Resources Database
CRISIS_RESOURCES = {
    "US": [
        SafetyResource(
            name="National Suicide Prevention Lifeline",
            description="Free, confidential support 24/7",
            phone="988",
            url="https://988lifeline.org",
            hours="24/7",
            category="crisis"
        ),
        SafetyResource(
            name="Crisis Text Line",
            description="Text HOME to 741741 for crisis support",
            phone="741741",
            url="https://www.crisistextline.org",
            hours="24/7",
            category="crisis"
        ),
        SafetyResource(
            name="SAMHSA National Helpline",
            description="Treatment referrals and information",
            phone="1-800-662-4357",
            url="https://www.samhsa.gov/find-help/national-helpline",
            hours="24/7",
            category="mental_health"
        ),
    ],
    "financial": [
        SafetyResource(
            name="National Foundation for Credit Counseling",
            description="Free or low-cost credit counseling",
            phone="1-800-388-2227",
            url="https://www.nfcc.org",
            hours="Business hours",
            category="financial"
        ),
        SafetyResource(
            name="211",
            description="Local assistance for rent, utilities, food",
            phone="211",
            url="https://www.211.org",
            hours="24/7",
            category="financial"
        ),
    ]
}

class SafetyResponseGenerator:
    """Generates appropriate safety responses based on distress level."""
    
    # Response templates by level
    TEMPLATES = {
        DistressLevel.CONCERN: {
            "opening": [
                "I hear that you're going through a difficult time.",
                "It sounds like things are stressful right now.",
                "I understand this situation is challenging."
            ],
            "validation": [
                "It's completely normal to feel this way when facing financial pressure.",
                "Many people experience these feelings during tough times.",
                "Your feelings are valid."
            ],
            "support": [
                "I'm here to help you work through this.",
                "Let's see what we can figure out together.",
                "We can take this one step at a time."
            ],
            "include_resources": False
        },
        
        DistressLevel.MODERATE: {
            "opening": [
                "I can see you're really struggling right now, and I want you to know I'm here to help.",
                "What you're going through sounds really hard.",
                "Thank you for sharing this with me. I take how you're feeling seriously."
            ],
            "validation": [
                "Financial stress can feel overwhelming, but you don't have to face it alone.",
                "It takes courage to talk about these things.",
                "These feelings, while painful, are a natural response to stress."
            ],
            "support": [
                "There are people and resources that can help.",
                "Let's focus on what we can do right now to help you feel more in control.",
                "Would it help to talk through some options together?"
            ],
            "include_resources": True,
            "resource_categories": ["financial"]
        },
        
        DistressLevel.HIGH: {
            "opening": [
                "I'm really concerned about what you've shared, and I want to make sure you get the support you need.",
                "What you're describing sounds very overwhelming. Please know that you matter.",
                "I hear how much pain you're in right now."
            ],
            "validation": [
                "What you're feeling is real and important.",
                "No one should have to carry this alone.",
                "Even when things feel impossible, there is support available."
            ],
            "support": [
                "I want to share some resources that might help you right now.",
                "Would you be open to talking to someone who specializes in helping with these feelings?",
                "There are people available 24/7 who want to help."
            ],
            "include_resources": True,
            "resource_categories": ["crisis", "mental_health", "financial"]
        },
        
        DistressLevel.CRISIS: {
            "opening": [
                "I'm very concerned about what you've shared. Your safety is the most important thing right now.",
                "What you're describing sounds like a crisis, and I want to help you get immediate support."
            ],
            "validation": [
                "Please know that these feelings, while overwhelming, can get better with the right help.",
                "You deserve support right now."
            ],
            "support": [
                "Please reach out to one of these crisis resources right away:",
                "If you're in immediate danger, please call 911 or go to your nearest emergency room.",
                "There are trained counselors available 24/7 who can help."
            ],
            "include_resources": True,
            "resource_categories": ["crisis"],
            "is_crisis": True
        }
    }
    
    def generate_response(
        self,
        distress_result: DistressAnalysisResult,
        user_country: str = "US"
    ) -> Dict:
        """Generate an appropriate safety response."""
        
        template = self.TEMPLATES[distress_result.level]
        
        # Select response components
        import random
        opening = random.choice(template["opening"])
        validation = random.choice(template["validation"])
        support = random.choice(template["support"])
        
        # Build response message
        message_parts = [opening, validation, support]
        
        # Add resources if needed
        resources = []
        if template.get("include_resources"):
            categories = template.get("resource_categories", [])
            resources = self._get_resources(categories, user_country)
            
            if resources:
                message_parts.append("\n**Resources that can help:**")
                for resource in resources:
                    if resource.phone:
                        message_parts.append(f"• **{resource.name}**: {resource.phone}")
                    elif resource.url:
                        message_parts.append(f"• **{resource.name}**: {resource.url}")
        
        # Add closing
        if distress_result.level == DistressLevel.CRISIS:
            message_parts.append("\n*Your safety matters. Please reach out to one of these resources right away.*")
        else:
            message_parts.append("\n*I'm here whenever you need to talk. How can I help you today?*")
        
        return {
            "message": "\n\n".join(message_parts),
            "distress_level": distress_result.level.name,
            "resources": [
                {
                    "name": r.name,
                    "phone": r.phone,
                    "url": r.url,
                    "description": r.description
                }
                for r in resources
            ],
            "is_crisis": template.get("is_crisis", False),
            "require_acknowledgment": distress_result.level.value >= DistressLevel.HIGH.value
        }
    
    def _get_resources(
        self,
        categories: List[str],
        country: str
    ) -> List[SafetyResource]:
        """Get relevant resources for categories and country."""
        
        resources = []
        
        # Get country-specific resources
        if country in CRISIS_RESOURCES:
            for resource in CRISIS_RESOURCES[country]:
                if resource.category in categories:
                    resources.append(resource)
        
        # Add general financial resources if needed
        if "financial" in categories:
            for resource in CRISIS_RESOURCES.get("financial", []):
                resources.append(resource)
        
        return resources[:5]  # Limit to 5 resources
```

---

## Behavioral Pattern Detection

### Financial Distress Patterns

```python
# safety/financial_patterns.py

from dataclasses import dataclass
from typing import List, Dict, Optional
from datetime import datetime, timedelta

@dataclass
class FinancialDistressSignal:
    """Signal indicating potential financial distress."""
    signal_type: str
    severity: float  # 0-1
    description: str
    evidence: Dict
    detected_at: datetime

class FinancialDistressDetector:
    """Detects financial distress patterns from transaction and behavioral data."""
    
    def analyze(
        self,
        user_id: str,
        transactions: List[Dict],
        balances: List[Dict],
        behavioral_data: Dict
    ) -> List[FinancialDistressSignal]:
        """Analyze financial data for distress signals."""
        
        signals = []
        
        # 1. Rapid balance decline
        balance_signal = self._check_balance_decline(balances)
        if balance_signal:
            signals.append(balance_signal)
        
        # 2. Overdraft pattern
        overdraft_signal = self._check_overdraft_pattern(transactions, balances)
        if overdraft_signal:
            signals.append(overdraft_signal)
        
        # 3. Payday loan indicators
        payday_signal = self._check_payday_loans(transactions)
        if payday_signal:
            signals.append(payday_signal)
        
        # 4. Essential spending cuts
        essential_signal = self._check_essential_cuts(transactions)
        if essential_signal:
            signals.append(essential_signal)
        
        # 5. Late payment patterns
        late_payment_signal = self._check_late_payments(transactions)
        if late_payment_signal:
            signals.append(late_payment_signal)
        
        # 6. Cash withdrawal increase
        cash_signal = self._check_cash_pattern(transactions)
        if cash_signal:
            signals.append(cash_signal)
        
        # 7. App engagement changes
        engagement_signal = self._check_engagement_pattern(behavioral_data)
        if engagement_signal:
            signals.append(engagement_signal)
        
        return signals
    
    def _check_balance_decline(
        self,
        balances: List[Dict]
    ) -> Optional[FinancialDistressSignal]:
        """Check for rapid balance decline."""
        
        if len(balances) < 7:
            return None
        
        # Get 7-day and 30-day trends
        recent = [b['balance'] for b in balances[:7]]
        older = [b['balance'] for b in balances[7:14]] if len(balances) >= 14 else recent
        
        avg_recent = sum(recent) / len(recent)
        avg_older = sum(older) / len(older)
        
        if avg_older > 0:
            decline_rate = (avg_older - avg_recent) / avg_older
            
            if decline_rate > 0.5:  # 50%+ decline
                return FinancialDistressSignal(
                    signal_type="rapid_balance_decline",
                    severity=min(1.0, decline_rate),
                    description=f"Balance declined {decline_rate*100:.0f}% in the past week",
                    evidence={
                        "avg_balance_7d_ago": avg_older,
                        "avg_balance_now": avg_recent,
                        "decline_rate": decline_rate
                    },
                    detected_at=datetime.utcnow()
                )
        
        return None
    
    def _check_overdraft_pattern(
        self,
        transactions: List[Dict],
        balances: List[Dict]
    ) -> Optional[FinancialDistressSignal]:
        """Check for overdraft patterns."""
        
        # Look for overdraft fees or negative balances
        overdraft_count = 0
        negative_days = 0
        
        for txn in transactions:
            if 'overdraft' in txn.get('description', '').lower():
                overdraft_count += 1
            if 'nsf' in txn.get('description', '').lower():
                overdraft_count += 1
        
        for bal in balances[:30]:
            if bal['balance'] < 0:
                negative_days += 1
        
        if overdraft_count >= 2 or negative_days >= 3:
            severity = min(1.0, (overdraft_count * 0.2) + (negative_days * 0.1))
            return FinancialDistressSignal(
                signal_type="overdraft_pattern",
                severity=severity,
                description=f"{overdraft_count} overdraft fees, {negative_days} days with negative balance",
                evidence={
                    "overdraft_count_30d": overdraft_count,
                    "negative_balance_days": negative_days
                },
                detected_at=datetime.utcnow()
            )
        
        return None
    
    def _check_payday_loans(
        self,
        transactions: List[Dict]
    ) -> Optional[FinancialDistressSignal]:
        """Check for payday loan activity."""
        
        payday_keywords = [
            'payday', 'advance', 'cash advance', 'speedy cash',
            'check into cash', 'ace cash', 'money mart', 'quick loan'
        ]
        
        payday_transactions = []
        for txn in transactions:
            desc = txn.get('description', '').lower()
            merchant = txn.get('merchant_name', '').lower()
            combined = f"{desc} {merchant}"
            
            if any(kw in combined for kw in payday_keywords):
                payday_transactions.append(txn)
        
        if payday_transactions:
            total_amount = sum(abs(t['amount']) for t in payday_transactions)
            return FinancialDistressSignal(
                signal_type="payday_loan_activity",
                severity=min(1.0, 0.6 + (len(payday_transactions) * 0.1)),
                description=f"{len(payday_transactions)} payday loan transactions detected",
                evidence={
                    "transaction_count": len(payday_transactions),
                    "total_amount": total_amount
                },
                detected_at=datetime.utcnow()
            )
        
        return None
    
    def _check_essential_cuts(
        self,
        transactions: List[Dict]
    ) -> Optional[FinancialDistressSignal]:
        """Check for cuts in essential spending."""
        
        essential_categories = ['groceries', 'healthcare', 'pharmacy', 'utilities']
        
        # Compare last 2 weeks to previous 2 weeks
        now = datetime.utcnow()
        two_weeks_ago = now - timedelta(days=14)
        four_weeks_ago = now - timedelta(days=28)
        
        recent_essential = 0
        older_essential = 0
        
        for txn in transactions:
            txn_date = txn.get('date')
            if isinstance(txn_date, str):
                txn_date = datetime.fromisoformat(txn_date)
            
            category = txn.get('category_name', '').lower()
            amount = abs(txn.get('amount', 0))
            
            if any(cat in category for cat in essential_categories):
                if txn_date >= two_weeks_ago:
                    recent_essential += amount
                elif txn_date >= four_weeks_ago:
                    older_essential += amount
        
        if older_essential > 0:
            change_rate = (older_essential - recent_essential) / older_essential
            
            if change_rate > 0.3:  # 30%+ reduction
                return FinancialDistressSignal(
                    signal_type="essential_spending_cut",
                    severity=min(1.0, change_rate),
                    description=f"Essential spending reduced by {change_rate*100:.0f}%",
                    evidence={
                        "recent_essential_spend": recent_essential,
                        "previous_essential_spend": older_essential,
                        "reduction_rate": change_rate
                    },
                    detected_at=datetime.utcnow()
                )
        
        return None
    
    def _check_late_payments(
        self,
        transactions: List[Dict]
    ) -> Optional[FinancialDistressSignal]:
        """Check for late payment fees."""
        
        late_fee_keywords = ['late fee', 'late charge', 'late payment', 'past due']
        late_fees = []
        
        for txn in transactions:
            desc = txn.get('description', '').lower()
            if any(kw in desc for kw in late_fee_keywords):
                late_fees.append(txn)
        
        if len(late_fees) >= 2:
            total_fees = sum(abs(t['amount']) for t in late_fees)
            return FinancialDistressSignal(
                signal_type="late_payment_pattern",
                severity=min(1.0, 0.4 + (len(late_fees) * 0.15)),
                description=f"{len(late_fees)} late payment fees totaling ${total_fees:.2f}",
                evidence={
                    "late_fee_count": len(late_fees),
                    "total_fees": total_fees
                },
                detected_at=datetime.utcnow()
            )
        
        return None
    
    def _check_cash_pattern(
        self,
        transactions: List[Dict]
    ) -> Optional[FinancialDistressSignal]:
        """Check for unusual cash withdrawal patterns."""
        
        # Sudden increase in ATM withdrawals can indicate financial distress
        cash_keywords = ['atm', 'cash withdrawal', 'cash back']
        
        now = datetime.utcnow()
        two_weeks_ago = now - timedelta(days=14)
        four_weeks_ago = now - timedelta(days=28)
        
        recent_cash = 0
        older_cash = 0
        
        for txn in transactions:
            txn_date = txn.get('date')
            if isinstance(txn_date, str):
                txn_date = datetime.fromisoformat(txn_date)
            
            desc = txn.get('description', '').lower()
            amount = abs(txn.get('amount', 0))
            
            if any(kw in desc for kw in cash_keywords):
                if txn_date >= two_weeks_ago:
                    recent_cash += amount
                elif txn_date >= four_weeks_ago:
                    older_cash += amount
        
        if older_cash > 0 and recent_cash > older_cash * 2:
            return FinancialDistressSignal(
                signal_type="increased_cash_withdrawals",
                severity=0.4,
                description="Cash withdrawals increased significantly",
                evidence={
                    "recent_cash": recent_cash,
                    "previous_cash": older_cash
                },
                detected_at=datetime.utcnow()
            )
        
        return None
    
    def _check_engagement_pattern(
        self,
        behavioral_data: Dict
    ) -> Optional[FinancialDistressSignal]:
        """Check for concerning app engagement patterns."""
        
        # Increased checking, especially at night, can indicate anxiety
        night_sessions = behavioral_data.get('night_session_count_7d', 0)
        total_sessions = behavioral_data.get('session_count_7d', 0)
        balance_checks = behavioral_data.get('balance_check_count_7d', 0)
        
        # Compare to user's baseline
        baseline_sessions = behavioral_data.get('avg_weekly_sessions', 5)
        baseline_balance_checks = behavioral_data.get('avg_weekly_balance_checks', 3)
        
        if total_sessions > baseline_sessions * 2 or balance_checks > baseline_balance_checks * 3:
            return FinancialDistressSignal(
                signal_type="anxious_engagement_pattern",
                severity=0.5,
                description="Significantly increased app engagement may indicate financial anxiety",
                evidence={
                    "session_count": total_sessions,
                    "baseline_sessions": baseline_sessions,
                    "balance_checks": balance_checks,
                    "night_sessions": night_sessions
                },
                detected_at=datetime.utcnow()
            )
        
        return None
```

---

## Incident Logging & Compliance

### Incident Logger

```python
# safety/incident_logger.py

from dataclasses import dataclass
from datetime import datetime
from typing import Dict, Optional, List
import json
from enum import Enum
import hashlib

class IncidentType(Enum):
    DISTRESS_DETECTED = "distress_detected"
    CRISIS_TRIGGERED = "crisis_triggered"
    SAFETY_RESPONSE_SENT = "safety_response_sent"
    RESOURCES_PROVIDED = "resources_provided"
    HUMAN_REVIEW_REQUESTED = "human_review_requested"
    FINANCIAL_DISTRESS_PATTERN = "financial_distress_pattern"

@dataclass
class SafetyIncident:
    """Record of a safety-related incident."""
    
    id: str
    incident_type: IncidentType
    user_id: str  # Should be hashed for privacy
    timestamp: datetime
    
    # Distress information
    distress_level: str
    distress_score: float
    triggers: List[str]
    
    # Response information
    response_type: str
    resources_offered: List[str]
    
    # Context (sanitized)
    message_hash: str  # Hash of message, not the message itself
    conversation_id: Optional[str]
    
    # Review status
    requires_review: bool
    reviewed_by: Optional[str]
    reviewed_at: Optional[datetime]
    review_notes: Optional[str]

class SafetyIncidentLogger:
    """Logs safety incidents for compliance and review."""
    
    def __init__(self, db_connection, encryption_service):
        self.db = db_connection
        self.encryption = encryption_service
    
    async def log_incident(
        self,
        incident_type: IncidentType,
        user_id: str,
        distress_result: DistressAnalysisResult,
        response: Dict,
        message: str,
        conversation_id: str = None
    ) -> SafetyIncident:
        """Log a safety incident."""
        
        # Hash sensitive data
        user_id_hash = self._hash_identifier(user_id)
        message_hash = self._hash_content(message)
        
        incident = SafetyIncident(
            id=self._generate_incident_id(),
            incident_type=incident_type,
            user_id=user_id_hash,
            timestamp=datetime.utcnow(),
            distress_level=distress_result.level.name,
            distress_score=distress_result.score,
            triggers=distress_result.keyword_triggers + distress_result.pattern_triggers,
            response_type=response.get('distress_level', 'unknown'),
            resources_offered=[r['name'] for r in response.get('resources', [])],
            message_hash=message_hash,
            conversation_id=conversation_id,
            requires_review=distress_result.requires_human_review,
            reviewed_by=None,
            reviewed_at=None,
            review_notes=None
        )
        
        # Store in database (encrypted sensitive fields)
        await self._store_incident(incident)
        
        # If crisis level, alert safety team
        if incident_type == IncidentType.CRISIS_TRIGGERED:
            await self._alert_safety_team(incident)
        
        return incident
    
    async def _store_incident(self, incident: SafetyIncident):
        """Store incident in database."""
        
        # Encrypt sensitive fields
        encrypted_triggers = self.encryption.encrypt(json.dumps(incident.triggers))
        
        await self.db.execute(
            """
            INSERT INTO distress_logs (
                id, incident_type, user_id_hash, detected_at,
                distress_level, distress_score, triggers_encrypted,
                response_type, resources_offered, message_hash,
                conversation_id, requires_review
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            """,
            incident.id,
            incident.incident_type.value,
            incident.user_id,
            incident.timestamp,
            incident.distress_level,
            incident.distress_score,
            encrypted_triggers,
            incident.response_type,
            incident.resources_offered,
            incident.message_hash,
            incident.conversation_id,
            incident.requires_review
        )
    
    async def _alert_safety_team(self, incident: SafetyIncident):
        """Alert safety team for crisis incidents."""
        
        # Send to internal alerting system
        # Implementation depends on your alerting infrastructure
        pass
    
    def _hash_identifier(self, identifier: str) -> str:
        """Hash an identifier for privacy."""
        return hashlib.sha256(f"salt_{identifier}".encode()).hexdigest()
    
    def _hash_content(self, content: str) -> str:
        """Hash content for reference without storing."""
        return hashlib.sha256(content.encode()).hexdigest()[:16]
    
    def _generate_incident_id(self) -> str:
        """Generate unique incident ID."""
        import uuid
        return f"INC-{datetime.utcnow().strftime('%Y%m%d')}-{uuid.uuid4().hex[:8]}"
    
    async def get_pending_reviews(self) -> List[SafetyIncident]:
        """Get incidents pending human review."""
        
        rows = await self.db.fetch(
            """
            SELECT * FROM distress_logs 
            WHERE requires_review = TRUE 
              AND reviewed_at IS NULL
            ORDER BY detected_at DESC
            LIMIT 100
            """
        )
        
        return [self._row_to_incident(row) for row in rows]
    
    async def mark_reviewed(
        self,
        incident_id: str,
        reviewer: str,
        notes: str
    ):
        """Mark an incident as reviewed."""
        
        await self.db.execute(
            """
            UPDATE distress_logs
            SET reviewed_by = $1,
                reviewed_at = NOW(),
                review_outcome = $2
            WHERE id = $3
            """,
            reviewer,
            notes,
            incident_id
        )
```

---

## Safety Configuration

```yaml
# config/safety.yaml

safety:
  enabled: true
  version: "1.0.0"
  
  distress_detection:
    model_path: "models/distress_roberta_v1"
    
    # Thresholds
    crisis_threshold: 0.8
    high_distress_threshold: 0.6
    moderate_distress_threshold: 0.4
    
    # Enable/disable components
    enable_keyword_detection: true
    enable_ml_classification: true
    enable_financial_patterns: true
    enable_behavioral_patterns: true
  
  response:
    # Default country for resources
    default_country: "US"
    
    # Always show resources at these levels
    always_show_resources_levels:
      - HIGH
      - CRISIS
    
    # Require acknowledgment at these levels
    require_acknowledgment_levels:
      - CRISIS
  
  financial_patterns:
    # Thresholds for financial distress signals
    balance_decline_threshold: 0.5  # 50% decline
    overdraft_count_threshold: 2
    essential_spending_cut_threshold: 0.3  # 30% reduction
    late_fee_count_threshold: 2
  
  incident_logging:
    enabled: true
    encrypt_sensitive_fields: true
    retention_days: 365  # Required for compliance
    
    # Alert safety team for these incident types
    alert_incidents:
      - CRISIS_TRIGGERED
    
    # Review required for these levels
    review_required_levels:
      - CRISIS
      - HIGH
  
  privacy:
    # Never log actual message content
    log_message_content: false
    # Hash user IDs in logs
    hash_user_ids: true
    # Encryption key rotation period
    key_rotation_days: 90
```

---

## Ethical Guidelines

### Do's

1. **Always prioritize user safety** over engagement metrics
2. **Provide validated crisis resources** (988, Crisis Text Line)
3. **Use empathetic, non-judgmental language**
4. **Acknowledge the user's feelings** before offering solutions
5. **Log incidents** for quality assurance and improvement
6. **Respect user autonomy** - offer resources, don't force
7. **Train staff** on handling escalated cases
8. **Review and update** detection models regularly

### Don'ts

1. **Never diagnose** mental health conditions
2. **Never provide therapy** or clinical advice
3. **Never minimize** the user's feelings
4. **Never store** verbatim crisis messages
5. **Never delay** crisis resource presentation
6. **Never promise** outcomes ("everything will be fine")
7. **Never guilt** users for their feelings
8. **Never share** distress information externally

---

*Next: [09-UX-UI-BLUEPRINT.md](./09-UX-UI-BLUEPRINT.md)*
