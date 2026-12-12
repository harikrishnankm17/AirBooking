import {
  ArrowRight,
  Plane,
  Armchair,
} from 'lucide-react'

export default function FlightCard({ flight, onViewDetails }) {
  const departure = new Date(flight.departure_time)
  const arrival = new Date(flight.arrival_time)

  const formatTime = (date) =>
    date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })

  const formatDate = (date) =>
    date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })

  const durationMinutes = Math.max(
    0,
    Math.round((arrival - departure) / 60000)
  )

  const duration = `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`

  const statusStyles = {
    ON_TIME: 'bg-emerald-50 text-emerald-700',
    DELAYED: 'bg-amber-50 text-amber-700',
    CANCELLED: 'bg-red-50 text-red-700',
    SCHEDULED: 'bg-blue-50 text-blue-700',
  }

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl sm:p-6">

      {/* Airline information */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <Plane size={22} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              {flight.airline}
            </h3>
            <p className="text-xs text-slate-500">
              {flight.flight_number}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-xs font-bold ${
            statusStyles[flight.flight_status] ||
            'bg-slate-100 text-slate-600'
          }`}
        >
          {flight.flight_status?.replace('_', ' ')}
        </span>
      </div>

      {/* Flight timing */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-6">
        <div>
          <p className="text-2xl font-extrabold text-slate-900">
            {formatTime(departure)}
          </p>
          <p className="mt-1 font-bold text-slate-700">
            {flight.departure_airport}
          </p>
          <p className="text-xs text-slate-400">
            {formatDate(departure)}
          </p>
        </div>

        <div className="flex min-w-20 flex-col items-center gap-2 text-slate-400">
          <span className="text-xs font-medium">{duration}</span>

          <div className="flex w-full items-center">
            <div className="h-px flex-1 bg-slate-300" />
            <Plane size={17} className="mx-2 rotate-90 text-blue-500" />
            <div className="h-px flex-1 bg-slate-300" />
          </div>

          <span className="text-xs">Direct flight</span>
        </div>

        <div className="text-right">
          <p className="text-2xl font-extrabold text-slate-900">
            {formatTime(arrival)}
          </p>
          <p className="mt-1 font-bold text-slate-700">
            {flight.arrival_airport}
          </p>
          <p className="text-xs text-slate-400">
            {formatDate(arrival)}
          </p>
        </div>
      </div>

      {/* Price and availability */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
        <div>
          <p className="text-xs text-slate-400">Starting from</p>
          <p className="text-2xl font-extrabold text-[#102A43]">
            ₹{Number(flight.price).toLocaleString('en-IN')}
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-sm text-slate-500">
          <Armchair size={17} />
          {flight.available_seats} seats left
        </div>

        <button
          onClick={() => onViewDetails(flight.id)}
          disabled={
            flight.available_seats < 1 ||
            flight.flight_status === 'CANCELLED'
          }
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          View flight <ArrowRight size={16} />
        </button>
      </div>
    </article>
  )
}
