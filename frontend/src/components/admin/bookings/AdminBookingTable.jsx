function StatusBadge({ status }) {
  const styles = {
    PAID: 'bg-green-50 text-green-700',
    PENDING: 'bg-yellow-50 text-yellow-700',
    FAILED: 'bg-red-50 text-red-700',
    REFUNDED: 'bg-purple-50 text-purple-700',
    CONFIRMED: 'bg-green-50 text-green-700',
    CANCELLED: 'bg-red-50 text-red-700',
  }

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || 'bg-gray-100 text-gray-700'
      }`}
    >
      {status || 'UNKNOWN'}
    </span>
  )
}

function formatDate(value) {
  if (!value) return '—'

  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatAmount(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`
}

function MobileBookingCard({ booking }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

      {/* Booking reference */}
      <div className="mb-4 flex items-start justify-between gap-3">

        <div>
          <p className="text-xs font-medium uppercase text-gray-500">
            Booking
          </p>

          <p className="mt-1 text-lg font-bold text-gray-900">
            #{booking.id}
          </p>

          <p className="mt-1 break-all text-xs text-gray-500">
            {booking.booking_reference}
          </p>
        </div>

        <StatusBadge status={booking.booking_status} />

      </div>

      {/* Customer */}
      <div className="mb-4 border-t border-gray-100 pt-4">

        <p className="mb-1 text-xs font-medium uppercase text-gray-500">
          Customer
        </p>

        <p className="font-semibold text-gray-900">
          {booking.username}
        </p>

        <p className="break-all text-sm text-gray-500">
          {booking.customer_email}
        </p>

      </div>

      {/* Flight */}
      <div className="mb-4 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">

        <div>
          <p className="text-xs font-medium uppercase text-gray-500">
            Flight
          </p>

          <p className="mt-1 font-semibold text-gray-900">
            {booking.flight_number}
          </p>

          <p className="text-sm text-gray-500">
            {booking.airline}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase text-gray-500">
            Seats
          </p>

          <p className="mt-1 font-semibold text-gray-900">
            {booking.seats_booked}
          </p>
        </div>

      </div>

      {/* Route */}
      <div className="mb-4 border-t border-gray-100 pt-4">

        <p className="mb-2 text-xs font-medium uppercase text-gray-500">
          Route
        </p>

        <div className="flex items-center gap-3">

          <div>
            <p className="font-semibold text-gray-900">
              {booking.departure_airport}
            </p>
          </div>

          <span className="text-gray-400">→</span>

          <div>
            <p className="font-semibold text-gray-900">
              {booking.arrival_airport}
            </p>
          </div>

        </div>

        <p className="mt-2 text-sm text-gray-500">
          Departure: {formatDate(booking.departure_time)}
        </p>

      </div>

      {/* Amount and payment */}
      <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">

        <div>
          <p className="text-xs font-medium uppercase text-gray-500">
            Amount
          </p>

          <p className="mt-1 text-lg font-bold text-gray-900">
            {formatAmount(booking.total_amount)}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase text-gray-500">
            Payment
          </p>

          <div className="mt-2">
            <StatusBadge status={booking.payment_status} />
          </div>
        </div>

      </div>

      {/* Booking date */}
      <div className="mt-4 border-t border-gray-100 pt-4">

        <p className="text-xs font-medium uppercase text-gray-500">
          Booked On
        </p>

        <p className="mt-1 text-sm text-gray-600">
          {formatDate(booking.created_at)}
        </p>

      </div>

    </div>
  )
}

export default function AdminBookingTable({ bookings }) {
  if (bookings.length === 0) {
    return (
      <div className="p-12 text-center">

        <h3 className="text-lg font-semibold text-gray-700">
          No bookings found
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          There are no bookings matching your selected filters.
        </p>

      </div>
    )
  }

  return (
    <>
      {/* Mobile booking cards */}
      <div className="space-y-4 p-4 md:hidden">

        {bookings.map((booking) => (
          <MobileBookingCard
            key={booking.id}
            booking={booking}
          />
        ))}

      </div>

      {/* Desktop booking table */}
      <div className="hidden w-full md:block">

        <div className="w-full overflow-x-auto">

          <table className="w-full min-w-[1450px] table-auto text-left">

            <thead className="border-b border-gray-200 bg-gray-50">

              <tr className="text-sm font-semibold uppercase text-gray-500">

                <th className="w-[210px] px-5 py-5">
                  Booking
                </th>

                <th className="w-[220px] px-5 py-5">
                  Customer
                </th>

                <th className="w-[130px] px-5 py-5">
                  Flight
                </th>

                <th className="w-[150px] px-5 py-5">
                  Route
                </th>

                <th className="w-[180px] px-5 py-5">
                  Departure
                </th>

                <th className="w-[80px] px-5 py-5">
                  Seats
                </th>

                <th className="w-[130px] px-5 py-5">
                  Amount
                </th>

                <th className="w-[120px] px-5 py-5">
                  Payment
                </th>

                <th className="w-[150px] px-5 py-5">
                  Booking Status
                </th>

                <th className="w-[180px] px-5 py-5">
                  Booked On
                </th>

              </tr>

            </thead>

            <tbody className="divide-y divide-gray-100">

              {bookings.map((booking) => (
                <tr
                  key={booking.id}
                  className="transition hover:bg-gray-50"
                >

                  <td className="px-5 py-5">
                    <p className="font-semibold text-gray-900">
                      #{booking.id}
                    </p>

                    <p className="mt-1 break-all text-xs text-gray-500">
                      {booking.booking_reference}
                    </p>
                  </td>

                  <td className="px-5 py-5">
                    <p className="font-semibold text-gray-800">
                      {booking.username}
                    </p>

                    <p className="mt-1 break-all text-sm text-gray-500">
                      {booking.customer_email}
                    </p>
                  </td>

                  <td className="px-5 py-5">
                    <p className="font-semibold text-gray-900">
                      {booking.flight_number}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {booking.airline}
                    </p>
                  </td>

                  <td className="px-5 py-5">
                    <p className="font-medium text-gray-800">
                      {booking.departure_airport}
                    </p>

                    <p className="my-1 text-xs text-gray-400">
                      to
                    </p>

                    <p className="font-medium text-gray-800">
                      {booking.arrival_airport}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-5 py-5 text-sm text-gray-600">
                    {formatDate(booking.departure_time)}
                  </td>

                  <td className="px-5 py-5 font-medium text-gray-800">
                    {booking.seats_booked}
                  </td>

                  <td className="whitespace-nowrap px-5 py-5 font-semibold text-gray-900">
                    {formatAmount(booking.total_amount)}
                  </td>

                  <td className="px-5 py-5">
                    <StatusBadge status={booking.payment_status} />
                  </td>

                  <td className="px-5 py-5">
                    <StatusBadge status={booking.booking_status} />
                  </td>

                  <td className="px-5 py-5 text-sm text-gray-600">
                    {formatDate(booking.created_at)}
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>

      </div>
    </>
  )
}
