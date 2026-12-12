import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'

export default function BookingConfirmation({
  booking,
  flight,
  seats,
  totalPrice,
}) {
  const reference =
    booking.booking_reference || booking.id

  const amount = Number(
    booking.total_amount ?? totalPrice
  )

  return (
    <main className="mx-auto flex max-w-3xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full rounded-3xl border border-slate-100 bg-white p-6 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
          <CheckCircle2 className="text-green-600" size={44} />
        </div>

        <p className="mt-6 text-sm font-bold uppercase tracking-widest text-green-600">
          Booking confirmed
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          You're all set!
        </h1>

        <p className="mt-3 text-slate-500">
          Your booking has been successfully created.
        </p>

        <div className="mt-8 rounded-2xl bg-slate-50 p-5 text-left sm:p-6">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <span className="text-sm text-slate-500">
              Booking reference
            </span>

            <span className="break-all text-right font-bold text-slate-900">
              {reference}
            </span>
          </div>

          <div className="mt-4 space-y-4">
            <div className="flex justify-between gap-4">
              <span className="text-sm text-slate-500">
                Flight
              </span>

              <span className="text-right text-sm font-semibold text-slate-900">
                {flight?.flight_number}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-sm text-slate-500">
                Seats booked
              </span>

              <span className="text-sm font-semibold text-slate-900">
                {booking.seats_booked ?? seats}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-sm text-slate-500">
                Total amount
              </span>

              <span className="text-sm font-bold text-slate-900">
                ₹{amount.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-sm text-slate-500">
                Booking status
              </span>

              <span className="text-sm font-semibold text-green-600">
                {booking.booking_status || 'CONFIRMED'}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-sm text-slate-500">
                Payment status
              </span>

              <span className="text-sm font-semibold text-green-600">
                {booking.payment_status || 'PAID'}
              </span>
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Payment is simulated for this assignment.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/my-trips"
            className="flex-1 rounded-xl bg-blue-600 px-6 py-3.5 text-center font-semibold text-white transition hover:bg-blue-700"
          >
            View my bookings
          </Link>

          <Link
            to="/flights"
            className="flex-1 rounded-xl border border-slate-200 px-6 py-3.5 text-center font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Explore more flights
          </Link>
        </div>
      </div>
    </main>
  )
}
