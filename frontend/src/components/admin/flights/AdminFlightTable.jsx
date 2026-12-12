import { Pencil, RefreshCw } from 'lucide-react'
import FlightStatusBadge from './FlightStatusBadge'

export default function AdminFlightTable({
  flights,
  onEdit,
  onStatusChange,
  processingId,
}) {
  const formatDateTime = (value) => {
    if (!value) return '—'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return '—'

    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  }

  const statuses = [
    'SCHEDULED',
    'ON_TIME',
    'DELAYED',
    'CANCELLED',
  ]

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-275 text-left">
        <thead className="border-b border-slate-200 bg-slate-50">
          <tr className="text-xs uppercase tracking-wide text-slate-500">
            <th className="px-5 py-4">Flight</th>
            <th className="px-5 py-4">Route</th>
            <th className="px-5 py-4">Departure</th>
            <th className="px-5 py-4">Arrival</th>
            <th className="px-5 py-4">Price</th>
            <th className="px-5 py-4">Seats</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {flights.map((flight) => (
            <tr key={flight.id} className="hover:bg-slate-50">
              <td className="px-5 py-4">
                <p className="font-bold text-slate-900">
                  {flight.flight_number}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {flight.airline}
                </p>
              </td>

              <td className="px-5 py-4">
                <p className="font-medium text-slate-800">
                  {flight.departure_airport}
                </p>
                <p className="my-1 text-xs text-slate-400">to</p>
                <p className="font-medium text-slate-800">
                  {flight.arrival_airport}
                </p>
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {formatDateTime(flight.departure_time)}
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {formatDateTime(flight.arrival_time)}
              </td>

              <td className="px-5 py-4 font-semibold text-slate-800">
                ₹{Number(flight.price).toLocaleString('en-IN')}
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                <p>{flight.available_seats} available</p>
                <p className="text-xs text-slate-400">
                  of {flight.total_seats}
                </p>
              </td>

              <td className="px-5 py-4">
                <div className="space-y-2">
                  <FlightStatusBadge status={flight.flight_status} />

                  <select
                    value={flight.flight_status}
                    disabled={processingId === flight.id}
                    onChange={(e) =>
                      onStatusChange(flight.id, e.target.value)
                    }
                    className="block w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 disabled:opacity-50"
                    aria-label={`Change status for ${flight.flight_number}`}
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>
              </td>

              <td className="px-5 py-4">
                <button
                  onClick={() => onEdit(flight)}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                >
                  <Pencil size={15} />
                  Edit
                </button>

                {processingId === flight.id && (
                  <RefreshCw
                    size={15}
                    className="mt-2 animate-spin text-blue-600"
                  />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {flights.length === 0 && (
        <div className="py-12 text-center text-slate-500">
          No flights found.
        </div>
      )}
    </div>
  )
}
