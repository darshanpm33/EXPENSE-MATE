import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, Receipt, ArrowLeftRight, Bot } from 'lucide-react'
import { cn } from '../../lib/utils'

const MOBILE_NAV = [
  { to: '/app/dashboard', icon: LayoutDashboard, label: 'Home' },
  { to: '/app/groups', icon: Users, label: 'Groups' },
  { to: '/app/expenses', icon: Receipt, label: 'Expenses' },
  { to: '/app/settlements', icon: ArrowLeftRight, label: 'Settle' },
  { to: '/app/ai-assistant', icon: Bot, label: 'AI' },
]

export default function MobileNav() {
  return (
    <nav className="mobile-nav">
      {MOBILE_NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all duration-200',
              isActive ? 'text-primary-500' : 'text-gray-500'
            )
          }
        >
          {({ isActive }) => (
            <>
              <div className={cn(
                'w-10 h-8 flex items-center justify-center rounded-xl transition-all duration-200',
                isActive ? 'bg-primary-500/15' : ''
              )}>
                <item.icon className="w-5 h-5" />
              </div>
              <span className="text-2xs font-medium">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
