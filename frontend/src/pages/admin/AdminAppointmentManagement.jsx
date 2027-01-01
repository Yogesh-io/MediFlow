
import { useEffect, useState } from 'react'
import {
  CalendarDays,
  Search,
  RefreshCw,
  Filter,
  AlertCircle,
} from 'lucide-react'

import api from '../../services/api'

const AdminAppointmentManagement = () => {
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [filters, setFilters] = useState({
    search: '',
    patient: '',
    doctor: '',
    status: '',
    date: '',
  })

  const fetchFilterOptions = async () => {
    const results = await Promise.allSettled([
      api.get('/patients/admin/list/'),
      api.get('/doctors/admin/list/'),
    ])

    if (results[0].status === 'fulfilled') {
      setPatients(results[0].value.data)
    }

    if (results[1].status === 'fulfilled') {
      setDoctors(results[1].value.data)
    }
  }

  const fetchAppointments = async (selectedFilters = filters) => {
    setLoading(true)
    setError('')

    try {
      const params = {}

      Object.entries(selectedFilters).forEach(([key, value]) => {
        if (value.trim()) {
          params[key] = value.trim()
        }
      })

      const response = await api.get(
        '/appointments/admin/list/',
        { params }
      )

      setAppointments(response.data)

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load appointments.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFilterOptions()
    fetchAppointments()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFilters(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSearch = (e) => {
    e.preventDefault()
    fetchAppointments()
  }

  const clearFilters = () => {
    const reset = {
      search: '',
      patient: '',
      doctor: '',
      status: '',
      date: '',
    }

    setFilters(reset)
    fetchAppointments(reset)
  }

  const statusStyle = (status) => {
    const styles = {
      pending: 'bg-orange-50 text-orange-700',
      confirmed: 'bg-blue-50 text-blue-700',
      completed: 'bg-green-50 text-green-700',
      cancelled: 'bg-red-50 text-red-700',
    }

    return styles[status] || 'bg-gray-50 text-gray-700'
  }

  return (
    <section className="mt-10">

      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <CalendarDays className="text-primary" />
            Appointment Management
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            View and filter all clinic appointments.
          </p>
        </div>

        <button
          onClick={() => fetchAppointments()}
          disabled={loading}
          className="flex items-center gap-2 bg-primary text-white px-4 py-3 rounded-xl hover:bg-secondary disabled:opacity-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      {/* Filters */}
      <form
        onSubmit={handleSearch}
        className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 mb-6"
      >

        <h3 className="font-semibold text-gray-800 flex items-center gap-2 mb-5">
          <Filter size={18} />
          Search & Filters
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

          <input
            name="search"
            value={filters.search}
            onChange={handleChange}
            placeholder="Search patient or doctor..."
            className="border border-gray-200 rounded-xl px-4 py-3"
          />

          <select
            name="patient"
            value={filters.patient}
            onChange={handleChange}
            className="border border-gray-200 rounded-xl px-4 py-3"
          >
            <option value="">All Patients</option>

            {patients.map(patient => (
              <option key={patient.id} value={patient.id}>
                {patient.first_name} {patient.last_name}
              </option>
            ))}
          </select>

          <select
            name="doctor"
            value={filters.doctor}
            onChange={handleChange}
            className="border border-gray-200 rounded-xl px-4 py-3"
          >
            <option value="">All Doctors</option>

            {doctors.map(doctor => (
              <option key={doctor.id} value={doctor.id}>
                Dr. {doctor.first_name} {doctor.last_name}
              </option>
            ))}
          </select>

          <select
            name="status"
            value={filters.status}
            onChange={handleChange}
            className="border border-gray-200 rounded-xl px-4 py-3"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <input
            type="date"
            name="date"
            value={filters.date}
            onChange={handleChange}
            className="border border-gray-200 rounded-xl px-4 py-3"
          />

          <div className="flex gap-2">

            <button
              type="submit"
              className="flex-1 flex items-center justify-center gap-2 bg-primary text-white rounded-xl px-4 py-3"
            >
              <Search size={17} />
              Search
            </button>

            <button
              type="button"
              onClick={clearFilters}
              className="border border-gray-200 rounded-xl px-4 py-3 text-gray-600"
            >
              Clear
            </button>

          </div>

        </div>
      </form>

      {/* Error */}
      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-5 flex gap-2">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">

        <div className="p-5 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-bold text-gray-800">
            Appointment Records
          </h3>

          <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
            {appointments.length} Records
          </span>
        </div>

        <table className="w-full text-left">

          <thead className="bg-gray-50 text-gray-500 text-sm">
            <tr>
              <th className="p-4">ID</th>
              <th className="p-4">Patient</th>
              <th className="p-4">Doctor</th>
              <th className="p-4">Specialization</th>
              <th className="p-4">Date</th>
              <th className="p-4">Time</th>
              <th className="p-4">Reason</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>

          <tbody>

            {appointments.map(item => (
              <tr
                key={item.id}
                className="border-t border-gray-100 text-sm hover:bg-gray-50"
              >

                <td className="p-4 font-semibold">
                  #{item.id}
                </td>

                <td className="p-4 font-medium">
                  {item.patient_name}
                </td>

                <td className="p-4">
                  Dr. {item.doctor_name}
                </td>

                <td className="p-4">
                  {item.specialization}
                </td>

                <td className="p-4 whitespace-nowrap">
                  {item.appointment_date}
                </td>

                <td className="p-4 whitespace-nowrap">
                  {item.appointment_time}
                </td>

                <td className="p-4">
                  {item.reason || 'Not provided'}
                </td>

                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyle(item.status)}`}>
                    {item.status}
                  </span>
                </td>

              </tr>
            ))}

            {!loading && appointments.length === 0 && (
              <tr>
                <td colSpan="8" className="p-8 text-center text-gray-400">
                  No appointments found.
                </td>
              </tr>
            )}

            {loading && (
              <tr>
                <td colSpan="8" className="p-8 text-center text-gray-400">
                  Loading appointments...
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </section>
  )
}

export default AdminAppointmentManagement
