import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Zap, Users, Bot, ScanLine, BarChart3, Trophy, ArrowRight, Sparkles, Shield, Globe, TrendingUp } from 'lucide-react'
import { useAuthStore } from '../store'

const FEATURES = [
  {
    icon: <Bot className="w-6 h-6" />,
    title: 'AI Financial Assistant',
    desc: 'Ask anything about your finances in plain English. Powered by Amazon Nova.',
    color: '#6C63FF',
    bg: 'rgba(108,99,255,0.12)',
  },
  {
    icon: <ScanLine className="w-6 h-6" />,
    title: 'AI Receipt Scanner',
    desc: 'Snap a receipt — AI extracts merchant, items, and totals automatically via OCR.',
    color: '#10B981',
    bg: 'rgba(16,185,129,0.12)',
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: 'Smart Group Splitting',
    desc: 'Split bills equally, by percentage, or custom amounts across any group.',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.12)',
  },
  {
    icon: <BarChart3 className="w-6 h-6" />,
    title: 'Deep Analytics',
    desc: 'Visualize spending patterns, budget forecasts, and cashflow insights.',
    color: '#EC4899',
    bg: 'rgba(236,72,153,0.12)',
  },
  {
    icon: <TrendingUp className="w-6 h-6" />,
    title: 'Debt Simplification',
    desc: 'Automatically minimize the number of transactions to settle all debts.',
    color: '#06B6D4',
    bg: 'rgba(6,182,212,0.12)',
  },
  {
    icon: <Trophy className="w-6 h-6" />,
    title: 'Gamification',
    desc: 'Earn badges, climb leaderboards, and build healthy financial habits.',
    color: '#8B5CF6',
    bg: 'rgba(139,92,246,0.12)',
  },
]

const STATS = [
  { value: '10K+', label: 'Groups Created' },
  { value: '₹2Cr+', label: 'Expenses Tracked' },
  { value: '98%', label: 'Satisfaction Rate' },
  { value: '< 1min', label: 'Setup Time' },
]

const TESTIMONIALS = [
  {
    name: 'Priya Nair',
    role: 'College Student',
    avatar: 'PN',
    text: 'ExpenseMate made splitting hostel bills so easy. The AI scanner is incredible — I just snap a receipt and it fills everything in!',
    color: '#6C63FF',
  },
  {
    name: 'Rahul Mehta',
    role: 'Software Engineer',
    avatar: 'RM',
    text: "Used it for our Goa trip with 8 friends. The debt simplification saved us from doing 20+ transactions — ended up doing just 4!",
    color: '#10B981',
  },
  {
    name: 'Sneha Iyer',
    role: 'Team Lead',
    avatar: 'SI',
    text: 'The AI assistant actually understands context. Asked "who owes me?" and it gave me a perfect breakdown with amounts and groups.',
    color: '#F59E0B',
  },
]

