
import PatientProfile from './PatientProfile'
import { useEffect, useState } from 'react'
import {
  Activity,
  CalendarDays,
  Clock,
  FileText,
  Bell,
  LogOut,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  BookOpen,
  Stethoscope,
  Users,
  XCircle,
} from 'lucide-react'

import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const PatientDashboard = () => {
  const { user, logout } = useAuth()

  // Dashboard States
  const [appointments, setAppointments] = useState([])
  const [history, setHistory] = useState([])
  const [notifications, setNotifications] = useState([])
  const [doctors, setDoctors] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // Appointment Booking States
  const [booking, setBooking] = useState({
    doctor: '',
    appointment_date: '',
    appointment_time: '',
    reason: '',
  })

  const [bookingLoading, setBookingLoading] = useState(false)

  // Fetch All Dashboard Data
  const fetchData = async () => {
    setLoading(true)
    setError('')

    const results = await Promise.allSettled([
      api.get('/appointments/my-appointments/'),
      api.get('/medical-records/my-history/'),
      api.get('/notifications/list/'),
      api.get('/doctors/available/'),
    ])

    const errors = []

    if (results[0].status === 'fulfilled') {
      setAppointments(results[0].value.data)
    } else {
      errors.push('Unable to load appointments.')
    }

    if (results[1].status === 'fulfilled') {
      setHistory(results[1].value.data)
    } else {
      errors.push('Unable to load medical history.')
    }

    if (results[2].status === 'fulfilled') {
      setNotifications(results[2].value.data)
    } else {
      errors.push('Unable to load notifications.')
    }

    if (results[3].status === 'fulfilled') {
      setDoctors(results[3].value.data)
    } else {
      errors.push('Unable to load available doctors.')
    }

    setError(errors.join(' '))
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Booking Form Change
  const handleBookingChange = (e) => {
    const { name, value } = e.target

    setBooking(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  // Book Appointment
  const handleBookAppointment = async (e) => {
    e.preventDefault()

    setError('')
    setMessage('')
    setBookingLoading(true)

    try {
      await api.post('/appointments/book/', {
        doctor: Number(booking.doctor),
        appointment_date: booking.appointment_date,
        appointment_time: booking.appointment_time,
        reason: booking.reason,
      })

      setMessage('Appointment booked successfully!')

      setBooking({
        doctor: '',
        appointment_date: '',
        appointment_time: '',
        reason: '',
      })

      await fetchData()

    } catch (err) {
      const data = err.response?.data

      if (data && typeof data === 'object') {
        const messages = Object.entries(data).flatMap(
          ([field, value]) => {
            const details = Array.isArray(value) ? value : [value]

            return details.map(
              item => `${field}: ${item}`
            )
          }
        )

        setError(messages.join(' | '))
      } else {
        setError('Unable to book appointment.')
      }

    } finally {
      setBookingLoading(false)
    }
  }

  // Logout
  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  // Cancel Appointment
  const cancelAppointment = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this appointment?'
    )

    if (!confirmed) return

    setError('')
    setMessage('')

    try {
      await api.patch(
        `/appointments/my-appointments/${id}/cancel/`
      )

      setMessage('Appointment cancelled successfully!')
      await fetchData()

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to cancel appointment.'
      )
    }
  }

  // Mark Notification as Read
  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read/`)
      await fetchData()

    } catch {
      setError('Unable to mark notification as read.')
    }
  }

  // Statistics
  const pending = appointments.filter(
    item => item.status === 'pending'
  ).length

  const completed = appointments.filter(
    item => item.status === 'completed'
  ).length

  const unread = notifications.filter(
    item => !item.is_read
  ).length

  const stats = [
    {
      title: 'Total Appointments',
      value: appointments.length,
      icon: CalendarDays,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      title: 'Pending Appointments',
      value: pending,
      icon: Clock,
      color: 'bg-orange-50 text-orange-700',
    },
    {
      title: 'Completed Appointments',
      value: completed,
      icon: CheckCircle,
      color: 'bg-green-50 text-green-700',
    },
    {
      title: 'Unread Notifications',
      value: unread,
      icon: Bell,
      color: 'bg-purple-50 text-purple-700',
    },
  ]

  const today = new Date(
    Date.now() - new Date().getTimezoneOffset() * 60000
  ).toISOString().slice(0, 10)

  return (
    <div className="min-h-screen bg-background">

      {/* Navbar */}
      <header className="bg-primary text-white px-6 py-5 flex justify-between items-center">

        <div className="flex items-center gap-3">
          <Activity size={30} />

          <div>
            <h1 className="text-xl font-bold">
              MediFlow
            </h1>
            <p className="text-xs text-blue-200">
              Patient Portal
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl hover:bg-white/20"
        >
          <LogOut size={17} />
          Logout
        </button>

      </header>

      <main className="max-w-7xl mx-auto p-5 md:p-8">

        {/* Welcome Section */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

          <div>
            <p className="text-secondary font-medium text-sm">
              PATIENT WORKSPACE
            </p>

            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mt-2">
              Welcome, {user?.first_name || user?.username}
            </h2>

            <p className="text-gray-500 mt-2">
              Manage your appointments and medical information.
            </p>
          </div>

          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 bg-primary text-white px-4 py-3 rounded-xl hover:bg-secondary disabled:opacity-60"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-5 flex gap-2">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {/* Success Message */}
        {message && (
          <div className="bg-green-50 text-green-700 p-4 rounded-xl mb-5">
            {message}
          </div>
        )}

        {/* Statistics Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

          {stats.map(item => {
            const Icon = item.icon

            return (
              <div
                key={item.title}
                className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
              >
                <div className="flex justify-between items-center">

                  <p className="text-sm text-gray-500">
                    {item.title}
                  </p>

                  <div className={`p-3 rounded-xl ${item.color}`}>
                    <Icon size={22} />
                  </div>

                </div>

                <h3 className="text-3xl font-bold text-gray-800 mt-4">
                  {loading ? '...' : item.value}
                </h3>

              </div>
            )
          })}

        </section>
        {/* Patient Profile */}
        <PatientProfile />

        {/* Available Doctors */}
        <section className="mt-10 w-full">

          <div className="flex items-center gap-2 mb-5">
            <Stethoscope className="text-primary" />

            <h3 className="text-xl font-bold text-gray-800">
              Available Doctors
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

            {doctors.map(doctor => (

              <div
                key={doctor.id}
                className={`bg-white p-6 rounded-2xl border shadow-sm ${
                  String(booking.doctor) === String(doctor.id)
                    ? 'border-primary ring-2 ring-primary/10'
                    : 'border-gray-100'
                }`}
              >

                <div className="flex justify-between items-start">

                  <div>
                    <h4 className="font-bold text-lg text-gray-800">
                      Dr. {doctor.first_name} {doctor.last_name}
                    </h4>

                    <p className="text-sm text-secondary mt-1">
                      {doctor.specialization}
                    </p>
                  </div>

                  <div className="bg-teal-50 text-teal-700 p-3 rounded-xl">
                    <Stethoscope size={23} />
                  </div>

                </div>

                <div className="mt-5 space-y-3 text-sm text-gray-600">

                  <p>
                    Qualification: {doctor.qualification}
                  </p>

                  <p>
                    Experience: {doctor.experience_years} Years
                  </p>

                  <p className="text-lg font-bold text-primary">
                    Consultation Fee: ₹{doctor.consultation_fee}
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() => setBooking(prev => ({
                    ...prev,
                    doctor: String(doctor.id),
                  }))}
                  className="mt-6 w-full bg-primary text-white py-3 rounded-xl hover:bg-secondary"
                >
                  {String(booking.doctor) === String(doctor.id)
                    ? 'Selected'
                    : 'Select Doctor'}
                </button>

              </div>

            ))}

            {!loading && doctors.length === 0 && (
              <div className="col-span-full bg-white p-8 rounded-xl text-center text-gray-400">
                No available doctors found.
              </div>
            )}

          </div>

        </section>

        {/* Book Appointment */}
        <section className="mt-9 w-full bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm">

          <h3 className="text-xl font-bold text-gray-800 mb-2">
            Book an Appointment
          </h3>

          <p className="text-sm text-gray-500 mb-6">
            Select your preferred doctor and appointment details.
          </p>

          <form
            onSubmit={handleBookAppointment}
            className="grid grid-cols-1 sm:grid-cols-2 gap-5"
          >

            {/* Doctor */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Select Doctor
              </label>

              <select
                name="doctor"
                value={booking.doctor}
                onChange={handleBookingChange}
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3"
              >

                <option value="">
                  Choose Doctor
                </option>

                {doctors.map(doctor => (
                  <option key={doctor.id} value={doctor.id}>
                    Dr. {doctor.first_name} {doctor.last_name} - {doctor.specialization}
                  </option>
                ))}

              </select>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Appointment Date
              </label>

              <input
                type="date"
                name="appointment_date"
                value={booking.appointment_date}
                min={today}
                onChange={handleBookingChange}
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3"
              />
            </div>

            {/* Time */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Appointment Time
              </label>

              <input
                type="time"
                name="appointment_time"
                value={booking.appointment_time}
                onChange={handleBookingChange}
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3"
              />
            </div>

            {/* Reason */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Reason for Appointment
              </label>

              <input
                type="text"
                name="reason"
                value={booking.reason}
                onChange={handleBookingChange}
                placeholder="Enter reason for appointment"
                className="w-full border border-gray-200 rounded-xl px-4 py-3"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={bookingLoading || doctors.length === 0}
              className="sm:col-span-2 bg-primary text-white py-3 rounded-xl font-semibold hover:bg-secondary disabled:opacity-50"
            >
              {bookingLoading
                ? 'Booking...'
                : 'Confirm Appointment'}
            </button>

          </form>

        </section>

        {/* My Appointments */}
        <section className="mt-10">

          <div className="flex items-center gap-2 mb-5">
            <CalendarDays className="text-primary" />

            <h3 className="text-xl font-bold text-gray-800">
              My Appointments
            </h3>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-gray-50 text-gray-500 text-sm">
                <tr>
                  <th className="p-4">Doctor</th>
                  <th className="p-4">Specialization</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Time</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>

                {appointments.map(item => (

                  <tr
                    key={item.id}
                    className="border-t border-gray-100 text-sm"
                  >

                    <td className="p-4 font-semibold">
                      Dr. {item.doctor_name}
                    </td>

                    <td className="p-4">
                      {item.specialization}
                    </td>

                    <td className="p-4">
                      {item.appointment_date}
                    </td>

                    <td className="p-4">
                      {item.appointment_time}
                    </td>

                    <td className="p-4">
                      <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs">
                        {item.status}
                      </span>
                    </td>

                    <td className="p-4">

                      {['pending', 'confirmed'].includes(item.status) ? (

                        <button
                          onClick={() => cancelAppointment(item.id)}
                          className="text-red-600 hover:text-red-800 text-xs font-semibold"
                        >
                          Cancel
                        </button>

                      ) : (

                        <span className="text-gray-400 text-xs">
                          No Action
                        </span>

                      )}

                    </td>

                  </tr>

                ))}

                {!loading && appointments.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="p-8 text-center text-gray-400"
                    >
                      No appointments found.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

        </section>

        {/* Medical History */}
        <section className="mt-10">

          <div className="flex items-center gap-2 mb-5">
            <FileText className="text-primary" />

            <h3 className="text-xl font-bold text-gray-800">
              My Medical History
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {history.map(record => (

              <div
                key={record.id}
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
              >

                <div className="flex items-center justify-between mb-4">
                  <span className="font-semibold text-gray-800">
                    Dr. {record.doctor_name}
                  </span>

                  <BookOpen className="text-teal-600" />
                </div>

                <p className="text-sm text-gray-500">
                  Symptoms
                </p>

                <p className="text-gray-800 mt-1 mb-4">
                  {record.symptoms}
                </p>

                <p className="text-sm text-gray-500">
                  Diagnosis
                </p>

                <p className="text-gray-800 mt-1 mb-4">
                  {record.diagnosis}
                </p>

                <p className="text-sm text-gray-500">
                  Prescription
                </p>

                <p className="text-gray-800 mt-1">
                  {record.prescription || 'Not available'}
                </p>

                <p className="text-xs text-secondary mt-5">
                  Follow-up: {record.follow_up_date || 'Not scheduled'}
                </p>

              </div>

            ))}

            {!loading && history.length === 0 && (
              <div className="bg-white rounded-2xl p-6 text-gray-400">
                No medical records available.
              </div>
            )}

          </div>

        </section>

        {/* Notifications */}
        <section className="mt-10">

          <div className="flex items-center gap-2 mb-5">
            <Bell className="text-primary" />

            <h3 className="text-xl font-bold text-gray-800">
              My Notifications
            </h3>
          </div>

          <div className="space-y-3">

            {notifications.map(item => (

              <div
                key={item.id}
                className={`bg-white p-5 rounded-xl border ${
                  item.is_read
                    ? 'border-gray-100'
                    : 'border-blue-200'
                } shadow-sm flex flex-wrap justify-between items-center gap-4`}
              >

                <div>
                  <h4 className="font-semibold text-gray-800">
                    {item.title}
                  </h4>

                  <p className="text-sm text-gray-500 mt-1">
                    {item.message}
                  </p>

                  <p className="text-xs text-gray-400 mt-2">
                    {item.created_at}
                  </p>
                </div>

                {!item.is_read && (
                  <button
                    onClick={() => markAsRead(item.id)}
                    className="text-primary text-sm font-semibold hover:underline"
                  >
                    Mark as Read
                  </button>
                )}

              </div>

            ))}

            {!loading && notifications.length === 0 && (
              <div className="bg-white rounded-xl p-6 text-gray-400">
                No notifications available.
              </div>
            )}

          </div>

        </section>

        {/* Footer */}
        <footer className="text-center text-xs text-gray-400 mt-10 pb-6">
          MediFlow Clinic Management System
        </footer>

      </main>

    </div>
  )
}

export default PatientDashboard
