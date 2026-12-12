import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react'

import { useAuth } from '../../context/useAuth'
import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'

export default function Register() {
  const { register, loading } = useAuth()

  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const [formData, setFormData] = useState({
    username: '',
    first_name: '',
    last_name: '',
    email: '',
    password: '',
  })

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

    const email = formData.email.trim()
    const password = formData.password

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(email)) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (!/[A-Z]/.test(password)) {
      setError('Password must contain at least one uppercase letter.')
      return
    }

    if (!/[a-z]/.test(password)) {
      setError('Password must contain at least one lowercase letter.')
      return
    }

    if (!/[0-9]/.test(password)) {
      setError('Password must contain at least one number.')
      return
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
      setError('Password must contain at least one special character.')
      return
    }

    const result = await register({
      ...formData,
      email,
    })

    if (result.success) {
      setSuccess(true)
    } else {
      setError(result.message)
    }
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
        <div className="w-full max-w-md rounded-3xl bg-white p-10 text-center shadow-xl">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
            <ShieldCheck size={34} className="text-emerald-600" />
          </div>

          <h2 className="mb-3 text-3xl font-bold text-slate-900">
            Registration successful!
          </h2>

          <p className="mb-7 leading-relaxed text-slate-500">
            Your account has been submitted for admin approval. You can sign
            in once your account has been approved.
          </p>

          <Link
            to="/login"
            className="block w-full rounded-xl bg-blue-600 py-4 font-semibold text-white transition hover:bg-blue-700"
          >
            Go to sign in
          </Link>
        </div>
      </div>
    )
  }

  return (
    <AuthLayout
      image="https://images.unsplash.com/photo-1474302770737-173ee21bab63?w=1400"
      eyebrow="Start your journey"
      heading="New adventures are just a booking away."
      description="Create your account and discover a simpler way to plan your next journey."
      footer={
        <p className="mt-7 text-center text-slate-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-blue-600 hover:text-blue-700"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <div className="mb-8">
        <p className="mb-3 text-sm font-semibold text-blue-600">
          CREATE YOUR ACCOUNT
        </p>

        <h2 className="mb-3 text-4xl font-bold text-slate-900">
          Join AirBooking
        </h2>

        <p className="text-slate-500">
          Enter your details to get started.
        </p>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <AuthInput
            label="First name"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
            placeholder="First name"
            autoComplete="given-name"
          />

          <AuthInput
            label="Last name"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
            placeholder="Last name"
            autoComplete="family-name"
          />
        </div>

        <AuthInput
          label="Username"
          name="username"
          value={formData.username}
          onChange={handleChange}
          placeholder="Choose a username"
          icon={User}
          autoComplete="username"
        />

        <AuthInput
          label="Email address"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="you@example.com"
          type="email"
          icon={Mail}
          autoComplete="email"
        />

        <AuthInput
          label="Password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Create a strong password"
          type={showPassword ? 'text' : 'password'}
          icon={Lock}
          autoComplete="new-password"
          minLength={8}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-slate-400 transition hover:text-slate-700"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          }
        />

        <div className="rounded-xl bg-slate-50 p-3 text-xs leading-6 text-slate-500">
          **Password requirements**
          <p>• At least 8 characters</p>
          <p>• One uppercase and one lowercase letter</p>
          <p>• One number</p>
          <p>• One special character (such as @, #, or !)</p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Creating account...' : 'Create account'}
          {!loading && <ArrowRight size={19} />}
        </button>
      </form>
    </AuthLayout>
  )
}
