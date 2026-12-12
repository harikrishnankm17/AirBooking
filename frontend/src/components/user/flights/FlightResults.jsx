import { Plane } from 'lucide-react'
import FlightCard from './FlightCard'

export default function FlightResults({
  flights,
  loading,
  error,
  searched,
  onViewDetails,
  onClearSearch,
}) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
      {/* Results heading */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-bold uppercase tracking-wider text-blue-600">
            Find your flight
          </p>

          <h2 className="text-3xl font-extrabold text-[#102A43]">
            {searched ? 'Search results' : 'Available flights'}
          </h2>

          <p className="mt-2 text-slate-500">
            {loading
              ? 'Loading available flights...'
              : `${flights.length} flight${flights.length === 1 ? '' : 's'} found`}
          </p>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700"
        >
          {error}
        </div>
      )}

      {/* Loading state */}
      {loading ? (
        <div className="grid gap-5">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-56 animate-pulse rounded-2xl bg-slate-200"
            />
          ))}
        </div>
      ) : !error && flights.length > 0 ? (
        /* Available flights */
        <div className="grid gap-5">
          {flights.map((flight) => (
            <FlightCard
              key={flight.id}
              flight={flight}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>
      ) : !error ? (
        /* Empty state */
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Plane size={30} />
          </div>

          <h3 className="text-xl font-bold text-slate-800">
            No flights found
          </h3>

          <p className="mx-auto mt-2 max-w-md text-slate-500">
            Try changing your departure, destination or travel
            date to find available flights.
          </p>

          <button
            type="button"
            onClick={onClearSearch}
            className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Show all flights
          </button>
        </div>
      ) : null}
    </section>
  )
}
