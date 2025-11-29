"""
Seed data generator for FinBridge AI demo.
Creates realistic transaction patterns for a Mumbai-based gig worker.
All amounts in Indian Rupees (₹/INR)
"""
from datetime import datetime, timedelta
import random
from app.models import User, Account, Transaction, Alert, SavingsGoal, RecurringBill, Budget
from app.database import async_session, init_db
from app.auth import get_password_hash

# Demo user: Priya - a multi-app gig worker in Mumbai
DEMO_USER = {
    "id": "demo-user-001",
    "name": "Priya Sharma",
    "email": "priya@demo.finbridge.ai",
    "password": "demo123",  # Demo password
    "phone": "+91 98765 43210",
    "occupation": "Delivery Partner",
    "gig_platforms": "Swiggy,Zomato,Dunzo",
    "monthly_income": 35000,  # ~₹35,000/month avg for Mumbai gig worker
    "income_type": "gig",
    "city": "Mumbai"
}

DEMO_ACCOUNTS = [
    {
        "id": "acc-checking-001",
        "name": "HDFC Savings",
        "type": "savings",
        "balance": 18473.50,
        "institution": "HDFC Bank"
    },
    {
        "id": "acc-savings-001", 
        "name": "Emergency Fund",
        "type": "savings",
        "balance": 12500.00,
        "institution": "SBI"
    }
]

