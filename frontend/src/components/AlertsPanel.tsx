'use client'

import { useState, useEffect } from 'react'
import { 
  Bell, AlertTriangle, TrendingDown, IndianRupee, 
  CheckCircle, AlertCircle, Info, X, RefreshCw,
  MessageCircle, Target, Receipt, Lightbulb, Trash2,
  ArrowRight, Zap
} from 'lucide-react'

interface Alert {
  id: string
  type: 'overspend' | 'low_balance' | 'unusual' | 'distress' | 'tax_reminder' | 'goal_progress' | 'goal_milestone' | 'tip' | 'income_drop' | 'income_boost' | 'savings_opportunity'
  severity: 'info' | 'warning' | 'critical'
  title: string
  message: string
  action_url?: string
  action_text?: string
  is_read: boolean
  created_at: string
}

export default function AlertsPanel() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  const fetchAlerts = async () => {
    try {
      const response = await fetch('/api/alerts')
      const data = await response.json()
      setAlerts(data)
    } catch (err) {
      console.error('Failed to load alerts:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAlerts()
  }, [])

  const markAsRead = async (alertId: string) => {
    try {
      await fetch(`/api/alerts/${alertId}/read`, { method: 'PUT' })
      setAlerts(prev => 
        prev.map(a => a.id === alertId ? { ...a, is_read: true } : a)
      )
    } catch (error) {
      console.error('Failed to mark alert as read:', error)
    }
  }

  const deleteAlert = async (alertId: string) => {
    try {
      await fetch(`/api/alerts/${alertId}`, { method: 'DELETE' })
      setAlerts(prev => prev.filter(a => a.id !== alertId))
    } catch (error) {
      console.error('Failed to delete alert:', error)
    }
  }

  const generateAlerts = async () => {
    setGenerating(true)
    try {
      const response = await fetch('/api/alerts/generate', { method: 'POST' })
      const data = await response.json()
      if (data.new_alerts_count > 0) {
        // Refresh alerts list
        await fetchAlerts()
      }
    } catch (error) {
      console.error('Failed to generate alerts:', error)
    } finally {
      setGenerating(false)
    }
  }

  const getIcon = (type: Alert['type'], severity: Alert['severity']) => {
    const severityClass = {
      info: 'text-blue-500 bg-blue-100',
      warning: 'text-amber-500 bg-amber-100',
      critical: 'text-red-500 bg-red-100'
    }[severity]

    const IconMap: Record<string, typeof Info> = {
      overspend: TrendingDown,
      low_balance: IndianRupee,
      unusual: AlertTriangle,
      distress: AlertCircle,
      tax_reminder: Receipt,
      goal_progress: Target,
      goal_milestone: CheckCircle,
      tip: Lightbulb,
      income_drop: TrendingDown,
      income_boost: Zap,
      savings_opportunity: IndianRupee
    }

    const Icon = IconMap[type] || Info

    return (
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${severityClass}`}>
        <Icon size={20} />
      </div>
    )
  }

  const getSeverityBadge = (severity: Alert['severity']) => {
    const colors = {
      info: 'bg-blue-100 text-blue-700',
      warning: 'bg-amber-100 text-amber-700',
      critical: 'bg-red-100 text-red-700'
    }
    
    return (
      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${colors[severity]}`}>
        {severity}
      </span>
    )
  }

  const handleAction = (alert: Alert) => {
    // Navigate based on action_url or default behavior
    if (alert.action_url) {
      // For demo, we'll just scroll to top and mark as read
      markAsRead(alert.id)
      // In a real app, you'd use router.push(alert.action_url)
      window.dispatchEvent(new CustomEvent('navigate', { detail: alert.action_url }))
    }
  }

  const filteredAlerts = filter === 'unread' 
    ? alerts.filter(a => !a.is_read) 
    : alerts

  const unreadCount = alerts.filter(a => !a.is_read).length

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
          <h1 className="text-2xl font-bold text-gray-900">Alerts & Insights</h1>
          <p className="text-gray-500">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={generateAlerts}
            disabled={generating}
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 transition-colors"
          >
            <RefreshCw size={18} className={generating ? 'animate-spin' : ''} />
            {generating ? 'Analyzing...' : 'Check for Alerts'}
          </button>
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                filter === 'all' 
                  ? 'bg-white shadow text-gray-900' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                filter === 'unread' 
                  ? 'bg-white shadow text-gray-900' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Unread
            </button>
          </div>
        </div>
      </div>

      {/* Alerts List */}
      {filteredAlerts.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-green-600" size={28} />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">No alerts</h3>
          <p className="text-gray-500 mb-4">
            {filter === 'unread' 
              ? "You've read all your alerts!" 
              : "You're all caught up. Great job!"}
          </p>
          <button
            onClick={generateAlerts}
            disabled={generating}
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            Analyze my spending for insights →
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`bg-white rounded-xl border p-4 transition-all hover:shadow-md ${
                alert.is_read 
                  ? 'border-gray-200 opacity-80' 
                  : alert.severity === 'critical' 
                    ? 'border-red-300 shadow-sm border-l-4 border-l-red-500'
                    : alert.severity === 'warning'
                      ? 'border-amber-300 shadow-sm border-l-4 border-l-amber-500'
                      : 'border-blue-200 shadow-sm border-l-4 border-l-blue-500'
              }`}
            >
              <div className="flex gap-4">
                {getIcon(alert.type, alert.severity)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-1">
                    <div className="flex items-center gap-2">
                      <h3 className={`font-medium ${alert.is_read ? 'text-gray-600' : 'text-gray-900'}`}>
                        {alert.title}
                      </h3>
                      {!alert.is_read && getSeverityBadge(alert.severity)}
                    </div>
                    <div className="flex items-center gap-1">
                      {!alert.is_read && (
                        <button
                          onClick={() => markAsRead(alert.id)}
                          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Mark as read"
                        >
                          <CheckCircle size={16} className="text-gray-400" />
                        </button>
                      )}
                      <button
                        onClick={() => deleteAlert(alert.id)}
                        className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete alert"
                      >
                        <Trash2 size={16} className="text-gray-400 hover:text-red-500" />
                      </button>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-500 mb-3">{alert.message}</p>
                  
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-400">
                      {new Date(alert.created_at).toLocaleDateString('en-IN')} at{' '}
                      {new Date(alert.created_at).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                    
                    {alert.action_text && (
                      <button
                        onClick={() => handleAction(alert)}
                        className="flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
                      >
                        {alert.action_text}
                        <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Proactive Insights Banner */}
      <div className="bg-gradient-to-r from-primary-50 to-accent-50 rounded-xl p-6 border border-primary-100">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
            <Zap className="text-primary-600" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">Proactive Financial Coaching</h3>
            <p className="text-sm text-gray-600 mb-3">
              FinBridge AI analyzes your spending patterns, income variability, and financial goals 
              to proactively alert you about potential issues and opportunities.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs px-2 py-1 bg-white rounded-full text-gray-600 border border-gray-200">
                💰 Low Balance Warnings
              </span>
              <span className="text-xs px-2 py-1 bg-white rounded-full text-gray-600 border border-gray-200">
                📊 Overspending Alerts
              </span>
              <span className="text-xs px-2 py-1 bg-white rounded-full text-gray-600 border border-gray-200">
                📅 Tax Reminders
              </span>
              <span className="text-xs px-2 py-1 bg-white rounded-full text-gray-600 border border-gray-200">
                🎯 Goal Progress
              </span>
              <span className="text-xs px-2 py-1 bg-white rounded-full text-gray-600 border border-gray-200">
                💡 Smart Tips
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
