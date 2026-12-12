
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import Navbar from '../../components/common/Navbar'
import SiteFooter from '../../components/common/SiteFooter'

import FlightSearchHero from '../../components/user/flights/FlightSearchHero'
import FlightSearchForm from '../../components/user/flights/FlightSearchForm'
import FlightResults from '../../components/user/flights/FlightResults'
import TrustSection from '../../components/user/flights/TrustSection'

import { flightAPI } from '../../services/api'

export default function FlightSearch() {
  const navigate = useNavigate()

  // Search form state
  const [formData, setFormData] = useState({
    departure: '',
    arrival: '',
    date: '',
    available_seats: '1',
  })

  // Flight results state
  const [flights, setFlights] = useState([])
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  // Today's date for the date picker
  const today = new Date().toLocaleDateString('en-CA')

  // Handle unauthorized API responses
  const handleUnauthorized = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    navigate('/login')
  }

  // Load flights for search and clear-filter actions
  const loadFlights = useCallback(async (params = {}) => {
    setError('')
    setSearching(true)

    try {
      const response = await flightAPI.search(params)
      const data = response.data

      setFlights(
        Array.isArray(data) ? data : data.results || []
      )
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized()
        return
      }

      setError('We could not load flights. Please try again.')
      setFlights([])
    } finally {
      setSearching(false)
      setLoading(false)
    }
  }, [navigate])

  // Initial flight loading
  // State updates happen after the API request completes.
  useEffect(() => {
    let cancelled = false

    const fetchFlights = async () => {
      try {
        const response = await flightAPI.search()
        const data = response.data

        if (!cancelled) {
          setFlights(
            Array.isArray(data) ? data : data.results || []
          )
          setError('')
        }
      } catch (err) {
        if (!cancelled) {
          if (err.response?.status === 401) {
            localStorage.removeItem('access_token')
            localStorage.removeItem('refresh_token')
            navigate('/login')
          } else {
            setError('We could not load flights. Please try again.')
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchFlights()

    return () => {
      cancelled = true
    }
  }, [navigate])

  // Handle search form changes
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Search flights
  const handleSearch = async (e) => {
    e.preventDefault()

    setSearched(true)

    const params = {}

    if (formData.departure.trim()) {
      params.departure = formData.departure.trim()
    }

    if (formData.arrival.trim()) {
      params.arrival = formData.arrival.trim()
    }

    if (formData.date) {
      params.date = formData.date
    }

    if (formData.available_seats) {
      params.available_seats = formData.available_seats
    }

    await loadFlights(params)
  }

  // Clear search filters
  const clearSearch = () => {
    setFormData({
      departure: '',
      arrival: '',
      date: '',
      available_seats: '1',
    })

    setSearched(false)
    loadFlights()
  }

  // Navigate to flight details
  const handleViewDetails = (id) => {
    navigate(`/flights/${id}`)
  }

  return (
    <div className="min-h-screen bg-[#F5F8FC]">
      <Navbar />

      {/* Hero section */}
      <FlightSearchHero />

      {/* Search form */}
      <FlightSearchForm
        formData={formData}
        handleChange={handleChange}
        handleSearch={handleSearch}
        clearSearch={clearSearch}
        today={today}
        searching={searching}
      />

      {/* Flight results */}
      <FlightResults
        flights={flights}
        loading={loading}
        error={error}
        searched={searched}
        onViewDetails={handleViewDetails}
        onClearSearch={clearSearch}
      />

      {/* Trust section */}
      <TrustSection />

      {/* Footer */}
      <SiteFooter />
    </div>
  )
}
