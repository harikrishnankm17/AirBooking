
import { useEffect, useState } from 'react'
import AuthContext from './AuthContextData'
import { authAPI } from '../services/api'

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem('access_token'))
  )

  const [user, setUser] = useState(null)

  const [loading, setLoading] = useState(
    Boolean(localStorage.getItem('access_token'))
  )

  // Retrieve the logged-in user's profile when the app starts.
  useEffect(() => {
    let cancelled = false

    const fetchCurrentUser = async () => {
      const token = localStorage.getItem('access_token')

      if (!token) {
        setIsAuthenticated(false)
        setUser(null)
        setLoading(false)
        return
      }

      try {
        const response = await authAPI.getCurrentUser()

        if (!cancelled) {
          setUser(response.data)
          setIsAuthenticated(true)
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')

          setUser(null)
          setIsAuthenticated(false)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchCurrentUser()

    return () => {
      cancelled = true
    }
  }, [])

  // Login
  const login = async (credentials) => {
    setLoading(true)

    try {
      const response = await authAPI.login(credentials)

      localStorage.setItem('access_token', response.data.access)
      localStorage.setItem('refresh_token', response.data.refresh)

      // Fetch user profile after successful login.
      const profileResponse = await authAPI.getCurrentUser()

      setUser(profileResponse.data)
      setIsAuthenticated(true)

      return {
        success: true,
        user: profileResponse.data,
      }
    } catch (error) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')

      setUser(null)
      setIsAuthenticated(false)

      return {
        success: false,
        message:
          error.response?.data?.detail ||
          'Unable to log in. Please check your credentials.',
      }
    } finally {
      setLoading(false)
    }
  }

  // Registration
  const register = async (userData) => {
    setLoading(true)

    try {
      await authAPI.register(userData)

      return { success: true }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data
          ? JSON.stringify(error.response.data)
          : 'Registration failed. Please try again.',
      }
    } finally {
      setLoading(false)
    }
  }

  // Logout
  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')

    setUser(null)
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
