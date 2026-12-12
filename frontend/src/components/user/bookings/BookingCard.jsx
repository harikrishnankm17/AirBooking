import { useEffect, useState } from 'react'
import {
  Plane,
  CalendarDays,
  Users,
  Ticket,
  CreditCard,
  Clock,
  X,
  AlertTriangle,
  Loader2,
} from 'lucide-react'

import { bookingAPI } from '../../../services/api'

export default function BookingCard({ booking, flightInfo, onCancelled }) {
  const [showCancelConfirmation, setShowCancelConfirmation] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')
  const [currentTime, setCurrentTime] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentTime(Date.now())
    }, 0)

    return () => clearTimeout(timer)
  }, [])

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const formatDateTime = (date) => {
    if (!date) return 'Not available'

    return new Date(date).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const bookingStatus = booking.booking_status || 'UNKNOWN'
  const paymentStatus = booking.payment_status || 'UNKNOWN'

  const liveFlight = flightInfo?.flight || null
  const isLive = flightInfo?.source === 'AirLabs'

  // Use AirLabs information when available.
  // Otherwise, use the original booking/database information.
  const flightStatus =
    liveFlight?.status ||
    liveFlight?.flight_status ||
    booking.flight_status ||
    'UNKNOWN'

  const departureAirport =
    liveFlight?.dep_iata ||
    liveFlight?.departure_airport ||
    booking.departure_airport ||
    'Departure'

  const arrivalAirport =
    liveFlight?.arr_iata ||
    liveFlight?.arrival_airport ||
    booking.arrival_airport ||
    'Destination'

  const departureTime =
    liveFlight?.dep_estimated ||
    liveFlight?.dep_time ||
    liveFlight?.departure_time ||
    booking.departure_time

  const arrivalTime =
    liveFlight?.arr_estimated ||
    liveFlight?.arr_time ||
    liveFlight?.arrival_time ||
    booking.arrival_time

  const delay = Number(
    liveFlight?.arr_delayed ?? liveFlight?.delayed ?? 0
  )

  const normalizeStatus = (value) => {
    const normalized = String(value)
      .toLowerCase()
      .replaceAll('_', '-')

    const statusLabels = {
      'on-time': 'On Time',
      'en-route': 'En Route',
      active: 'Active',
      scheduled: 'Scheduled',
      delayed: 'Delayed',
      cancelled: 'Cancelled',
      canceled: 'Cancelled',
      landed: 'Landed',
      diverted: 'Diverted',
      boarding: 'Boarding',
      unknown: 'Unknown',
    }

    return statusLabels[normalized] || normalized
  }

  const getStatusStyle = (value) => {
    const normalized = String(value).toLowerCase()

    if (['cancelled', 'canceled'].includes(normalized)) {
      return 'bg-red-50 text-red-700'
    }

    if (['delayed'].includes(normalized)) {
      return 'bg-amber-50 text-amber-700'
    }

    if (
      ['on_time', 'on-time', 'active', 'en-route', 'landed'].includes(
        normalized
      )
    ) {
      return 'bg-green-50 text-green-700'
    }

    if (['scheduled', 'boarding'].includes(normalized)) {
      return 'bg-blue-50 text-blue-700'
    }

    return 'bg-slate-100 text-slate-600'
  }

  const bookingStyles = {
    CONFIRMED: 'bg-green-50 text-green-700',
    CANCELLED: 'bg-red-50 text-red-700',
    PENDING: 'bg-amber-50 text-amber-700',
  }

  const paymentStyles = {
    PAID: 'bg-green-50 text-green-700',
    PENDING: 'bg-amber-50 text-amber-700',
    FAILED: 'bg-red-50 text-red-700',
    REFUNDED: 'bg-purple-50 text-purple-700',
  }

  // Use the original booking departure time for cancellation eligibility.
  // The backend independently validates this rule.
  const departureTimestamp = booking.departure_time
    ? new Date(booking.departure_time).getTime()
    : NaN

  const canCancel =
    bookingStatus === 'CONFIRMED' &&
    Number.isFinite(departureTimestamp) &&
    currentTime !== null &&
    departureTimestamp > currentTime

  // Cancel booking
  const handleCancelBooking = async () => {
    try {
      setCancelling(true)
      setCancelError('')

      await bookingAPI.cancel(booking.id)

      setShowCancelConfirmation(false)

      if (onCancelled) {
        await onCancelled()
      }
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Unable to cancel this booking. Please try again.'

      setCancelError(
        typeof message === 'string'
          ? message
          : 'Unable to cancel this booking. Please try again.'
      )
    } finally {
      setCancelling(false)
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">

      {/* Booking header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
            <Ticket size={20} />
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Booking reference
            </p>

            <p className="break-all text-sm font-bold text-slate-800">
              {booking.booking_reference || `Booking #${booking.id}`}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-xs font-bold ${
            bookingStyles[bookingStatus] ||
            'bg-slate-100 text-slate-600'
          }`}
        >
          {bookingStatus.replaceAll('_', ' ')}
        </span>
      </div>

      {/* Flight information */}
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Flight
            </p>

            <h3 className="mt-1 text-xl font-bold text-[#102A43]">
              {liveFlight?.flight_iata ||
                booking.flight_number ||
                `Flight #${booking.flight}`}
            </h3>
          </div>

          <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
            <Plane size={18} />
            <span>
              {liveFlight?.airline_name || 'AirBooking'}
            </span>
          </div>
        </div>

        {/* Flight status and data source */}
        <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <Clock size={17} />
              Flight status
            </div>

            <span
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                flightStatus
              )}`}
            >
              {normalizeStatus(flightStatus)}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-[11px] font-bold tracking-wide ${
                isLive ? 'text-green-700' : 'text-slate-500'
              }`}
            >
              {isLive ? '● LIVE · AIRLABS' : '● DEMO · DATABASE'}
            </span>

            {isLive && delay > 0 && (
              <span className="text-xs font-semibold text-amber-700">
                Arrival delay: {delay} min
              </span>
            )}
          </div>
        </div>

        {/* Route */}
        <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div>
            <p className="text-lg font-bold text-slate-900">
              {departureAirport}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              From
            </p>
          </div>

          <div className="flex items-center gap-2 text-blue-500">
            <div className="w-6 border-t border-dashed border-blue-300 sm:w-12" />
            <Plane size={19} />
            <div className="w-6 border-t border-dashed border-blue-300 sm:w-12" />
          </div>

          <div className="text-right">
            <p className="text-lg font-bold text-slate-900">
              {arrivalAirport}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              To
            </p>
          </div>
        </div>

        {/* Booking and flight dates */}
        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">

          <div className="flex items-center gap-3">
            <CalendarDays size={19} className="text-blue-500" />

            <div>
              <p className="text-xs text-slate-400">
                Booked on
              </p>

              <p className="text-sm font-semibold text-slate-700">
                {formatDate(booking.created_at)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CalendarDays size={19} className="text-blue-500" />

            <div>
              <p className="text-xs text-slate-400">
                Departure
              </p>

              <p className="text-sm font-semibold text-slate-700">
                {formatDateTime(departureTime)}
              </p>
            </div>
          </div>

          {arrivalTime && (
            <div className="flex items-center gap-3">
              <CalendarDays size={19} className="text-blue-500" />

              <div>
                <p className="text-xs text-slate-400">
                  Estimated arrival
                </p>

                <p className="text-sm font-semibold text-slate-700">
                  {formatDateTime(arrivalTime)}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <Users size={19} className="text-blue-500" />

            <div>
              <p className="text-xs text-slate-400">
                Passengers
              </p>

              <p className="text-sm font-semibold text-slate-700">
                {booking.seats_booked}
              </p>
            </div>
          </div>
        </div>

        {/* Payment information */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 p-4">
          <div>
            <p className="text-xs text-slate-400">
              Total amount
            </p>

            <p className="mt-1 text-xl font-extrabold text-[#102A43]">
              ₹{Number(booking.total_amount || 0).toLocaleString('en-IN')}
            </p>
          </div>

          <div className="text-right">
            <div className="flex items-center justify-end gap-2">
              <CreditCard size={16} className="text-slate-400" />

              <span className="text-xs text-slate-400">
                Payment
              </span>
            </div>

            <span
              className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                paymentStyles[paymentStatus] ||
                'bg-slate-100 text-slate-600'
              }`}
            >
              {paymentStatus}
            </span>
          </div>
        </div>

        {/* Cancel booking */}
        {canCancel && (
          <div className="mt-5 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => {
                setCancelError('')
                setShowCancelConfirmation(true)
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <X size={17} />
              Cancel Booking
            </button>
          </div>
        )}

        {cancelError && !showCancelConfirmation && (
          <p className="mt-3 text-sm text-red-600">
            {cancelError}
          </p>
        )}
      </div>

      {/* Cancellation confirmation */}
      {showCancelConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-red-50 p-3 text-red-600">
                  <AlertTriangle size={23} />
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  Cancel booking?
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!cancelling) {
                    setShowCancelConfirmation(false)
                    setCancelError('')
                  }
                }}
                disabled={cancelling}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Close confirmation"
              >
                <X size={20} />
              </button>
            </div>

            <p className="mt-4 text-sm leading-6 text-slate-600">
              Are you sure you want to cancel this flight booking?
              This action cannot be undone.
            </p>

            <div className="mt-4 rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-400">
                Booking reference
              </p>

              <p className="mt-1 break-all text-sm font-bold text-slate-800">
                {booking.booking_reference || `Booking #${booking.id}`}
              </p>

              <p className="mt-3 text-xs text-slate-400">
                Flight
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-800">
                {booking.flight_number || `Flight #${booking.flight}`}
              </p>
            </div>

            {cancelError && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {cancelError}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowCancelConfirmation(false)
                  setCancelError('')
                }}
                disabled={cancelling}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Keep Booking
              </button>

              <button
                type="button"
                onClick={handleCancelBooking}
                disabled={cancelling}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancelling ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  'Yes, Cancel Booking'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  )
}
