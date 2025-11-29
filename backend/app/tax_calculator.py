"""
Tax Estimation Module for Indian Gig Workers
Calculates income tax and GST implications based on Indian tax laws.
All amounts in Indian Rupees (INR/₹)
"""
from datetime import datetime, date
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass


# FY 2024-25 Indian Income Tax Slabs (New Tax Regime - Default for most gig workers)
# New regime is simpler and often better for gig workers with no major deductions
NEW_REGIME_TAX_SLABS = [
    (300000, 0.00),     # 0% up to ₹3,00,000
    (700000, 0.05),     # 5% from ₹3,00,001 to ₹7,00,000
    (1000000, 0.10),    # 10% from ₹7,00,001 to ₹10,00,000
    (1200000, 0.15),    # 15% from ₹10,00,001 to ₹12,00,000
    (1500000, 0.20),    # 20% from ₹12,00,001 to ₹15,00,000
    (float('inf'), 0.30) # 30% above ₹15,00,000
]

# Old regime with Section 80C deductions (up to ₹1.5 lakh)
OLD_REGIME_TAX_SLABS = [
    (250000, 0.00),     # 0% up to ₹2,50,000
    (500000, 0.05),     # 5% from ₹2,50,001 to ₹5,00,000
    (1000000, 0.20),    # 20% from ₹5,00,001 to ₹10,00,000
    (float('inf'), 0.30) # 30% above ₹10,00,000
]

# Standard deduction for salaried (not applicable to gig workers directly)
STANDARD_DEDUCTION = 50000

# TDS thresholds for gig platforms
TDS_THRESHOLD_INDIVIDUAL = 30000  # TDS deducted if single transaction > ₹30,000
TDS_RATE_194C = 0.01  # 1% TDS for contractors
TDS_RATE_194H = 0.05  # 5% TDS for commission/brokerage

# GST thresholds
GST_REGISTRATION_THRESHOLD = 2000000  # ₹20 lakhs annual turnover
GST_RATE_DELIVERY_SERVICES = 0.05  # 5% GST on delivery services

# Advance tax due dates for India
ADVANCE_TAX_DUE_DATES = {
    1: (6, 15),   # Q1: 15% by June 15
    2: (9, 15),   # Q2: 45% by September 15  
    3: (12, 15),  # Q3: 75% by December 15
    4: (3, 15)    # Q4: 100% by March 15
}

ADVANCE_TAX_CUMULATIVE_PERCENT = {
    1: 0.15,  # 15% of annual tax
    2: 0.45,  # 45% of annual tax
    3: 0.75,  # 75% of annual tax
    4: 1.00   # 100% of annual tax
}

# Common deductible categories for Indian gig workers
DEDUCTIBLE_CATEGORIES = [
    "Transportation",  # Petrol, bike maintenance
    "Business",        # Phone, delivery bag, rain gear
    "Utilities",       # Mobile/data bills (business portion)
]


@dataclass
class QuarterlyTaxEstimate:
    """Tax estimate for a specific quarter."""
    quarter: int
    year: int
    gross_income: float
    deductions: float
    taxable_income: float
    self_employment_tax: float  # Kept for compatibility, always 0 in India
    income_tax: float
    total_tax: float
    due_date: date
    is_paid: bool = False


@dataclass 
class AnnualTaxSummary:
    """Full year tax summary with quarterly breakdown."""
    year: int
    total_gross_income: float
    total_deductions: float
    total_taxable_income: float
    total_self_employment_tax: float  # 0 in India (no SE tax)
    total_income_tax: float
    total_tax_liability: float
    quarterly_payment: float
    quarters: List[QuarterlyTaxEstimate]
    next_due_date: date
    next_quarter: int
    effective_tax_rate: float
    gst_applicable: bool = False
    gst_liability: float = 0


def calculate_income_tax_new_regime(taxable_income: float) -> float:
    """Calculate income tax using New Tax Regime (FY 2024-25)."""
    if taxable_income <= 0:
        return 0
    
    # Rebate under Section 87A - No tax if income <= ₹7 lakhs in new regime
    if taxable_income <= 700000:
        return 0
    
    tax = 0
    prev_bracket = 0
    
    for bracket_limit, rate in NEW_REGIME_TAX_SLABS:
        if taxable_income <= prev_bracket:
            break
        taxable_in_bracket = min(taxable_income, bracket_limit) - prev_bracket
        tax += taxable_in_bracket * rate
        prev_bracket = bracket_limit
    
    # Add 4% Health & Education Cess
    tax = tax * 1.04
    
    return round(tax, 2)


