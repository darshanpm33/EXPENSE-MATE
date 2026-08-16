import { motion } from 'framer-motion'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts'
import { TrendingUp, TrendingDown, Target, Zap, Download, FileSpreadsheet, FileText } from 'lucide-react'
import { DEMO_MONTHLY_SPENDING, DEMO_CATEGORY_BREAKDOWN, DEMO_WEEKLY_TREND, DEMO_LEADERBOARD } from '../lib/mockData'
import { getAvatarColor, getInitials } from '../lib/utils'
import jsPDF from 'jspdf'
import * as XLSX from 'xlsx'
import { toast } from 'sonner'

const FADE = (_delay = 0) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.15 }
})

const RADAR_DATA = [
  { subject: 'Food', A: 85, fullMark: 100 },
  { subject: 'Transport', A: 60, fullMark: 100 },
  { subject: 'Shopping', A: 40, fullMark: 100 },
  { subject: 'Entertainment', A: 55, fullMark: 100 },
  { subject: 'Utilities', A: 30, fullMark: 100 },
  { subject: 'Health', A: 20, fullMark: 100 },
]

const CASHFLOW_DATA = [
  { month: 'Feb', income: 18000, expense: 4200 },
  { month: 'Mar', income: 18000, expense: 11800 },
  { month: 'Apr', income: 18000, expense: 3400 },
  { month: 'May', income: 18000, expense: 5600 },
  { month: 'Jun', income: 18000, expense: 7200 },
  { month: 'Jul', income: 18000, expense: 4800 },
]

const FORECAST_DATA = [
  ...DEMO_MONTHLY_SPENDING,
  { month: 'Aug', amount: 5200, budget: 6000, forecast: true },
  { month: 'Sep', amount: 4900, budget: 6000, forecast: true },
]