export default function HomePage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated) navigate('/app/dashboard', { replace: true })
  }, [isAuthenticated, navigate])

  const FADE_UP = (delay = 0) => ({
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.5, delay, ease: [0.4, 0, 0.2, 1] },
  })

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-900)' }}>
      {/* ── NAVBAR ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 lg:px-16 py-4"
        style={{ background: 'rgba(10,10,28,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #6C63FF, #9B5DE5)' }}>
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-black" style={{ color: 'var(--text-primary)' }}>ExpenseMate</span>
          <span className="hidden sm:block text-xs px-2 py-0.5 rounded-full font-semibold"
            style={{ background: 'rgba(108,99,255,0.15)', color: '#9B8FFF', border: '1px solid rgba(108,99,255,0.3)' }}>
            AI-Powered
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/login')}
            className="hidden sm:block text-sm font-medium px-4 py-2 rounded-xl transition-all hover:bg-glass"
            style={{ color: 'var(--text-secondary)' }}>
            Sign In
          </button>
          <button onClick={() => navigate('/login')}
            className="btn-primary py-2 px-5 text-sm">
            Get Started <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative pt-28 pb-20 px-6 lg:px-16 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0" style={{
            background: 'radial-gradient(ellipse at 20% 50%, rgba(108,99,255,0.18) 0%, transparent 55%), radial-gradient(ellipse at 80% 20%, rgba(245,158,11,0.10) 0%, transparent 55%), radial-gradient(ellipse at 60% 80%, rgba(16,185,129,0.08) 0%, transparent 50%)'
          }} />
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        </div>

        <div className="max-w-5xl mx-auto text-center relative">
          {/* Badge */}
          <motion.div {...FADE_UP(0)} className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
            style={{ background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.25)' }}>
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-semibold" style={{ color: '#9B8FFF' }}>AI-Powered Expense Management</span>
          </motion.div>

          {/* Headline */}
          <motion.h1 {...FADE_UP(0.08)} className="text-5xl md:text-7xl font-black leading-[1.05] mb-6">
            <span className="text-gradient-primary">Split bills.</span>
            <br />
            <span style={{ color: 'var(--text-primary)' }}>Track expenses.</span>
            <br />
            <span className="text-gradient-gold">Settle smarter.</span>
          </motion.h1>

          <motion.p {...FADE_UP(0.15)} className="text-lg md:text-xl max-w-2xl mx-auto mb-8 leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}>
            The future of collaborative finance. Manage group expenses with AI receipts scanning, intelligent debt simplification, and a personal financial assistant.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div {...FADE_UP(0.2)} className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => navigate('/login')}
              className="btn-primary py-4 px-8 text-base font-bold shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-shadow">
              <Zap className="w-5 h-5" /> Start Free — No Credit Card
            </button>
            <button
              onClick={() => {
                // Quick demo login
                import('../store').then(({ useAuthStore }) => {
                  const { login } = useAuthStore.getState()
                  import('../lib/mockData').then(({ DEMO_USER }) => {
                    login(DEMO_USER as any)
                    navigate('/app/dashboard')
                  })
                })
              }}
              className="py-4 px-8 rounded-2xl text-base font-semibold transition-all hover:-translate-y-0.5"
              style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', color: '#FCD34D' }}>
              <Sparkles className="w-5 h-5 inline mr-2" />
              Live Demo — Instant Access
            </button>
          </motion.div>

          {/* Trust signals */}
          <motion.div {...FADE_UP(0.28)} className="flex items-center justify-center gap-6 mt-8 flex-wrap">
            {[
              { icon: <Shield className="w-4 h-4" />, text: 'Bank-level security' },
              { icon: <Globe className="w-4 h-4" />, text: 'Works everywhere' },
              { icon: <Sparkles className="w-4 h-4" />, text: 'Amazon Nova AI' },
            ].map(item => (
              <div key={item.text} className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-muted)' }}>
                <span className="text-purple-400">{item.icon}</span>
                {item.text}
              </div>
            ))}
          </motion.div>
        </div>

        {/* App Preview */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="max-w-4xl mx-auto mt-16 relative"
        >
          <div className="rounded-3xl overflow-hidden" style={{
            background: 'var(--bg-800)',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 40px 120px rgba(108,99,255,0.2), 0 0 0 1px rgba(255,255,255,0.05)',
          }}>
            {/* Fake browser bar */}
            <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/50" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                <div className="w-3 h-3 rounded-full bg-green-500/50" />
              </div>
              <div className="flex-1 mx-4 px-3 py-1 rounded-lg text-xs" style={{ background: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)' }}>
                expensemate.app/dashboard
              </div>
            </div>
            {/* Dashboard preview content */}
            <div className="p-6 grid grid-cols-3 gap-4">
              {/* Stat cards */}
              {[
                { label: 'You\'re owed', value: '₹3,200', color: '#10B981' },
                { label: 'You owe', value: '₹1,450', color: '#EF4444' },
                { label: 'Groups', value: '5 Active', color: '#6C63FF' },
              ].map(s => (
                <div key={s.label} className="p-4 rounded-2xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
                  <p className="text-xl font-bold" style={{ color: s.color }}>{s.value}</p>
                </div>
              ))}
              {/* Chart placeholder */}
              <div className="col-span-2 p-4 rounded-2xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>Monthly Spending</p>
                <div className="flex items-end gap-1.5 h-16">
                  {[60, 80, 45, 95, 70, 85, 55].map((h, i) => (
                    <div key={i} className="flex-1 rounded-t-md" style={{
                      height: `${h}%`,
                      background: i === 5 ? 'linear-gradient(180deg, #6C63FF, #9B5DE5)' : 'rgba(108,99,255,0.25)',
                    }} />
                  ))}
                </div>
              </div>
              <div className="p-4 rounded-2xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>AI Score</p>
                <p className="text-2xl font-black" style={{ color: '#F59E0B' }}>78</p>
                <p className="text-xs" style={{ color: '#10B981' }}>↑ 5 pts</p>
              </div>
            </div>
          </div>
          {/* Glow under the preview */}
          <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-3/4 h-20 blur-3xl rounded-full"
            style={{ background: 'rgba(108,99,255,0.25)' }} />
        </motion.div>
      </section>

      {/* ── STATS ── */}
      <section className="py-16 px-6 lg:px-16" style={{ background: 'rgba(255,255,255,0.02)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s, i) => (
            <motion.div key={s.label} {...FADE_UP(i * 0.08)} className="text-center">
              <p className="text-4xl font-black text-gradient-primary">{s.value}</p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-20 px-6 lg:px-16">
        <div className="max-w-5xl mx-auto">
          <motion.div {...FADE_UP()} className="text-center mb-12">
            <h2 className="text-4xl font-black mb-3" style={{ color: 'var(--text-primary)' }}>
              Everything you need to manage <span className="text-gradient-primary">group finances</span>
            </h2>
            <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
              Built with AI at the core — not bolted on as an afterthought.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => (
              <motion.div key={f.title} {...FADE_UP(i * 0.07)}
                className="p-5 rounded-2xl group hover:-translate-y-1 transition-all duration-300"
                style={{ background: f.bg, border: `1px solid ${f.color}25` }}
                whileHover={{ boxShadow: `0 0 30px ${f.color}20` }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `${f.color}20`, color: f.color }}>
                  {f.icon}
                </div>
                <h3 className="font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-20 px-6 lg:px-16" style={{ background: 'rgba(255,255,255,0.015)' }}>
        <div className="max-w-5xl mx-auto">
          <motion.div {...FADE_UP()} className="text-center mb-12">
            <h2 className="text-4xl font-black mb-3" style={{ color: 'var(--text-primary)' }}>
              Loved by <span className="text-gradient-gold">students & teams</span>
            </h2>
          </motion.div>
          <div className="grid sm:grid-cols-3 gap-4">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={t.name} {...FADE_UP(i * 0.1)}
                className="p-5 rounded-2xl"
                style={{ background: 'var(--bg-800)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
                  "{t.text}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
                    style={{ background: t.color }}>
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{t.name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BOTTOM ── */}
      <section className="py-24 px-6 lg:px-16 text-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(108,99,255,0.15) 0%, transparent 60%)' }} />
        <div className="max-w-2xl mx-auto relative">
          <motion.div {...FADE_UP()}>
            <div className="w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-6"
              style={{ background: 'linear-gradient(135deg, #6C63FF, #9B5DE5)', boxShadow: '0 0 60px rgba(108,99,255,0.4)' }}>
              <Zap className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-4xl md:text-5xl font-black mb-4" style={{ color: 'var(--text-primary)' }}>
              Ready to split smarter?
            </h2>
            <p className="text-lg mb-8" style={{ color: 'var(--text-secondary)' }}>
              Join thousands managing group expenses intelligently.
            </p>
            <button onClick={() => navigate('/login')} className="btn-primary py-4 px-10 text-base font-bold">
              Get Started Free <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="py-8 px-6 lg:px-16 border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
        <div className="max-w-5xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6C63FF, #9B5DE5)' }}>
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>ExpenseMate</span>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            © 2026 ExpenseMate · AI-Powered Group Finance
          </p>
          <button onClick={() => navigate('/login')} className="text-sm font-medium" style={{ color: '#9B8FFF' }}>
            Sign In →
          </button>
        </div>
      </footer>
    </div>
  )
}
