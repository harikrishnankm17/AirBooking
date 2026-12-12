import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  Plane,
  LayoutDashboard,
  Users,
  Ticket,
  LogOut,
  Menu,
  X,
} from 'lucide-react'

import { useAuth } from '../../context/useAuth'

export default function AdminNavbar() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  const closeMenu = () => setMenuOpen(false)

  const navLinks = [
    {
      label: 'Dashboard',
      path: '/admin',
      icon: LayoutDashboard,
    },
    {
      label: 'User Approvals',
      path: '/admin/users',
      icon: Users,
    },
    {
      label: 'Manage Flights',
      path: '/admin/flights',
      icon: Plane,
    },
    {
      label: 'Manage Bookings',
      path: '/admin/bookings',
      icon: Ticket,
    },
  ]

  const linkClass = (path) => {
    const active =
      path === '/admin'
        ? location.pathname === '/admin'
        : location.pathname.startsWith(path)

    return `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
      active
        ? 'bg-blue-50 text-blue-600'
        : 'text-slate-600 hover:bg-slate-50 hover:text-blue-600'
    }`
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

        {/* Brand */}
        <Link
          to="/admin"
          onClick={closeMenu}
          className="flex items-center gap-3"
        >
          <div className="rounded-xl bg-blue-600 p-2.5 text-white shadow-lg shadow-blue-600/20">
            <Plane size={22} />
          </div>

          <span className="text-xl font-extrabold tracking-tight text-[#102A43]">
            Air<span className="text-blue-600">Booking</span>
            <span className="ml-2 text-xs font-semibold text-slate-400">
              ADMIN
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-2 md:flex">
          {navLinks.map((link) => {
            const Icon = link.icon

            return (
              <Link
                key={link.path}
                to={link.path}
                className={linkClass(link.path)}
              >
                <Icon size={17} />
                {link.label}
              </Link>
            )
          })}
        </div>

        {/* Desktop logout */}
        <button
          onClick={handleLogout}
          className="hidden items-center gap-2 rounded-xl bg-slate-100 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-red-50 hover:text-red-600 md:flex"
        >
          <LogOut size={17} />
          Logout
        </button>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 md:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile navigation */}
      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-5 py-4 shadow-lg md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {navLinks.map((link) => {
              const Icon = link.icon

              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={closeMenu}
                  className={linkClass(link.path)}
                >
                  <Icon size={18} />
                  {link.label}
                </Link>
              )
            })}

            <div className="my-2 border-t border-slate-100" />

            <button
              onClick={handleLogout}
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
