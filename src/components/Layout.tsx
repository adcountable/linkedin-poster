import { NavLink, Outlet } from 'react-router-dom'
import { PenLine, CalendarDays, Clock, BarChart3 } from 'lucide-react'

function LinkedinIcon({ size = 18, color = 'white' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
      <rect x="2" y="9" width="4" height="12"/>
      <circle cx="4" cy="4" r="2"/>
    </svg>
  )
}

const nav = [
  { to: '/writer',    icon: PenLine,      label: 'AI Writer'   },
  { to: '/calendar',  icon: CalendarDays, label: 'Calendar'    },
  { to: '/scheduled', icon: Clock,        label: 'Scheduled'   },
  { to: '/analytics', icon: BarChart3,    label: 'Analytics'   },
]

export default function Layout() {
  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Sidebar */}
      <aside
        style={{ backgroundColor: 'hsl(222 47% 11%)', width: 220, flexShrink: 0 }}
        className="flex flex-col h-full"
      >
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 py-5 border-b" style={{ borderColor: 'hsl(217 33% 17%)' }}>
          <div
            className="flex items-center justify-center rounded-lg"
            style={{ width: 34, height: 34, backgroundColor: 'hsl(201 100% 35%)' }}
          >
            <LinkedinIcon size={18} color="white" />
          </div>
          <span className="font-semibold text-sm" style={{ color: 'hsl(0 0% 100%)' }}>
            Postwise
          </span>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-1 p-3 flex-1">
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'font-medium'
                    : 'hover:opacity-80'
                }`
              }
              style={({ isActive }) => ({
                backgroundColor: isActive ? 'hsl(217 33% 17%)' : 'transparent',
                color: isActive ? 'hsl(0 0% 100%)' : 'hsl(215 25% 72%)',
              })}
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={16}
                    color={isActive ? 'hsl(213 94% 68%)' : 'hsl(215 25% 72%)'}
                  />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 text-xs" style={{ color: 'hsl(215 25% 45%)' }}>
          Powered by Claude AI
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto" style={{ backgroundColor: 'hsl(220 16% 97%)' }}>
        <Outlet />
      </main>
    </div>
  )
}
