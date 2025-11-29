'use client'

import { useState, useEffect } from 'react'
import { 
  Plus, X, IndianRupee, TrendingUp, Calendar, Wallet,
  Bike, Car, Package, Home, Briefcase, MoreHorizontal, 
  CreditCard, Banknote, Smartphone, Filter, Trash2
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

interface IncomeEntry {
  id: string
  amount: number
  source: string
  date: string
  description?: string
  payment_mode?: string
  created_at: string
}

interface IncomeSummary {
  total_income: number
  by_source: Record<string, number>
  by_payment_mode: Record<string, number>
  entry_count: number
  average_daily: number
  period_days: number
}

const formatINR = (amount: number): string => {
  return `₹${amount.toLocaleString('en-IN')}`
}

const INCOME_SOURCES = [
  { id: 'Swiggy', icon: Bike, color: 'bg-orange-500' },
  { id: 'Zomato', icon: Bike, color: 'bg-red-500' },
  { id: 'Ola', icon: Car, color: 'bg-green-500' },
  { id: 'Uber', icon: Car, color: 'bg-black' },
  { id: 'Dunzo', icon: Package, color: 'bg-teal-500' },
  { id: 'Urban Company', icon: Home, color: 'bg-blue-600' },
  { id: 'Rapido', icon: Bike, color: 'bg-yellow-500' },
  { id: 'Freelance', icon: Briefcase, color: 'bg-purple-500' },
  { id: 'Salary', icon: Wallet, color: 'bg-indigo-500' },
  { id: 'Other', icon: MoreHorizontal, color: 'bg-gray-500' },
]

const PAYMENT_MODES = [
  { id: 'UPI', icon: Smartphone, label: 'UPI (GPay, PhonePe, etc.)' },
  { id: 'Cash', icon: Banknote, label: 'Cash' },
  { id: 'Bank Transfer', icon: CreditCard, label: 'Bank Transfer' },
]

export default function IncomePanel() {
  const { token } = useAuth()
  const [entries, setEntries] = useState<IncomeEntry[]>([])
  const [summary, setSummary] = useState<IncomeSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [days, setDays] = useState(30)
  
  const [newEntry, setNewEntry] = useState({
    amount: '',
    source: 'Swiggy',
    date: new Date().toISOString().split('T')[0],
    description: '',
    payment_mode: 'UPI'
  })

  useEffect(() => {
    fetchData()
  }, [days, token])

  const fetchData = async () => {
    if (!token) {
      setLoading(false)
      return
    }

    try {
      const headers = { 'Authorization': `Bearer ${token}` }
      
      const [entriesRes, summaryRes] = await Promise.all([
        fetch(`/api/income?days=${days}`, { headers }),
        fetch(`/api/income/summary?days=${days}`, { headers })
      ])

      if (entriesRes.ok) setEntries(await entriesRes.json())
      if (summaryRes.ok) setSummary(await summaryRes.json())
    } catch (error) {
      console.error('Failed to fetch income data:', error)
    } finally {
      setLoading(false)
    }
  }

  const addEntry = async () => {
    if (!newEntry.amount || !token) return

    try {
      const response = await fetch('/api/income', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: parseFloat(newEntry.amount),
          source: newEntry.source,
          date: new Date(newEntry.date).toISOString(),
          description: newEntry.description || undefined,
          payment_mode: newEntry.payment_mode
        })
      })

      if (response.ok) {
        await fetchData()
        setShowAddModal(false)
        setNewEntry({
          amount: '',
          source: 'Swiggy',
          date: new Date().toISOString().split('T')[0],
          description: '',
          payment_mode: 'UPI'
        })
      }
    } catch (error) {
      console.error('Failed to add income:', error)
    }
  }

  const deleteEntry = async (id: string) => {
    if (!token) return
    
    try {
      const response = await fetch(`/api/income/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        await fetchData()
      }
    } catch (error) {
      console.error('Failed to delete entry:', error)
    }
  }

  const getSourceIcon = (source: string) => {
    const src = INCOME_SOURCES.find(s => s.id === source) || INCOME_SOURCES[INCOME_SOURCES.length - 1]
    return src
  }

  if (!token) {
    return (
      <div className="p-6 lg:p-8">
        <div className="text-center py-12">
          <Wallet className="mx-auto text-gray-300 mb-4" size={64} />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Login Required</h2>
          <p className="text-gray-500">Please login to track your income</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48"></div>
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
          <h1 className="text-2xl font-bold text-gray-900">Income Tracker</h1>
          <p className="text-gray-500">Record and track your earnings</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={days}
            onChange={(e) => setDays(parseInt(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 3 months</option>
          </select>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            <Plus size={18} />
            Add Income
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <IndianRupee className="text-green-600" size={20} />
              </div>
              <span className="text-sm text-gray-500">Total Income</span>
            </div>
            <p className="text-2xl font-bold text-green-600">{formatINR(summary.total_income)}</p>
            <p className="text-xs text-gray-500 mt-1">{summary.entry_count} entries</p>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="text-blue-600" size={20} />
              </div>
              <span className="text-sm text-gray-500">Daily Average</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatINR(Math.round(summary.average_daily))}</p>
            <p className="text-xs text-gray-500 mt-1">per day avg</p>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200 col-span-2">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Briefcase className="text-purple-600" size={20} />
              </div>
              <span className="text-sm text-gray-500">By Platform</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(summary.by_source).slice(0, 4).map(([source, amount]) => {
                const src = getSourceIcon(source)
                return (
                  <div key={source} className={`px-3 py-1.5 rounded-full text-white text-sm ${src.color}`}>
                    {source}: {formatINR(amount)}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Income Entries List */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Recent Earnings</h3>
        </div>
        
        {entries.length === 0 ? (
          <div className="p-8 text-center">
            <IndianRupee className="mx-auto text-gray-300 mb-3" size={48} />
            <p className="text-gray-500">No income entries yet</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="mt-4 text-green-600 hover:text-green-700 font-medium"
            >
              Add your first income →
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {entries.map((entry) => {
              const src = getSourceIcon(entry.source)
              const Icon = src.icon
              
              return (
                <div key={entry.id} className="p-4 hover:bg-gray-50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 ${src.color} rounded-lg flex items-center justify-center`}>
                      <Icon size={20} className="text-white" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-medium text-gray-900">{entry.source}</span>
                          {entry.description && (
                            <span className="text-gray-500 text-sm ml-2">• {entry.description}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-lg font-bold text-green-600">+{formatINR(entry.amount)}</span>
                          <button
                            onClick={() => deleteEntry(entry.id)}
                            className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar size={14} />
                          {new Date(entry.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                        {entry.payment_mode && (
                          <span className="px-2 py-0.5 bg-gray-100 rounded text-xs">{entry.payment_mode}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 border border-green-100">
        <h3 className="font-semibold text-gray-900 mb-2">💡 Income Tracking Tips</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Record your earnings daily for accurate tracking</li>
          <li>• Keep separate records for each platform to identify best earners</li>
          <li>• Track cash payments to understand your true income</li>
          <li>• Regular tracking helps with tax planning and loan applications</li>
        </ul>
      </div>

      {/* Add Income Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Add Income</h3>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="number"
                    value={newEntry.amount}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, amount: e.target.value }))}
                    placeholder="1500"
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    autoFocus
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Source</label>
                <div className="grid grid-cols-3 gap-2">
                  {INCOME_SOURCES.slice(0, 9).map(src => (
                    <button
                      key={src.id}
                      type="button"
                      onClick={() => setNewEntry(prev => ({ ...prev, source: src.id }))}
                      className={`px-2 py-2 rounded-lg text-xs font-medium transition-all ${
                        newEntry.source === src.id
                          ? `${src.color} text-white`
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {src.id}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={newEntry.date}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment Mode</label>
                <div className="flex gap-2">
                  {PAYMENT_MODES.map(mode => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setNewEntry(prev => ({ ...prev, payment_mode: mode.id }))}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        newEntry.payment_mode === mode.id
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {mode.id}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                <input
                  type="text"
                  value={newEntry.description}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="e.g., Morning shift, 15 deliveries"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>

              {/* Quick Amount Buttons */}
              <div>
                <label className="block text-xs text-gray-500 mb-2">Quick amounts:</label>
                <div className="flex gap-2">
                  {[500, 1000, 1500, 2000].map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setNewEntry(prev => ({ ...prev, amount: amt.toString() }))}
                      className="flex-1 px-2 py-1 text-sm bg-gray-100 rounded-lg hover:bg-gray-200"
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
              </div>
              
              <button
                onClick={addEntry}
                disabled={!newEntry.amount}
                className="w-full py-3 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Add Income
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
