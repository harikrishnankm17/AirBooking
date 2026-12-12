import { useState } from 'react'
import { X } from 'lucide-react'

const initialForm = {
  flight_number: '',
  airline: '',
  departure_airport: '',
  arrival_airport: '',
  departure_time: '',
  arrival_time: '',
  price: '',
  total_seats: '',
  available_seats: '',
  flight_status: 'SCHEDULED',
}

function toLocalDateTime(value) {
  if (!value) return ''

  const date = new Date(value)
  const offset = date.getTimezoneOffset() * 60000

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16)
}

function getInitialForm(flight) {
  if (!flight) {
    return { ...initialForm }
  }

  return {
    flight_number: flight.flight_number || '',
    airline: flight.airline || '',
    departure_airport: flight.departure_airport || '',
    arrival_airport: flight.arrival_airport || '',
    departure_time: toLocalDateTime(flight.departure_time),
    arrival_time: toLocalDateTime(flight.arrival_time),
    price: flight.price ?? '',
    total_seats: flight.total_seats ?? '',
    available_seats: flight.available_seats ?? '',
    flight_status: flight.flight_status || 'SCHEDULED',
  }
}

export default function FlightFormModal({
  isOpen,
  onClose,
  onSubmit,
  flight,
  saving,
}) {
  const [formData, setFormData] = useState(() => getInitialForm(flight))
  const [error, setError] = useState('')

  const isEditing = Boolean(flight)

  const minDateTime = (() => {
    const now = new Date()
    const offset = now.getTimezoneOffset() * 60000

    return new Date(now.getTime() - offset)
      .toISOString()
      .slice(0, 16)
  })()

  if (!isOpen) return null

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previous) => {
      const updated = {
        ...previous,
        [name]: value,
      }

      if (name === 'total_seats' && !isEditing) {
        updated.available_seats = value
      }

      return updated
    })

    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const departureDate = new Date(formData.departure_time)
    const arrivalDate = new Date(formData.arrival_time)
    const now = new Date()

    // Departure must be in the future.
    if (departureDate <= now) {
      setError('Departure date and time must be in the future.')
      return
    }

    // Arrival must be after departure.
    if (arrivalDate <= departureDate) {
      setError('Arrival date and time must be after departure.')
      return
    }

    // Validate price.
    if (
      formData.price === '' ||
      Number(formData.price) < 0 ||
      !Number.isFinite(Number(formData.price))
    ) {
      setError('Please enter a valid ticket price.')
      return
    }

    // Validate seats.
    if (
      Number(formData.total_seats) <= 0 ||
      Number(formData.available_seats) < 0
    ) {
      setError('Please enter valid seat quantities.')
      return
    }

    if (
      Number(formData.available_seats) >
      Number(formData.total_seats)
    ) {
      setError('Available seats cannot exceed total seats.')
      return
    }

    const payload = {
      ...formData,
      price: Number(formData.price),
      total_seats: Number(formData.total_seats),
      available_seats: Number(formData.available_seats),
    }

    try {
      await onSubmit(payload)
    } catch (err) {
      const responseData = err.response?.data

      if (responseData && typeof responseData === 'object') {
        const firstError = Object.values(responseData).flat()[0]

        setError(String(firstError || 'Unable to save flight.'))
      } else {
        setError('Unable to save flight. Please try again.')
      }
    }
  }

  const inputClass =
    'w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  const labelClass =
    'mb-2 block text-sm font-medium text-gray-700'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl">

        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between border-b bg-white px-6 py-5">

          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {isEditing ? 'Edit Flight' : 'Add New Flight'}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter the flight information below.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
          >
            <X size={22} />
          </button>

        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 p-6"
        >

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            <div>
              <label className={labelClass}>
                Flight Number
              </label>

              <input
                className={inputClass}
                name="flight_number"
                value={formData.flight_number}
                onChange={handleChange}
                placeholder="e.g. AI305"
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Airline
              </label>

              <input
                className={inputClass}
                name="airline"
                value={formData.airline}
                onChange={handleChange}
                placeholder="e.g. Air India"
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Departure Airport
              </label>

              <input
                className={inputClass}
                name="departure_airport"
                value={formData.departure_airport}
                onChange={handleChange}
                placeholder="e.g. Kochi"
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Arrival Airport
              </label>

              <input
                className={inputClass}
                name="arrival_airport"
                value={formData.arrival_airport}
                onChange={handleChange}
                placeholder="e.g. Mumbai"
                required
              />
            </div>

            {/* Departure Date */}
            <div>
              <label className={labelClass}>
                Departure Date & Time
              </label>

              <input
                type="datetime-local"
                min={minDateTime}
                className={inputClass}
                name="departure_time"
                value={formData.departure_time}
                onChange={handleChange}
                required
              />
            </div>

            {/* Arrival Date */}
            <div>
              <label className={labelClass}>
                Arrival Date & Time
              </label>

              <input
                type="datetime-local"
                min={formData.departure_time || minDateTime}
                className={inputClass}
                name="arrival_time"
                value={formData.arrival_time}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Ticket Price (₹)
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                className={inputClass}
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="4500"
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Total Seats
              </label>

              <input
                type="number"
                min="1"
                className={inputClass}
                name="total_seats"
                value={formData.total_seats}
                onChange={handleChange}
                placeholder="180"
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Available Seats
              </label>

              <input
                type="number"
                min="0"
                max={formData.total_seats || undefined}
                className={inputClass}
                name="available_seats"
                value={formData.available_seats}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Flight Status
              </label>

              <select
                className={inputClass}
                name="flight_status"
                value={formData.flight_status}
                onChange={handleChange}
              >
                <option value="SCHEDULED">Scheduled</option>
                <option value="ON_TIME">On Time</option>
                <option value="DELAYED">Delayed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t pt-5">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Flight'}
            </button>

          </div>

        </form>

      </div>

    </div>
  )
}
