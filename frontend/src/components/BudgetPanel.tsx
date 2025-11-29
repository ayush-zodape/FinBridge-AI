'use client'

import { useState, useEffect } from 'react'
import { 
  PieChart, Wallet, Plus, X, Edit2, TrendingUp, TrendingDown,
  Utensils, Car, Zap, ShoppingBag, Film, Heart, Home,
  Gift, MoreHorizontal, AlertTriangle, CheckCircle, Sparkles
} from 'lucide-react'

// Interfaces matching actual API response
interface BudgetCategoryData {
  category: string
  monthly_limit: number
  spent: number
  remaining: number
  percentage_used: number
  priority: 'essential' | 'discretionary'
  status: 'under_budget' | 'over_budget'
}

interface BudgetResponse {
  total_budget: number
  total_spent: number
  total_remaining: number
  categories: BudgetCategoryData[]
  health_score: number
  recommendations: string[]
}

const formatINR = (amount: number): string => {
  return `₹${Math.abs(amount).toLocaleString('en-IN')}`
}

const getCategoryIcon = (category: string) => {
  const icons: Record<string, typeof Wallet> = {
    food: Utensils,
    transportation: Car,
    utilities: Zap,
    shopping: ShoppingBag,
    entertainment: Film,
    healthcare: Heart,
    health: Heart,
    housing: Home,
    personal: Gift,
    transfer: Sparkles,
    other: MoreHorizontal
  }
  return icons[category.toLowerCase()] || Wallet
}

const getCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    food: '#F59E0B',
    transportation: '#3B82F6',
    utilities: '#8B5CF6',
    shopping: '#EC4899',
    entertainment: '#10B981',
    healthcare: '#EF4444',
    health: '#EF4444',
    housing: '#6366F1',
    personal: '#F97316',
    transfer: '#14B8A6',
    other: '#6B7280'
  }
  return colors[category.toLowerCase()] || '#6B7280'
}

const CATEGORY_OPTIONS = [
  { value: 'Food', label: '🍽️ Food & Dining' },
  { value: 'Transportation', label: '🚗 Transportation' },
  { value: 'Utilities', label: '⚡ Utilities' },
  { value: 'Housing', label: '🏠 Housing' },
  { value: 'Shopping', label: '🛍️ Shopping' },
  { value: 'Entertainment', label: '🎬 Entertainment' },
  { value: 'Health', label: '❤️ Health' },
  { value: 'Personal', label: '👤 Personal' },
  { value: 'Transfer', label: '💸 Savings/Transfer' }
]

