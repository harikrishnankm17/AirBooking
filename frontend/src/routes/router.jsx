import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'

import FlightSearch from '../pages/user/FlightSearch'
import FlightDetails from '../pages/user/FlightDetails'
import MyTrips from '../pages/user/MyTrips'

import AdminDashboard from '../pages/admin/AdminDashboard'
import UserApprovals from '../pages/admin/UserApprovals'
import FlightManagement from '../pages/admin/flights/FlightManagement'

import ProtectedRoute from './ProtectedRoute'
import AdminRoute from './AdminRoute'
import BookingManagement from '../pages/admin/BookingManagement'

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Default route */}
        <Route
          path="/"
          element={<Navigate to="/flights" replace />}
        />

        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Normal user routes */}
        <Route
          path="/flights"
          element={
            <ProtectedRoute>
              <FlightSearch />
            </ProtectedRoute>
          }
        />

        <Route
          path="/flights/:id"
          element={
            <ProtectedRoute>
              <FlightDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-trips"
          element={
            <ProtectedRoute>
              <MyTrips />
            </ProtectedRoute>
          }
        />

        {/* Admin routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <UserApprovals />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/flights"
          element={
            <AdminRoute>
              <FlightManagement />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/bookings"
          element={
            <AdminRoute>
              <BookingManagement />
            </AdminRoute>
          }
        />

        {/* Fallback route */}
        <Route
          path="*"
          element={<Navigate to="/flights" replace />}
        />

      </Routes>
    </BrowserRouter>
  )
}
