import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bell, Search, Sun, Moon, Plus, X, Menu,
  Check, CheckCheck, Bot, Receipt, Users
} from 'lucide-react'
import { useThemeStore, useAuthStore, useDataStore, useUIStore } from '../../store'
import { getInitials, getAvatarColor } from '../../lib/utils'
import AddExpenseModal from '../expenses/AddExpenseModal'

const PAGE_TITLES: Record<string, string> = {
  '/app/dashboard': 'Dashboard',
  '/app/groups': 'Groups',
  '/app/expenses': 'Expenses',
  '/app/settlements': 'Settlements',
  '/app/ai-assistant': 'AI Assistant',
  '/app/analytics': 'Analytics',
  '/app/gamification': 'Achievements',
  '/app/receipt-scanner': 'Receipt Scanner',
  '/app/profile': 'Profile',
}

export default function Topbar() {
  const { theme, toggleTheme } = useThemeStore()
  const { user } = useAuthStore()
  const { notifications, unreadCount, markNotificationRead, markAllRead, expenses, groups } = useDataStore()
  const { toggleSidebar } = useUIStore()
  const navigate = useNavigate()
  const location = useLocation()

  const [showNotifs, setShowNotifs] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [showAddExpense, setShowAddExpense] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const notifRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const pageTitle = Object.entries(PAGE_TITLES).find(([path]) =>
    location.pathname.startsWith(path)
  )?.[1] || 'ExpenseMate'

  // Close notif on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifs(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (showSearch) searchRef.current?.focus()
  }, [showSearch])

  return (
    <>
      <header
        className="flex items-center justify-between px-6 h-16 flex-shrink-0 relative z-30"
        style={{
          background: 'var(--bg-800)',
          borderBottom: '1px solid var(--glass-border)',
          backdropFilter: 'blur(20px)',
        }}
      >
        {/* Left */}
        <div className="flex items-center gap-3">
          <button onClick={toggleSidebar} className="btn-icon lg:hidden">
            <Menu className="w-4 h-4" />
          </button>

          <AnimatePresence mode="wait">
            {showSearch ? (
              <motion.div
                key="search"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 280, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2 overflow-hidden"
              >
                <input
                  ref={searchRef}
                  type="text"
                  placeholder="Search expenses, groups..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="input-field py-1.5 text-xs"
                  onKeyDown={e => { if (e.key === 'Escape') setShowSearch(false) }}
                />
                <button onClick={() => setShowSearch(false)} className="btn-icon flex-shrink-0">
                  <X className="w-4 h-4" />
                </button>

                {/* Live Search Popup */}
                {searchQuery.trim() && (
                  <div className="absolute top-14 left-6 w-80 rounded-2xl p-3 z-50 space-y-2 max-h-80 overflow-y-auto"
                    style={{ background: 'var(--bg-800)', border: '1px solid var(--glass-border)', boxShadow: '0 16px 48px rgba(0,0,0,0.4)' }}>
                    <p className="text-2xs font-semibold px-2" style={{ color: 'var(--text-muted)' }}>MATCHING EXPENSES</p>
                    {expenses.filter(e => e.title.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3).map(e => (
                      <div key={e.id} onClick={() => { navigate('/app/expenses'); setShowSearch(false); setSearchQuery('') }}
                        className="p-2 rounded-xl hover:bg-glass cursor-pointer flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{e.title}</p>
                          <p className="text-2xs" style={{ color: 'var(--text-muted)' }}>{e.category}</p>
                        </div>
                        <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>₹{e.amount}</span>
                      </div>
                    ))}

                    <p className="text-2xs font-semibold px-2 pt-2 border-t" style={{ color: 'var(--text-muted)', borderColor: 'var(--glass-border)' }}>MATCHING GROUPS</p>
                    {groups.filter(g => g.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3).map(g => (
                      <div key={g.id} onClick={() => { navigate(`/app/groups/${g.id}`); setShowSearch(false); setSearchQuery('') }}
                        className="p-2 rounded-xl hover:bg-glass cursor-pointer flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-primary-400" />
                        <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{g.name}</p>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.h1
                key="title"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-lg font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {pageTitle}
              </motion.h1>
            )}
          </AnimatePresence>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {/* Search toggle */}
          <button onClick={() => setShowSearch(true)} className="btn-icon hidden sm:flex">
            <Search className="w-4 h-4" />
          </button>

          {/* Theme toggle */}
          <button onClick={toggleTheme} className="btn-icon">
            {theme === 'dark'
              ? <Sun className="w-4 h-4 text-amber-400" />
              : <Moon className="w-4 h-4 text-primary-400" />
            }
          </button>

          {/* Add Expense FAB (in topbar on desktop) */}
          <button
            onClick={() => setShowAddExpense(true)}
            className="btn-primary py-2 px-4 text-xs hidden sm:inline-flex"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Expense
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifs(p => !p)}
              className="btn-icon relative"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-2xs font-bold text-white"
                  style={{ background: '#EF4444' }}
                >
                  {unreadCount}
                </motion.span>
              )}
            </button>

            <AnimatePresence>
              {showNotifs && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-12 w-80 rounded-2xl overflow-hidden z-50"
                  style={{
                    background: 'var(--bg-800)',
                    border: '1px solid var(--glass-border)',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
                  }}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--glass-border)' }}>
                    <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Notifications</p>
                    <button onClick={markAllRead} className="text-xs font-medium" style={{ color: 'var(--primary)' }}>
                      Mark all read
                    </button>
                  </div>

                  {/* Items */}
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.map(n => (
                      <div
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className="flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-glass"
                        style={{ background: n.read ? 'transparent' : 'rgba(108,99,255,0.05)' }}
                      >
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-sm"
                          style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)' }}>
                          {n.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium leading-tight" style={{ color: 'var(--text-primary)' }}>{n.message}</p>
                          <p className="text-2xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{n.time}</p>
                        </div>
                        {!n.read && (
                          <div className="w-2 h-2 rounded-full flex-shrink-0 mt-1" style={{ background: '#6C63FF' }} />
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Avatar */}
          <button onClick={() => navigate('/app/profile')} className="flex-shrink-0">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold"
              style={{ background: getAvatarColor(user?.name || 'U') }}
            >
              {getInitials(user?.name || 'U')}
            </div>
          </button>
        </div>
      </header>

      {/* Add Expense Modal */}
      <AddExpenseModal open={showAddExpense} onClose={() => setShowAddExpense(false)} />
    </>
  )
}
