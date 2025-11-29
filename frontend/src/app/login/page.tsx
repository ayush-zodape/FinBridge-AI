'use client'

import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Mail, Lock, User, Phone, MapPin, Briefcase, IndianRupee, ArrowRight, Loader2, CheckCircle } from 'lucide-react'

type AuthMode = 'login' | 'register'

const GIG_PLATFORMS = [
  { id: 'swiggy', name: 'Swiggy', color: 'bg-orange-500' },
  { id: 'zomato', name: 'Zomato', color: 'bg-red-500' },
  { id: 'ola', name: 'Ola', color: 'bg-green-600' },
  { id: 'uber', name: 'Uber', color: 'bg-gray-900' },
  { id: 'dunzo', name: 'Dunzo', color: 'bg-teal-500' },
  { id: 'urban_company', name: 'Urban Company', color: 'bg-indigo-600' },
  { id: 'rapido', name: 'Rapido', color: 'bg-yellow-500' },
  { id: 'porter', name: 'Porter', color: 'bg-blue-600' },
]

const OCCUPATIONS = [
  'Delivery Partner',
  'Cab Driver',
  'Bike Taxi Driver',
  'Home Service Provider',
  'Freelancer',
  'Street Vendor',
  'Other'
]

export default function LoginPage() {
  const [mode, setMode] = useState<AuthMode>('login')
  const [step, setStep] = useState(1)
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  
  const { login, register } = useAuth()
  const router = useRouter()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    occupation: '',
    gig_platforms: [] as string[],
    monthly_income: '',
    city: 'Mumbai'
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  const togglePlatform = (platformId: string) => {
    setFormData(prev => ({
      ...prev,
      gig_platforms: prev.gig_platforms.includes(platformId)
        ? prev.gig_platforms.filter(p => p !== platformId)
        : [...prev.gig_platforms, platformId]
    }))
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      await login(formData.email, formData.password)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message || 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone || undefined,
        occupation: formData.occupation || undefined,
        gig_platforms: formData.gig_platforms.join(',') || undefined,
        monthly_income: formData.monthly_income ? parseFloat(formData.monthly_income) : 0,
        city: formData.city
      })
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message || 'Registration failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDemoLogin = async () => {
    setIsLoading(true)
    setError('')

    try {
      await login('priya@demo.finbridge.ai', 'demo123')
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message || 'Demo login failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">₹</span>
              </div>
              <span className="text-2xl font-extrabold text-gray-800">
                Fin<span className="text-emerald-500">Bridge</span>
              </span>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex min-h-[calc(100vh-64px)]">
        {/* Left Panel - Hero */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-500 to-emerald-500 p-12 flex-col justify-center">
          <div className="max-w-lg">
            <h1 className="text-4xl xl:text-5xl font-extrabold text-white leading-tight mb-6">
              Your AI-Powered Financial Coach
            </h1>
            <p className="text-xl text-white/90 mb-8">
              Smart budgeting, expense tracking, and financial guidance designed for India's gig workers.
            </p>
            
            <div className="space-y-4">
              {[
                'Smart AI Budget Planner',
                'Auto Bill Pay Reminders',
                'Expense Analysis & Insights',
                'Tax Estimation & Compliance'
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-3 text-white">
                  <CheckCircle className="w-5 h-5 text-emerald-300" />
                  <span className="text-lg">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel - Auth Form */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <div className="lg:hidden text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Welcome to <span className="text-emerald-500">FinBridge</span>
              </h2>
              <p className="text-gray-600">Your AI Financial Coach</p>
            </div>

            {/* Auth Card */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              {/* Tabs */}
              <div className="flex border-b border-gray-100">
                <button
                  onClick={() => { setMode('login'); setStep(1); setError(''); }}
                  className={`flex-1 py-4 text-center font-semibold transition-colors ${
                    mode === 'login' 
                      ? 'text-blue-600 border-b-2 border-blue-500 bg-blue-50/50' 
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Login
                </button>
                <button
                  onClick={() => { setMode('register'); setStep(1); setError(''); }}
                  className={`flex-1 py-4 text-center font-semibold transition-colors ${
                    mode === 'register' 
                      ? 'text-blue-600 border-b-2 border-blue-500 bg-blue-50/50' 
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              <div className="p-6">
                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                    {error}
                  </div>
                )}

                {mode === 'login' ? (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="your@email.com"
                          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          placeholder="••••••••"
                          className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-3 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all"
                    >
                      {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Login'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-4">
                    {step === 1 && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                              type="text"
                              name="name"
                              value={formData.name}
                              onChange={handleInputChange}
                              placeholder="Priya Sharma"
                              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                              type="email"
                              name="email"
                              value={formData.email}
                              onChange={handleInputChange}
                              placeholder="your@email.com"
                              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                              type={showPassword ? 'text' : 'password'}
                              name="password"
                              value={formData.password}
                              onChange={handleInputChange}
                              placeholder="Min 6 characters"
                              className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              required
                              minLength={6}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          disabled={!formData.name || !formData.email || !formData.password}
                          className="w-full py-3 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25"
                        >
                          Continue <ArrowRight size={18} />
                        </button>
                      </>
                    )}

                    {step === 2 && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">Occupation</label>
                          <div className="relative">
                            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <select
                              name="occupation"
                              value={formData.occupation}
                              onChange={handleInputChange}
                              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
                            >
                              <option value="">Select occupation</option>
                              {OCCUPATIONS.map(occ => (
                                <option key={occ} value={occ}>{occ}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Work Platforms</label>
                          <div className="grid grid-cols-2 gap-2">
                            {GIG_PLATFORMS.map(platform => (
                              <button
                                key={platform.id}
                                type="button"
                                onClick={() => togglePlatform(platform.id)}
                                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                                  formData.gig_platforms.includes(platform.id)
                                    ? `${platform.color} text-white shadow-md`
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                              >
                                {platform.name}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">City</label>
                            <div className="relative">
                              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                              <input
                                type="text"
                                name="city"
                                value={formData.city}
                                onChange={handleInputChange}
                                placeholder="Mumbai"
                                className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Monthly Income</label>
                            <div className="relative">
                              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                              <input
                                type="number"
                                name="monthly_income"
                                value={formData.monthly_income}
                                onChange={handleInputChange}
                                placeholder="35000"
                                className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="flex-1 py-3 border border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-50"
                          >
                            Back
                          </button>
                          <button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-semibold hover:bg-emerald-600 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25"
                          >
                            {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Create Account'}
                          </button>
                        </div>
                      </>
                    )}

                    {mode === 'register' && (
                      <div className="flex justify-center gap-2 pt-1">
                        {[1, 2].map(s => (
                          <div
                            key={s}
                            className={`w-2 h-2 rounded-full transition-colors ${
                              s === step ? 'bg-blue-500' : 'bg-gray-200'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </form>
                )}

                {/* Divider */}
                <div className="flex items-center gap-4 my-6">
                  <div className="flex-1 h-px bg-gray-200" />
                  <span className="text-sm text-gray-400">or try demo</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>

                {/* Demo Login */}
                <button
                  onClick={handleDemoLogin}
                  disabled={isLoading}
                  className="w-full py-3 bg-gradient-to-r from-blue-500 to-emerald-500 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg transition-all"
                >
                  🚀 Explore Demo Account
                </button>
                <p className="text-xs text-center text-gray-500 mt-3">
                  Experience with Priya's sample data — a Mumbai delivery partner
                </p>
              </div>
            </div>

            {/* Footer */}
            <p className="text-center text-gray-400 text-xs mt-6">
              © 2025 FinBridge AI. Built for Mumbai Hacks.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
