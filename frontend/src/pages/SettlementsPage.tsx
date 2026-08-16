import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, ArrowRight, Zap, QrCode, ExternalLink, GitMerge } from 'lucide-react'
import { toast } from 'sonner'
import { useDataStore, useAuthStore } from '../store'
import { getAvatarColor, getInitials } from '../lib/utils'
import { QRCodeSVG } from 'qrcode.react'
import confetti from 'canvas-confetti'

// Debt simplification algorithm (greedy graph optimization)
function simplifyDebts(settlements: any[], members: any[]) {
  // Build net balance for each person
  const balance: Record<string, number> = {}
  settlements.forEach(s => {
    if (s.status !== 'completed') {
      balance[s.from_user] = (balance[s.from_user] || 0) - s.amount
      balance[s.to_user] = (balance[s.to_user] || 0) + s.amount
    }
  })

  // Greedy simplification
  const result: Array<{ from: string; to: string; amount: number }> = []
  const debtors = Object.entries(balance).filter(([, v]) => v < 0).map(([k, v]) => ({ id: k, amount: -v }))
  const creditors = Object.entries(balance).filter(([, v]) => v > 0).map(([k, v]) => ({ id: k, amount: v }))

  let i = 0, j = 0
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount)
    if (pay > 0.01) {
      result.push({ from: debtors[i].id, to: creditors[j].id, amount: Math.round(pay) })
    }
    debtors[i].amount -= pay
    creditors[j].amount -= pay
    if (debtors[i].amount < 0.01) i++
    if (creditors[j].amount < 0.01) j++
  }

  return result
}

