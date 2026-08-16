import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  TrendingUp, TrendingDown, Users, ArrowLeftRight,
  Wallet, AlertCircle, Plus, ChevronRight, Bot, Zap
} from 'lucide-react'
import {
  AreaChart, Area, PieChart, Pie, Cell, Tooltip,
  ResponsiveContainer, XAxis, YAxis, BarChart, Bar
} from 'recharts'
import { useDataStore, useAuthStore } from '../store'
import {
  DEMO_MONTHLY_SPENDING, DEMO_CATEGORY_BREAKDOWN,
  DEMO_WEEKLY_TREND, DEMO_AI_INSIGHTS, DEMO_HEATMAP_DATA
} from '../lib/mockData'
import { formatCurrency, formatDate, getInitials, getAvatarColor, EXPENSE_CATEGORIES } from '../lib/utils'
import AddExpenseModal from '../components/expenses/AddExpenseModal'

const FADE_UP = {
  hidden: { opacity: 0, y: 8 },
  show: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.02, duration: 0.15 }
  })
}

function StatCard({ icon: Icon, label, value, sub, gradient, glow, trend, delay = 0, onClick }: any) {
  return (
    <motion.div
      variants={FADE_UP}
      custom={delay}
      initial="hidden"
      animate="show"
      onClick={onClick}
      className={`glass-card p-5 relative overflow-hidden ${onClick ? 'cursor-pointer hover:scale-[1.02] transition-transform' : ''}`}
    >
      {/* Background glow */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ background: gradient }} />
      <div className="relative flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: gradient, boxShadow: glow }}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-semibold ${trend >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="text-2xl font-bold mb-0.5" style={{ color: 'var(--text-primary)' }}>{value}</p>
      <p className="text-xs font-semibold mb-0.5" style={{ color: 'var(--text-muted)' }}>{label}</p>
      {sub && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
    </motion.div>
  )
}

