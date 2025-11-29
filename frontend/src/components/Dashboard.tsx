'use client'

import { useState, useEffect } from 'react'
import { 
  TrendingUp, TrendingDown, Wallet, PiggyBank, 
  ArrowUpRight, ArrowDownRight, IndianRupee,
  Target, Calendar, Plus, X, Receipt
} from 'lucide-react'
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, Tooltip 
} from 'recharts'
import { API_BASE_URL } from '@/lib/api'

// Format Indian currency with lakhs/crores
const formatINR = (amount: number): string => {
  const absAmount = Math.abs(amount)
  if (absAmount >= 10000000) {
    return `₹${(absAmount / 10000000).toFixed(2)} Cr`
  } else if (absAmount >= 100000) {
    return `₹${(absAmount / 100000).toFixed(2)} L`
  } else {
    return `₹${absAmount.toLocaleString('en-IN')}`
  }
}

const formatINRCompact = (amount: number): string => {
  return `₹${Math.abs(amount).toLocaleString('en-IN')}`
}

interface Insights {
  total_income: number
  total_expenses: number
  net_cashflow: number
  spending_by_category: Array<{
    category: string
    amount: number
    percentage: number
    trend: string
  }>
  top_merchants: Array<{
    merchant: string
    amount: number
  }>
  cashflow_health: 'healthy' | 'warning' | 'critical'
  ai_summary: string
}

interface Transaction {
  id: string
  amount: number
  category: string
  merchant: string
  transaction_date: string
  is_income: boolean
}

interface TaxEstimate {
  year: number
  total_income_ytd: number
  total_tax_liability: number
  quarterly_payment: number
  next_due_date: string
  next_quarter: number
  tax_rate_effective: number
}

interface SavingsGoal {
  id: string
  name: string
  target_amount: number
  current_amount: number
  category: string
  deadline: string | null
  progress_percentage: number
  days_remaining: number | null
  monthly_contribution_needed: number | null
}

const COLORS = ['#2E7D32', '#43A047', '#66BB6A', '#81C784', '#A5D6A7', '#C8E6C9', '#E8F5E9']

