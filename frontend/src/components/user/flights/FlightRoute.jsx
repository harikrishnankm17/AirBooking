import {
  Plane,
  CalendarDays,
  Armchair,
} from 'lucide-react'

export default function FlightRoute({
  flight,
  availableSeats,
  formatDate,
  formatTime,
}) {
  const status = flight?.flight_status || 'UNKNOWN'

  const statusStyles = {
    CANCELLED: 'bg-red-50 text-red-600',
    DELAYED: 'bg-amber-50 text-amber-700',
    SCHEDULED: 'bg-green-50 text-green-700',
    ON_TIME: 'bg-green-50 text-green-700',
    UNKNOWN: 'bg-slate-100 text-slate-600',
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
      {/* Airline header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Plane size={23} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              {flight?.airline || 'Airline'}
            </h2>

            <p className="text-sm text-slate-500">
              Flight {flight?.flight_number}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-xs font-bold ${
            statusStyles[status] || 'bg-slate-100 text-slate-600'
          }`}
        >
          {status.replaceAll('_', ' ')}
        </span>
      </div>

      {/* Route details */}
      <div className="p-5 sm:p-8">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
          <div>
            <p className="text-3xl font-bold text-slate-900 sm:text-4xl">
              {formatTime(flight?.departure_time)}
            </p>

            <p className="mt-2 text-lg font-bold text-slate-800">
              {flight?.departure_city}
            </p>

            <p className="mt-1 text-sm text-slate-400">
              {flight?.departure_airport || ''}
            </p>
          </div>

          <div className="flex min-w-16 flex-col items-center text-blue-500">
            <Plane size={22} />

            <div className="my-2 w-full border-t-2 border-dashed border-blue-200" />

            <span className="text-xs font-medium text-slate-400">
              Flight
            </span>
          </div>

          <div className="text-right">
            <p className="text-3xl font-bold text-slate-900 sm:text-4xl">
              {formatTime(flight?.arrival_time)}
            </p>

            <p className="mt-2 text-lg font-bold text-slate-800">
              {flight?.arrival_city}
            </p>

            <p className="mt-1 text-sm text-slate-400">
              {flight?.arrival_airport || ''}
            </p>
          </div>
        </div>

        {/* Additional information */}
        <div className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <CalendarDays className="text-blue-500" size={20} />

            <div>
              <p className="text-xs text-slate-400">
                Departure date
              </p>

              <p className="text-sm font-semibold text-slate-800">
                {formatDate(flight?.departure_date)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Armchair className="text-blue-500" size={20} />

            <div>
              <p className="text-xs text-slate-400">
                Available seats
              </p>

              <p className="text-sm font-semibold text-slate-800">
                {availableSeats}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
