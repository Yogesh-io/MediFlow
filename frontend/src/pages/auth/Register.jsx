import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  HeartPulse,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  CalendarDays,
  MapPin,
  ArrowRight,
} from 'lucide-react'

import { registerPatient } from '../../services/authService'

const Register = () => {

  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    phone: '',
    date_of_birth: '',
    gender: '',
    blood_group: '',
    address: '',
    emergency_contact: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const payload = { ...formData }

      if (!payload.date_of_birth) {
        delete payload.date_of_birth
      }

      if (!payload.gender) {
        delete payload.gender
      }

      const response = await registerPatient(payload)

      setSuccess('Registration successful! You can now login.')

      setTimeout(() => {
        navigate('/login', {
          state: {
            username: response.username,
          },
        })
      }, 1200)

    } catch (err) {

      const data = err.response?.data

      if (data && typeof data === 'object') {
        const messages = Object.entries(data).flatMap(
          ([field, value]) => {
            const details = Array.isArray(value) ? value : [value]
            return details.map(message => `${field}: ${message}`)
          }
        )

        setError(messages.join(' | '))
      } else {
        setError('Registration failed. Please try again.')
      }

    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10'

  const labelClass =
    'block text-sm font-semibold text-gray-700 mb-2'

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">

      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden">

        {/* Header */}
        <div className="bg-primary text-white p-7 sm:p-9">

          <div className="flex items-center gap-3">
            <div className="bg-white/15 p-3 rounded-xl">
              <HeartPulse size={30} />
            </div>

            <div>
              <h1 className="text-2xl font-bold">MediFlow</h1>
              <p className="text-blue-200 text-sm">
                Clinic Management System
              </p>
            </div>
          </div>

          <h2 className="text-3xl font-bold mt-8">
            Create Your Account
          </h2>

          <p className="text-blue-100 mt-2">
            Register as a patient and manage your healthcare online.
          </p>

        </div>

        {/* Form */}
        <div className="p-6 sm:p-9">

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 text-green-700 p-4 rounded-xl mb-6 text-sm">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-7">

            {/* Personal Information */}
            <section>

              <h3 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2">
                <UserRound size={20} className="text-primary" />
                Personal Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div>
                  <label className={labelClass}>First Name *</label>
                  <input
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    required
                    placeholder="Enter first name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Last Name *</label>
                  <input
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    required
                    placeholder="Enter last name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Date of Birth</label>
                  <input
                    type="date"
                    name="date_of_birth"
                    value={formData.date_of_birth}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Blood Group</label>
                  <select
                    name="blood_group"
                    value={formData.blood_group}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select Blood Group</option>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(group => (
                      <option key={group} value={group}>{group}</option>
                    ))}
                  </select>
                </div>

              </div>
            </section>

            {/* Contact Information */}
            <section>

              <h3 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2">
                <Phone size={20} className="text-primary" />
                Contact Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div>
                  <label className={labelClass}>Email Address *</label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="example@email.com"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    maxLength={15}
                    placeholder="Enter phone number"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Emergency Contact</label>
                  <input
                    type="tel"
                    name="emergency_contact"
                    value={formData.emergency_contact}
                    onChange={handleChange}
                    maxLength={15}
                    placeholder="Emergency contact number"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Address</label>
                  <div className="relative">
                    <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="City, State"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

              </div>
            </section>

            {/* Account Information */}
            <section>

              <h3 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2">
                <LockKeyhole size={20} className="text-primary" />
                Account Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div>
                  <label className={labelClass}>Username *</label>
                  <input
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    autoComplete="username"
                    placeholder="Choose username"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Password *</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    className={inputClass}
                  />
                </div>

              </div>
            </section>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-secondary transition disabled:opacity-60"
            >
              {loading ? 'Creating Account...' : 'Create Patient Account'}
              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          <div className="text-center mt-7 text-sm text-gray-500">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-primary font-semibold hover:underline"
            >
              Sign In
            </Link>
          </div>

        </div>
      </div>
    </div>
  )
}

export default Register