# Mumbai-specific expense categories with local merchants
EXPENSE_PATTERNS = [
    # Housing - Typical Mumbai expenses
    {"category": "Housing", "subcategory": "Rent", "merchant": "Landlord - Andheri East", "amount_range": (12000, 12000), "frequency": "monthly"},
    {"category": "Housing", "subcategory": "Society Maintenance", "merchant": "Sunshine CHS", "amount_range": (1500, 1500), "frequency": "monthly"},
    
    # Utilities - Indian providers
    {"category": "Utilities", "subcategory": "Electricity", "merchant": "Adani Electricity Mumbai", "amount_range": (800, 2200), "frequency": "monthly"},
    {"category": "Utilities", "subcategory": "Mobile Recharge", "merchant": "Jio Prepaid", "amount_range": (299, 599), "frequency": "monthly"},
    {"category": "Utilities", "subcategory": "Mobile Recharge", "merchant": "Airtel", "amount_range": (249, 499), "frequency": "monthly"},
    {"category": "Utilities", "subcategory": "Internet", "merchant": "JioFiber", "amount_range": (699, 699), "frequency": "monthly"},
    {"category": "Utilities", "subcategory": "DTH", "merchant": "Tata Play", "amount_range": (350, 350), "frequency": "monthly"},
    {"category": "Utilities", "subcategory": "Gas Cylinder", "merchant": "Indane Gas", "amount_range": (903, 903), "frequency": "bimonthly"},
    {"category": "Utilities", "subcategory": "Water", "merchant": "BMC Water", "amount_range": (200, 400), "frequency": "monthly"},
    
    # Transportation - Mumbai local + bike for gig work
    {"category": "Transportation", "subcategory": "Local Train Pass", "merchant": "Mumbai Local - Western", "amount_range": (1100, 1100), "frequency": "monthly"},
    {"category": "Transportation", "subcategory": "Petrol", "merchant": "HP Petrol Pump", "amount_range": (400, 700), "frequency": "twice_weekly"},
    {"category": "Transportation", "subcategory": "Petrol", "merchant": "Indian Oil", "amount_range": (350, 600), "frequency": "twice_weekly"},
    {"category": "Transportation", "subcategory": "Petrol", "merchant": "Bharat Petroleum", "amount_range": (300, 550), "frequency": "weekly"},
    {"category": "Transportation", "subcategory": "Bike Service", "merchant": "Hero Service Center", "amount_range": (800, 2500), "frequency": "quarterly"},
    {"category": "Transportation", "subcategory": "Auto Rickshaw", "merchant": "Auto Fare", "amount_range": (30, 150), "frequency": "frequent"},
    {"category": "Transportation", "subcategory": "Ola/Uber", "merchant": "Ola", "amount_range": (100, 350), "frequency": "occasional"},
    {"category": "Transportation", "subcategory": "Bike Insurance", "merchant": "ICICI Lombard", "amount_range": (2800, 2800), "frequency": "yearly"},
    {"category": "Transportation", "subcategory": "Parking", "merchant": "BMC Parking", "amount_range": (20, 50), "frequency": "frequent"},
    
    # Food - Mumbai street food & groceries
    {"category": "Food", "subcategory": "Groceries", "merchant": "D-Mart", "amount_range": (800, 2500), "frequency": "weekly"},
    {"category": "Food", "subcategory": "Groceries", "merchant": "Big Bazaar", "amount_range": (500, 1500), "frequency": "biweekly"},
    {"category": "Food", "subcategory": "Groceries", "merchant": "Local Kirana Store", "amount_range": (200, 600), "frequency": "frequent"},
    {"category": "Food", "subcategory": "Vegetables", "merchant": "Sabzi Mandi", "amount_range": (150, 400), "frequency": "twice_weekly"},
    {"category": "Food", "subcategory": "Street Food", "merchant": "Vada Pav Stall", "amount_range": (20, 50), "frequency": "frequent"},
    {"category": "Food", "subcategory": "Street Food", "merchant": "Pav Bhaji Corner", "amount_range": (60, 120), "frequency": "weekly"},
    {"category": "Food", "subcategory": "Restaurant", "merchant": "Swiggy Order", "amount_range": (150, 400), "frequency": "weekly"},
    {"category": "Food", "subcategory": "Restaurant", "merchant": "Zomato Order", "amount_range": (180, 450), "frequency": "weekly"},
    {"category": "Food", "subcategory": "Tea/Coffee", "merchant": "Chai Tapri", "amount_range": (10, 30), "frequency": "daily"},
    {"category": "Food", "subcategory": "Tea/Coffee", "merchant": "CCD", "amount_range": (120, 250), "frequency": "occasional"},
    {"category": "Food", "subcategory": "Fast Food", "merchant": "McDonald's", "amount_range": (150, 350), "frequency": "biweekly"},
    {"category": "Food", "subcategory": "Fast Food", "merchant": "Domino's", "amount_range": (250, 500), "frequency": "biweekly"},
    
    # Shopping - Indian e-commerce & local
    {"category": "Shopping", "subcategory": "Online", "merchant": "Amazon India", "amount_range": (300, 2000), "frequency": "biweekly"},
    {"category": "Shopping", "subcategory": "Online", "merchant": "Flipkart", "amount_range": (250, 1500), "frequency": "biweekly"},
    {"category": "Shopping", "subcategory": "Online", "merchant": "Myntra", "amount_range": (500, 2000), "frequency": "monthly"},
    {"category": "Shopping", "subcategory": "Clothing", "merchant": "Linking Road Market", "amount_range": (300, 1000), "frequency": "occasional"},
    {"category": "Shopping", "subcategory": "Home", "merchant": "DMart Home", "amount_range": (200, 800), "frequency": "occasional"},
    
    # Entertainment & Subscriptions
    {"category": "Entertainment", "subcategory": "Streaming", "merchant": "Netflix India", "amount_range": (199, 199), "frequency": "monthly"},
    {"category": "Entertainment", "subcategory": "Streaming", "merchant": "Hotstar Premium", "amount_range": (299, 299), "frequency": "monthly"},
    {"category": "Entertainment", "subcategory": "Streaming", "merchant": "Spotify India", "amount_range": (119, 119), "frequency": "monthly"},
    {"category": "Entertainment", "subcategory": "Streaming", "merchant": "YouTube Premium", "amount_range": (129, 129), "frequency": "monthly"},
    {"category": "Entertainment", "subcategory": "Movies", "merchant": "PVR Cinemas", "amount_range": (250, 500), "frequency": "monthly"},
    {"category": "Entertainment", "subcategory": "Movies", "merchant": "BookMyShow", "amount_range": (200, 600), "frequency": "monthly"},
    
    # Health & Personal
    {"category": "Health", "subcategory": "Pharmacy", "merchant": "Apollo Pharmacy", "amount_range": (150, 600), "frequency": "occasional"},
    {"category": "Health", "subcategory": "Pharmacy", "merchant": "MedPlus", "amount_range": (100, 400), "frequency": "occasional"},
    {"category": "Health", "subcategory": "Doctor Visit", "merchant": "Dr. Clinic", "amount_range": (300, 800), "frequency": "occasional"},
    {"category": "Personal", "subcategory": "Haircut", "merchant": "Local Salon", "amount_range": (150, 300), "frequency": "monthly"},
    {"category": "Personal", "subcategory": "Mobile Accessories", "merchant": "Croma", "amount_range": (300, 1500), "frequency": "rare"},
    
    # UPI & Digital payments (common in India)
    {"category": "Transfer", "subcategory": "Family Support", "merchant": "UPI to Family", "amount_range": (2000, 5000), "frequency": "monthly"},
    
    # Business expenses (DEDUCTIBLE for gig workers)
    {"category": "Business", "subcategory": "Phone Mount", "merchant": "Amazon India", "amount_range": (300, 800), "frequency": "rare"},
    {"category": "Business", "subcategory": "Delivery Bag", "merchant": "Flipkart", "amount_range": (400, 1000), "frequency": "rare"},
    {"category": "Business", "subcategory": "Rain Gear", "merchant": "Local Store", "amount_range": (300, 600), "frequency": "rare"},
]

