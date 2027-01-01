import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  'http://127.0.0.1:8000/api'
).replace(/\/+$/, '')

function ActivateWalkIn() {

  const location = useLocation()

  const params = new URLSearchParams(location.search)

  const uid = params.get('uid')
  const token = params.get('token')

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {

    e.preventDefault()
    setError('')

    if (!uid || !token) {
      setError('Invalid activation link.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {

      const response = await fetch(
        `${API_BASE_URL}/auth/activate-walkin/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            uid,
            token,
            password,
            confirm_password: confirmPassword,
          }),
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {

        const errorMessage =
          data.password?.join(' ') ||
          data.confirm_password ||
          data.message ||
          data.detail ||
          'Account activation failed.'

        throw new Error(errorMessage)
      }

      setSuccess(true)
      setPassword('')
      setConfirmPassword('')

    } catch (err) {

      setError(
        err.message || 'Something went wrong. Please try again.'
      )

    } finally {

      setLoading(false)

    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">

      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">

        <div className="text-center mb-7">

          <h1 className="text-3xl font-bold text-primary">
            MediFlow
          </h1>

          <p className="text-gray-500 mt-2">
            Clinic Management System
          </p>

        </div>

        {success ? (

          <div className="text-center">

            <div className="text-green-600 text-5xl mb-4">
              ✓
            </div>

            <h2 className="text-2xl font-bold text-green-700">
              Account Activated!
            </h2>

            <p className="text-gray-600 mt-3">
              Your password has been successfully created.
              You can now login to your MediFlow account.
            </p>

            <Link
              to="/login"
              className="block w-full mt-6 bg-primary text-white py-3 rounded-lg font-semibold hover:opacity-90"
            >
              Go to Login
            </Link>

          </div>

        ) : (

          <>

            <h2 className="text-2xl font-bold text-gray-800 text-center">
              Set Your Password
            </h2>

            <p className="text-gray-500 text-center mt-2 mb-6">
              Activate your Walk-in Patient Account.
            </p>

            {!uid || !token ? (

              <div className="bg-red-100 text-red-700 p-4 rounded-lg text-center">
                Invalid activation link. Please contact the receptionist.
              </div>

            ) : (

              <form onSubmit={handleSubmit}>

                <div className="mb-4">

                  <label className="block text-gray-700 font-medium mb-2">
                    New Password
                  </label>

                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    minLength={8}
                    required
                    autoComplete="new-password"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                </div>

                <div className="mb-5">

                  <label className="block text-gray-700 font-medium mb-2">
                    Confirm Password
                  </label>

                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    minLength={8}
                    required
                    autoComplete="new-password"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                </div>

                {error && (
                  <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 text-sm">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:opacity-90 disabled:opacity-50"
                >
                  {loading ? 'Activating Account...' : 'Activate Account'}
                </button>

              </form>

            )}

            <p className="text-center text-gray-500 mt-6 text-sm">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-blue-600 font-semibold"
              >
                Login
              </Link>
            </p>

          </>

        )}

      </div>

    </div>
  )
}

export default ActivateWalkIn