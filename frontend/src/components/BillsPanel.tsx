'use client'

import { useState, useEffect } from 'react'
import { 
  Receipt, Calendar, Bell, CheckCircle, Clock, Plus, X,
  Zap, Droplet, Phone, Wifi, Home, CreditCard, AlertTriangle,
  IndianRupee, Repeat, Trash2
} from 'lucide-react'

interface Bill {
  id: string
  name: string
  category: string
  amount: number
  due_day: number
  is_autopay: boolean
  reminder_days_before: number
  is_active: boolean
  last_paid_date: string | null
  merchant: string | null
  days_until_due: number
  is_due_soon: boolean
}

const formatINR = (amount: number): string => {
  return `₹${amount.toLocaleString('en-IN')}`
}

const getCategoryIcon = (category: string) => {
  const icons: Record<string, typeof Receipt> = {
    housing: Home,
    utilities: Zap,
    entertainment: Receipt,
    finance: CreditCard,
    transportation: Receipt,
  }
  return icons[category.toLowerCase()] || Receipt
}

const getCategoryColor = (category: string) => {
  const colors: Record<string, string> = {
    housing: 'bg-green-100 text-green-600',
    utilities: 'bg-yellow-100 text-yellow-600',
    entertainment: 'bg-pink-100 text-pink-600',
    finance: 'bg-red-100 text-red-600',
    transportation: 'bg-blue-100 text-blue-600',
  }
  return colors[category.toLowerCase()] || 'bg-gray-100 text-gray-600'
}