export default function BudgetPanel() {
  const [budget, setBudget] = useState<BudgetResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const [newCategory, setNewCategory] = useState({
    category: 'Food',
    monthly_limit: ''
  })

  useEffect(() => {
    fetchBudget()
  }, [])

  const fetchBudget = async () => {
    try {
      const response = await fetch('/api/budget')
      const data = await response.json()
      setBudget(data)
    } catch (error) {
      console.error('Failed to load budget:', error)
    } finally {
      setLoading(false)
    }
  }

  const createCategory = async () => {
    if (!newCategory.category || !newCategory.monthly_limit) return

    try {
      const response = await fetch('/api/budget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: newCategory.category,
          monthly_limit: parseFloat(newCategory.monthly_limit),
          priority: 'discretionary'
        })
      })

      if (response.ok) {
        await fetchBudget()
        setShowAddModal(false)
        setNewCategory({ category: 'Food', monthly_limit: '' })
      }
    } catch (error) {
      console.error('Failed to create budget category:', error)
    }
  }

  const updateCategoryBudget = async (category: string, newLimit: number) => {
    try {
      const response = await fetch(`/api/budget/${category}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ monthly_limit: newLimit })
      })

      if (response.ok) {
        await fetchBudget()
        setEditingCategory(null)
        setEditValue('')
      }
    } catch (error) {
      console.error('Failed to update category:', error)
    }
  }

  const getProgressColor = (percentage: number): string => {
    if (percentage >= 100) return 'bg-red-500'
    if (percentage >= 80) return 'bg-orange-500'
    if (percentage >= 60) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getStatusBadge = (status: string, percentage: number) => {
    if (status === 'over_budget') {
      return <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-600 font-medium">Over budget!</span>
    }
    if (percentage >= 80) {
      return <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-600">Almost there</span>
    }
    return <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-600">{percentage.toFixed(0)}% used</span>
  }

  const getHealthScoreColor = (score: number) => {
    if (score >= 70) return 'text-green-600'
    if (score >= 40) return 'text-yellow-600'
    return 'text-red-600'
  }

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-32"></div>
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Budget Planner</h1>
          <p className="text-gray-500">
            {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Wallet className="text-blue-600" size={20} />
            </div>
            <span className="text-sm text-gray-500">Total Budget</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatINR(budget?.total_budget || 0)}</p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <TrendingDown className="text-orange-600" size={20} />
            </div>
            <span className="text-sm text-gray-500">Spent</span>
          </div>
          <p className="text-2xl font-bold text-orange-600">{formatINR(budget?.total_spent || 0)}</p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              (budget?.total_remaining || 0) >= 0 ? 'bg-green-100' : 'bg-red-100'
            }`}>
              {(budget?.total_remaining || 0) >= 0 
                ? <TrendingUp className="text-green-600" size={20} />
                : <AlertTriangle className="text-red-600" size={20} />
              }
            </div>
            <span className="text-sm text-gray-500">Remaining</span>
          </div>
          <p className={`text-2xl font-bold ${(budget?.total_remaining || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {(budget?.total_remaining || 0) < 0 && '-'}{formatINR(budget?.total_remaining || 0)}
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              (budget?.health_score || 0) >= 70 ? 'bg-green-100' : 
              (budget?.health_score || 0) >= 40 ? 'bg-yellow-100' : 'bg-red-100'
            }`}>
              <Sparkles className={getHealthScoreColor(budget?.health_score || 0)} size={20} />
            </div>
            <span className="text-sm text-gray-500">Health Score</span>
          </div>
          <p className={`text-2xl font-bold ${getHealthScoreColor(budget?.health_score || 0)}`}>
            {budget?.health_score || 0}/100
          </p>
        </div>
      </div>

      {/* Recommendations */}
      {budget?.recommendations && budget.recommendations.length > 0 && (
        <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-5 border border-orange-200">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <AlertTriangle className="text-orange-500" size={18} />
            Budget Recommendations
          </h3>
          <ul className="space-y-2">
            {budget.recommendations.slice(0, 5).map((rec, idx) => (
              <li key={idx} className="text-sm text-gray-700">{rec}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Budget Categories */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Budget Categories</h3>
        </div>
        
        {!budget?.categories?.length ? (
          <div className="p-8 text-center">
            <Wallet className="mx-auto text-gray-300 mb-3" size={48} />
            <p className="text-gray-500">No budget categories set up yet</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="mt-4 text-primary-600 hover:text-primary-700 font-medium"
            >
              Add your first category →
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {budget.categories.map((cat) => {
              const Icon = getCategoryIcon(cat.category)
              const displayPercentage = Math.min(cat.percentage_used, 100)
              
              return (
                <div key={cat.category} className="p-4 hover:bg-gray-50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${getCategoryColor(cat.category)}20` }}
                    >
                      <Icon size={20} style={{ color: getCategoryColor(cat.category) }} />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{cat.category}</span>
                          <span className={`text-xs px-1.5 py-0.5 rounded ${
                            cat.priority === 'essential' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {cat.priority}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-gray-500">
                            {formatINR(cat.spent)} / {formatINR(cat.monthly_limit)}
                          </span>
                          {editingCategory === cat.category ? (
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                className="w-24 px-2 py-1 text-sm border rounded"
                                placeholder={cat.monthly_limit.toString()}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && editValue) {
                                    updateCategoryBudget(cat.category, parseFloat(editValue))
                                  }
                                  if (e.key === 'Escape') {
                                    setEditingCategory(null)
                                    setEditValue('')
                                  }
                                }}
                                autoFocus
                              />
                              <button
                                onClick={() => {
                                  setEditingCategory(null)
                                  setEditValue('')
                                }}
                                className="p-1 hover:bg-gray-200 rounded"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setEditingCategory(cat.category)
                                setEditValue(cat.monthly_limit.toString())
                              }}
                              className="p-1 hover:bg-gray-200 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Edit2 size={14} className="text-gray-400" />
                            </button>
                          )}
                        </div>
                      </div>
                      
                      {/* Progress bar */}
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all ${getProgressColor(cat.percentage_used)}`}
                          style={{ width: `${displayPercentage}%` }}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between mt-1">
                        {getStatusBadge(cat.status, cat.percentage_used)}
                        <span className={`text-xs ${cat.remaining >= 0 ? 'text-gray-500' : 'text-red-500 font-medium'}`}>
                          {cat.remaining >= 0 
                            ? `${formatINR(cat.remaining)} left`
                            : `${formatINR(cat.remaining)} over`
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Tips Banner */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 border border-green-100">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
            <CheckCircle className="text-green-600" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">Budget Tips for Mumbai Gig Workers</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Set aside 20-30% of income for variable expenses (fuel, mobile data)</li>
              <li>• Keep emergency fund of at least 3 months' expenses (₹50,000+)</li>
              <li>• Track UPI payments - they add up quickly!</li>
              <li>• Budget extra during monsoon months for transportation</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Add Category Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Add Budget Category</h3>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={newCategory.category}
                  onChange={(e) => setNewCategory(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  {CATEGORY_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Budget (₹)</label>
                <input
                  type="number"
                  value={newCategory.monthly_limit}
                  onChange={(e) => setNewCategory(prev => ({ ...prev, monthly_limit: e.target.value }))}
                  placeholder="e.g., 8000"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              {/* Quick suggestions */}
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-2">Suggested budgets for Mumbai gig workers:</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { cat: 'Food', amt: 8000 },
                    { cat: 'Transportation', amt: 6000 },
                    { cat: 'Utilities', amt: 4000 },
                    { cat: 'Entertainment', amt: 2000 }
                  ].map(sug => (
                    <button
                      key={sug.cat}
                      onClick={() => setNewCategory({ category: sug.cat, monthly_limit: sug.amt.toString() })}
                      className="text-xs px-2 py-1 bg-white border rounded-full hover:border-primary-500 transition-colors"
                    >
                      {sug.cat}: {formatINR(sug.amt)}
                    </button>
                  ))}
                </div>
              </div>
              
              <button
                onClick={createCategory}
                disabled={!newCategory.category || !newCategory.monthly_limit}
                className="w-full py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Add Category
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