# Mumbai gig platform income patterns (amounts in INR)
INCOME_PATTERNS = [
    # Swiggy Delivery - Primary income
    {"category": "Income", "subcategory": "Food Delivery", "merchant": "Swiggy", "amount_range": (400, 900), "frequency": "daily_weekday", "weekend_boost": 1.3},
    {"category": "Income", "subcategory": "Food Delivery", "merchant": "Swiggy", "amount_range": (600, 1200), "frequency": "daily_weekend", "weekend_boost": 1.0},
    
    # Zomato Delivery - Secondary food delivery
    {"category": "Income", "subcategory": "Food Delivery", "merchant": "Zomato", "amount_range": (350, 800), "frequency": "frequent_weekday"},
    {"category": "Income", "subcategory": "Food Delivery", "merchant": "Zomato", "amount_range": (500, 1000), "frequency": "frequent_weekend"},
    
    # Ola/Uber Bike Taxi
    {"category": "Income", "subcategory": "Bike Taxi", "merchant": "Ola Bike", "amount_range": (300, 700), "frequency": "frequent"},
    {"category": "Income", "subcategory": "Bike Taxi", "merchant": "Rapido", "amount_range": (250, 600), "frequency": "frequent"},
    
    # Dunzo - Quick commerce delivery
    {"category": "Income", "subcategory": "Quick Delivery", "merchant": "Dunzo", "amount_range": (200, 500), "frequency": "frequent"},
    
    # Blinkit/Zepto - Instant delivery (peak hours)
    {"category": "Income", "subcategory": "Quick Delivery", "merchant": "Blinkit", "amount_range": (250, 600), "frequency": "occasional"},
    {"category": "Income", "subcategory": "Quick Delivery", "merchant": "Zepto", "amount_range": (200, 500), "frequency": "occasional"},
    
    # Urban Company - Occasional skilled services (if registered)
    {"category": "Income", "subcategory": "Services", "merchant": "Urban Company", "amount_range": (400, 1200), "frequency": "occasional"},
    
    # Porter - Logistics/moving (less frequent but higher pay)
    {"category": "Income", "subcategory": "Logistics", "merchant": "Porter", "amount_range": (500, 1500), "frequency": "weekend_only"},
]

# Recurring bills for auto-pay reminders
RECURRING_BILLS = [
    {
        "name": "Rent",
        "amount": 12000,
        "due_day": 1,
        "category": "Housing",
        "merchant": "Landlord UPI",
        "is_autopay": False,
        "reminder_days_before": 3
    },
    {
        "name": "Electricity Bill",
        "amount": 1500,  # Average
        "due_day": 15,
        "category": "Utilities",
        "merchant": "Adani Electricity",
        "is_autopay": True,
        "reminder_days_before": 5
    },
    {
        "name": "Mobile Recharge",
        "amount": 299,
        "due_day": 28,
        "category": "Utilities",
        "merchant": "Jio",
        "is_autopay": False,
        "reminder_days_before": 2
    },
    {
        "name": "JioFiber Internet",
        "amount": 699,
        "due_day": 10,
        "category": "Utilities",
        "merchant": "JioFiber",
        "is_autopay": True,
        "reminder_days_before": 3
    },
    {
        "name": "Tata Play DTH",
        "amount": 350,
        "due_day": 5,
        "category": "Utilities",
        "merchant": "Tata Play",
        "is_autopay": True,
        "reminder_days_before": 3
    },
    {
        "name": "Netflix Subscription",
        "amount": 199,
        "due_day": 20,
        "category": "Entertainment",
        "merchant": "Netflix",
        "is_autopay": True,
        "reminder_days_before": 2
    },
    {
        "name": "Society Maintenance",
        "amount": 1500,
        "due_day": 5,
        "category": "Housing",
        "merchant": "Sunshine CHS",
        "is_autopay": False,
        "reminder_days_before": 5
    },
    {
        "name": "Local Train Pass",
        "amount": 1100,
        "due_day": 25,
        "category": "Transportation",
        "merchant": "IRCTC",
        "is_autopay": False,
        "reminder_days_before": 5
    },
    {
        "name": "Credit Card Bill",
        "amount": 5000,  # Variable
        "due_day": 18,
        "category": "Finance",
        "merchant": "HDFC Credit Card",
        "is_autopay": False,
        "reminder_days_before": 7
    }
]