export default function BillsPanel() {
  const [bills, setBills] = useState<Bill[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [newBill, setNewBill] = useState({
    name: '',
    category: 'Utilities',
    amount: '',
    due_day: '',
    is_autopay: false,
    reminder_days_before: 3,
    merchant: ''
  })

  useEffect(() => {
    fetchBills()
  }, [])

  const fetchBills = async () => {
    try {
      const response = await fetch('/api/bills')
      const data = await response.json()
      setBills(data)
    } catch (error) {
      console.error('Failed to load bills:', error)
    } finally {
      setLoading(false)
    }
  }

  const createBill = async () => {
    if (!newBill.name || !newBill.amount || !newBill.due_day) return

    try {
      const response = await fetch('/api/bills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newBill.name,
          amount: parseFloat(newBill.amount),
          due_day: parseInt(newBill.due_day),
          category: newBill.category,
          merchant: newBill.merchant || null,
          is_autopay: newBill.is_autopay,
          reminder_days_before: newBill.reminder_days_before
        })
      })

      if (response.ok) {
        await fetchBills()
        setShowAddModal(false)
        setNewBill({
          name: '',
          category: 'Utilities',
          amount: '',
          due_day: '',
          is_autopay: false,
          reminder_days_before: 3,
          merchant: ''
        })
      }
    } catch (error) {
      console.error('Failed to create bill:', error)
    }
  }

  const markAsPaid = async (billId: string) => {
    try {
      await fetch(`/api/bills/${billId}/paid`, { method: 'PUT' })
      await fetchBills()
    } catch (error) {
      console.error('Failed to mark as paid:', error)
    }
  }

  const deleteBill = async (billId: string) => {
    try {
      await fetch(`/api/bills/${billId}`, { method: 'DELETE' })
      setBills(prev => prev.filter(b => b.id !== billId))
    } catch (error) {
      console.error('Failed to delete bill:', error)
    }
  }

  const getDueStatus = (bill: Bill) => {
    const days = bill.days_until_due
    if (days < 0) return { color: 'text-red-600 bg-red-50', label: 'Overdue' }
    if (days <= 3) return { color: 'text-orange-600 bg-orange-50', label: `${days} days left` }
    if (days <= 7) return { color: 'text-yellow-600 bg-yellow-50', label: `${days} days left` }
    return { color: 'text-gray-600 bg-gray-50', label: `${days} days left` }
  }

  const totalMonthlyBills = bills.reduce((sum, b) => sum + b.amount, 0)
  const dueSoonBills = bills.filter(b => b.is_due_soon)
  const overdueBills = bills.filter(b => b.days_until_due < 0)

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-32"></div>
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bill Reminders</h1>
          <p className="text-gray-500">Track and manage your recurring bills</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          <Plus size={18} />
          Add Bill
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <IndianRupee className="text-blue-600" size={20} />
            </div>
            <span className="text-sm text-gray-500">Monthly Bills</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatINR(totalMonthlyBills)}</p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Clock className="text-orange-600" size={20} />
            </div>
            <span className="text-sm text-gray-500">Due Soon</span>
          </div>
          <p className="text-2xl font-bold text-orange-600">{dueSoonBills.length}</p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="text-red-600" size={20} />
            </div>
            <span className="text-sm text-gray-500">Overdue</span>
          </div>
          <p className="text-2xl font-bold text-red-600">{overdueBills.length}</p>
        </div>
      </div>

      {/* Bills List */}
      {bills.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Receipt className="text-gray-400" size={28} />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">No bills added yet</h3>
          <p className="text-gray-500 mb-4">Add your recurring bills to get payment reminders</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            Add your first bill →
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {bills
            .sort((a, b) => a.days_until_due - b.days_until_due)
            .map((bill) => {
              const Icon = getCategoryIcon(bill.category)
              const status = getDueStatus(bill)
              
              return (
                <div
                  key={bill.id}
                  className={`bg-white rounded-xl border p-4 transition-all hover:shadow-md ${
                    bill.days_until_due < 0 
                      ? 'border-red-300 border-l-4 border-l-red-500'
                      : bill.is_due_soon
                        ? 'border-orange-300 border-l-4 border-l-orange-500'
                        : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getCategoryColor(bill.category)}`}>
                      <Icon size={24} />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900">{bill.name}</h3>
                        {bill.is_autopay && (
                          <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full flex items-center gap-1">
                            <Repeat size={10} /> Auto-pay
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar size={14} />
                          Due: {bill.due_day}th of every month
                        </span>
                        {bill.merchant && <span>{bill.merchant}</span>}
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-xl font-bold text-gray-900">{formatINR(bill.amount)}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${status.color}`}>
                        {status.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => markAsPaid(bill.id)}
                        className="p-2 hover:bg-green-50 rounded-lg transition-colors"
                        title="Mark as paid this month"
                      >
                        <CheckCircle size={20} className="text-green-600" />
                      </button>
                      <button
                        onClick={() => deleteBill(bill.id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete bill"
                      >
                        <Trash2 size={18} className="text-gray-400 hover:text-red-500" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
        </div>
      )}

      {/* Add Bill Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Add Bill Reminder</h3>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bill Name</label>
                <input
                  type="text"
                  value={newBill.name}
                  onChange={(e) => setNewBill(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., BEST Electricity Bill"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={newBill.category}
                    onChange={(e) => setNewBill(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="Utilities">⚡ Utilities</option>
                    <option value="Housing">🏠 Housing</option>
                    <option value="Entertainment">🎬 Entertainment</option>
                    <option value="Finance">💳 Finance</option>
                    <option value="Transportation">🚗 Transportation</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    value={newBill.amount}
                    onChange={(e) => setNewBill(prev => ({ ...prev, amount: e.target.value }))}
                    placeholder="1500"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Day (1-28)</label>
                <input
                  type="number"
                  min="1"
                  max="28"
                  value={newBill.due_day}
                  onChange={(e) => setNewBill(prev => ({ ...prev, due_day: e.target.value }))}
                  placeholder="15"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Merchant/Provider</label>
                <input
                  type="text"
                  value={newBill.merchant}
                  onChange={(e) => setNewBill(prev => ({ ...prev, merchant: e.target.value }))}
                  placeholder="e.g., Adani Electricity, Jio, HDFC"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="is_autopay"
                  checked={newBill.is_autopay}
                  onChange={(e) => setNewBill(prev => ({ ...prev, is_autopay: e.target.checked }))}
                  className="w-4 h-4 text-primary-500 border-gray-300 rounded focus:ring-primary-500"
                />
                <label htmlFor="is_autopay" className="text-sm text-gray-700">
                  Auto-pay enabled (I have set up automatic payment)
                </label>
              </div>
              
              <button
                onClick={createBill}
                disabled={!newBill.name || !newBill.amount || !newBill.due_day}
                className="w-full py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Add Bill Reminder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
