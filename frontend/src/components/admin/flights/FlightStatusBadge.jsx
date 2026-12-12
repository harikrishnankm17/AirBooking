const statusStyles = {
  SCHEDULED: 'bg-blue-50 text-blue-700',
  ON_TIME: 'bg-green-50 text-green-700',
  DELAYED: 'bg-amber-50 text-amber-700',
  CANCELLED: 'bg-red-50 text-red-700',
}

const statusLabels = {
  SCHEDULED: 'Scheduled',
  ON_TIME: 'On Time',
  DELAYED: 'Delayed',
  CANCELLED: 'Cancelled',
}

export default function FlightStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        statusStyles[status] || 'bg-slate-100 text-slate-600'
      }`}
    >
      {statusLabels[status] || status}
    </span>
  )
}
