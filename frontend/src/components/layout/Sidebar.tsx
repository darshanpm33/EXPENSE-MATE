import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Users, Receipt, ArrowLeftRight, Bot,
  BarChart3, Trophy, ScanLine, User, ChevronLeft, ChevronRight,
  Zap, LogOut, Settings
} from 'lucide-react'
import { useUIStore, useAuthStore, useDataStore } from '../../store'
import { getInitials, getAvatarColor } from '../../lib/utils'
import { cn } from '../../lib/utils'

const NAV_ITEMS = [
  { to: '/app/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/app/groups', icon: Users, label: 'Groups' },
  { to: '/app/expenses', icon: Receipt, label: 'Expenses' },
  { to: '/app/settlements', icon: ArrowLeftRight, label: 'Settlements' },
  { to: '/app/ai-assistant', icon: Bot, label: 'AI Assistant' },
  { to: '/app/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/app/gamification', icon: Trophy, label: 'Achievements' },
  { to: '/app/receipt-scanner', icon: ScanLine, label: 'Receipt Scanner' },
]

export default function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useUIStore()
  const { user, logout } = useAuthStore()
  const { groups } = useDataStore()
  const navigate = useNavigate()

  const totalOwed = groups.reduce((s, g) => s + g.you_are_owed, 0)
  const totalOwe = groups.reduce((s, g) => s + g.you_owe, 0)

  return (
    <>
      {/* Desktop Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -260, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -260, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            className="fixed left-0 top-0 h-full w-[260px] z-40 hidden lg:flex flex-col"
            style={{
              background: 'var(--bg-800)',
              borderRight: '1px solid var(--glass-border)',
            }}
          >
            {/* Logo */}
            <div className="flex items-center justify-between px-5 py-5 border-b" style={{ borderColor: 'var(--glass-border)' }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #6C63FF, #9B5DE5)' }}>
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>ExpenseMate</p>
                  <p className="text-2xs font-medium" style={{ color: 'var(--text-muted)' }}>AI Finance Platform</p>
                </div>
              </div>
              <button onClick={toggleSidebar} className="btn-icon w-7 h-7 rounded-lg hidden lg:flex">
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Balance Summary */}
            <div className="mx-3 mt-4 p-3 rounded-xl" style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)' }}>
              <p className="text-2xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>BALANCE OVERVIEW</p>
              <div className="flex justify-between">
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>You're owed</p>
                  <p className="text-sm font-bold text-green-400">₹{totalOwed.toLocaleString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>You owe</p>
                  <p className="text-sm font-bold text-red-400">₹{totalOwe.toLocaleString('en-IN')}</p>
                </div>
              </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              <p className="text-2xs font-semibold px-3 mb-2" style={{ color: 'var(--text-muted)' }}>MAIN MENU</p>
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn('sidebar-item', isActive && 'active')
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.icon className={cn('w-4 h-4 flex-shrink-0', isActive ? 'text-primary-500' : '')} />
                      <span>{item.label}</span>
                      {item.to === '/app/ai-assistant' && (
                        <span className="ml-auto badge-primary badge text-2xs">AI</span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* User */}
            <div className="p-3 border-t" style={{ borderColor: 'var(--glass-border)' }}>
              <div className="flex items-center gap-3 p-2 rounded-xl cursor-pointer transition-all hover:bg-glass"
                onClick={() => navigate('/app/profile')}>
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ background: getAvatarColor(user?.name || 'U') }}
                >
                  {getInitials(user?.name || 'U')}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{user?.name}</p>
                  <p className="text-2xs truncate" style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); logout(); navigate('/') }}
                  className="btn-icon w-7 h-7 rounded-lg flex-shrink-0"
                  title="Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Sidebar collapsed toggle */}
      {!sidebarOpen && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={toggleSidebar}
          className="fixed left-4 top-4 z-50 btn-icon hidden lg:flex"
        >
          <ChevronRight className="w-4 h-4" />
        </motion.button>
      )}
    </>
  )
}
