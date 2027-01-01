import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  Eye,
  EyeOff,
  LockKeyhole,
  UserRound,
  HeartPulse,
  ShieldCheck,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'

const Login = () => {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const profile = await login(username, password)

      switch (profile.role) {
        case 'admin':
          navigate('/admin/dashboard')
          break
        case 'doctor':
          navigate('/doctor/dashboard')
          break
        case 'receptionist':
          navigate('/receptionist/dashboard')
          break
        case 'patient':
          navigate('/patient/dashboard')
          break
        default:
          navigate('/')
      }
    } catch (err) {
      const errorMessage = err.response?.data?.detail

      setError(
        errorMessage || 'Invalid username or password. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">

      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden grid md:grid-cols-2">

        {/* Left Panel */}
        <div className="hidden md:flex flex-col justify-between bg-primary text-white p-12">

          <div>
            <div className="flex items-center gap-3">
              <div className="bg-white/15 p-3 rounded-xl">
                <HeartPulse size={30} />
              </div>

              <div>
                <h1 className="text-2xl font-bold">MediFlow</h1>
                <p className="text-blue-100 text-sm">
                  Clinic Management System
                </p>
              </div>
            </div>

            <h2 className="text-4xl font-bold leading-tight mt-20">
              Smart Clinic.
              <br />
              Better Care.
              <br />
              Faster Operations.
            </h2>

            <p className="text-blue-100 mt-6 leading-7">
              Manage appointments, patients, doctors and clinic operations
              through one intelligent platform.
            </p>
          </div>

          <div className="flex items-center gap-3 text-sm text-blue-100">
            <ShieldCheck size={20} />
            Secure Healthcare Management
          </div>

        </div>

        {/* Right Panel */}
        <div className="p-8 sm:p-12 flex flex-col justify-center">

          <div className="md:hidden flex items-center gap-2 mb-10 text-primary">
            <HeartPulse size={30} />
            <h1 className="text-2xl font-bold">MediFlow</h1>
          </div>

          <div className="mb-8">
            <p className="text-secondary font-semibold text-sm">
              WELCOME BACK
            </p>

            <h2 className="text-3xl font-bold text-gray-800 mt-2">
              Sign In
            </h2>

            <p className="text-gray-500 mt-2">
              Enter your credentials to access your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Username */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Username
              </label>

              <div className="relative">
                <UserRound
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  required
                  autoComplete="username"
                  className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full pl-12 pr-12 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-secondary transition disabled:opacity-60"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
            <p className="text-center text-sm text-gray-500 pt-3">
              Don't have an account?{' '}
              <a
                href="/register"
                className="text-primary font-semibold hover:underline"
              >
                Create Account
              </a>
            </p>

          </form>

          <div className="mt-8 text-center text-gray-400 text-xs">
            © 2026 MediFlow. All rights reserved.
          </div>

        </div>
      </div>
    </div>
  )
}

export default Login