import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from 'lucide-react'

import { useAuth } from '../../context/useAuth'
import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'

export default function Login() {
  const navigate = useNavigate()
  const { login, loading } = useAuth()

  const [showPassword, setShowPassword] = useState(false)

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  })

  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })

    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const result = await login(formData)

    if (result.success) {
      if (result.user?.is_staff) {
        navigate('/admin', { replace: true })
      } else {
        navigate('/flights', { replace: true })
      }
    } else {
      setError(result.message)
    }
  }

  return (
    <AuthLayout
      image="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1400"
      eyebrow="Your journey starts here"
      heading="Explore the world, one flight at a time."
      description="Discover destinations, find great flights and make every journey memorable with AirBooking."
      footer={
        <p className="mt-8 text-center text-slate-500">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-blue-600 hover:text-blue-700"
          >
            Create account
          </Link>
        </p>
      }
    >
      <div className="mb-10">
        <p className="mb-3 text-sm font-semibold text-blue-600">
          WELCOME BACK
        </p>

        <h2 className="mb-3 text-4xl font-bold text-slate-900">
          Sign in
        </h2>

        <p className="text-slate-500">
          Enter your username or email and password to access your account.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <AuthInput
          label="Username or Email"
          name="username"
          value={formData.username}
          onChange={handleChange}
          placeholder="Enter your username or email"
          icon={User}
          autoComplete="username"
        />

        <AuthInput
          label="Password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your password"
          type={showPassword ? 'text' : 'password'}
          icon={Lock}
          autoComplete="current-password"
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-slate-400 transition hover:text-slate-700"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          }
        />

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Signing in...' : 'Sign in to your account'}
          {!loading && <ArrowRight size={19} />}
        </button>
      </form>
    </AuthLayout>
  )
}
