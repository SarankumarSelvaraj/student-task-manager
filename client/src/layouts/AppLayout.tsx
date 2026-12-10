import {
  BarChart3,
  CalendarDays,
  CheckSquare,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import { getErrorMessage } from '../services/api'
import { initials } from '../utils/format'

const navigation = [
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/tasks', label: 'My tasks', Icon: CheckSquare },
  { to: '/assignments', label: 'Assignments', Icon: GraduationCap },
  { to: '/calendar', label: 'Calendar', Icon: CalendarDays },
  { to: '/analytics', label: 'Analytics', Icon: BarChart3 },
]

export function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const signOut = async () => {
    try {
      await logout()
      toast.success('You are signed out.')
      navigate('/login', { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not sign out. Please try again.'))
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6">
        <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <GraduationCap aria-hidden="true" size={22} />
        </div>
        <div>
          <p className="text-sm font-bold tracking-tight text-slate-900">Studyspace</p>
          <p className="text-xs text-slate-500">Student planner</p>
        </div>
        <button
          aria-label="Close navigation"
          className="ml-auto rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden"
          onClick={() => setMenuOpen(false)}
          type="button"
        >
          <X size={19} />
        </button>
      </div>

      <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-6">
        <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
          Workspace
        </p>
        {navigation.map(({ to, label, Icon }) => (
          <NavLink
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
            key={to}
            onClick={() => setMenuOpen(false)}
            to={to}
          >
            <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <NavLink
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
            }`
          }
          onClick={() => setMenuOpen(false)}
          to="/profile"
        >
          <UserRound aria-hidden="true" size={18} strokeWidth={1.8} />
          Profile
        </NavLink>
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
            {user ? initials(user.name) : 'ST'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-800">{user?.name}</p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
          <button
            aria-label="Log out"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-white hover:text-rose-600"
            onClick={() => void signOut()}
            title="Log out"
            type="button"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 md:block">
        {sidebar}
      </aside>

      {menuOpen ? (
        <div className="fixed inset-0 z-40 bg-slate-950/30 md:hidden" onClick={() => setMenuOpen(false)}>
          <aside className="h-full w-72 shadow-xl" onClick={(event) => event.stopPropagation()}>
            {sidebar}
          </aside>
        </div>
      ) : null}

      <div className="md:pl-64">
        <header className="sticky top-0 z-20 flex h-[68px] items-center border-b border-slate-200 bg-white/90 px-4 backdrop-blur md:hidden">
          <button
            aria-label="Open navigation"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            onClick={() => setMenuOpen(true)}
            type="button"
          >
            <Menu size={21} />
          </button>
          <span className="ml-3 text-sm font-bold text-slate-900">Studyspace</span>
          <span className="ml-auto flex size-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
            {user ? initials(user.name) : 'ST'}
          </span>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