# Budget categories with monthly limits (INR)
BUDGET_CATEGORIES = {
    "Food": {"limit": 6000, "priority": "essential"},
    "Transportation": {"limit": 4000, "priority": "essential"},
    "Utilities": {"limit": 4500, "priority": "essential"},
    "Housing": {"limit": 13500, "priority": "essential"},
    "Entertainment": {"limit": 1500, "priority": "discretionary"},
    "Shopping": {"limit": 2000, "priority": "discretionary"},
    "Health": {"limit": 1000, "priority": "essential"},
    "Personal": {"limit": 1000, "priority": "discretionary"},
    "Transfer": {"limit": 5000, "priority": "essential"},  # Family support
}


def generate_transactions(days_back: int = 90) -> list:
    """Generate realistic transactions for the past N days."""
    transactions = []
    start_date = datetime.now() - timedelta(days=days_back)
    
    for day_offset in range(days_back + 1):
        current_date = start_date + timedelta(days=day_offset)
        day_of_week = current_date.weekday()  # 0=Monday, 6=Sunday
        day_of_month = current_date.day
        is_weekend = day_of_week >= 5
        
        # Generate expenses
        for pattern in EXPENSE_PATTERNS:
            should_generate = False
            
            if pattern["frequency"] == "monthly" and day_of_month == 1:
                should_generate = True
            elif pattern["frequency"] == "bimonthly" and day_of_month == 1 and current_date.month % 2 == 0:
                should_generate = True
            elif pattern["frequency"] == "quarterly" and day_of_month == 1 and current_date.month % 3 == 0:
                should_generate = True
            elif pattern["frequency"] == "yearly" and day_of_month == 1 and current_date.month == 1:
                should_generate = True
            elif pattern["frequency"] == "weekly" and day_of_week == 0:  # Monday
                should_generate = True
            elif pattern["frequency"] == "twice_weekly" and day_of_week in [1, 4]:  # Tue, Fri
                should_generate = True
            elif pattern["frequency"] == "biweekly" and day_of_month in [1, 15]:
                should_generate = True
            elif pattern["frequency"] == "daily" and random.random() < 0.85:
                should_generate = True
            elif pattern["frequency"] == "frequent" and random.random() < 0.25:
                should_generate = True
            elif pattern["frequency"] == "occasional" and random.random() < 0.08:
                should_generate = True
            elif pattern["frequency"] == "rare" and random.random() < 0.02:
                should_generate = True
            
            if should_generate:
                amount = round(random.uniform(*pattern["amount_range"]), 2)
                hour = random.randint(7, 22)
                txn_datetime = current_date.replace(hour=hour, minute=random.randint(0, 59))
                
                transactions.append({
                    "user_id": DEMO_USER["id"],
                    "account_id": DEMO_ACCOUNTS[0]["id"],
                    "amount": -amount,
                    "category": pattern["category"],
                    "subcategory": pattern["subcategory"],
                    "merchant": pattern["merchant"],
                    "description": f"{pattern['merchant']} payment",
                    "transaction_date": txn_datetime,
                    "is_income": False
                })
        
        # Generate income based on Mumbai gig patterns
        for pattern in INCOME_PATTERNS:
            should_generate = False
            
            if pattern["frequency"] == "daily_weekday" and not is_weekend:
                should_generate = random.random() < 0.85
            elif pattern["frequency"] == "daily_weekend" and is_weekend:
                should_generate = random.random() < 0.95
            elif pattern["frequency"] == "frequent_weekday" and not is_weekend:
                should_generate = random.random() < 0.40
            elif pattern["frequency"] == "frequent_weekend" and is_weekend:
                should_generate = random.random() < 0.60
            elif pattern["frequency"] == "frequent":
                should_generate = random.random() < 0.35
            elif pattern["frequency"] == "occasional":
                should_generate = random.random() < 0.15
            elif pattern["frequency"] == "weekend_only" and is_weekend:
                should_generate = random.random() < 0.40
            
            if should_generate:
                base_amount = random.uniform(*pattern["amount_range"])
                
                # Weekend/evening surge pricing boost
                if is_weekend and pattern.get("weekend_boost"):
                    base_amount *= pattern["weekend_boost"]
                
                # Rain season boost (June-Sept) - higher demand
                if current_date.month in [6, 7, 8, 9] and random.random() < 0.3:
                    base_amount *= 1.25
                
                # Festival season boost (Oct-Nov Diwali)
                if current_date.month in [10, 11] and random.random() < 0.2:
                    base_amount *= 1.3
                
                amount = round(base_amount, 2)
                hour = random.randint(10, 23)
                txn_datetime = current_date.replace(hour=hour, minute=random.randint(0, 59))
                
                transactions.append({
                    "user_id": DEMO_USER["id"],
                    "account_id": DEMO_ACCOUNTS[0]["id"],
                    "amount": amount,
                    "category": pattern["category"],
                    "subcategory": pattern["subcategory"],
                    "merchant": pattern["merchant"],
                    "description": f"{pattern['merchant']} earnings",
                    "transaction_date": txn_datetime,
                    "is_income": True
                })
    
    return transactions


