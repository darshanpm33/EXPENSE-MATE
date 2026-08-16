import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import MobileNav from './MobileNav'
import { useUIStore } from '../../store'

export default function Layout() {
  const { sidebarOpen } = useUIStore()
  const location = useLocation()

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-900)' }}>
      {/* Background mesh */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse at 20% 20%, rgba(108,99,255,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(245,158,11,0.06) 0%, transparent 60%), radial-gradient(ellipse at 50% 50%, rgba(16,185,129,0.04) 0%, transparent 60%)'
        }} />
      </div>

      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <div
        className="flex-1 flex flex-col min-w-0 transition-all duration-300 relative z-10"
        style={{ marginLeft: sidebarOpen ? '260px' : '0' }}
      >
        <Topbar />

        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <MobileNav />
    </div>
  )
}
