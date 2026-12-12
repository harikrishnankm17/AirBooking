
import { useEffect, useMemo, useState } from 'react'
import { RefreshCw } from 'lucide-react'

import AdminNavbar from '../../components/admin/AdminNavbar'
import SiteFooter from '../../components/common/SiteFooter'
import BookingStatistics from '../../components/admin/bookings/BookingStatistics'
import AdminBookingTable from '../../components/admin/bookings/AdminBookingTable'

import { adminAPI } from '../../services/api'

export default function BookingManagement() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const [bookingFilter, setBookingFilter] = useState('ALL')
  const [paymentFilter, setPaymentFilter] = useState('ALL')

  const [error, setError] = useState('')

  // Initial booking fetch
  useEffect(() => {
    let cancelled = false

    async function loadBookings() {
      try {
        const response = await adminAPI.getBookings()

        if (!cancelled) {
          const data = response.data

          setBookings(
            Array.isArray(data) ? data : data.results || []
          )
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.detail ||
            'Unable to load bookings. Please try again.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadBookings()

    return () => {
      cancelled = true
    }
  }, [])

  // Refresh bookings
  async function handleRefresh() {
    setRefreshing(true)
    setError('')

    try {
      const response = await adminAPI.getBookings()
      const data = response.data

      setBookings(
        Array.isArray(data) ? data : data.results || []
      )
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to refresh bookings.'
      )
    } finally {
      setRefreshing(false)
    }
  }

  // Apply filters locally
  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const matchesBooking =
        bookingFilter === 'ALL' ||
        booking.booking_status === bookingFilter

      const matchesPayment =
        paymentFilter === 'ALL' ||
        booking.payment_status === paymentFilter

      return matchesBooking && matchesPayment
    })
  }, [bookings, bookingFilter, paymentFilter])

  return (
    <>
      <AdminNavbar />

      <main className="min-h-screen bg-gray-50 px-5 py-8 md:px-10">

        {/* Page Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">

          <div>
            <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
              Manage Bookings
            </h1>

            <p className="mt-3 text-lg text-gray-500">
              Monitor customer bookings, payments and flight reservations.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw
              size={20}
              className={refreshing ? 'animate-spin' : ''}
            />

            Refresh
          </button>

        </div>

        {/* Statistics */}
        {!loading && (
          <BookingStatistics bookings={bookings} />
        )}

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Filters */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 md:flex-row md:items-center">

          <div>
            <label
              htmlFor="bookingFilter"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Booking Status
            </label>

            <select
              id="bookingFilter"
              value={bookingFilter}
              onChange={(event) => setBookingFilter(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 md:w-52"
            >
              <option value="ALL">All Bookings</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="PENDING">Pending</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="paymentFilter"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Payment Status
            </label>

            <select
              id="paymentFilter"
              value={paymentFilter}
              onChange={(event) => setPaymentFilter(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 md:w-52"
            >
              <option value="ALL">All Payments</option>
              <option value="PAID">Paid</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
              <option value="REFUNDED">Refunded</option>
            </select>
          </div>

          <div className="md:ml-auto md:self-end">
            <p className="text-sm text-gray-500">
              Showing{' '}
              <span className="font-semibold text-gray-900">
                {filteredBookings.length}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-gray-900">
                {bookings.length}
              </span>{' '}
              bookings
            </p>
          </div>

        </div>

        {/* Booking Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          {loading ? (
            <div className="p-12 text-center text-gray-500">
              Loading bookings...
            </div>
          ) : (
            <AdminBookingTable bookings={filteredBookings} />
          )}

        </div>

      </main>

      <SiteFooter />
    </>
  )
}
