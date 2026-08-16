import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, Star, Target, Zap, Crown, Shield, Award, Lock, TrendingUp, Gift } from 'lucide-react'
import { toast } from 'sonner'
import { useAuthStore } from '../store'
import { DEMO_BADGES, DEMO_LEADERBOARD } from '../lib/mockData'
import { getAvatarColor, getInitials } from '../lib/utils'
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts'
import confetti from 'canvas-confetti'

const RARITY_CONFIG = {
  bronze: { color: '#B45309', glow: 'rgba(180,83,9,0.4)', label: 'Bronze' },
  silver: { color: '#9CA3AF', glow: 'rgba(156,163,175,0.4)', label: 'Silver' },
  gold: { color: '#F59E0B', glow: 'rgba(245,158,11,0.5)', label: 'Gold' },
  platinum: { color: '#8B5CF6', glow: 'rgba(139,92,246,0.5)', label: 'Platinum' },
}

const WEEKLY_CHALLENGES = [
  {
    id: 'c1', title: 'Budget Keeper', description: 'Stay under budget for all categories this week',
    reward: '🏆 +50 pts', progress: 65, total: 100, icon: '🎯', expires: '3 days',
  },
  {
    id: 'c2', title: 'Quick Settler', description: 'Settle 2 outstanding debts within 24 hours',
    reward: '⚡ +30 pts', progress: 1, total: 2, icon: '⚡', expires: '5 days',
  },
  {
    id: 'c3', title: 'Expense Logger', description: 'Log every expense for 7 days straight',
    reward: '📱 +40 pts', progress: 4, total: 7, icon: '📱', expires: '3 days',
  },
]

function HealthGauge({ score }: { score: number }) {
  const data = [{ value: score, fill: score > 80 ? '#10B981' : score > 60 ? '#F59E0B' : '#EF4444' }]
  return (
    <div className="relative flex flex-col items-center">
      <div className="relative w-40 h-40">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart cx="50%" cy="50%" innerRadius="65%" outerRadius="90%"
            startAngle={210} endAngle={-30} data={data}>
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar dataKey="value" background={{ fill: 'rgba(255,255,255,0.05)' }}
              cornerRadius={10} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-3xl font-black" style={{
            color: score > 80 ? '#10B981' : score > 60 ? '#F59E0B' : '#EF4444',
            textShadow: `0 0 20px ${score > 80 ? 'rgba(16,185,129,0.5)' : score > 60 ? 'rgba(245,158,11,0.5)' : 'rgba(239,68,68,0.5)'}`,
          }}>{score}</p>
          <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>/ 100</p>
        </div>
      </div>
      <p className="font-bold text-sm mt-2" style={{ color: score > 80 ? '#10B981' : score > 60 ? '#F59E0B' : '#EF4444' }}>
        {score > 80 ? 'Excellent! 🌟' : score > 60 ? 'Good 👍' : 'Needs Improvement ⚠️'}
      </p>
    </div>
  )
}

