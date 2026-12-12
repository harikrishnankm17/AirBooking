import {
  Search,
  MapPin,
  CalendarDays,
  Users,
  Plane,
} from 'lucide-react'

export default function FlightSearchForm({
  formData,
  handleChange,
  handleSearch,
  clearSearch,
  today,
  searching,
}) {
  return (
    <section className="relative z-10 mx-auto -mt-24 max-w-7xl px-5 lg:px-8">
      <div className="rounded-3xl bg-white p-6 shadow-2xl shadow-slate-900/10 sm:p-8">

        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
              Flight booking
            </p>

            <h2 className="mt-1 text-2xl font-extrabold text-[#102A43]">
              Where would you like to go?
            </h2>
          </div>

          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <Plane size={25} />
          </div>
        </div>

        <form onSubmit={handleSearch}>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">

            {/* Departure */}
            <div>
              <label
                htmlFor="departure"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                From
              </label>

              <div className="relative">
                <MapPin
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500"
                  size={19}
                />

                <input
                  id="departure"
                  name="departure"
                  value={formData.departure}
                  onChange={handleChange}
                  placeholder="Departure airport"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Arrival */}
            <div>
              <label
                htmlFor="arrival"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                To
              </label>

              <div className="relative">
                <Plane
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500"
                  size={19}
                />

                <input
                  id="arrival"
                  name="arrival"
                  value={formData.arrival}
                  onChange={handleChange}
                  placeholder="Destination airport"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Date */}
            <div>
              <label
                htmlFor="date"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Departure date
              </label>

              <div className="relative">
                <CalendarDays
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500"
                  size={19}
                />

                <input
                  id="date"
                  type="date"
                  name="date"
                  min={today}
                  value={formData.date}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Passengers */}
            <div>
              <label
                htmlFor="available_seats"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Passengers / Seats
              </label>

              <div className="relative">
                <Users
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500"
                  size={19}
                />

                <select
                  id="available_seats"
                  name="available_seats"
                  value={formData.available_seats}
                  onChange={handleChange}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                >
                  {[1, 2, 3, 4, 5, 6].map((count) => (
                    <option key={count} value={count}>
                      {count} {count === 1 ? 'Passenger' : 'Passengers'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={clearSearch}
              className="rounded-xl px-5 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-100"
            >
              Clear filters
            </button>

            <button
              type="submit"
              disabled={searching}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-3.5 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60"
            >
              <Search size={19} />
              {searching ? 'Searching...' : 'Search flights'}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
