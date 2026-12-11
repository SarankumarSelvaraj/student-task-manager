import {
  BarChart3,
  BookOpenCheck,
  CalendarDays,
  CheckSquare,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import { getErrorMessage } from '../services/api'
import { initials } from '../utils/format'

const navigation = [
  { to: '/dashboard', label: 'Overview', Icon: LayoutDashboard },
  { to: '/tasks', label: 'My tasks', Icon: CheckSquare },
  { to: '/assignments', label: 'Assignments', Icon: BookOpenCheck },
  { to: '/calendar', label: 'Calendar', Icon: CalendarDays },
  { to: '/analytics', label: 'Progress', Icon: BarChart3 },
]

const pageNames: Record<string, string> = {
  '/dashboard': 'Overview',
  '/tasks': 'My tasks',
  '/assignments': 'Assignments',
  '/calendar': 'Calendar',
  '/analytics': 'Progress',
  '/profile': 'Profile settings',
}

export function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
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
    <div className="app-sidebar flex h-full flex-col px-4 py-5">
      <div className="flex items-center gap-3 px-2 py-2">
        <span className="app-brand-mark"><Compass aria-hidden="true" size={21} strokeWidth={2.2} /></span>
        <div className="min-w-0">
          <p className="text-[16px] font-bold tracking-[-0.04em] text-white">Taskora</p>
          <p className="mt-0.5 text-[10px] font-medium tracking-[0.11em] text-[#96aa9b]">STUDENT PLANNER</p>
        </div>
        <button
          aria-label="Close navigation"
          className="ml-auto rounded-lg p-2 text-[#b9c7bc] hover:bg-white/10 md:hidden"
          onClick={() => setMenuOpen(false)}
          type="button"
        >
          <X size={19} />
        </button>
      </div>

      <div className="mx-2 mt-7 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-[#d0dfc2]">
          <Sparkles size={14} className="text-[#d1e49b]" /> Your learning space
        </div>
        <p className="mt-1.5 text-[11px] leading-5 text-[#93a698]">A little progress, every day.</p>
      </div>

      <nav aria-label="Main navigation" className="mt-8 flex-1 space-y-1">
        <p className="sidebar-caption mb-3 px-3">Workspace</p>
        {navigation.map(({ to, label, Icon }) => (
          <NavLink
            className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
            key={to}
            onClick={() => setMenuOpen(false)}
            to={to}
          >
            <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 pt-4">
        <p className="sidebar-caption mb-2 px-3">Account</p>
        <NavLink
          className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
          onClick={() => setMenuOpen(false)}
          to="/profile"
        >
          <UserRound aria-hidden="true" size={18} strokeWidth={1.8} />
          <span>Profile settings</span>
        </NavLink>
        <div className="sidebar-user mt-4 flex items-center gap-3 rounded-2xl p-3">
          <span className="sidebar-user-avatar">{user ? initials(user.name) : 'ST'}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[#f2f6ef]">{user?.name}</p>
            <p className="mt-0.5 truncate text-[10px] text-[#91a498]">{user?.email}</p>
          </div>
          <button
            aria-label="Log out"
            className="rounded-lg p-2 text-[#a9b9ad] transition hover:bg-white/10 hover:text-white"
            onClick={() => void signOut()}
            title="Log out"
            type="button"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  )

  const today = new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())
  const currentPage = pageNames[location.pathname] ?? 'Workspace'

  return (
    <div className="app-frame">
      <aside className="app-sidebar fixed inset-y-0 left-0 z-30 hidden w-[252px] md:block">{sidebar}</aside>

      {menuOpen ? (
        <div className="fixed inset-0 z-40 bg-[#0c1911]/55 backdrop-blur-sm md:hidden" onClick={() => setMenuOpen(false)}>
          <aside className="h-full w-[288px] shadow-2xl" onClick={(event) => event.stopPropagation()}>{sidebar}</aside>
        </div>
      ) : null}

      <div className="app-main md:pl-[252px]">
        <header className="app-topbar">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open navigation"
              className="-ml-2 rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
              onClick={() => setMenuOpen(true)}
              type="button"
            >
              <Menu size={20} />
            </button>
            <span className="text-[13px] font-semibold text-slate-800">{currentPage}</span>
            <span className="hidden h-4 w-px bg-slate-200 sm:block" />
            <span className="hidden text-xs text-slate-500 sm:block">Your study workspace</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-medium text-slate-500 sm:block">{today}</span>
            <span className="sidebar-user-avatar !h-8 !w-8 !rounded-[11px] !bg-[#dce9cd] !text-[#205b3b]">
              {user ? initials(user.name) : 'ST'}
            </span>
          </div>
        </header>
        <main className="app-main-content"><Outlet /></main>
      </div>
    </div>
  )
}
