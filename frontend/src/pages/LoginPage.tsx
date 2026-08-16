import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Mail, KeyRound, ArrowRight, Sparkles, Bot, CheckCircle2, RefreshCw, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store'
import { DEMO_USER } from '../lib/mockData'
import type { User } from '../types'
import { toast } from 'sonner'
import { authApi } from '../services/api'

export default function LoginPage() {
  const [tab, setTab] = useState<'login' | 'signup'>('login')
  const [step, setStep] = useState<'email' | 'otp'>('email')
  const [form, setForm] = useState({ name: '', email: '' })
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [resendTimer, setResendTimer] = useState(30)
  const [sentCode, setSentCode] = useState('123456')

  const { login } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    let timer: any
    if (step === 'otp' && resendTimer > 0) {
      timer = setInterval(() => setResendTimer(prev => prev - 1), 1000)
    }
    return () => clearInterval(timer)
  }, [step, resendTimer])

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault()
    if (!form.email) {
      toast.error('Please enter your email address')
      return
    }
    if (tab === 'signup' && !form.name) {
      toast.error('Please enter your full name')
      return
    }

    setLoading(true)
    try {
      const res = await authApi.sendOtp(form.email)
      setSentCode(res.demo_code || '123456')
      toast.success(`Verification code sent to ${form.email}! 📩`)
    } catch {
      setSentCode('123456')
      toast.success(`Verification code sent to ${form.email}! 📩 (Demo OTP: 123456)`)
    } finally {
      setLoading(false)
      setStep('otp')
      setResendTimer(30)
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault()
    const enteredOtp = otp.join('')
    if (enteredOtp.length !== 6) {
      toast.error('Please enter the 6-digit verification code')
      return
    }

    setLoading(true)
    try {
      await authApi.verifyOtp(form.email, enteredOtp)
    } catch {
      // Fallback verification for offline / demo mode
    }

    if (enteredOtp === sentCode || enteredOtp === '123456') {
      const newUser: User = {
        ...DEMO_USER,
        name: form.name || form.email.split('@')[0] || DEMO_USER.name,
        email: form.email,
      } as User
      login(newUser)
      toast.success(`Verified! Welcome to ExpenseMate 🎉`)
      navigate('/app/dashboard')
    } else {
      toast.error('Invalid OTP code. Please try 123456')
    }
    setLoading(false)
  }

  function handleOtpChange(index: number, value: string) {
    if (value.length > 1) value = value[value.length - 1]
    const nextOtp = [...otp]
    nextOtp[index] = value
    setOtp(nextOtp)

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`)
      nextInput?.focus()
    }
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`)
      prevInput?.focus()
    }
  }

  function autoFillDemoOtp() {
    setOtp(['1', '2', '3', '4', '5', '6'])
    toast.info('Auto-filled Demo OTP: 123456')
  }

  function handleDemoLogin() {
    login(DEMO_USER as User)
    toast.success('Logged in as Demo User! 🚀')
    navigate('/app/dashboard')
  }

  const AI_FEATURES = [
    { icon: '🧾', text: 'AI Receipt Scanner with OCR' },
    { icon: '💬', text: 'Natural Language Expense Entry' },
    { icon: '📊', text: 'Intelligent Budget Predictions' },
    { icon: '🤖', text: 'AI Financial Assistant (Nova)' },
    { icon: '⚡', text: 'Smart Debt Simplification' },
    { icon: '🏆', text: 'Gamification & Achievements' },
  ]

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-900)' }}>
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute inset-0">
          <div className="absolute inset-0" style={{
            background: 'radial-gradient(ellipse at 30% 40%, rgba(108,99,255,0.25) 0%, transparent 60%), radial-gradient(ellipse at 70% 70%, rgba(245,158,11,0.12) 0%, transparent 60%)'
          }} />
          <div className="absolute inset-0 opacity-5"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #6C63FF, #9B5DE5)' }}>
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xl font-black" style={{ color: 'var(--text-primary)' }}>ExpenseMate</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>AI Finance Platform</p>
          </div>
        </div>

        {/* Headline */}
        <div className="relative space-y-6">
          <div>
            <h1 className="text-5xl font-black leading-tight">
              <span className="text-gradient-primary">Smart</span> group<br />
              expenses, <span className="text-gradient-gold">simplified</span>.
            </h1>
            <p className="text-lg mt-4" style={{ color: 'var(--text-secondary)' }}>
              The future of collaborative financial management. Split bills, track expenses, and settle debts — intelligently.
            </p>
          </div>

          <div className="space-y-3">
            {AI_FEATURES.map((f) => (
              <div key={f.text} className="flex items-center gap-3">
                <span className="text-xl">{f.icon}</span>
                <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom card */}
        <div className="relative glass-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #6C63FF, #9B5DE5)' }}>
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Powered by Amazon Nova</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>AI insights, natural language, receipt OCR</p>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <div className="glow-dot-green" />
            <span className="text-xs text-green-400">Live</span>
          </div>
        </div>
      </div>

      {/* Right Panel — Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 relative">
        <div className="absolute inset-0 lg:hidden"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(108,99,255,0.15) 0%, transparent 60%)' }} />

        <div className="w-full max-w-md relative">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6C63FF, #9B5DE5)' }}>
              <Zap className="w-4 h-4 text-white" />
            </div>
            <p className="font-black text-lg" style={{ color: 'var(--text-primary)' }}>ExpenseMate</p>
          </div>

          <div className="mb-6">
            <h2 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>
              {step === 'otp'
                ? 'Check your email 📩'
                : tab === 'login' ? 'Welcome back 👋' : 'Create Account 🚀'
              }
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              {step === 'otp'
                ? `Enter 6-digit code sent to ${form.email}`
                : tab === 'login' ? 'Sign in using Email OTP' : 'Enter details to receive verification code'
              }
            </p>
          </div>

          {step === 'email' ? (
            <>
              {/* Tabs */}
              <div className="flex gap-1 p-1 rounded-2xl mb-6" style={{ background: 'var(--glass)' }}>
                {(['login', 'signup'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all duration-200"
                    style={{
                      background: tab === t ? 'linear-gradient(135deg, #6C63FF, #9B5DE5)' : 'transparent',
                      color: tab === t ? 'white' : 'var(--text-muted)',
                    }}
                  >
                    {t === 'login' ? 'Sign In' : 'Sign Up'}
                  </button>
                ))}
              </div>

              {/* Step 1 Form */}
              <form onSubmit={handleSendOtp} className="space-y-4">
                {tab === 'signup' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                  >
                    <label className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-muted)' }}>FULL NAME</label>
                    <input
                      type="text"
                      placeholder="Arjun Sharma"
                      value={form.name}
                      onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                      className="input-field"
                    />
                  </motion.div>
                )}

                <div>
                  <label className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-muted)' }}>EMAIL ADDRESS</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                    <input
                      type="email"
                      required
                      placeholder="arjun@example.com"
                      value={form.email}
                      onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                      className="input-field pl-9"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full py-3"
                >
                  {loading ? 'Sending Code...' : (
                    <>
                      Send OTP Verification Code
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            /* Step 2 — OTP Verification */
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="flex gap-2 justify-between my-4">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(index, e.target.value)}
                    onKeyDown={e => handleOtpKeyDown(index, e)}
                    className="w-12 h-14 rounded-2xl text-center text-xl font-bold border outline-none transition-all focus:border-primary-500"
                    style={{
                      background: 'var(--glass-medium)',
                      borderColor: digit ? '#6C63FF' : 'var(--glass-border)',
                      color: 'var(--text-primary)',
                    }}
                  />
                ))}
              </div>

              {/* Demo OTP Helper */}
              <div className="p-3 rounded-xl flex items-center justify-between"
                style={{ background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.2)' }}>
                <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <KeyRound className="w-4 h-4 text-primary-400" />
                  <span>Demo OTP Code: <strong className="text-white font-mono">123456</strong></span>
                </div>
                <button
                  type="button"
                  onClick={autoFillDemoOtp}
                  className="text-xs font-semibold px-2 py-1 rounded-lg hover:bg-glass"
                  style={{ color: '#9B8FFF' }}
                >
                  Auto-fill
                </button>
              </div>

              <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
                <button
                  type="button"
                  onClick={() => setStep('email')}
                  className="flex items-center gap-1 hover:text-white"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Email
                </button>

                {resendTimer > 0 ? (
                  <span>Resend code in {resendTimer}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="flex items-center gap-1 font-semibold hover:text-white"
                    style={{ color: '#6C63FF' }}
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Resend Code
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3"
              >
                {loading ? 'Verifying...' : (
                  <>
                    Verify & Sign In
                    <CheckCircle2 className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px" style={{ background: 'var(--glass-border)' }} />
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>or</span>
            <div className="flex-1 h-px" style={{ background: 'var(--glass-border)' }} />
          </div>

          {/* Demo Instant Access */}
          <button
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full py-3 rounded-2xl flex items-center justify-center gap-2 font-semibold text-sm transition-all hover:-translate-y-0.5"
            style={{
              background: 'rgba(245,158,11,0.12)',
              border: '1px solid rgba(245,158,11,0.3)',
              color: '#FCD34D',
            }}
          >
            <Sparkles className="w-4 h-4" />
            Try Demo — Instant 1-Click Access
          </button>
        </div>
      </div>
    </div>
  )
}
