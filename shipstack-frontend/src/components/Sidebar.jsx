import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Rocket, UserCircle2, LogOut } from 'lucide-react'
import { clearAuth } from '../lib/auth'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/deploy', label: 'Deploy App', icon: Rocket },
  { to: '/about', label: 'About Me', icon: UserCircle2 },
]

export default function Sidebar() {
  const navigate = useNavigate()

  const handleLogout = () => {
    clearAuth()
    navigate('/login')
  }

  return (
    <aside className="hidden w-72 flex-col border-r border-slate-200 bg-white px-5 py-6 lg:flex">
      <div className="mb-8">
        <div className="text-2xl font-bold tracking-tight text-sky-600">ShipStack</div>
        <p className="mt-1 text-sm text-slate-500">Your container control deck</p>
      </div>

      <nav className="flex flex-1 flex-col gap-2">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? 'bg-sky-50 text-sky-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <button
        onClick={handleLogout}
        className="mt-6 flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
      >
        <LogOut size={18} />
        Logout
      </button>
    </aside>
  )
}