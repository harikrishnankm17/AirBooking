import { CalendarCheck, IndianRupee, CreditCard, Armchair } from 'lucide-react'

export default function BookingStatistics({ bookings }) {
  const totalBookings = bookings.length

  const totalRevenue = bookings
    .filter((booking) => booking.payment_status === 'PAID')
    .reduce(
      (total, booking) => total + Number(booking.total_amount || 0),
      0
    )

  const paidBookings = bookings.filter(
    (booking) => booking.payment_status === 'PAID'
  ).length

  const totalSeats = bookings.reduce(
    (total, booking) => total + Number(booking.seats_booked || 0),
    0
  )

  const statistics = [
    {
      title: 'Total Bookings',
      value: totalBookings,
      icon: CalendarCheck,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Paid Revenue',
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      icon: IndianRupee,
      color: 'bg-green-50 text-green-600',
    },
    {
      title: 'Paid Bookings',
      value: paidBookings,
      icon: CreditCard,
      color: 'bg-purple-50 text-purple-600',
    },
    {
      title: 'Seats Booked',
      value: totalSeats,
      icon: Armchair,
      color: 'bg-orange-50 text-orange-600',
    },
  ]

  return (
    <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

      {statistics.map((item) => {
        const Icon = item.icon

        return (
          <div
            key={item.title}
            className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <div>
              <p className="text-sm text-gray-500">
                {item.title}
              </p>

              <p className="mt-3 text-2xl font-bold text-gray-900">
                {item.value}
              </p>
            </div>

            <div className={`rounded-xl p-4 ${item.color}`}>
              <Icon size={25} />
            </div>
          </div>
        )
      })}

    </div>
  )
}