function Heatmap() {
  const weeks: string[][] = []
  const now = new Date()
  let currentWeek: string[] = []

  for (let i = 182; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const key = d.toISOString().split('T')[0]
    const dow = d.getDay()
    if (dow === 0 && currentWeek.length > 0) {
      weeks.push(currentWeek)
      currentWeek = []
    }
    currentWeek.push(key)
  }
  if (currentWeek.length > 0) weeks.push(currentWeek)

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1 min-w-fit">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map(day => {
              const level = DEMO_HEATMAP_DATA[day] ?? 0
              return (
                <div
                  key={day}
                  className={`heatmap-cell heatmap-${level}`}
                  title={`${day}: Level ${level}`}
                />
              )
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1.5 mt-2">
        <span className="text-2xs" style={{ color: 'var(--text-muted)' }}>Less</span>
        {[0, 1, 2, 3, 4].map(l => (
          <div key={l} className={`heatmap-cell heatmap-${l}`} />
        ))}
        <span className="text-2xs" style={{ color: 'var(--text-muted)' }}>More</span>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const { groups, expenses, settlements, members } = useDataStore()
  const { user } = useAuthStore()
  const [showAddExpense, setShowAddExpense] = useState(false)

  const totalOwed = groups.reduce((s, g) => s + g.you_are_owed, 0)
  const totalOwe = groups.reduce((s, g) => s + g.you_owe, 0)
  const totalGroups = groups.length
  const pendingSettlements = settlements.filter(s => s.status === 'pending').length

  const recentExpenses = [...expenses]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6)

  const getMember = (id: string) => members.find(m => m.id === id)
  const getCatInfo = (cat: string) => EXPENSE_CATEGORIES.find(c => c.value === cat)

  return (
    <div className="p-6 pb-28 lg:pb-8 space-y-6 max-w-7xl mx-auto">

      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Good morning, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Here's your financial overview for today
          </p>
        </div>
        <button onClick={() => setShowAddExpense(true)} className="btn-primary hidden sm:inline-flex">
          <Plus className="w-4 h-4" /> New Expense
        </button>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Wallet}
          label="You're Owed"
          value={`₹${totalOwed.toLocaleString('en-IN')}`}
          sub="from 3 friends"
          gradient="linear-gradient(135deg, #10B981, #059669)"
          glow="0 4px 16px rgba(16,185,129,0.4)"
          trend={12}
          delay={0}
          onClick={() => navigate('/app/expenses')}
        />
        <StatCard
          icon={AlertCircle}
          label="You Owe"
          value={`₹${totalOwe.toLocaleString('en-IN')}`}
          sub="to 1 friend"
          gradient="linear-gradient(135deg, #EF4444, #DC2626)"
          glow="0 4px 16px rgba(239,68,68,0.4)"
          trend={-5}
          delay={1}
          onClick={() => navigate('/app/settlements')}
        />
        <StatCard
          icon={Users}
          label="Active Groups"
          value={totalGroups}
          sub={`${groups.filter(g => !g.is_settled).length} unsettled`}
          gradient="linear-gradient(135deg, #6C63FF, #9B5DE5)"
          glow="0 4px 16px rgba(108,99,255,0.4)"
          delay={2}
          onClick={() => navigate('/app/groups')}
        />
        <StatCard
          icon={ArrowLeftRight}
          label="Pending"
          value={pendingSettlements}
          sub="settlements"
          gradient="linear-gradient(135deg, #F59E0B, #D97706)"
          glow="0 4px 16px rgba(245,158,11,0.4)"
          delay={3}
          onClick={() => navigate('/app/settlements')}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">

        {/* Spending Chart */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="glass-card p-5 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="section-title">Monthly Spending</h2>
              <p className="section-subtitle mt-0.5">vs. budget this year</p>
            </div>
            <div className="flex gap-3">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full" style={{ background: '#6C63FF' }} />
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Spent</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full" style={{ background: '#F59E0B' }} />
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Budget</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={DEMO_MONTHLY_SPENDING}>
              <defs>
                <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6C63FF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6C63FF" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="budgetGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(val: number) => [`₹${val.toLocaleString('en-IN')}`, '']} />
              <Area type="monotone" dataKey="amount" stroke="#6C63FF" strokeWidth={2.5} fill="url(#spendGrad)" name="Spent" />
              <Area type="monotone" dataKey="budget" stroke="#F59E0B" strokeWidth={1.5} fill="url(#budgetGrad)" strokeDasharray="5 3" name="Budget" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Category Pie */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="glass-card p-5"
        >
          <h2 className="section-title mb-1">By Category</h2>
          <p className="section-subtitle mb-4">This month</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={DEMO_CATEGORY_BREAKDOWN}
                cx="50%" cy="50%"
                innerRadius={45} outerRadius={75}
                paddingAngle={3}
                dataKey="value"
                animationBegin={200}
              >
                {DEMO_CATEGORY_BREAKDOWN.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(val: number) => [`${val}%`, '']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {DEMO_CATEGORY_BREAKDOWN.slice(0, 4).map(cat => (
              <div key={cat.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: cat.color }} />
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{cat.name}</span>
                </div>
                <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{cat.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Weekly + Heatmap + AI */}
      <div className="grid lg:grid-cols-3 gap-6">

        {/* Weekly Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="glass-card p-5"
        >
          <h2 className="section-title mb-1">This Week</h2>
          <p className="section-subtitle mb-4">Daily spending</p>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={DEMO_WEEKLY_TREND}>
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6C63FF" stopOpacity={0.9} />
                  <stop offset="95%" stopColor="#9B5DE5" stopOpacity={0.6} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" />
              <Tooltip formatter={(val: number) => [`₹${val}`, 'Spent']} />
              <Bar dataKey="amount" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Heatmap */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="glass-card p-5 lg:col-span-2"
        >
          <h2 className="section-title mb-1">Expense Heatmap</h2>
          <p className="section-subtitle mb-4">Last 6 months activity</p>
          <Heatmap />
        </motion.div>
      </div>

      {/* AI Insights + Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">

        {/* AI Insights */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="glass-card p-5"
        >
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6C63FF, #9B5DE5)' }}>
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="section-title">AI Insights</h2>
              <p className="text-2xs" style={{ color: 'var(--text-muted)' }}>Powered by Amazon Nova</p>
            </div>
          </div>
          <div className="space-y-3">
            {DEMO_AI_INSIGHTS.map((insight, i) => (
              <motion.div
                key={insight.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.15 }}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-glass transition-all cursor-pointer"
                style={{
                  background: insight.type === 'warning' ? 'rgba(245,158,11,0.08)' :
                    insight.type === 'success' ? 'rgba(16,185,129,0.08)' : 'rgba(59,130,246,0.08)',
                  border: `1px solid ${insight.type === 'warning' ? 'rgba(245,158,11,0.2)' :
                    insight.type === 'success' ? 'rgba(16,185,129,0.2)' : 'rgba(59,130,246,0.2)'}`,
                }}
                onClick={() => {
                  if (insight.action?.includes('Pay')) navigate('/app/settlements')
                  else if (insight.action?.includes('forecast') || insight.action?.includes('details')) navigate('/app/analytics')
                  else navigate('/app/ai-assistant')
                }}
              >
                <div className="flex gap-3 items-center flex-1">
                  <span className="text-xl flex-shrink-0">{insight.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold mb-0.5" style={{ color: 'var(--text-primary)' }}>{insight.title}</p>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{insight.description}</p>
                  </div>
                </div>
                {insight.action && (
                  <button className="btn-secondary text-2xs px-2.5 py-1 flex-shrink-0 ml-2">
                    {insight.action}
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="glass-card p-5"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="section-title">Recent Expenses</h2>
              <p className="section-subtitle mt-0.5">Latest activity</p>
            </div>
          </div>
          <div className="space-y-2">
            {recentExpenses.map((exp, i) => {
              const paidByMember = getMember(exp.paid_by)
              const catInfo = getCatInfo(exp.category)
              const group = groups.find(g => g.id === exp.group_id)
              return (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.55 + i * 0.05 }}
                  onClick={() => navigate('/app/expenses')}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-glass cursor-pointer transition-all"
                >
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-sm"
                    style={{ background: `${catInfo?.color || '#6C63FF'}20`, border: `1px solid ${catInfo?.color || '#6C63FF'}30` }}>
                    {catInfo?.icon || '💰'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{exp.title}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {paidByMember?.name} · {group?.name} · {formatDate(exp.date, 'relative')}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>₹{exp.amount.toLocaleString('en-IN')}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      ₹{(exp.amount / (exp.members?.length || 1)).toFixed(0)}/person
                    </p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </div>

      {/* Floating Action Button (mobile) */}
      <button onClick={() => setShowAddExpense(true)} className="fab lg:hidden">
        <Plus className="w-6 h-6 text-white" />
      </button>

      <AddExpenseModal open={showAddExpense} onClose={() => setShowAddExpense(false)} />
    </div>
  )
}