export default function GamificationPage() {
  const { user } = useAuthStore()
  const [activeTab, setActiveTab] = useState<'badges' | 'leaderboard' | 'challenges'>('badges')
  const [claimed, setClaimed] = useState<Record<string, boolean>>({})
  const score = user?.financial_score ?? 78
  const earnedCount = DEMO_BADGES.filter(b => b.earned).length

  function celebrateBadge(earned: boolean) {
    if (!earned) return
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.5 }, colors: ['#6C63FF', '#F59E0B', '#10B981'] })
  }

  return (
    <div className="p-6 pb-28 lg:pb-8 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Achievements</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {earnedCount}/{DEMO_BADGES.length} badges earned
          </p>
        </div>
      </div>

      {/* Financial Health + XP */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
      >
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Gauge */}
          <HealthGauge score={score} />

          {/* Stats */}
          <div className="flex-1 space-y-3">
            <div>
              <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Financial Health Score</h2>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Based on spending habits, settlement speed, and budget adherence
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Badges', value: `${earnedCount}/${DEMO_BADGES.length}`, icon: '🏆' },
                { label: 'Total Paid', value: '₹14,850', icon: '💰' },
                { label: 'Streak', value: '12 days', icon: '🔥' },
              ].map(stat => (
                <div key={stat.label} className="p-3 rounded-xl text-center"
                  style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)' }}>
                  <p className="text-xl mb-1">{stat.icon}</p>
                  <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{stat.value}</p>
                  <p className="text-2xs" style={{ color: 'var(--text-muted)' }}>{stat.label}</p>
                </div>
              ))}
            </div>

            {/* XP progress bar */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>Level 7 → Level 8</span>
                <span className="text-xs font-semibold" style={{ color: '#6C63FF' }}>780 / 1000 XP</span>
              </div>
              <div className="progress-bar">
                <motion.div
                  className="progress-fill"
                  initial={{ width: 0 }}
                  animate={{ width: '78%' }}
                  transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
                />
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-2xl" style={{ background: 'var(--glass)' }}>
        {(['badges', 'leaderboard', 'challenges'] as const).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className="flex-1 py-2 rounded-xl text-sm font-semibold capitalize transition-all duration-200"
            style={{
              background: activeTab === t ? 'linear-gradient(135deg, #6C63FF, #9B5DE5)' : 'transparent',
              color: activeTab === t ? 'white' : 'var(--text-muted)',
            }}>
            {t}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {/* BADGES */}
          {activeTab === 'badges' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {DEMO_BADGES.map((badge, i) => {
                const rarity = RARITY_CONFIG[badge.rarity]
                return (
                  <motion.div
                    key={badge.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.07 }}
                    onClick={() => celebrateBadge(badge.earned)}
                    className={`glass-card p-5 flex flex-col items-center text-center gap-3 relative overflow-hidden cursor-pointer
                      ${!badge.earned ? 'opacity-50 grayscale' : ''}`}
                  >
                    {badge.earned && (
                      <div className="absolute inset-0 pointer-events-none"
                        style={{ background: `radial-gradient(circle at 50% 0%, ${rarity.glow} 0%, transparent 70%)` }} />
                    )}

                    {/* Badge icon */}
                    <motion.div
                      animate={badge.earned ? { scale: [1, 1.05, 1] } : {}}
                      transition={{ repeat: Infinity, duration: 3, delay: i * 0.3 }}
                      className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl relative"
                      style={{
                        background: badge.earned ? `${rarity.color}20` : 'var(--glass)',
                        border: `2px solid ${badge.earned ? rarity.color : 'var(--glass-border)'}`,
                        boxShadow: badge.earned ? `0 0 20px ${rarity.glow}` : 'none',
                      }}
                    >
                      {badge.earned ? badge.icon : <Lock className="w-6 h-6 text-gray-500" />}
                      {badge.earned && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs"
                          style={{ background: rarity.color }}>
                          ✓
                        </div>
                      )}
                    </motion.div>

                    <div>
                      <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{badge.label}</p>
                      <p className="text-xs mt-0.5 leading-tight" style={{ color: 'var(--text-muted)' }}>{badge.description}</p>
                    </div>

                    <span className="text-2xs font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: `${rarity.color}20`, color: rarity.color }}>
                      {rarity.label}
                    </span>
                  </motion.div>
                )
              })}
            </div>
          )}

          {/* LEADERBOARD */}
          {activeTab === 'leaderboard' && (
            <div className="glass-card p-5">
              <h2 className="section-title mb-5">🏆 All Groups Leaderboard</h2>
              <div className="space-y-3">
                {DEMO_LEADERBOARD.map((entry, i) => (
                  <motion.div
                    key={entry.rank}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center gap-4 p-4 rounded-2xl relative overflow-hidden"
                    style={{
                      background: i === 0 ? 'rgba(245,158,11,0.08)' :
                        i === 1 ? 'rgba(156,163,175,0.06)' : 'var(--glass)',
                      border: `1px solid ${i === 0 ? 'rgba(245,158,11,0.25)' :
                        i === 1 ? 'rgba(156,163,175,0.15)' : 'var(--glass-border)'}`,
                    }}
                  >
                    {i === 0 && (
                      <div className="absolute inset-0 pointer-events-none"
                        style={{ background: 'radial-gradient(circle at 10% 50%, rgba(245,158,11,0.06) 0%, transparent 60%)' }} />
                    )}

                    {/* Rank */}
                    <div className="w-8 text-center font-black text-lg flex-shrink-0">
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : (
                        <span className="text-sm" style={{ color: 'var(--text-muted)' }}>#{entry.rank}</span>
                      )}
                    </div>

                    {/* Avatar */}
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                      style={{ background: getAvatarColor(entry.user.name) }}>
                      {getInitials(entry.user.name)}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                        {entry.user.name}
                        {entry.user.id === (user?.id || 'user-1') && (
                          <span className="ml-2 badge-primary badge text-2xs">You</span>
                        )}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="w-20 progress-bar">
                          <div className="progress-fill" style={{ width: `${entry.score}%`, background: i === 0 ? 'linear-gradient(90deg, #F59E0B, #FCD34D)' : undefined }} />
                        </div>
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{entry.score} pts</span>
                      </div>
                    </div>

                    {/* Paid */}
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-sm text-green-400">₹{entry.paid.toLocaleString('en-IN')}</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {entry.trend === 'up' ? '↑' : entry.trend === 'down' ? '↓' : '→'} {entry.trend}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* CHALLENGES */}
          {activeTab === 'challenges' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Gift className="w-5 h-5 text-primary-400" />
                <h2 className="section-title">Weekly Challenges</h2>
              </div>
              {WEEKLY_CHALLENGES.map((ch, i) => (
                <motion.div
                  key={ch.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card p-5"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                      style={{ background: 'rgba(108,99,255,0.15)', border: '1px solid rgba(108,99,255,0.3)' }}>
                      {ch.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-0.5">
                        <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{ch.title}</h3>
                        <span className="badge-accent badge text-2xs">Expires in {ch.expires}</span>
                      </div>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{ch.description}</p>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        Progress: {ch.progress}/{ch.total}
                      </span>
                      <span className="text-xs font-semibold" style={{ color: '#6C63FF' }}>
                        {Math.round((ch.progress / ch.total) * 100)}%
                      </span>
                    </div>
                    <div className="progress-bar">
                      <motion.div
                        className="progress-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${(ch.progress / ch.total) * 100}%` }}
                        transition={{ delay: i * 0.1 + 0.2, duration: 0.8 }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-amber-400" />
                      <span className="text-sm font-semibold text-amber-400">{ch.reward}</span>
                    </div>
                    {ch.progress >= ch.total && (
                      claimed[ch.id] ? (
                        <span className="badge-success badge px-3 py-1.5 text-xs font-bold">
                          ✓ Claimed ({ch.reward})
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            setClaimed(p => ({ ...p, [ch.id]: true }))
                            confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 }, colors: ['#6C63FF', '#F59E0B', '#10B981'] })
                            toast.success(`Claimed ${ch.reward}! Your financial score increased 🎉`)
                          }}
                          className="btn-primary text-xs px-3 py-2"
                        >
                          🎉 Claim Reward
                        </button>
                      )
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