export default function Dashboard() {
  const [insights, setInsights] = useState<Insights | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [taxEstimate, setTaxEstimate] = useState<TaxEstimate | null>(null)
  const [goals, setGoals] = useState<SavingsGoal[]>([])
  const [loading, setLoading] = useState(true)
  const [showGoalModal, setShowGoalModal] = useState(false)
  const [newGoal, setNewGoal] = useState({ name: '', target_amount: '', category: 'other' })
  const [contributingGoalId, setContributingGoalId] = useState<string | null>(null)
  const [contributionAmount, setContributionAmount] = useState('')

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE_URL}/api/insights?days=30`).then(r => r.json()),
      fetch(`${API_BASE_URL}/api/transactions?days=30&limit=10`).then(r => r.json()),
      fetch(`${API_BASE_URL}/api/tax/estimate`).then(r => r.json()).catch(() => null),
      fetch(`${API_BASE_URL}/api/goals`).then(r => r.json()).catch(() => [])
    ])
      .then(([insightsData, txnData, taxData, goalsData]) => {
        setInsights(insightsData)
        setTransactions(txnData)
        setTaxEstimate(taxData)
        setGoals(goalsData)
        setLoading(false)
      })
      .catch(err => {
        console.error('Failed to load dashboard:', err)
        setLoading(false)
      })
  }, [])

  const createGoal = async () => {
    if (!newGoal.name || !newGoal.target_amount) return
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/goals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newGoal.name,
          target_amount: parseFloat(newGoal.target_amount),
          current_amount: 0,
          category: newGoal.category
        })
      })
      
      if (response.ok) {
        const created = await response.json()
        setGoals(prev => [created, ...prev])
        setShowGoalModal(false)
        setNewGoal({ name: '', target_amount: '', category: 'other' })
      }
    } catch (error) {
      console.error('Failed to create goal:', error)
    }
  }

  const contributeToGoal = async (goalId: string) => {
    const amount = parseFloat(contributionAmount)
    if (isNaN(amount) || amount <= 0) return
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/goals/${goalId}/contribute?amount=${amount}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (response.ok) {
        const updated = await response.json()
        setGoals(prev => prev.map(g => 
          g.id === goalId 
            ? { ...g, current_amount: updated.current_amount, progress_percentage: updated.progress_percentage, is_completed: updated.is_completed }
            : g
        ))
        setContributingGoalId(null)
        setContributionAmount('')
      }
    } catch (error) {
      console.error('Failed to contribute to goal:', error)
    }
  }

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-48"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    )
  }

  if (!insights) {
    return (
      <div className="p-6 lg:p-8">
        <p className="text-gray-500">Failed to load insights. Is the backend running?</p>
      </div>
    )
  }

  const healthColors = {
    healthy: 'text-green-600 bg-green-50',
    warning: 'text-yellow-600 bg-yellow-50',
    critical: 'text-red-600 bg-red-50'
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Financial Dashboard</h1>
        <p className="text-gray-500">Last 30 days overview</p>
      </div>

      {/* AI Summary Card */}
      <div className="bg-gradient-to-r from-primary-500 to-accent-500 rounded-2xl p-6 text-white">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <span className="text-2xl">🤖</span>
          </div>
          <div>
            <h3 className="font-semibold mb-1">FinBridge AI Says</h3>
            <p className="text-white/90">{insights.ai_summary}</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Income */}
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-green-600" size={20} />
            </div>
            <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full flex items-center gap-1">
              <ArrowUpRight size={12} /> Income
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatINR(insights.total_income)}</p>
          <p className="text-sm text-gray-500">This month</p>
        </div>

        {/* Expenses */}
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <TrendingDown className="text-red-600" size={20} />
            </div>
            <span className="text-xs text-red-600 font-medium bg-red-50 px-2 py-1 rounded-full flex items-center gap-1">
              <ArrowDownRight size={12} /> Expenses
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatINR(insights.total_expenses)}</p>
          <p className="text-sm text-gray-500">This month</p>
        </div>

        {/* Net Cashflow */}
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              insights.net_cashflow >= 0 ? 'bg-green-100' : 'bg-red-100'
            }`}>
              <Wallet className={insights.net_cashflow >= 0 ? 'text-green-600' : 'text-red-600'} size={20} />
            </div>
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${healthColors[insights.cashflow_health]}`}>
              {insights.cashflow_health.charAt(0).toUpperCase() + insights.cashflow_health.slice(1)}
            </span>
          </div>
          <p className={`text-2xl font-bold ${insights.net_cashflow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {insights.net_cashflow >= 0 ? '+' : '-'}{formatINRCompact(insights.net_cashflow)}
          </p>
          <p className="text-sm text-gray-500">Net cashflow</p>
        </div>

        {/* Tax Estimate */}
        {taxEstimate && (
          <div className="bg-white rounded-xl p-6 border border-gray-200 border-l-4 border-l-purple-500">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Receipt className="text-purple-600" size={20} />
              </div>
              <span className="text-xs text-purple-600 font-medium bg-purple-50 px-2 py-1 rounded-full">
                Q{taxEstimate.next_quarter} Due
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatINR(taxEstimate.quarterly_payment)}</p>
            <p className="text-sm text-gray-500">
              Due {new Date(taxEstimate.next_due_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
            </p>
          </div>
        )}
      </div>

      {/* Savings Goals Section */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Target className="text-blue-600" size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Savings Goals</h3>
              <p className="text-sm text-gray-500">{goals.length} active goals</p>
            </div>
          </div>
          <button 
            onClick={() => setShowGoalModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus size={18} />
            New Goal
          </button>
        </div>
        
        {goals.length === 0 ? (
          <div className="p-8 text-center">
            <PiggyBank className="mx-auto text-gray-300 mb-3" size={48} />
            <p className="text-gray-500">No savings goals yet. Create one to start tracking!</p>
          </div>
        ) : (
          <div className="p-6 space-y-4">
            {goals.map((goal) => (
              <div key={goal.id} className="border border-gray-100 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">
                      {goal.category === 'emergency' ? '🛡️' : 
                       goal.category === 'vehicle' ? '🛵' : 
                       goal.category === 'wedding' ? '💒' : 
                       goal.category === 'education' ? '📚' : 
                       goal.category === 'home' ? '🏠' : 
                       goal.category === 'gadget' ? '📱' : '🎯'}
                    </span>
                    <span className="font-medium text-gray-900">{goal.name}</span>
                    {goal.progress_percentage >= 100 && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">✓ Complete!</span>
                    )}
                  </div>
                  <span className="text-sm text-gray-500">
                    {formatINRCompact(goal.current_amount)} / {formatINRCompact(goal.target_amount)}
                  </span>
                </div>
                
                {/* Progress bar */}
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
                  <div 
                    className={`h-full rounded-full transition-all ${
                      goal.progress_percentage >= 100 ? 'bg-green-500' :
                      goal.progress_percentage >= 75 ? 'bg-blue-500' :
                      goal.progress_percentage >= 50 ? 'bg-blue-400' : 'bg-blue-300'
                    }`}
                    style={{ width: `${Math.min(goal.progress_percentage, 100)}%` }}
                  />
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className={`font-medium ${
                    goal.progress_percentage >= 100 ? 'text-green-600' : 'text-blue-600'
                  }`}>
                    {goal.progress_percentage.toFixed(0)}% complete
                  </span>
                  
                  <div className="flex items-center gap-3">
                    {goal.days_remaining !== null && goal.days_remaining > 0 && (
                      <span className="text-gray-500 flex items-center gap-1">
                        <Calendar size={14} />
                        {goal.days_remaining} days left
                      </span>
                    )}
                    {goal.monthly_contribution_needed && goal.monthly_contribution_needed > 0 && (
                      <span className="text-gray-500">
                        ₹{goal.monthly_contribution_needed.toFixed(0)}/mo needed
                      </span>
                    )}
                  </div>
                </div>
                
                {/* Add Money Section */}
                {goal.progress_percentage < 100 && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    {contributingGoalId === goal.id ? (
                      <div className="flex items-center gap-2">
                        <div className="flex-1 flex items-center gap-1 border border-gray-300 rounded-lg px-3 py-1.5">
                          <IndianRupee size={14} className="text-gray-400" />
                          <input
                            type="number"
                            value={contributionAmount}
                            onChange={(e) => setContributionAmount(e.target.value)}
                            placeholder="Amount"
                            className="flex-1 outline-none text-sm"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') contributeToGoal(goal.id)
                              if (e.key === 'Escape') {
                                setContributingGoalId(null)
                                setContributionAmount('')
                              }
                            }}
                          />
                        </div>
                        <button
                          onClick={() => contributeToGoal(goal.id)}
                          className="px-3 py-1.5 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setContributingGoalId(null)
                            setContributionAmount('')
                          }}
                          className="px-3 py-1.5 bg-gray-100 text-gray-600 text-sm rounded-lg hover:bg-gray-200 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setContributingGoalId(goal.id)}
                        className="flex items-center gap-1.5 text-sm text-green-600 hover:text-green-700 hover:bg-green-50 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        <Plus size={16} />
                        Add Money to Goal
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending by Category */}
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-4">Spending by Category</h3>
          <div className="flex items-center gap-6">
            <div className="w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={insights.spending_by_category.slice(0, 6)}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={60}
                  >
                    {insights.spending_by_category.slice(0, 6).map((entry, index) => (
                      <Cell key={entry.category} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-2">
              {insights.spending_by_category.slice(0, 5).map((cat, index) => (
                <div key={cat.category} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-sm text-gray-600">{cat.category}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {formatINRCompact(cat.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Merchants */}
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-4">Top Merchants</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={insights.top_merchants.slice(0, 5)} layout="vertical">
                <XAxis type="number" hide />
                <YAxis 
                  type="category" 
                  dataKey="merchant" 
                  width={80} 
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, 'Spent']}
                  contentStyle={{ 
                    borderRadius: '8px', 
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Bar 
                  dataKey="amount" 
                  fill="#2E7D32" 
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Recent Transactions</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {transactions.slice(0, 8).map((txn) => (
            <div key={txn.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  txn.is_income ? 'bg-green-100' : 'bg-gray-100'
                }`}>
                  <IndianRupee className={txn.is_income ? 'text-green-600' : 'text-gray-600'} size={18} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{txn.merchant || txn.category}</p>
                  <p className="text-sm text-gray-500">{txn.category}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-semibold ${txn.is_income ? 'text-green-600' : 'text-gray-900'}`}>
                  {txn.is_income ? '+' : '-'}₹{Math.abs(txn.amount).toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(txn.transaction_date).toLocaleDateString('en-IN')}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Goal Modal */}
      {showGoalModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Create Savings Goal</h3>
              <button onClick={() => setShowGoalModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Goal Name</label>
                <input
                  type="text"
                  value={newGoal.name}
                  onChange={(e) => setNewGoal(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Emergency Fund"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target Amount (₹)</label>
                <input
                  type="number"
                  value={newGoal.target_amount}
                  onChange={(e) => setNewGoal(prev => ({ ...prev, target_amount: e.target.value }))}
                  placeholder="50000"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={newGoal.category}
                  onChange={(e) => setNewGoal(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="emergency">🛡️ Emergency Fund</option>
                  <option value="vehicle">🛵 Bike/Scooter</option>
                  <option value="wedding">💒 Wedding</option>
                  <option value="education">📚 Education</option>
                  <option value="home">🏠 Home/Flat</option>
                  <option value="gadget">📱 Gadget</option>
                  <option value="other">🎯 Other</option>
                </select>
              </div>
              
              <button
                onClick={createGoal}
                disabled={!newGoal.name || !newGoal.target_amount}
                className="w-full py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Create Goal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
