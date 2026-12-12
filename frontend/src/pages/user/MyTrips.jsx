import { useCallback, useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Plane,
  Ticket,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  XCircle,
} from 'lucide-react'

import Navbar from '../../components/common/Navbar'
import SiteFooter from '../../components/common/SiteFooter'
import BookingCard from '../../components/user/bookings/BookingCard'

import { bookingAPI, flightAPI } from '../../services/api'

export default function MyTrips() {
  const navigate = useNavigate()

  const [bookings, setBookings] = useState([])
  const [flightInfo, setFlightInfo] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load bookings and their flight status.
  const loadBookings = useCallback(async () => {
    try {
      const response = await bookingAPI.getAll()
      const data = response.data

      const bookingList = Array.isArray(data)
        ? data
        : data.results || []

      setBookings(bookingList)
      setError('')

      // Get unique flight numbers to avoid duplicate API requests.
      const uniqueFlightNumbers = [
        ...new Set(
          bookingList
            .map((booking) => booking.flight_number?.trim())
            .filter(Boolean)
            .map((number) => number.toUpperCase())
        ),
      ]

      // Fetch live status for each unique flight.
      const results = await Promise.all(
        uniqueFlightNumbers.map(async (flightNumber) => {
          try {
            const liveResponse =
              await flightAPI.getLiveStatus(flightNumber)

            return {
              flightNumber,
              data: liveResponse.data,
            }
          } catch {
            // Keep database information if AirLabs is unavailable.
            return {
              flightNumber,
              data: null,
            }
          }
        })
      )

      const updatedFlightInfo = {}

      results.forEach((result) => {
        updatedFlightInfo[result.flightNumber] = result.data
      })

      setFlightInfo(updatedFlightInfo)

    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        navigate('/login')
        return
      }

      setError(
        err.response?.data?.detail ||
        'Unable to load your bookings. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [navigate])

  // Initial loading.
  useEffect(() => {
    const timer = setTimeout(() => {
      loadBookings()
    }, 0)

    return () => clearTimeout(timer)
  }, [loadBookings])

  // Manual refresh.
  const handleRefresh = () => {
    setLoading(true)
    setError('')
    loadBookings()
  }

  // Confirmed bookings.
  const confirmedBookings = bookings.filter(
    (booking) => booking.booking_status === 'CONFIRMED'
  )

  // Cancelled bookings.
  const cancelledBookings = bookings.filter(
    (booking) => booking.booking_status === 'CANCELLED'
  )

  return (
    <div className="min-h-screen bg-[#F5F8FC]">
      <Navbar />

      {/* Page heading */}
      <section className="bg-[#102A43] text-white">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-sky-300">
            Your travel dashboard
          </p>

          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            My trips
          </h1>

          <p className="mt-3 max-w-xl leading-relaxed text-slate-300">
            Manage your bookings and keep track of your travel plans
            in one place.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">

        {/* Summary cards */}
        <section className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {/* Total bookings */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total bookings
                </p>

                <p className="mt-2 text-3xl font-extrabold text-[#102A43]">
                  {bookings.length}
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Ticket size={24} />
              </div>
            </div>
          </div>

          {/* Confirmed bookings */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Confirmed bookings
                </p>

                <p className="mt-2 text-3xl font-extrabold text-[#102A43]">
                  {confirmedBookings.length}
                </p>
              </div>

              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <Plane size={24} />
              </div>
            </div>
          </div>

          {/* Cancelled bookings */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Cancelled bookings
                </p>

                <p className="mt-2 text-3xl font-extrabold text-[#102A43]">
                  {cancelledBookings.length}
                </p>
              </div>

              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <XCircle size={24} />
              </div>
            </div>
          </div>

        </section>

        {/* Booking list */}
        <section>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-[#102A43]">
                Your bookings
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View your booking and payment information.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
              />

              Refresh
            </button>
          </div>

          {/* Loading */}
          {loading && (
            <div className="grid gap-5">
              {[1, 2].map((item) => (
                <div
                  key={item}
                  className="h-72 animate-pulse rounded-2xl bg-slate-200"
                />
              ))}
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
              <AlertCircle
                className="mx-auto mb-3 text-red-500"
                size={32}
              />

              <p className="font-semibold text-red-700">
                {error}
              </p>

              <button
                type="button"
                onClick={handleRefresh}
                className="mt-4 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Try again
              </button>
            </div>
          )}

          {/* Booking cards */}
          {!loading && !error && bookings.length > 0 && (
            <div className="grid gap-5">
              {bookings.map((booking) => {
                const flightNumber =
                  booking.flight_number?.trim().toUpperCase()

                return (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    flightInfo={flightInfo[flightNumber]}
                    onCancelled={loadBookings}
                  />
                )
              })}
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && bookings.length === 0 && (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">

              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Ticket size={30} />
              </div>

              <h3 className="text-xl font-bold text-slate-800">
                No bookings yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-slate-500">
                You haven't booked any flights yet. Explore available
                flights and start planning your next journey.
              </p>

              <Link
                to="/flights"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                Explore flights
                <ArrowRight size={18} />
              </Link>

            </div>
          )}

        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
