'use client'

import { useState, useEffect, useRef } from 'react'
import { Send, Bot, User, AlertTriangle, Sparkles, Heart, Phone, X } from 'lucide-react'
import { API_BASE_URL } from '@/lib/api'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
  distress_detected?: boolean
  distress_score?: number
}

interface ChatResponse {
  response: string
  distress_detected: boolean
  distress_score: number
  suggestions: string[]
}

const CRISIS_RESOURCES = [
  { name: 'iCall', phone: '9152987821' },
  { name: 'Vandrevala Foundation', phone: '1860-2662-345' },
];

export default function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showWellnessPrompt, setShowWellnessPrompt] = useState(false)
  const [suggestions, setSuggestions] = useState<string[]>([
    "How am I doing this month?",
    "Where can I cut back?",
    "Help me save more"
  ])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Load chat history
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/chat/history?limit=50`)
      .then(r => r.json())
      .then(data => setMessages(data))
      .catch(console.error)
  }, [])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      created_at: new Date().toISOString()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      })

      const data: ChatResponse = await response.json()

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response,
        created_at: new Date().toISOString(),
        distress_detected: data.distress_detected,
        distress_score: data.distress_score
      }

      setMessages(prev => [...prev, assistantMessage])
      setSuggestions(data.suggestions)
      
      // Show wellness prompt if distress detected
      if (data.distress_detected && data.distress_score >= 0.4) {
        setShowWellnessPrompt(true)
      }
    } catch (error) {
      console.error('Chat error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please try again in a moment.",
        created_at: new Date().toISOString()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-60px)] lg:h-screen relative">
      {/* Wellness Support Prompt - shows when distress detected */}
      {showWellnessPrompt && (
        <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-pink-50 to-purple-50 border-b border-pink-200 p-4 z-10 animate-fadeInUp">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Heart className="w-5 h-5 text-pink-500" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-gray-800">We noticed you might be feeling stressed</p>
              <p className="text-sm text-gray-600 mt-1">
                Financial worries can be overwhelming. You're not alone in this.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                <a
                  href="tel:9152987821"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-pink-200 rounded-full text-sm text-pink-700 hover:bg-pink-50"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Talk to Someone
                </a>
                <button
                  onClick={() => {
                    // Trigger the floating wellness button
                    document.querySelector<HTMLButtonElement>('[title*="stressed"]')?.click()
                    setShowWellnessPrompt(false)
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-100 rounded-full text-sm text-purple-700 hover:bg-purple-200"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Breathing Exercise
                </button>
              </div>
            </div>
            <button
              onClick={() => setShowWellnessPrompt(false)}
              className="p-1 hover:bg-pink-100 rounded-full"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <Bot className="text-primary-600" size={22} />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">FinBridge AI Coach</h2>
            <p className="text-sm text-gray-500">Your personal financial assistant</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Sparkles className="text-primary-600" size={28} />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Welcome to FinBridge AI!</h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              I'm your personal financial coach. Ask me anything about your spending, 
              savings goals, or how to manage your variable income better.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 animate-fadeInUp ${
              message.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {message.role === 'assistant' && (
              <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Bot className="text-primary-600" size={18} />
              </div>
            )}
            
            <div className={`max-w-[80%] ${message.role === 'user' ? 'order-1' : ''}`}>
              {message.distress_detected && (
                <div className="flex items-center gap-2 text-amber-600 text-sm mb-2">
                  <AlertTriangle size={14} />
                  <span>Support resources available</span>
                </div>
              )}
              <div
                className={`rounded-2xl px-4 py-3 ${
                  message.role === 'user'
                    ? 'bg-primary-500 text-white rounded-tr-none'
                    : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
              <p className={`text-xs text-gray-400 mt-1 ${
                message.role === 'user' ? 'text-right' : 'text-left'
              }`}>
                {new Date(message.created_at).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </p>
            </div>

            {message.role === 'user' && (
              <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                <User className="text-gray-600" size={18} />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 animate-fadeInUp">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
              <Bot className="text-primary-600" size={18} />
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-none px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && !loading && (
        <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => sendMessage(suggestion)}
                className="flex-shrink-0 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-sm text-gray-700 hover:bg-gray-50 hover:border-primary-300 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Ask me about your finances..."
            className="flex-1 px-4 py-3 bg-gray-100 rounded-xl border-0 focus:ring-2 focus:ring-primary-500 focus:bg-white transition-colors"
            disabled={loading}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            className="px-4 py-3 bg-primary-500 text-white rounded-xl hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}