def calculate_income_tax_old_regime(taxable_income: float, deductions_80c: float = 0) -> float:
    """Calculate income tax using Old Tax Regime with deductions."""
    # Apply 80C deductions (max ₹1.5 lakh)
    deductions_80c = min(deductions_80c, 150000)
    taxable_income = max(0, taxable_income - deductions_80c)
    
    if taxable_income <= 0:
        return 0
    
    # Rebate under Section 87A - No tax if income <= ₹5 lakhs
    if taxable_income <= 500000:
        return 0
    
    tax = 0
    prev_bracket = 0
    
    for bracket_limit, rate in OLD_REGIME_TAX_SLABS:
        if taxable_income <= prev_bracket:
            break
        taxable_in_bracket = min(taxable_income, bracket_limit) - prev_bracket
        tax += taxable_in_bracket * rate
        prev_bracket = bracket_limit
    
    # Add 4% Health & Education Cess
    tax = tax * 1.04
    
    return round(tax, 2)


def get_advance_tax_due_dates(year: int) -> Dict[int, date]:
    """Get advance tax due dates for a financial year (April to March)."""
    due_dates = {}
    for quarter, (month, day) in ADVANCE_TAX_DUE_DATES.items():
        # FY runs April to March
        if month >= 4:  # April onwards - same calendar year
            due_year = year
        else:  # January to March - next calendar year
            due_year = year + 1
        due_dates[quarter] = date(due_year, month, day)
    return due_dates


def get_next_advance_tax_deadline(current_date: date = None) -> Tuple[int, date]:
    """Get the next advance tax deadline."""
    if current_date is None:
        current_date = date.today()
    
    # Determine current financial year
    if current_date.month >= 4:
        fy_start = current_date.year
    else:
        fy_start = current_date.year - 1
    
    due_dates = get_advance_tax_due_dates(fy_start)
    
    for quarter, due_date in sorted(due_dates.items(), key=lambda x: x[1]):
        if due_date > current_date:
            return quarter, due_date
    
    # If all quarters passed, return Q1 of next FY
    next_fy_dates = get_advance_tax_due_dates(fy_start + 1)
    return 1, next_fy_dates[1]


def estimate_deductible_expenses(transactions: List[dict], categories: List[str] = None) -> float:
    """
    Estimate deductible business expenses from transactions.
    
    For gig workers in India, common deductions include:
    - Petrol/fuel for delivery
    - Bike maintenance
    - Mobile/data bills (business portion)
    - Delivery bags and equipment
    """
    if categories is None:
        categories = DEDUCTIBLE_CATEGORIES
    
    deductible = 0
    for txn in transactions:
        if txn.get("category") in categories and not txn.get("is_income", False):
            deductible += abs(txn.get("amount", 0))
    
    return deductible


def calculate_tax_estimate(
    income_transactions: List[dict],
    expense_transactions: List[dict] = None,
    year: int = None,
    paid_quarters: List[int] = None,
    use_old_regime: bool = False,
    deductions_80c: float = 0
) -> AnnualTaxSummary:
    """
    Calculate estimated taxes for Indian gig workers.
    
    Args:
        income_transactions: List of income transactions
        expense_transactions: Optional expense transactions for deductions
        year: Financial year start (e.g., 2024 for FY 2024-25)
        paid_quarters: Quarters already paid
        use_old_regime: Use old tax regime with deductions
        deductions_80c: Section 80C investments (PPF, ELSS, etc.)
    
    Returns:
        AnnualTaxSummary with quarterly breakdown
    """
    if year is None:
        # Current financial year
        today = date.today()
        year = today.year if today.month >= 4 else today.year - 1
    
    if paid_quarters is None:
        paid_quarters = []
    
    # Calculate total gross income
    total_gross_income = sum(
        txn.get("amount", 0) 
        for txn in income_transactions 
        if txn.get("is_income", False) or txn.get("amount", 0) > 0
    )
    
    if total_gross_income == 0:
        return _create_empty_summary(year)
    
    # Estimate deductible expenses
    total_deductions = 0
    if expense_transactions:
        total_deductions = estimate_deductible_expenses(expense_transactions)
    
    # Net income
    net_income = max(0, total_gross_income - total_deductions)
    
    # Calculate income tax
    if use_old_regime:
        income_tax = calculate_income_tax_old_regime(net_income, deductions_80c)
    else:
        income_tax = calculate_income_tax_new_regime(net_income)
    
    # No self-employment tax in India (unlike US)
    se_tax = 0
    
    # Total tax liability
    total_tax = income_tax
    
    # Check GST applicability
    gst_applicable = total_gross_income >= GST_REGISTRATION_THRESHOLD
    gst_liability = total_gross_income * GST_RATE_DELIVERY_SERVICES if gst_applicable else 0
    
    # Get due dates
    due_dates = get_advance_tax_due_dates(year)
    next_quarter, next_due_date = get_next_advance_tax_deadline()
    
    # Build quarterly estimates based on advance tax schedule
    quarters = []
    prev_cumulative = 0
    
    for q in range(1, 5):
        cumulative_percent = ADVANCE_TAX_CUMULATIVE_PERCENT[q]
        quarter_percent = cumulative_percent - prev_cumulative
        
        quarter_tax = total_tax * quarter_percent
        quarter_income = total_gross_income * quarter_percent
        quarter_deductions = total_deductions * quarter_percent
        
        quarters.append(QuarterlyTaxEstimate(
            quarter=q,
            year=year,
            gross_income=round(quarter_income, 2),
            deductions=round(quarter_deductions, 2),
            taxable_income=round(net_income * quarter_percent, 2),
            self_employment_tax=0,  # No SE tax in India
            income_tax=round(quarter_tax, 2),
            total_tax=round(quarter_tax, 2),
            due_date=due_dates[q],
            is_paid=q in paid_quarters
        ))
        
        prev_cumulative = cumulative_percent
    
    # Calculate effective tax rate
    effective_rate = (total_tax / total_gross_income * 100) if total_gross_income > 0 else 0
    
    return AnnualTaxSummary(
        year=year,
        total_gross_income=round(total_gross_income, 2),
        total_deductions=round(total_deductions, 2),
        total_taxable_income=round(net_income, 2),
        total_self_employment_tax=0,
        total_income_tax=round(income_tax, 2),
        total_tax_liability=round(total_tax, 2),
        quarterly_payment=round(total_tax / 4, 2),
        quarters=quarters,
        next_due_date=next_due_date,
        next_quarter=next_quarter,
        effective_tax_rate=round(effective_rate, 1),
        gst_applicable=gst_applicable,
        gst_liability=round(gst_liability, 2)
    )


