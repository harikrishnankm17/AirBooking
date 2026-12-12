import { Minus, Plus } from 'lucide-react'

export default function PassengerSelector({
  seats,
  availableSeats,
  bookingLoading,
  increaseSeats,
  decreaseSeats,
}) {
  return (
    <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
      <h2 className="text-lg font-bold text-slate-900">
        Booking information
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Select how many seats you want to reserve.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-semibold text-slate-800">
            Passengers
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Maximum 6 seats per booking
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={decreaseSeats}
            disabled={seats <= 1 || bookingLoading}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Decrease seats"
          >
            <Minus size={17} />
          </button>

          <span className="w-6 text-center text-xl font-bold text-slate-900">
            {seats}
          </span>

          <button
            type="button"
            onClick={increaseSeats}
            disabled={
              seats >= 6 ||
              seats >= availableSeats ||
              bookingLoading
            }
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Increase seats"
          >
            <Plus size={17} />
          </button>
        </div>
      </div>
    </div>
  )
}
