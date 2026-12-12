import { useCallback, useEffect, useState } from 'react'
import { Check, X, Users, RefreshCw, Clock } from 'lucide-react'

import AdminNavbar from '../../components/admin/AdminNavbar'
import SiteFooter from '../../components/common/SiteFooter'
import { adminAPI } from '../../services/api'

export default function UserApprovals() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [processingId, setProcessingId] = useState(null)
  const [refreshing, setRefreshing] = useState(false)

  const fetchPendingUsers = useCallback(async (showLoading = false) => {
    if (showLoading) {
      setRefreshing(true)
    }

    try {
      const response = await adminAPI.getPendingUsers()

      const pendingUsers = Array.isArray(response.data)
        ? response.data
        : response.data.results || []

      setUsers(pendingUsers)
      setError('')
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load pending users. Please try again.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    const initialFetch = setTimeout(() => {
      fetchPendingUsers()
    }, 0)

    // Automatically check for new registrations every 10 seconds.
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchPendingUsers()
      }
    }, 10000)

    // Refresh when the admin returns to the browser tab.
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchPendingUsers()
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
  }, [fetchPendingUsers])

  const handleApproval = async (userId, action) => {
    const actionLabel = action === 'approve' ? 'approve' : 'reject'

    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabel} this user?`
    )

    if (!confirmed) return

    setProcessingId(userId)
    setError('')

    try {
      await adminAPI.approveUser(userId, action)

      setUsers((previousUsers) =>
        previousUsers.filter((user) => user.id !== userId)
      )
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        `Unable to ${actionLabel} this user. Please try again.`
      )
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNavbar />

      <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-10 lg:px-8">

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
              User Management
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              User Approvals
            </h1>

            <p className="mt-2 text-slate-500">
              Review registration requests and manage account approvals.
            </p>
          </div>

          <button
            onClick={() => fetchPendingUsers(true)}
            disabled={refreshing}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={refreshing ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Pending registrations
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {users.length}
              </h2>

              <p className="mt-2 text-xs text-slate-400">
                Automatically updated every 10 seconds
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Users size={25} />
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
            <RefreshCw size={28} className="mx-auto animate-spin text-blue-600" />
            <p className="mt-4 text-slate-500">
              Loading pending registrations...
            </p>
          </div>
        ) : users.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-600">
              <Check size={28} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              All caught up!
            </h2>

            <p className="mt-2 text-slate-500">
              There are no pending user registrations right now.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-5">
              <h2 className="text-lg font-bold text-slate-900">
                Pending Requests
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Review each account before granting access.
              </p>
            </div>

            <div className="divide-y divide-slate-100">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex flex-col gap-5 p-6 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900">
                      {user.first_name || user.last_name
                        ? `${user.first_name} ${user.last_name}`.trim()
                        : user.username}
                    </h3>

                    <p className="mt-1 break-all text-sm text-slate-500">
                      {user.email}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Username: {user.username}
                    </p>

                    <div className="mt-3 flex items-center gap-2 text-xs text-amber-600">
                      <Clock size={14} />
                      Pending approval
                    </div>

                    {user.date_joined && (
                      <p className="mt-2 text-xs text-slate-400">
                        Registered:{' '}
                        {new Date(user.date_joined).toLocaleDateString(
                          'en-IN',
                          {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          }
                        )}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 gap-3">
                    <button
                      onClick={() => handleApproval(user.id, 'approve')}
                      disabled={processingId !== null}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                    >
                      <Check size={17} />
                      {processingId === user.id ? 'Processing...' : 'Approve'}
                    </button>

                    <button
                      onClick={() => handleApproval(user.id, 'reject')}
                      disabled={processingId !== null}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                    >
                      <X size={17} />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}
