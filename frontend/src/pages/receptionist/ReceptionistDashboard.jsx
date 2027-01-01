import WalkInBookingForm from './WalkInBookingForm'
import { useEffect, useState } from 'react'
import {
  Activity,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  LogOut,
  Ticket,
  Stethoscope,
} from 'lucide-react'

import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const ReceptionistDashboard = () => {
  const { user, logout } = useAuth()

  const [queue, setQueue] = useState([])
  const [appointmentId, setAppointmentId] = useState('')
  const [isEmergency, setIsEmergency] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const fetchQueue = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/queue/list/')
      setQueue(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load patient queue.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchQueue()
  }, [])

  const generateToken = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    try {
      const response = await api.post('/queue/generate/', {
        appointment: Number(appointmentId),
        is_emergency: isEmergency,
      })

      setMessage(
        `Token ${response.data.token_display} generated successfully!`
      )

      setAppointmentId('')
      setIsEmergency(false)

      await fetchQueue()

    } catch (err) {
      setError(
        err.response?.data?.appointment?.[0] ||
        err.response?.data?.detail ||
        'Unable to generate token. Check the appointment ID.'
      )
    }
  }

  const updateStatus = async (id) => {
    const newStatus = selectedStatus[id]

    if (!newStatus) return

    setError('')
    setMessage('')

    try {
      await api.patch(`/queue/${id}/status/`, {
        status: newStatus,
      })

      setMessage('Queue status updated successfully!')
      await fetchQueue()

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update queue status.'
      )
    }
  }

  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  const waiting = queue.filter(
    item => item.status === 'waiting'
  ).length

  const inProgress = queue.filter(
    item => item.status === 'in_progress'
  ).length

  const completed = queue.filter(
    item => item.status === 'completed'
  ).length

  const stats = [
    {
      title: 'Total Queue',
      value: queue.length,
      icon: Users,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      title: 'Waiting',
      value: waiting,
      icon: Clock,
      color: 'bg-orange-50 text-orange-700',
    },
    {
      title: 'In Progress',
      value: inProgress,
      icon: Stethoscope,
      color: 'bg-purple-50 text-purple-700',
    },
    {
      title: 'Completed',
      value: completed,
      icon: CheckCircle,
      color: 'bg-green-50 text-green-700',
    },
  ]

  return (
    <div className="min-h-screen bg-background">

      {/* Navbar */}
      <header className="bg-primary text-white px-6 py-5 flex justify-between items-center">

        <div className="flex items-center gap-3">
          <Activity size={30} />

          <div>
            <h1 className="text-xl font-bold">MediFlow</h1>
            <p className="text-xs text-blue-200">
              Receptionist Portal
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

        {/* Heading */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

          <div>
            <p className="text-secondary font-medium text-sm">
              RECEPTION WORKSPACE
            </p>

            <h2 className="text-3xl font-bold text-gray-800 mt-2">
              Welcome, {user?.first_name || user?.username}
            </h2>

            <p className="text-gray-500 mt-2">
              Manage patient tokens and clinic queue.
            </p>
          </div>

          <button
            onClick={fetchQueue}
            disabled={loading}
            className="flex items-center gap-2 bg-primary text-white px-4 py-3 rounded-xl hover:bg-secondary"
          >
            <RefreshCw size={17} />
            Refresh Queue
          </button>

        </div>
        {/* Patient Registration */}
        <WalkInBookingForm />

        {/* Messages */}
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-5 flex gap-2">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {message && (
          <div className="bg-green-50 text-green-700 p-4 rounded-xl mb-5">
            {message}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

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

        </div>

        {/* Generate Token */}
        <section className="mt-9 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">

          <div className="flex items-center gap-3 mb-5">
            <div className="bg-blue-50 text-blue-700 p-3 rounded-xl">
              <Ticket size={23} />
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-800">
                Generate Patient Token
              </h3>

              <p className="text-sm text-gray-500">
                Generate a queue token for an existing appointment.
              </p>
            </div>
          </div>

          <form
            onSubmit={generateToken}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >

            <input
              type="number"
              min="1"
              value={appointmentId}
              onChange={e => setAppointmentId(e.target.value)}
              placeholder="Enter Appointment ID"
              required
              className="border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-primary"
            />

            <label className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3">
              <input
                type="checkbox"
                checked={isEmergency}
                onChange={e => setIsEmergency(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm font-medium text-gray-700">
                Emergency Patient
              </span>
            </label>

            <button
              type="submit"
              className="bg-primary text-white rounded-xl px-5 py-3 font-semibold hover:bg-secondary"
            >
              Generate Token
            </button>

          </form>

        </section>

        {/* Patient Queue */}
        <section className="mt-9">

          <h3 className="text-xl font-bold text-gray-800 mb-5">
            Patient Queue Management
          </h3>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-gray-50 text-gray-500 text-sm">
                <tr>
                  <th className="p-4">Token</th>
                  <th className="p-4">Patient</th>
                  <th className="p-4">Doctor</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Update</th>
                </tr>
              </thead>

              <tbody>

                {queue.map(item => (

                  <tr key={item.id} className="border-t border-gray-100 text-sm">

                    <td className="p-4 font-bold text-primary">
                      {item.token_display}
                    </td>

                    <td className="p-4 font-medium">
                      {item.patient_name}
                    </td>

                    <td className="p-4">
                      {item.doctor_name}
                    </td>

                    <td className="p-4">
                      {item.is_emergency ? (
                        <span className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-xs">
                          Emergency
                        </span>
                      ) : (
                        <span className="text-gray-500">
                          Normal
                        </span>
                      )}
                    </td>

                    <td className="p-4">
                      {item.status.replace('_', ' ')}
                    </td>

                    <td className="p-4">
                      <div className="flex gap-2 min-w-48">

                        <select
                          value={selectedStatus[item.id] || item.status}
                          onChange={e =>
                            setSelectedStatus(prev => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          className="border border-gray-200 rounded-lg px-2 py-2 text-xs"
                        >
                          <option value="waiting">Waiting</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>

                        <button
                          onClick={() => updateStatus(item.id)}
                          disabled={
                            !selectedStatus[item.id] ||
                            selectedStatus[item.id] === item.status
                          }
                          className="bg-primary text-white px-3 py-2 rounded-lg text-xs disabled:opacity-40"
                        >
                          Update
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}

                {!loading && queue.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-gray-400">
                      No queue entries available.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

        </section>

        <p className="text-center text-xs text-gray-400 mt-10">
          MediFlow Clinic Management System
        </p>

      </main>

    </div>
  )
}

export default ReceptionistDashboard