export default function AnalyticsPage() {
  function exportPDF() {
    try {
      const doc = new jsPDF()
      doc.setFontSize(22)
      doc.setTextColor(108, 99, 255)
      doc.text('ExpenseMate — Analytics Report', 20, 30)
      doc.setFontSize(12)
      doc.setTextColor(80, 80, 120)
      doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}`, 20, 45)
      doc.setFontSize(14)
      doc.setTextColor(20, 20, 40)
      doc.text('Monthly Spending Summary', 20, 65)
      DEMO_MONTHLY_SPENDING.forEach((row, i) => {
        doc.setFontSize(11)
        doc.text(`${row.month}: Rs.${row.amount.toLocaleString('en-IN')}  (Budget: Rs.${row.budget.toLocaleString('en-IN')})`, 25, 80 + i * 12)
      })
      doc.setFontSize(14)
      doc.text('Category Breakdown', 20, 165)
      DEMO_CATEGORY_BREAKDOWN.forEach((cat, i) => {
        doc.setFontSize(11)
        doc.text(`${cat.name}: ${cat.value}%  (Rs.${cat.amount.toLocaleString('en-IN')})`, 25, 180 + i * 12)
      })
      
      // Native jsPDF save handles proper .pdf extension and download stream
      doc.save('ExpenseMate-Analytics.pdf')
      toast.success('PDF downloaded! 📄')
    } catch (err) {
      console.error(err)
      toast.error('Failed to export PDF')
    }
  }

  function exportXLSX() {
    try {
      // Sheet 1: Monthly Spending
      const monthlyData = DEMO_MONTHLY_SPENDING.map(r => ({
        Month: r.month,
        'Spent (Rs.)': r.amount,
        'Budget (Rs.)': r.budget,
        'Variance (Rs.)': r.amount - r.budget,
        'Status': r.amount <= r.budget ? 'Under Budget' : 'Over Budget',
      }))

      // Sheet 2: Category Breakdown
      const categoryData = DEMO_CATEGORY_BREAKDOWN.map(c => ({
        Category: c.name,
        'Amount (Rs.)': c.amount,
        'Percentage (%)': c.value,
      }))

      // Sheet 3: Cash Flow
      const cashflowData = CASHFLOW_DATA.map(c => ({
        Month: c.month,
        'Income (Rs.)': c.income,
        'Expense (Rs.)': c.expense,
        'Net (Rs.)': c.income - c.expense,
      }))

      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(monthlyData), 'Monthly Spending')
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(categoryData), 'Category Breakdown')
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(cashflowData), 'Cash Flow')

      // Native SheetJS writeFile handles proper .xlsx extension
      XLSX.writeFile(wb, 'ExpenseMate-Analytics.xlsx')
      toast.success('Excel file downloaded! 📊')
    } catch (err) {
      console.error(err)
      toast.error('Failed to export Excel file')
    }
  }

  return (
    <div className="p-6 pb-28 lg:pb-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Analytics</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>Deep insights into your spending</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportXLSX} className="btn-secondary gap-2 text-sm">
            <FileSpreadsheet className="w-4 h-4" /> Excel (.xlsx)
          </button>
          <button onClick={exportPDF} className="btn-primary gap-2 text-sm">
            <FileText className="w-4 h-4" /> PDF
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Avg. Monthly Spend', value: '₹6,167', change: -8, icon: '📊' },
          { label: 'Highest Month', value: '₹11,800', change: 0, icon: '📈' },
          { label: 'Lowest Month', value: '₹3,400', change: 0, icon: '📉' },
          { label: 'Budget Adherence', value: '72%', change: 5, icon: '🎯' },
        ].map((kpi, i) => (
          <motion.div key={kpi.label} {...FADE(i * 0.06)} className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xl">{kpi.icon}</span>
              {kpi.change !== 0 && (
                <span className={`flex items-center gap-0.5 text-xs font-bold ${kpi.change > 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {kpi.change > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {Math.abs(kpi.change)}%
                </span>
              )}
            </div>
            <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{kpi.value}</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{kpi.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Cashflow + Forecast */}
      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div {...FADE(0.2)} className="glass-card p-5">
          <h2 className="section-title mb-1">Cash Flow</h2>
          <p className="section-subtitle mb-4">Income vs Expenses</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={CASHFLOW_DATA} barGap={4}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.9} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.6} />
                </linearGradient>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.9} />
                  <stop offset="95%" stopColor="#DC2626" stopOpacity={0.6} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, '']} />
              <Legend />
              <Bar dataKey="income" fill="url(#incomeGrad)" radius={[6, 6, 0, 0]} name="Income" />
              <Bar dataKey="expense" fill="url(#expGrad)" radius={[6, 6, 0, 0]} name="Expense" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div {...FADE(0.25)} className="glass-card p-5">
          <div className="flex items-center gap-2 mb-1">
            <h2 className="section-title">Spending Forecast</h2>
            <span className="badge-primary badge text-2xs">AI</span>
          </div>
          <p className="section-subtitle mb-4">Actual + predicted (Aug–Sep)</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={FORECAST_DATA}>
              <defs>
                <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6C63FF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6C63FF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, '']} />
              <Area
                type="monotone" dataKey="amount"
                stroke="#6C63FF" strokeWidth={2.5} fill="url(#forecastGrad)"
                strokeDasharray="5 4"
              />
              <Line type="monotone" dataKey="budget" stroke="#F59E0B" strokeWidth={1.5} strokeDasharray="5 3" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Category + Radar */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Horizontal category bars */}
        <motion.div {...FADE(0.3)} className="glass-card p-5 lg:col-span-2">
          <h2 className="section-title mb-5">Spending by Category</h2>
          <div className="space-y-4">
            {DEMO_CATEGORY_BREAKDOWN.map((cat, i) => (
              <motion.div key={cat.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.05 }}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{cat.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>₹{cat.amount.toLocaleString('en-IN')}</span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{cat.value}%</span>
                  </div>
                </div>
                <div className="progress-bar">
                  <motion.div
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${cat.value}%` }}
                    transition={{ delay: 0.3 + i * 0.05, duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
                    style={{ background: `linear-gradient(90deg, ${cat.color}, ${cat.color}99)` }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Radar */}
        <motion.div {...FADE(0.35)} className="glass-card p-5">
          <h2 className="section-title mb-1">Spending Profile</h2>
          <p className="section-subtitle mb-4">Category radar</p>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={RADAR_DATA}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} />
              <Radar name="Spending" dataKey="A" stroke="#6C63FF" fill="#6C63FF" fillOpacity={0.2} strokeWidth={2} />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Top Contributors Leaderboard */}
      <motion.div {...FADE(0.4)} className="glass-card p-5">
        <h2 className="section-title mb-5">Top Contributors (All Groups)</h2>
        <div className="space-y-3">
          {DEMO_LEADERBOARD.map((entry, i) => (
            <motion.div
              key={entry.rank}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.06 }}
              className="flex items-center gap-4 p-3 rounded-xl"
              style={{ background: i === 0 ? 'rgba(245,158,11,0.08)' : i === 1 ? 'rgba(108,99,255,0.08)' : 'var(--glass)' }}
            >
              {/* Rank */}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                i === 0 ? 'text-amber-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-orange-600' : ''
              }`}
                style={{ background: i < 3 ? 'rgba(255,255,255,0.08)' : 'transparent', color: i === 0 ? '#F59E0B' : i === 1 ? '#9CA3AF' : i === 2 ? '#B45309' : 'var(--text-muted)' }}>
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${entry.rank}`}
              </div>

              {/* Avatar */}
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                style={{ background: getAvatarColor(entry.user.name) }}>
                {getInitials(entry.user.name)}
              </div>

              {/* Info */}
              <div className="flex-1">
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{entry.user.name}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Score: {entry.score}/100</p>
              </div>

              {/* Score bar */}
              <div className="w-24 hidden sm:block">
                <div className="progress-bar">
                  <motion.div
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${entry.score}%` }}
                    transition={{ delay: 0.5 + i * 0.06, duration: 0.7 }}
                    style={{ background: i === 0 ? 'linear-gradient(90deg, #F59E0B, #FCD34D)' : undefined }}
                  />
                </div>
              </div>

              {/* Amount */}
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold text-green-400">₹{entry.paid.toLocaleString('en-IN')}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>paid</p>
              </div>

              {/* Trend */}
              <div className="flex-shrink-0">
                {entry.trend === 'up' ? <TrendingUp className="w-4 h-4 text-green-400" /> :
                  entry.trend === 'down' ? <TrendingDown className="w-4 h-4 text-red-400" /> :
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>–</span>}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