export default function SettlementsPage() {
  const { settlements, groups, members, updateSettlement } = useDataStore()
  const { user } = useAuthStore()
  const [showQR, setShowQR] = useState<string | null>(null)
  const [showGraph, setShowGraph] = useState(false)
  const [tab, setTab] = useState<'pending' | 'completed'>('pending')

  const pending = settlements.filter(s => s.status === 'pending' || s.status === 'overdue')
  const completed = settlements.filter(s => s.status === 'completed')
  const displayed = tab === 'pending' ? pending : completed

  // Simplified debts
  const simplified = simplifyDebts(settlements, members)
  const savedTransactions = pending.length - simplified.length

  function handlePay(id: string, toUser: string, amount: number) {
    updateSettlement(id, { status: 'completed', paid_at: new Date().toISOString() })
    toast.success('Payment marked complete! 🎉')
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: ['#6C63FF', '#10B981', '#F59E0B'] })
  }

  function generateUPI(toUserId: string, amount: number) {
    const member = members.find(m => m.id === toUserId)
    return `upi://pay?pa=${member?.email}&pn=${member?.name}&am=${amount}&cu=INR&tn=ExpenseMate+Settlement`
  }

  const getMember = (id: string) => members.find(m => m.id === id)
  const getGroup = (id: string) => groups.find(g => g.id === id)

  return (
    <div className="p-6 pb-28 lg:pb-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Settlements</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {pending.length} pending · {completed.length} completed
          </p>
        </div>
        <button onClick={() => setShowGraph(p => !p)} className="btn-secondary gap-2">
          <GitMerge className="w-4 h-4" />
          <span className="hidden sm:inline">Optimize</span>
        </button>
      </div>

      {/* Debt Simplification Banner */}
      <AnimatePresence>
        {showGraph && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-6"
          >
            <div className="glass-card p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #6C63FF, #9B5DE5)' }}>
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>Smart Debt Simplification</h3>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {savedTransactions > 0
                      ? `Reduced from ${pending.length} → ${simplified.length} transactions! Saved ${savedTransactions} payments.`
                      : 'Debts are already optimized.'
                    }
                  </p>
                </div>
              </div>

              {/* Graph visualization */}
              <div className="relative overflow-x-auto">
                <div className="flex items-center justify-center gap-8 py-6 min-w-fit mx-auto">
                  {simplified.slice(0, 4).map((s, i) => {
                    const from = getMember(s.from)
                    const to = getMember(s.to)
                    return (
                      <div key={`simplified-${s.from}-${s.to}-${i}`} className="flex items-center gap-4">
                        {/* From node */}
                        <div className="graph-node">
                          <div className="graph-node-circle" style={{ borderColor: '#EF4444', background: 'rgba(239,68,68,0.15)', boxShadow: '0 0 20px rgba(239,68,68,0.3)' }}>
                            <span className="text-xs font-bold" style={{ color: '#F87171' }}>
                              {getInitials(from?.name || s.from)}
                            </span>
                          </div>
                          <span className="text-xs text-center" style={{ color: 'var(--text-muted)', maxWidth: 60 }}>
                            {from?.name || s.from}
                          </span>
                        </div>

                        {/* Arrow + amount */}
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-xs font-bold text-green-400">₹{s.amount.toLocaleString('en-IN')}</span>
                          <div className="flex items-center gap-1">
                            <div className="w-16 h-0.5" style={{ background: 'linear-gradient(90deg, #EF4444, #10B981)' }} />
                            <ArrowRight className="w-4 h-4 text-green-400" />
                          </div>
                          <span className="text-2xs" style={{ color: 'var(--text-muted)' }}>pays</span>
                        </div>

                        {/* To node */}
                        <div className="graph-node">
                          <div className="graph-node-circle" style={{ borderColor: '#10B981', background: 'rgba(16,185,129,0.15)', boxShadow: '0 0 20px rgba(16,185,129,0.3)' }}>
                            <span className="text-xs font-bold" style={{ color: '#34D399' }}>
                              {getInitials(to?.name || s.to)}
                            </span>
                          </div>
                          <span className="text-xs text-center" style={{ color: 'var(--text-muted)', maxWidth: 60 }}>
                            {to?.name || s.to}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {savedTransactions > 0 && (
                <div className="flex items-center justify-center">
                  <div className="badge-success badge px-3 py-1.5 text-xs">
                    ✨ {savedTransactions} unnecessary payment{savedTransactions > 1 ? 's' : ''} eliminated!
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="glass-card p-4">
          <p className="text-2xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>TOTAL YOU OWE</p>
          <p className="text-2xl font-bold text-red-400">
            ₹{pending.filter(s => s.from_user === user?.id).reduce((s, x) => s + x.amount, 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="glass-card p-4">
          <p className="text-2xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>TOTAL OWED TO YOU</p>
          <p className="text-2xl font-bold text-green-400">
            ₹{pending.filter(s => s.to_user === user?.id).reduce((s, x) => s + x.amount, 0).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 p-1 rounded-2xl" style={{ background: 'var(--glass)' }}>
        {(['pending', 'completed'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="flex-1 py-2 rounded-xl text-sm font-semibold capitalize transition-all duration-200"
            style={{
              background: tab === t ? 'linear-gradient(135deg, #6C63FF, #9B5DE5)' : 'transparent',
              color: tab === t ? 'white' : 'var(--text-muted)',
            }}
          >
            {t} {t === 'pending' ? `(${pending.length})` : `(${completed.length})`}
          </button>
        ))}
      </div>

      {/* Settlement cards */}
      <div className="space-y-3">
        <AnimatePresence>
          {displayed.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="glass-card flex flex-col items-center justify-center py-20 text-center">
              <p className="text-4xl mb-3">{tab === 'pending' ? '🎉' : '📋'}</p>
              <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                {tab === 'pending' ? 'All settled up!' : 'No completed settlements'}
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                {tab === 'pending' ? 'You\'re all clear — great job!' : 'Completed settlements will appear here'}
              </p>
            </motion.div>
          ) : displayed.map((s, i) => {
            const fromMember = getMember(s.from_user)
            const toMember = getMember(s.to_user)
            const group = getGroup(s.group_id)
            const isFromMe = s.from_user === user?.id
            const isToMe = s.to_user === user?.id

            return (
              <motion.div
                key={s.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ delay: i * 0.04 }}
                className="glass-card p-5"
              >
                <div className="flex items-center gap-4 mb-4">
                  {/* From */}
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                      style={{ background: getAvatarColor(fromMember?.name || '') }}>
                      {getInitials(fromMember?.name || 'U')}
                    </div>
                    <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                      {isFromMe ? 'You' : fromMember?.name}
                    </p>
                  </div>

                  {/* Arrow + amount */}
                  <div className="flex-1 flex flex-col items-center gap-1">
                    <p className="text-xl font-bold" style={{ color: isFromMe ? '#F87171' : '#34D399' }}>
                      ₹{s.amount.toLocaleString('en-IN')}
                    </p>
                    <div className="w-full flex items-center gap-2">
                      <div className="flex-1 h-0.5 rounded-full" style={{ background: 'var(--glass-border)' }} />
                      <ArrowRight className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
                      <div className="flex-1 h-0.5 rounded-full" style={{ background: 'var(--glass-border)' }} />
                    </div>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{group?.name}</p>
                  </div>

                  {/* To */}
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                      style={{ background: getAvatarColor(toMember?.name || '') }}>
                      {getInitials(toMember?.name || 'U')}
                    </div>
                    <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                      {isToMe ? 'You' : toMember?.name}
                    </p>
                  </div>
                </div>

                {/* Status + Actions */}
                <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--glass-border)' }}>
                  <div className="flex items-center gap-2">
                    <span className={`badge ${s.status === 'pending' ? 'badge-accent' : s.status === 'completed' ? 'badge-success' : 'badge-danger'}`}>
                      {s.status}
                    </span>
                    {s.due_date && (
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Due {s.due_date}</span>
                    )}
                  </div>

                  {isFromMe && s.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => setShowQR(s.id)}
                        className="btn-icon"
                        title="Pay via UPI QR"
                      >
                        <QrCode className="w-4 h-4" />
                      </button>
                      <a
                        href={generateUPI(s.to_user, s.amount)}
                        className="btn-secondary text-xs px-3 py-2"
                        title="Open UPI"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> UPI
                      </a>
                      <button
                        onClick={() => handlePay(s.id, s.to_user, s.amount)}
                        className="btn-success text-xs px-3 py-2"
                      >
                        <Check className="w-3.5 h-3.5" /> Mark Paid
                      </button>
                    </div>
                  )}

                  {s.status === 'completed' && (
                    <div className="flex items-center gap-1 text-green-400 text-xs font-semibold">
                      <Check className="w-3.5 h-3.5" /> Settled
                    </div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* QR Modal */}
      <AnimatePresence>
        {showQR && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.7)' }}
            onClick={() => setShowQR(null)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="p-8 rounded-3xl text-center"
              style={{ background: 'var(--bg-800)', border: '1px solid var(--glass-border)' }}
              onClick={e => e.stopPropagation()}>
              <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Pay via UPI</h3>
              <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>Scan with any UPI app</p>
              {(() => {
                const s = settlements.find(x => x.id === showQR)
                if (!s) return null
                return (
                  <div className="p-4 rounded-2xl bg-white inline-block mb-4">
                    <QRCodeSVG value={generateUPI(s.to_user, s.amount)} size={180} />
                  </div>
                )
              })()}
              <button onClick={() => setShowQR(null)} className="btn-secondary mt-4 w-full">Close</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