def _create_empty_summary(year: int) -> AnnualTaxSummary:
    """Create empty tax summary when no income data available."""
    due_dates = get_advance_tax_due_dates(year)
    next_quarter, next_due_date = get_next_advance_tax_deadline()
    
    quarters = [
        QuarterlyTaxEstimate(
            quarter=q, year=year, gross_income=0, deductions=0,
            taxable_income=0, self_employment_tax=0, income_tax=0,
            total_tax=0, due_date=due_dates[q], is_paid=False
        )
        for q in range(1, 5)
    ]
    
    return AnnualTaxSummary(
        year=year,
        total_gross_income=0,
        total_deductions=0,
        total_taxable_income=0,
        total_self_employment_tax=0,
        total_income_tax=0,
        total_tax_liability=0,
        quarterly_payment=0,
        quarters=quarters,
        next_due_date=next_due_date,
        next_quarter=next_quarter,
        effective_tax_rate=0,
        gst_applicable=False,
        gst_liability=0
    )


def get_next_quarterly_deadline(current_date: date = None) -> Tuple[int, date]:
    """Alias for get_next_advance_tax_deadline for compatibility."""
    return get_next_advance_tax_deadline(current_date)


def get_tax_saving_tips(summary: AnnualTaxSummary) -> List[str]:
    """Generate personalized tax-saving tips for Indian gig workers."""
    tips = []
    
    if summary.total_gross_income > 0:
        # New regime rebate info
        if summary.total_taxable_income <= 700000:
            tips.append(
                "✅ Good news! Your income is under ₹7 lakhs - you qualify for full tax "
                "rebate under Section 87A in the new tax regime."
            )
        
        # GST registration reminder
        if summary.total_gross_income >= 1500000 and not summary.gst_applicable:
            tips.append(
                "⚠️ Your annual income is approaching ₹20 lakhs. If you cross this limit, "
                "GST registration becomes mandatory. Start tracking your turnover."
            )
        elif summary.gst_applicable:
            tips.append(
                f"📋 GST Registration Required: Your turnover exceeds ₹20 lakhs. "
                f"Estimated GST liability: ₹{summary.gst_liability:,.0f}"
            )
        
        # Advance tax reminder
        if summary.total_tax_liability > 10000:
            tips.append(
                f"📅 Advance tax of ₹{summary.quarterly_payment:,.0f} due by "
                f"{summary.next_due_date.strftime('%d %B %Y')}. Pay on time to avoid interest."
            )
        
        # PAN card reminder
        if summary.total_gross_income >= 250000:
            tips.append(
                "🪪 Ensure your PAN is linked with Aadhaar and updated with all gig platforms "
                "to avoid higher TDS deduction."
            )
        
        # 80C investments tip (if using old regime would be beneficial)
        old_regime_tax = calculate_income_tax_old_regime(summary.total_taxable_income, 150000)
        if old_regime_tax < summary.total_income_tax:
            savings = summary.total_income_tax - old_regime_tax
            tips.append(
                f"💡 Old tax regime might save you ₹{savings:,.0f}! Consider investing in "
                "PPF, ELSS, or life insurance under Section 80C."
            )
        
        # Track expenses tip
        deduction_rate = (summary.total_deductions / summary.total_gross_income) * 100
        if deduction_rate < 10:
            tips.append(
                "📝 Keep receipts for petrol, bike service, mobile bills, and equipment. "
                "These are legitimate business expenses that reduce taxable income."
            )
        
        # Health insurance tip
        tips.append(
            "🏥 Buy health insurance for ₹25,000-50,000 deduction under Section 80D "
            "(old regime). Protects you and saves tax!"
        )
    
    return tips