def generate_alerts() -> list:
    """Generate smart initial alerts for Mumbai gig worker."""
    alerts = [
        {
            "user_id": DEMO_USER["id"],
            "type": "bill_reminder",
            "severity": "warning",
            "title": "🏠 Rent due in 3 days",
            "message": "Your rent payment of ₹12,000 to Landlord is due on the 1st. Make sure you have enough balance in HDFC account.",
            "action_url": "/bills",
            "action_text": "Pay Now",
            "is_read": False
        },
        {
            "user_id": DEMO_USER["id"],
            "type": "overspend",
            "severity": "warning",
            "title": "📊 Food spending up 22%",
            "message": "Your food spending is ₹1,340 higher than your budget of ₹6,000. Try cooking at home more - thalis are cheaper and healthier!",
            "action_url": "/chat",
            "action_text": "Get Tips",
            "is_read": False
        },
        {
            "user_id": DEMO_USER["id"],
            "type": "low_balance",
            "severity": "warning", 
            "title": "⚠️ Emergency fund below target",
            "message": "Your emergency fund is at ₹12,500. Your 3-month target is ₹1,05,000. Try adding ₹500 from each good earnings week.",
            "action_url": "/goals",
            "action_text": "View Goals",
            "is_read": False
        },
        {
            "user_id": DEMO_USER["id"],
            "type": "tax_reminder",
            "severity": "info",
            "title": "📋 GST filing reminder",
            "message": "If your annual gig income crosses ₹20 lakhs, you need GST registration. Track your earnings to stay compliant.",
            "action_url": "/dashboard",
            "action_text": "See Income",
            "is_read": False
        },
        {
            "user_id": DEMO_USER["id"],
            "type": "tip",
            "severity": "info",
            "title": "💡 Petrol saving tip",
            "message": "You spent ₹4,200 on petrol this month. Getting your bike serviced regularly can improve mileage by 15%!",
            "action_url": "/chat",
            "action_text": "Get Advice",
            "is_read": True
        },
        {
            "user_id": DEMO_USER["id"],
            "type": "income_boost",
            "severity": "info",
            "title": "🎉 Great week - ₹8,920 earned!",
            "message": "You earned 18% more than your 4-week average! Consider putting ₹1,000 toward your Emergency Fund goal.",
            "action_url": "/goals",
            "action_text": "Add to Goal",
            "is_read": True
        },
        {
            "user_id": DEMO_USER["id"],
            "type": "bill_reminder",
            "severity": "info",
            "title": "💳 Credit card bill due soon",
            "message": "HDFC Credit Card bill of ~₹5,000 is due on 18th. Pay at least minimum due to avoid 40% interest!",
            "action_url": "/bills",
            "action_text": "View Bill",
            "is_read": False
        }
    ]
    
    return alerts


