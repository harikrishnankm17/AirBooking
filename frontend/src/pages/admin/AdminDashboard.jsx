import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../../context/useAuth'
import AdminNavbar from '../../components/admin/AdminNavbar'
import SiteFooter from '../../components/common/SiteFooter'
import { adminAPI } from '../../services/api'

export default function AdminDashboard() {
  const { user } = useAuth()
  const [pendingCount, setPendingCount] = useState(0)

  const fetchPendingCount = useCallback(async () => {
    try {
      const response = await adminAPI.getPendingUsers()

      const pendingUsers = Array.isArray(response.data)
        ? response.data
        : response.data.results || []

      setPendingCount(pendingUsers.length)
    } catch {
      // Keep the dashboard usable if the count request fails.
    }
  }, [])

  useEffect(() => {
    const initialFetch = setTimeout(() => {
      fetchPendingCount()
    }, 0)

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchPendingCount()
      }
    }, 10000)

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchPendingCount()
      }
    }

    window.addEventListener('focus', handleVisibilityChange)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      clearTimeout(initialFetch)
      clearInterval(interval)

      window.removeEventListener('focus', handleVisibilityChange)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [fetchPendingCount])

  const dashboardCards = [
    {
      category: 'User Management',
      title: 'Pending Approvals',
      description: 'Review and approve registered users.',
      path: '/admin/users',
      count: pendingCount,
    },
    {
      category: 'Flight Management',
      title: 'Manage Flights',
      description: 'Create, edit and update flight status.',
      path: '/admin/flights',
    },
    {
      category: 'Booking Management',
      title: 'Bookings',
      description: 'Monitor bookings and payment information.',
      path: '/admin/bookings',
    },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNavbar />

      <main className="max-w-7xl mx-auto px-4 py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold tracking-widest text-blue-600 uppercase">
            Administration
          </p>

          <h1 className="text-3xl font-bold text-slate-900 mt-2">
            Admin Dashboard
          </h1>

          <p className="text-slate-500 mt-2">
            Welcome, {user?.username}. Manage your AirBooking platform here.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {dashboardCards.map((card) => (
            <Link
              key={card.path}
              to={card.path}
              className="block bg-white rounded-xl border border-slate-200 p-6 transition-all duration-200 hover:border-blue-300 hover:shadow-lg hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-slate-500">
                  {card.category}
                </p>

                {card.count !== undefined && (
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">
                    {card.count} pending
                  </span>
                )}
              </div>

              <h2 className="text-xl font-bold mt-2 text-slate-900">
                {card.title}
              </h2>

              <p className="text-sm text-slate-500 mt-2">
                {card.description}
              </p>

              <p className="text-sm font-semibold text-blue-600 mt-4">
                Open page →
              </p>
            </Link>
          ))}
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
