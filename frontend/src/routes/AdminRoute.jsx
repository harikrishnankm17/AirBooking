import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function AdminRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth()

  // Wait until the current user's profile is loaded.
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Checking admin access...</p>
      </div>
    )
  }

  // Redirect unauthenticated users to login.
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Only staff users can access admin pages.
  if (!user?.is_staff) {
    return <Navigate to="/flights" replace />
  }

  return children
}
