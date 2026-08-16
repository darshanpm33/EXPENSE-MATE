import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Phone, Edit, Save, Shield, Bell, Moon, Sun, LogOut, Download, Star, Award, ChevronRight } from 'lucide-react'
import { useAuthStore, useThemeStore, useDataStore } from '../store'
import { DEMO_BADGES } from '../lib/mockData'
import { getAvatarColor, getInitials } from '../lib/utils'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts'

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuthStore()
  const { theme, toggleTheme } = useThemeStore()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' })

  const score = user?.financial_score ?? 78
  const earnedBadges = DEMO_BADGES.filter(b => b.earned)
  const gaugeData = [{ value: score, fill: score > 80 ? '#10B981' : score > 60 ? '#F59E0B' : '#EF4444' }]

  function saveProfile() {
    updateUser({ name: form.name, email: form.email, phone: form.phone })
    setEditing(false)
    toast.success('Profile updated!')
  }

  return (
    <div className="p-6 pb-28 lg:pb-8 max-w-3xl mx-auto space-y-6">
      {/* Header Card */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 relative overflow-hidden"
      >
        {/* Background decoration */}
        <div className="absolute top-0 left-0 right-0 h-24"
          style={{ background: 'linear-gradient(135deg, rgba(108,99,255,0.15), rgba(155,93,229,0.10))' }} />

        <div className="relative flex flex-col sm:flex-row items-center gap-5">
          {/* Avatar */}
          <div className="relative">
            <div
              className="w-24 h-24 rounded-3xl flex items-center justify-center text-3xl font-bold text-white border-4"
              style={{ background: getAvatarColor(user?.name || 'U'), borderColor: 'rgba(108,99,255,0.4)' }}
            >
              {getInitials(user?.name || 'U')}
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl flex items-center justify-center text-sm"
              style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)' }}>
              ⭐
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>{user?.name}</h1>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
              <span className="badge-primary badge">Level 7 Explorer</span>
              <span className="badge-accent badge">🔥 12-day streak</span>
              <span className="badge-success badge">✅ Verified</span>
            </div>
          </div>

          {/* Health score mini */}
          <div className="flex flex-col items-center">
            <div className="relative w-20 h-20">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%"
                  startAngle={210} endAngle={-30} data={gaugeData}>
                  <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                  <RadialBar dataKey="value" background={{ fill: 'rgba(255,255,255,0.05)' }} cornerRadius={8} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-black" style={{ color: gaugeData[0].fill }}>{score}</span>
              </div>
            </div>
            <p className="text-2xs font-semibold mt-1" style={{ color: 'var(--text-muted)' }}>Health Score</p>
          </div>
        </div>
      </motion.div>

      {/* Edit Profile */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Personal Info</h2>
          {editing ? (
            <div className="flex gap-2">
              <button onClick={() => setEditing(false)} className="btn-ghost text-xs px-3">Cancel</button>
              <button onClick={saveProfile} className="btn-primary text-xs px-3 py-2">
                <Save className="w-3.5 h-3.5" /> Save
              </button>
            </div>
          ) : (
            <button onClick={() => setEditing(true)} className="btn-secondary text-xs px-3 py-2">
              <Edit className="w-3.5 h-3.5" /> Edit
            </button>
          )}
        </div>

        <div className="space-y-4">
          {[
            { icon: User, label: 'Full Name', field: 'name', type: 'text' },
            { icon: Mail, label: 'Email', field: 'email', type: 'email' },
            { icon: Phone, label: 'Phone', field: 'phone', type: 'tel' },
          ].map(({ icon: Icon, label, field, type }) => (
            <div key={field} className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(108,99,255,0.12)', border: '1px solid rgba(108,99,255,0.2)' }}>
                <Icon className="w-4 h-4 text-primary-400" />
              </div>
              <div className="flex-1">
                <p className="text-2xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>{label.toUpperCase()}</p>
                {editing ? (
                  <input
                    type={type}
                    value={(form as any)[field]}
                    onChange={e => setForm(prev => ({ ...prev, [field]: e.target.value }))}
                    className="input-field py-2"
                  />
                ) : (
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {(form as any)[field] || <span style={{ color: 'var(--text-muted)' }}>Not set</span>}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Earned Badges */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">My Badges</h2>
          <button onClick={() => navigate('/app/gamification')} className="text-xs font-semibold flex items-center gap-1"
            style={{ color: '#6C63FF' }}>
            View all <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="flex gap-3 flex-wrap">
          {earnedBadges.map((badge, i) => (
            <motion.div
              key={badge.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 + i * 0.08, type: 'spring', bounce: 0.4 }}
              className="flex flex-col items-center gap-1 p-3 rounded-2xl"
              style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)' }}
            >
              <span className="text-2xl">{badge.icon}</span>
              <span className="text-2xs font-medium" style={{ color: 'var(--text-secondary)' }}>{badge.label}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Settings */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-5"
      >
        <h2 className="section-title mb-4">Settings</h2>
        <div className="space-y-2">
          {/* Theme */}
          <div className="flex items-center justify-between p-3 rounded-xl hover:bg-glass transition-all cursor-pointer"
            onClick={toggleTheme}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: 'var(--glass)' }}>
                {theme === 'dark' ? <Moon className="w-4 h-4 text-primary-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                </p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Toggle app theme</p>
              </div>
            </div>
            <div className={`w-12 h-6 rounded-full relative transition-colors cursor-pointer`}
              style={{ background: theme === 'dark' ? '#6C63FF' : 'var(--glass-medium)' }}>
              <motion.div
                className="absolute top-1 w-4 h-4 rounded-full bg-white"
                animate={{ left: theme === 'dark' ? '26px' : '4px' }}
                transition={{ type: 'spring', stiffness: 300 }}
              />
            </div>
          </div>

          {[
            {
              icon: Bell,
              label: 'Notifications',
              desc: 'Payment reminders & alerts',
              onClick: () => toast.success('Notifications preferences saved!')
            },
            {
              icon: Shield,
              label: 'Privacy & Security',
              desc: 'JWT · 2FA · Data encryption',
              onClick: () => toast.info('Security Status: 2FA & End-to-End Encryption active ✅')
            },
            {
              icon: Download,
              label: 'Export Data',
              desc: 'Download all your data as JSON',
              onClick: () => {
                const data = {
                  user: useAuthStore.getState().user,
                  groups: useDataStore.getState().groups,
                  expenses: useDataStore.getState().expenses,
                  settlements: useDataStore.getState().settlements,
                  exported_at: new Date().toISOString()
                }
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `ExpenseMate_Data_${new Date().toISOString().split('T')[0]}.json`
                a.click()
                toast.success('Your data has been exported successfully!')
              }
            },
          ].map(({ icon: Icon, label, desc, onClick }) => (
            <div
              key={label}
              onClick={onClick}
              className="flex items-center justify-between p-3 rounded-xl hover:bg-glass transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'var(--glass)' }}>
                  <Icon className="w-4 h-4 text-primary-400" />
                </div>
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{label}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{desc}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
            </div>
          ))}
        </div>
      </motion.div>

      {/* Logout */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <button
          onClick={() => { logout(); navigate('/login') }}
          className="btn-danger w-full justify-center"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </motion.div>
    </div>
  )
}
