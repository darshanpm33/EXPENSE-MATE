import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Plus, Users, Link, QrCode, Settings,
  Receipt, ArrowLeftRight, BarChart3, Clock, Check, Copy
} from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { toast } from 'sonner'
import { useDataStore, useAuthStore } from '../store'
import { GROUP_MODES, EXPENSE_CATEGORIES, getAvatarColor, getInitials, formatDate } from '../lib/utils'
import AddExpenseModal from '../components/expenses/AddExpenseModal'
import { QRCodeSVG } from 'qrcode.react'

const TABS = ['Overview', 'Expenses', 'Members', 'Stats'] as const

export default function GroupDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { groups, expenses, members, settlements } = useDataStore()
  const { user } = useAuthStore()
  const [tab, setTab] = useState<typeof TABS[number]>('Overview')
  const [showAdd, setShowAdd] = useState(false)
  const [showQR, setShowQR] = useState(false)

  const group = groups.find(g => g.id === id)
  if (!group) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8">
        <p className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Group not found</p>
        <button onClick={() => navigate('/app/groups')} className="btn-primary">← Back to Groups</button>
      </div>
    )
  }

  const groupExpenses = expenses.filter(e => e.group_id === id)
  const groupMembers = members.filter(m => group.members.includes(m.id))
  const groupSettlements = settlements.filter(s => s.group_id === id)
  const modeInfo = GROUP_MODES.find(m => m.value === group.mode)

  // Category breakdown
  const catBreakdown = EXPENSE_CATEGORIES.map(cat => ({
    name: cat.label,
    value: groupExpenses.filter(e => e.category === cat.value).reduce((s, e) => s + e.amount, 0),
    color: cat.color,
    icon: cat.icon,
  })).filter(c => c.value > 0)

  function copyInviteLink() {
    navigator.clipboard.writeText(`https://expensemate.app/join/${group.invite_code || 'demo'}`)
    toast.success('Invite link copied!')
  }

  return (
    <div className="p-6 pb-28 lg:pb-8 max-w-5xl mx-auto">
      {/* Back */}
      <button onClick={() => navigate('/app/groups')} className="flex items-center gap-2 mb-6 text-sm font-medium hover:text-white transition-colors"
        style={{ color: 'var(--text-muted)' }}>
        <ArrowLeft className="w-4 h-4" /> Back to Groups
      </button>

      {/* Group Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 mb-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1" style={{ background: group.color }} />

        <div className="flex items-start gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
            style={{ background: `${group.color}20`, border: `1px solid ${group.color}40` }}>
            {modeInfo?.icon || '👥'}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{group.name}</h1>
            {group.description && (
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{group.description}</p>
            )}
            <div className="flex items-center gap-3 mt-2">
              <span className="badge-primary badge">{modeInfo?.label}</span>
              <span className="badge-muted badge"><Users className="w-3 h-3" />{group.members.length} members</span>
              {group.is_settled && <span className="badge-success badge"><Check className="w-3 h-3" /> Settled</span>}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={copyInviteLink} className="btn-icon" title="Copy invite link">
              <Link className="w-4 h-4" />
            </button>
            <button onClick={() => setShowQR(true)} className="btn-icon" title="Show QR code">
              <QrCode className="w-4 h-4" />
            </button>
            <button onClick={() => setShowAdd(true)} className="btn-primary text-xs px-3 py-2">
              <Plus className="w-3.5 h-3.5" /> Expense
            </button>
          </div>
        </div>

        {/* Balance row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-3 rounded-xl text-center" style={{ background: 'var(--glass)' }}>
            <p className="text-2xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>TOTAL SPENT</p>
            <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>₹{group.total_expenses.toLocaleString('en-IN')}</p>
          </div>
          <div className="p-3 rounded-xl text-center" style={{ background: group.you_owe > 0 ? 'rgba(239,68,68,0.08)' : 'var(--glass)' }}>
            <p className="text-2xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>YOU OWE</p>
            <p className={`text-lg font-bold ${group.you_owe > 0 ? 'text-red-400' : 'text-green-400'}`}>
              ₹{group.you_owe.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="p-3 rounded-xl text-center" style={{ background: group.you_are_owed > 0 ? 'rgba(16,185,129,0.08)' : 'var(--glass)' }}>
            <p className="text-2xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>OWED TO YOU</p>
            <p className={`text-lg font-bold ${group.you_are_owed > 0 ? 'text-green-400' : ''}`}>
              ₹{group.you_are_owed.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 rounded-2xl" style={{ background: 'var(--glass)' }}>
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${tab === t ? 'text-white' : ''}`}
            style={{ background: tab === t ? 'linear-gradient(135deg, #6C63FF, #9B5DE5)' : 'transparent', color: tab !== t ? 'var(--text-muted)' : undefined }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {tab === 'Overview' && (
            <div className="space-y-4">
              {/* Settlements */}
              {groupSettlements.length > 0 && (
                <div className="glass-card p-5">
                  <h2 className="section-title mb-4 flex items-center gap-2">
                    <ArrowLeftRight className="w-4 h-4" /> Settlements
                  </h2>
                  <div className="space-y-2">
                    {groupSettlements.map(s => {
                      const from = members.find(m => m.id === s.from_user)
                      const to = members.find(m => m.id === s.to_user)
                      const isMe = s.from_user === user?.id
                      return (
                        <div key={s.id} className="flex items-center justify-between p-3 rounded-xl"
                          style={{ background: isMe ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)', border: `1px solid ${isMe ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}` }}>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                              {isMe ? 'You' : from?.name} → {s.to_user === user?.id ? 'You' : to?.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`text-sm font-bold ${isMe ? 'text-red-400' : 'text-green-400'}`}>
                              ₹{s.amount.toLocaleString('en-IN')}
                            </span>
                            <span className={`badge ${s.status === 'pending' ? 'badge-accent' : 'badge-success'}`}>
                              {s.status}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Recent expenses in group */}
              <div className="glass-card p-5">
                <h2 className="section-title mb-4 flex items-center gap-2">
                  <Clock className="w-4 h-4" /> Activity Feed
                </h2>
                {groupExpenses.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No expenses yet. Add the first one!</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {groupExpenses.map(exp => {
                      const payer = members.find(m => m.id === exp.paid_by)
                      const cat = EXPENSE_CATEGORIES.find(c => c.value === exp.category)
                      return (
                        <div key={exp.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-glass transition-all cursor-pointer">
                          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm"
                            style={{ background: `${cat?.color}20`, border: `1px solid ${cat?.color}30` }}>
                            {cat?.icon}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{exp.title}</p>
                            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                              Paid by {payer?.name} · {formatDate(exp.date, 'relative')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>₹{exp.amount.toLocaleString('en-IN')}</p>
                            <p className="text-2xs" style={{ color: 'var(--text-muted)' }}>
                              ₹{(exp.amount / exp.members.length).toFixed(0)}/person
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'Expenses' && (
            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="section-title">All Expenses ({groupExpenses.length})</h2>
                <button onClick={() => setShowAdd(true)} className="btn-primary text-xs px-3 py-2">
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              {groupExpenses.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-4xl mb-3">💸</p>
                  <p className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>No expenses yet</p>
                  <button onClick={() => setShowAdd(true)} className="btn-primary mt-3">Add First Expense</button>
                </div>
              ) : (
                <div className="space-y-2">
                  {groupExpenses.map(exp => {
                    const payer = members.find(m => m.id === exp.paid_by)
                    const cat = EXPENSE_CATEGORIES.find(c => c.value === exp.category)
                    return (
                      <div key={exp.id} className="flex items-center gap-3 p-4 rounded-xl hover:bg-glass transition-all cursor-pointer"
                        style={{ border: '1px solid var(--glass-border)' }}>
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                          style={{ background: `${cat?.color}20` }}>{cat?.icon}</div>
                        <div className="flex-1">
                          <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{exp.title}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                              {payer?.name} · {formatDate(exp.date)}
                            </span>
                            {exp.tags?.map((t, idx) => <span key={`${exp.id}-tag-${t}-${idx}`} className="badge-muted badge">{t}</span>)}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold" style={{ color: 'var(--text-primary)' }}>₹{exp.amount.toLocaleString('en-IN')}</p>
                          <p className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>{exp.split_type} split</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'Members' && (
            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="section-title">Members ({groupMembers.length})</h2>
                <button onClick={copyInviteLink} className="btn-secondary text-xs px-3 py-2">
                  <Link className="w-3.5 h-3.5" /> Invite
                </button>
              </div>
              <div className="space-y-3">
                {groupMembers.map(m => (
                  <div key={m.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'var(--glass)' }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                      style={{ background: getAvatarColor(m.name) }}>
                      {getInitials(m.name)}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{m.name}</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{m.email}</p>
                    </div>
                    {m.id === group.admin_id && <span className="badge-accent badge">Admin</span>}
                    {m.id === user?.id && <span className="badge-primary badge">You</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'Stats' && (
            <div className="grid gap-4">
              <div className="glass-card p-5">
                <h2 className="section-title mb-4">Spending by Category</h2>
                {catBreakdown.length === 0 ? (
                  <p className="text-sm text-center py-8" style={{ color: 'var(--text-muted)' }}>No data yet</p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie data={catBreakdown} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                          paddingAngle={3} dataKey="value" animationBegin={0}>
                          {catBreakdown.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                        </Pie>
                        <Tooltip formatter={(val: number) => [`₹${val.toLocaleString('en-IN')}`, '']} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2">
                      {catBreakdown.map(cat => (
                        <div key={cat.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ background: cat.color }} />
                            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{cat.icon} {cat.name}</span>
                          </div>
                          <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>₹{cat.value.toLocaleString('en-IN')}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* QR Modal */}
      <AnimatePresence>
        {showQR && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.7)' }}
            onClick={() => setShowQR(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="p-8 rounded-3xl text-center"
              style={{ background: 'var(--bg-800)', border: '1px solid var(--glass-border)' }}
              onClick={e => e.stopPropagation()}>
              <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Join {group.name}</h3>
              <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>Scan to join this group</p>
              <div className="p-4 rounded-2xl bg-white inline-block mb-4">
                <QRCodeSVG value={`https://expensemate.app/join/${group.invite_code || 'demo'}`} size={160} />
              </div>
              <p className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                Code: {group.invite_code || 'demo-code'}
              </p>
              <button onClick={() => setShowQR(false)} className="btn-secondary mt-4 w-full">Close</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AddExpenseModal open={showAdd} onClose={() => setShowAdd(false)} groupId={id} />
    </div>
  )
}
