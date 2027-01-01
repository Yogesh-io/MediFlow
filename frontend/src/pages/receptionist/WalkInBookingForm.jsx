
import { useEffect, useState } from 'react'
import {
  UserPlus,
  CalendarDays,
  Clock,
  Stethoscope,
  CheckCircle,
  AlertCircle,
  Ticket,
  RefreshCw,
  Copy,
  ExternalLink,
} from 'lucide-react'

import api from '../../services/api'

const initialForm = {
  first_name: '',
  last_name: '',
  phone: '',
  email: '',
  date_of_birth: '',
  gender: '',
  blood_group: '',
  address: '',
  emergency_contact: '',
  doctor: '',
  appointment_date: '',
  appointment_time: '',
  reason: '',
}

const WalkInBookingForm = () => {
  const [formData, setFormData] = useState(initialForm)
  const [doctors, setDoctors] = useState([])
  const [loadingDoctors, setLoadingDoctors] = useState(true)
  const [bookingLoading, setBookingLoading] = useState(false)

  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [copied, setCopied] = useState(false)

  const today = new Date(
    Date.now() - new Date().getTimezoneOffset() * 60000
  ).toISOString().slice(0, 10)

  // Fetch Available Doctors
  const fetchDoctors = async () => {
    setLoadingDoctors(true)

    try {
      const response = await api.get('/doctors/available/')
      setDoctors(response.data)
    } catch {
      setError('Unable to load available doctors.')
    } finally {
      setLoadingDoctors(false)
    }
  }

  useEffect(() => {
    fetchDoctors()
  }, [])

  // Handle Form Changes
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }
  const handleCopyActivationLink = async () => {
    if (!result?.activation_link) return

    try {
      await navigator.clipboard.writeText(
        result.activation_link
      )

      setCopied(true)

    } catch {
      setError(
        'Unable to copy link. Please copy it manually.'
      )
    }
  }
  // Submit Walk-in Booking
  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setResult(null)
    setCopied(false)
    setBookingLoading(true)

    try {
      const payload = { ...formData }

      if (!payload.email) delete payload.email
      if (!payload.date_of_birth) delete payload.date_of_birth
      if (!payload.gender) delete payload.gender

      payload.doctor = Number(payload.doctor)

      const response = await api.post(
        '/appointments/walk-in-book/',
        payload
      )

      setResult(response.data)
      setFormData(initialForm)

    } catch (err) {
      const data = err.response?.data

      if (data && typeof data === 'object') {
        const messages = Object.entries(data).flatMap(
          ([field, value]) => {
            const details = Array.isArray(value) ? value : [value]
            return details.map(item => `${field}: ${item}`)
          }
        )

        setError(messages.join(' | '))
      } else {
        setError('Unable to complete walk-in booking.')
      }
    } finally {
      setBookingLoading(false)
    }
  }

  const inputClass =
    'w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10'

  const labelClass =
    'block text-sm font-semibold text-gray-700 mb-2'

  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
        <div className="flex items-center gap-3">
          <div className="bg-blue-50 text-primary p-3 rounded-xl">
            <UserPlus size={25} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-800">
              Walk-in Patient Registration
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Register a new patient or book for an existing patient.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchDoctors}
          disabled={loadingDoctors}
          className="flex items-center gap-2 text-primary border border-gray-200 px-4 py-2 rounded-xl hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh Doctors
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 flex gap-2">
          <AlertCircle size={19} className="shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Booking Success */}
      {result && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5 mb-7">

          <div className="flex items-center gap-2 text-green-700 font-bold text-lg">
            <CheckCircle size={23} />
            Walk-in Booking Successful!
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5 text-sm">

            <div>
              <p className="text-gray-500">Patient Name</p>
              <p className="font-semibold text-gray-800">
                {result.patient.name}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Patient Username</p>
              <p className="font-semibold text-gray-800">
                {result.patient.username}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Appointment ID</p>
              <p className="font-semibold text-gray-800">
                {result.appointment.id}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Doctor</p>
              <p className="font-semibold text-gray-800">
                Dr. {result.appointment.doctor_name}
              </p>
            </div>

          </div>

          {result.queue_token ? (
            <div className="mt-5 bg-white border border-green-200 rounded-xl p-4 flex items-center gap-4">
              <Ticket size={30} className="text-green-700" />
              <div>
                <p className="text-sm text-gray-500">Queue Token</p>
                <p className="text-2xl font-bold text-green-700">
                  {result.queue_token.token_display}
                </p>
                <p className="text-xs text-gray-500">
                  Status: {result.queue_token.status}
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-5 text-sm text-green-800">
              Future appointment booked. Queue token will be generated on the appointment date.
            </p>
          )}

          <p className="text-xs text-green-800 mt-4">
            {result.patient_created
              ? 'New patient account and profile created.'
              : 'Existing patient account successfully reused.'}
          </p>
          {/* Patient Account Activation */}

          {result.activation_link ? (

            <div className="mt-5 bg-blue-50 border border-blue-200 rounded-xl p-5">

              <div className="flex items-center gap-2 text-blue-800 font-bold">

                <CheckCircle size={20} />

                Patient Account Activation Ready

              </div>

              <p className="text-sm text-blue-700 mt-2">
                Share this secure activation link with the patient
                so they can create their password and activate
                their MediFlow account.
              </p>

              <div className="mt-4">

                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Activation Link
                </label>

                <input
                  type="text"
                  readOnly
                  value={result.activation_link}
                  onClick={(e) => e.target.select()}
                  className="w-full bg-white border border-blue-200 rounded-lg px-3 py-3 text-sm text-gray-700"
                />

              </div>

              <div className="flex flex-wrap gap-3 mt-4">

                <button
                  type="button"
                  onClick={handleCopyActivationLink}
                  className="flex items-center gap-2 bg-blue-700 text-white px-4 py-3 rounded-lg font-semibold hover:bg-blue-800"
                >

                  <Copy size={17} />

                  {copied ? 'Copied Successfully!' : 'Copy Activation Link'}

                </button>

                <a
                  href={result.activation_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-white border border-blue-300 text-blue-700 px-4 py-3 rounded-lg font-semibold hover:bg-blue-100"
                >

                  <ExternalLink size={17} />

                  Open Link

                </a>

              </div>

              <p className="text-xs text-blue-700 mt-4">
                Security Note: This is a one-time activation link.
                Share it securely with the intended patient.
              </p>

            </div>

          ) : (

            <div className="mt-5 bg-gray-50 border border-gray-200 rounded-xl p-4">

              <p className="text-sm text-gray-600">
                This patient account already has a usable password.
                No activation link is required.
              </p>

            </div>

          )}

        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">

        {/* Patient Details */}
        <div>
          <h3 className="font-bold text-gray-800 mb-5">
            1. Patient Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label className={labelClass}>First Name *</label>
              <input
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                required
                className={inputClass}
                placeholder="Enter first name"
              />
            </div>

            <div>
              <label className={labelClass}>Last Name *</label>
              <input
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                required
                className={inputClass}
                placeholder="Enter last name"
              />
            </div>

            <div>
              <label className={labelClass}>Mobile Number *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                maxLength={15}
                className={inputClass}
                placeholder="Enter registered or new mobile number"
              />
            </div>

            <div>
              <label className={labelClass}>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={inputClass}
                placeholder="Optional email address"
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
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Emergency Contact</label>
              <input
                type="tel"
                name="emergency_contact"
                value={formData.emergency_contact}
                onChange={handleChange}
                maxLength={15}
                className={inputClass}
                placeholder="Emergency contact"
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={2}
                className={inputClass}
                placeholder="Enter patient address"
              />
            </div>

          </div>

          <p className="text-xs text-gray-400 mt-3">
            Existing patients are matched using their mobile number and name. Verify the patient's identity before booking.
          </p>
        </div>

        {/* Appointment Details */}
        <div className="border-t border-gray-100 pt-7">

          <h3 className="font-bold text-gray-800 mb-5 flex items-center gap-2">
            <CalendarDays size={20} className="text-primary" />
            2. Appointment Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label className={labelClass}>Select Doctor *</label>

              <select
                name="doctor"
                value={formData.doctor}
                onChange={handleChange}
                required
                disabled={loadingDoctors}
                className={inputClass}
              >
                <option value="">
                  {loadingDoctors ? 'Loading doctors...' : 'Choose Doctor'}
                </option>

                {doctors.map(doctor => (
                  <option key={doctor.id} value={doctor.id}>
                    Dr. {doctor.first_name} {doctor.last_name} - {doctor.specialization}
                  </option>
                ))}
              </select>

              {!loadingDoctors && doctors.length === 0 && (
                <p className="text-xs text-red-500 mt-2">
                  No available doctors found.
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>Appointment Date *</label>
              <input
                type="date"
                name="appointment_date"
                min={today}
                value={formData.appointment_date}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Appointment Time *</label>
              <div className="relative">
                <Clock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="time"
                  name="appointment_time"
                  value={formData.appointment_time}
                  onChange={handleChange}
                  required
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Reason for Visit</label>
              <input
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                className={inputClass}
                placeholder="Reason for appointment"
              />
            </div>

          </div>
        </div>

        {/* Submit */}
        <div className="border-t border-gray-100 pt-6">

          <button
            type="submit"
            disabled={bookingLoading || loadingDoctors || doctors.length === 0}
            className="w-full bg-primary text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-secondary disabled:opacity-50"
          >
            <Stethoscope size={19} />
            {bookingLoading
              ? 'Registering & Booking...'
              : 'Register Patient & Book Appointment'}
          </button>

          <p className="text-xs text-gray-400 text-center mt-3">
            Patient account creation and appointment booking happen together.
          </p>

        </div>

      </form>
    </section>
  )
}

export default WalkInBookingForm
