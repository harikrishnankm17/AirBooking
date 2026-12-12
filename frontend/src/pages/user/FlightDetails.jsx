import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  AlertCircle,
  LoaderCircle,
  Clock,
  Radio,
} from 'lucide-react'

import Navbar from '../../components/common/Navbar'

import FlightRoute from '../../components/user/flights/FlightRoute'

import PassengerSelector from '../../components/user/bookings/PassengerSelector'
import BookingSummary from '../../components/user/bookings/BookingSummary'
import BookingConfirmation from '../../components/user/bookings/BookingConfirmation'

import { flightAPI, bookingAPI } from '../../services/api'

export default function FlightDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [flight, setFlight] = useState(null)
  const [seats, setSeats] = useState(1)

  const [loading, setLoading] = useState(true)
  const [bookingLoading, setBookingLoading] = useState(false)

  const [error, setError] = useState('')
  const [booking, setBooking] = useState(null)

  // Live flight status
  const [liveStatus, setLiveStatus] = useState(null)
  const [statusLoading, setStatusLoading] = useState(false)

  // Fetch flight details
  useEffect(() => {
    let cancelled = false

    const fetchFlight = async () => {
      try {
        const response = await flightAPI.getDetails(id)

        if (!cancelled) {
          setFlight(response.data)
          setError('')
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.detail ||
            'Unable to load flight details. Please try again.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchFlight()

    return () => {
      cancelled = true
    }
  }, [id])

  // Fetch live flight status after flight details load
  useEffect(() => {
    if (!flight?.flight_number) return

    let cancelled = false

    const fetchLiveStatus = async () => {
      try {
        setStatusLoading(true)

        const response = await flightAPI.getLiveStatus(
          flight.flight_number
        )

        if (!cancelled) {
          setLiveStatus(response.data)
        }
      } catch (err) {
        console.error(
          'Unable to fetch flight status:',
          err
        )

        if (!cancelled) {
          setLiveStatus(null)
        }
      } finally {
        if (!cancelled) {
          setStatusLoading(false)
        }
      }
    }

    fetchLiveStatus()

    return () => {
      cancelled = true
    }
  }, [flight?.flight_number])

  // Flight pricing and availability
  const availableSeats = Number(
    flight?.available_seats ?? 0
  )

  const price = Number(flight?.price ?? 0)

  const totalPrice = price * seats

  const isUnavailable =
    flight?.flight_status === 'CANCELLED' ||
    availableSeats < 1

  // Format date
  const formatDate = (dateTime) => {
    if (!dateTime) return 'Date unavailable'

    const date = new Date(dateTime)

    if (Number.isNaN(date.getTime())) {
      return 'Date unavailable'
    }

    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    })
  }

  // Format time
  const formatTime = (dateTime) => {
    if (!dateTime) return '--:--'

    const date = new Date(dateTime)

    if (Number.isNaN(date.getTime())) {
      return '--:--'
    }

    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    })
  }

  // Get flight status information
  const statusFlight = liveStatus?.flight

  const isLive = liveStatus?.is_live === true

  const flightStatus = statusFlight?.status ||
    statusFlight?.flight_status ||
    flight?.flight_status ||
    'UNKNOWN'

  const normalizedStatus = String(flightStatus).toLowerCase()

  const statusColors = {
    'en-route': 'bg-green-100 text-green-700',
    active: 'bg-green-100 text-green-700',
    landed: 'bg-green-100 text-green-700',
    scheduled: 'bg-blue-100 text-blue-700',
    delayed: 'bg-amber-100 text-amber-700',
    cancelled: 'bg-red-100 text-red-700',
    unknown: 'bg-slate-100 text-slate-600',
  }

  const statusClass =
    statusColors[normalizedStatus] ||
    'bg-slate-100 text-slate-600'

  const displayStatus = normalizedStatus === 'en-route'
    ? 'En Route'
    : normalizedStatus.charAt(0).toUpperCase() +
      normalizedStatus.slice(1)

  const estimatedArrival =
    statusFlight?.arr_estimated ||
    statusFlight?.estimated_arrival ||
    null

  const arrivalDelay =
    statusFlight?.arr_delayed ??
    statusFlight?.arrival_delay ??
    null

  // Compatibility object for FlightRoute
  const flightForDisplay = flight
    ? {
        ...flight,
        departure_city:
          flight.departure_city || flight.departure_airport,
        arrival_city:
          flight.arrival_city || flight.arrival_airport,
        departure_date: flight.departure_time,
      }
    : null

  // Book flight
  const handleBooking = async () => {
    if (!flight || bookingLoading) return

    if (
      seats < 1 ||
      seats > 6 ||
      seats > availableSeats
    ) {
      setError('Please select a valid number of seats.')
      return
    }

    if (isUnavailable) {
      setError('This flight is currently unavailable.')
      return
    }

    try {
      setBookingLoading(true)
      setError('')

      const response = await bookingAPI.create({
        flight: flight.id,
        seats_booked: seats,
      })

      const createdBooking =
        response.data.booking ?? response.data

      setBooking(createdBooking)

      // Refresh availability separately
      try {
        const updatedFlight = await flightAPI.getDetails(id)
        setFlight(updatedFlight.data)
      } catch (refreshError) {
        console.error(
          'Unable to refresh flight availability:',
          refreshError
        )
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        'Booking failed. Please try again.'
      )
    } finally {
      setBookingLoading(false)
    }
  }

  // Increase passenger count
  const increaseSeats = () => {
    setSeats((current) =>
      Math.min(current + 1, 6, availableSeats)
    )
  }

  // Decrease passenger count
  const decreaseSeats = () => {
    setSeats((current) =>
      Math.max(current - 1, 1)
    )
  }

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />

        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="text-center">
            <LoaderCircle
              className="mx-auto mb-3 animate-spin text-blue-600"
              size={38}
            />

            <p className="text-sm font-medium text-slate-500">
              Loading flight details...
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Flight loading error
  if (error && !flight) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />

        <div className="mx-auto max-w-3xl px-5 py-20 text-center">
          <AlertCircle
            className="mx-auto mb-4 text-red-500"
            size={42}
          />

          <h2 className="text-2xl font-bold text-slate-900">
            Unable to load flight
          </h2>

          <p className="mt-3 text-slate-500">
            {error}
          </p>

          <button
            type="button"
            onClick={() => navigate('/flights')}
            className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Back to flights
          </button>
        </div>
      </div>
    )
  }

  // Booking confirmation screen
  if (booking) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />

        <BookingConfirmation
          booking={booking}
          flight={flight}
          seats={seats}
          totalPrice={Number(
            booking.total_amount ??
            booking.total_price ??
            totalPrice
          )}
        />
      </div>
    )
  }

  // Main flight details page
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Back navigation */}
        <Link
          to="/flights"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to search results
        </Link>

        {/* Page heading */}
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
            Flight details
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Your journey starts here.
          </h1>

          <p className="mt-2 text-slate-500">
            Review your flight information and confirm your booking.
          </p>
        </div>

        {/* Booking error */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle
              className="mt-0.5 shrink-0"
              size={19}
            />

            <p>{error}</p>
          </div>
        )}

        {/* Main content */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">

          {/* Flight information and passenger selection */}
          <section className="space-y-6 lg:col-span-2">

            <FlightRoute
              flight={flightForDisplay}
              availableSeats={availableSeats}
              formatDate={formatDate}
              formatTime={formatTime}
            />

            {/* Live flight status */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Radio className="text-blue-600" size={20} />

                  <h2 className="text-lg font-bold text-slate-900">
                    Flight status
                  </h2>
                </div>

                {statusLoading ? (
                  <span className="flex items-center gap-2 text-sm text-slate-500">
                    <LoaderCircle
                      size={15}
                      className="animate-spin"
                    />
                    Checking status...
                  </span>
                ) : liveStatus ? (
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass}`}>
                    {displayStatus}
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                    Status unavailable
                  </span>
                )}
              </div>

              {statusLoading ? (
                <p className="mt-4 text-sm text-slate-500">
                  Fetching the latest available flight information.
                </p>
              ) : liveStatus ? (
                <>
                  <p className={`mt-3 text-xs font-bold ${
                    isLive ? 'text-green-700' : 'text-slate-500'
                  }`}>
                    ● {isLive ? 'LIVE · AIRLABS' : 'DATABASE STATUS'}
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">

                    {estimatedArrival && (
                      <div className="flex items-start gap-3">
                        <Clock
                          className="mt-1 text-blue-600"
                          size={19}
                        />

                        <div>
                          <p className="text-xs text-slate-500">
                            Estimated arrival
                          </p>

                          <p className="mt-1 font-semibold text-slate-900">
                            {formatDate(estimatedArrival)}
                          </p>

                          <p className="text-sm text-slate-600">
                            {formatTime(estimatedArrival)}
                          </p>
                        </div>
                      </div>
                    )}

                    {arrivalDelay !== null &&
                      Number(arrivalDelay) > 0 && (
                        <div className="flex items-start gap-3">
                          <Clock
                            className="mt-1 text-amber-600"
                            size={19}
                          />

                          <div>
                            <p className="text-xs text-slate-500">
                              Arrival delay
                            </p>

                            <p className="mt-1 font-semibold text-amber-700">
                              {arrivalDelay} minutes
                            </p>
                          </div>
                        </div>
                      )}

                    {statusFlight?.dep_terminal && (
                      <div>
                        <p className="text-xs text-slate-500">
                          Departure terminal
                        </p>

                        <p className="mt-1 font-semibold text-slate-900">
                          {statusFlight.dep_terminal}
                        </p>
                      </div>
                    )}

                    {statusFlight?.arr_terminal && (
                      <div>
                        <p className="text-xs text-slate-500">
                          Arrival terminal
                        </p>

                        <p className="mt-1 font-semibold text-slate-900">
                          {statusFlight.arr_terminal}
                        </p>
                      </div>
                    )}

                  </div>
                </>
              ) : (
                <p className="mt-3 text-sm text-slate-500">
                  Live flight information is currently unavailable.
                  You can still view the scheduled flight details above.
                </p>
              )}

            </div>

            <PassengerSelector
              seats={seats}
              availableSeats={availableSeats}
              bookingLoading={bookingLoading}
              increaseSeats={increaseSeats}
              decreaseSeats={decreaseSeats}
            />

          </section>

          {/* Booking summary */}
          <BookingSummary
            price={price}
            seats={seats}
            totalPrice={totalPrice}
            bookingLoading={bookingLoading}
            isUnavailable={isUnavailable}
            onBook={handleBooking}
          />

        </div>
      </main>
    </div>
  )
}
