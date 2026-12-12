import { useCallback, useEffect, useState } from 'react'
import { Plus, RefreshCw, Plane } from 'lucide-react'

import AdminNavbar from '../../../components/admin/AdminNavbar'
import SiteFooter from '../../../components/common/SiteFooter'
import AdminFlightTable from '../../../components/admin/flights/AdminFlightTable'
import FlightFormModal from '../../../components/admin/flights/FlightFormModal'

import { adminAPI } from '../../../services/api'

export default function FlightManagement() {
  const [flights, setFlights] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [processingId, setProcessingId] = useState(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [selectedFlight, setSelectedFlight] = useState(null)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // Initial flight loading
  useEffect(() => {
    let cancelled = false

    async function loadFlights() {
      try {
        const response = await adminAPI.getFlights()
        const data = response.data

        if (!cancelled) {
          setFlights(
            Array.isArray(data) ? data : data.results || []
          )
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.detail ||
            'Unable to load flights. Please try again.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadFlights()

    return () => {
      cancelled = true
    }
  }, [])

  // Refresh flight list
  const fetchFlights = useCallback(async () => {
    setRefreshing(true)
    setError('')

    try {
      const response = await adminAPI.getFlights()
      const data = response.data

      setFlights(
        Array.isArray(data) ? data : data.results || []
      )
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to refresh flights. Please try again.'
      )
    } finally {
      setRefreshing(false)
    }
  }, [])

  // Open create modal
  function openCreateModal() {
    setSelectedFlight(null)
    setModalOpen(true)
    setMessage('')
    setError('')
  }

  // Open edit modal
  function openEditModal(flight) {
    setSelectedFlight(flight)
    setModalOpen(true)
    setMessage('')
    setError('')
  }

  // Close modal
  function closeModal() {
    if (saving) return

    setModalOpen(false)
    setSelectedFlight(null)
  }

  // Create or update flight
  async function handleSaveFlight(payload) {
    setSaving(true)
    setError('')
    setMessage('')

    try {
      if (selectedFlight) {
        await adminAPI.updateFlight(selectedFlight.id, payload)
        setMessage('Flight updated successfully.')
      } else {
        await adminAPI.createFlight(payload)
        setMessage('Flight created successfully.')
      }

      setModalOpen(false)
      setSelectedFlight(null)

      await fetchFlights()
    } finally {
      setSaving(false)
    }
  }

  // Update flight status
  async function handleStatusChange(flightId, newStatus) {
    setProcessingId(flightId)
    setError('')
    setMessage('')

    try {
      await adminAPI.updateFlightStatus(flightId, newStatus)

      setFlights((previous) =>
        previous.map((flight) =>
          flight.id === flightId
            ? { ...flight, flight_status: newStatus }
            : flight
        )
      )

      setMessage('Flight status updated successfully.')
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.error ||
        'Unable to update flight status.'
      )

      await fetchFlights()
    } finally {
      setProcessingId(null)
    }
  }

  const scheduledFlights = flights.filter(
    (flight) => flight.flight_status === 'SCHEDULED'
  ).length

  return (
    <>
      <AdminNavbar />

      <main className="min-h-screen bg-gray-50 px-5 py-8 md:px-10">

        {/* Page Header */}
        <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">

          <div>
            <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
              Manage Flights
            </h1>

            <p className="mt-3 text-lg text-gray-500">
              View flights, monitor seat availability and manage flight status.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              onClick={fetchFlights}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              <RefreshCw
                size={20}
                className={refreshing ? 'animate-spin' : ''}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={21} />
              Add Flight
            </button>

          </div>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2">

          <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-7">

            <div>
              <p className="text-gray-500">
                Total flights
              </p>

              <p className="mt-3 text-4xl font-bold text-gray-900">
                {flights.length}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-4 text-blue-600">
              <Plane size={30} />
            </div>

          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-7">

            <p className="text-gray-500">
              Scheduled flights
            </p>

            <p className="mt-3 text-4xl font-bold text-gray-900">
              {scheduledFlights}
            </p>

          </div>

        </div>

        {/* Success Message */}
        {message && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">
            {message}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Flight Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          {loading ? (
            <div className="p-12 text-center text-gray-500">
              Loading flights...
            </div>
          ) : (
            <AdminFlightTable
              flights={flights}
              onEdit={openEditModal}
              onStatusChange={handleStatusChange}
              processingId={processingId}
            />
          )}

        </div>

      </main>

      <SiteFooter />

      {/* Add / Edit Modal */}
      <FlightFormModal
        key={`${modalOpen}-${selectedFlight?.id ?? 'new'}`}
        isOpen={modalOpen}
        onClose={closeModal}
        onSubmit={handleSaveFlight}
        flight={selectedFlight}
        saving={saving}
      />

    </>
  )
}