def generate_savings_goals() -> list:
    """Generate sample savings goals for Mumbai gig worker."""
    return [
        {
            "user_id": DEMO_USER["id"],
            "name": "Emergency Fund",
            "target_amount": 105000.00,  # 3 months expenses
            "current_amount": 12500.00,
            "category": "emergency",
            "deadline": datetime.now() + timedelta(days=365),  # 1 year
            "is_completed": False
        },
        {
            "user_id": DEMO_USER["id"],
            "name": "New Smartphone",
            "target_amount": 15000.00,
            "current_amount": 4500.00,
            "category": "electronics",
            "deadline": datetime.now() + timedelta(days=120),  # 4 months
            "is_completed": False
        },
        {
            "user_id": DEMO_USER["id"],
            "name": "Bike Down Payment",
            "target_amount": 25000.00,
            "current_amount": 8000.00,
            "category": "vehicle",
            "deadline": datetime.now() + timedelta(days=180),  # 6 months
            "is_completed": False
        },
        {
            "user_id": DEMO_USER["id"],
            "name": "Goa Trip",
            "target_amount": 20000.00,
            "current_amount": 3500.00,
            "category": "vacation",
            "deadline": datetime.now() + timedelta(days=90),  # 3 months (winter season)
            "is_completed": False
        },
        {
            "user_id": DEMO_USER["id"],
            "name": "Sister's Wedding Gift",
            "target_amount": 10000.00,
            "current_amount": 2000.00,
            "category": "family",
            "deadline": datetime.now() + timedelta(days=60),  # 2 months
            "is_completed": False
        }
    ]


async def seed_database():
    """Populate database with Mumbai demo data."""
    # Initialize database tables first
    await init_db()
    
    async with async_session() as session:
        # Check if already seeded
        from sqlalchemy import select
        result = await session.execute(select(User).where(User.id == DEMO_USER["id"]))
        if result.scalar_one_or_none():
            print("Database already seeded.")
            return
        
        # Add alerts first
        alerts = generate_alerts()
        for alert_data in alerts:
            alert = Alert(**alert_data)
            session.add(alert)
        
        # Add savings goals
        goals = generate_savings_goals()
        for goal_data in goals:
            goal = SavingsGoal(**goal_data)
            session.add(goal)
        
        # Create demo user with hashed password
        user = User(
            id=DEMO_USER["id"],
            name=DEMO_USER["name"],
            email=DEMO_USER["email"],
            password_hash=get_password_hash(DEMO_USER["password"]),
            phone=DEMO_USER["phone"],
            occupation=DEMO_USER["occupation"],
            gig_platforms=DEMO_USER["gig_platforms"],
            monthly_income=DEMO_USER["monthly_income"],
            income_type=DEMO_USER["income_type"],
            city=DEMO_USER["city"],
            is_active=True
        )
        session.add(user)
        
        # Create accounts
        for acc_data in DEMO_ACCOUNTS:
            account = Account(**acc_data, user_id=DEMO_USER["id"])
            session.add(account)
        
        # Generate and add transactions
        transactions = generate_transactions(90)
        for txn_data in transactions:
            txn = Transaction(**txn_data)
            session.add(txn)
        
        # Add recurring bill reminders
        for bill_data in RECURRING_BILLS:
            bill = RecurringBill(
                user_id=DEMO_USER["id"],
                name=bill_data["name"],
                amount=bill_data["amount"],
                due_day=bill_data["due_day"],
                category=bill_data["category"],
                merchant=bill_data.get("merchant"),
                is_autopay=bill_data.get("is_autopay", False),
                reminder_days_before=bill_data.get("reminder_days_before", 3),
                is_active=True
            )
            session.add(bill)
        
        # Add budget categories
        for category, data in BUDGET_CATEGORIES.items():
            budget = Budget(
                user_id=DEMO_USER["id"],
                category=category,
                monthly_limit=data["limit"],
                priority=data.get("priority", "discretionary"),
                is_active=True
            )
            session.add(budget)
        
        await session.commit()
        print(f"✅ Seeded {len(transactions)} transactions, {len(alerts)} alerts, {len(goals)} goals,")
        print(f"   {len(RECURRING_BILLS)} bill reminders, {len(BUDGET_CATEGORIES)} budget categories")
        print(f"   for Mumbai demo user (Priya).")


# Export recurring bills and budget for use in other modules
def get_recurring_bills():
    return RECURRING_BILLS

def get_budget_categories():
    return BUDGET_CATEGORIES


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_database())
