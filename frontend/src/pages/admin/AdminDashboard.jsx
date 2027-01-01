import AddDoctorForm from './AddDoctorForm'
import AdminAppointmentManagement from './AdminAppointmentManagement'
import { useEffect, useState } from 'react'
import {
  Users,
  Stethoscope,
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  LayoutDashboard,
  UserRound,
  CalendarCheck,
  Settings,
  LogOut,
  Activity,
  RefreshCw,
} from 'lucide-react'

import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const StatCard = ({ title, value, icon: Icon, color, description }) => (
  <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-gray-500 text-sm font-medium">{title}</p>
        <h3 className="text-3xl font-bold text-gray-800 mt-3">
          {value ?? 0}
        </h3>
        <p className="text-xs text-gray-400 mt-2">{description}</p>
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={23} />
      </div>
    </div>
  </div>
)

const AdminDashboard = () => {
  const { user, logout } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [managementError, setManagementError] = useState('')

  const fetchDashboard = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/analytics/dashboard/')
      setData(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load dashboard data. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }
  const fetchManagementData = async () => {
    setManagementError('')

    const results = await Promise.allSettled([
      api.get('/patients/admin/list/'),
      api.get('/doctors/admin/list/'),
    ])

    if (results[0].status === 'fulfilled') {
      setPatients(results[0].value.data)
    } else {
      setManagementError('Unable to load patient list.')
    }

    if (results[1].status === 'fulfilled') {
      setDoctors(results[1].value.data)
    } else {
      setManagementError(prev =>
        prev
          ? `${prev} Unable to load doctor list.`
          : 'Unable to load doctor list.'
      )
    }
  }

  useEffect(() => {
    fetchDashboard()
    fetchManagementData()
  }, [])

  const completeConsultation = async (appointmentId) => {
  const confirmed = window.confirm(
    'Are you sure the consultation is completed?'
  )

  if (!confirmed) return

  setActionError('')
  setActionMessage('')

  try {
    const response = await api.patch(
      `/appointments/doctor-appointments/${appointmentId}/complete/`
    )

    setActionMessage(response.data.message)

    await fetchData()

  } catch (err) {
    setActionError(
      err.response?.data?.message ||
      'Unable to complete consultation.'
    )
  }
}

  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  const stats = [
    {
      title: 'Total Patients',
      value: data?.total_patients,
      icon: Users,
      color: 'bg-blue-50 text-blue-700',
      description: 'Registered patients',
    },
    {
      title: 'Total Doctors',
      value: data?.total_doctors,
      icon: Stethoscope,
      color: 'bg-teal-50 text-teal-700',
      description: 'Available doctor profiles',
    },
    {
      title: 'Total Appointments',
      value: data?.total_appointments,
      icon: CalendarDays,
      color: 'bg-purple-50 text-purple-700',
      description: 'All appointments',
    },
    {
      title: "Today's Appointments",
      value: data?.today_appointments,
      icon: CalendarCheck,
      color: 'bg-orange-50 text-orange-700',
      description: "Appointments scheduled today",
    },
  ]

  const appointmentStats = [
    {
      title: 'Pending',
      value: data?.pending_appointments,
      icon: Clock,
      color: 'text-orange-600',
    },
    {
      title: 'Confirmed',
      value: data?.confirmed_appointments,
      icon: CalendarCheck,
      color: 'text-blue-600',
    },
    {
      title: 'Completed',
      value: data?.completed_appointments,
      icon: CheckCircle,
      color: 'text-green-600',
    },
    {
      title: 'Cancelled',
      value: data?.cancelled_appointments,
      icon: XCircle,
      color: 'text-red-600',
    },
  ]

  return (
    <div className="min-h-screen bg-background flex">

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-primary text-white flex-col fixed inset-y-0 left-0">
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="bg-white/15 p-2 rounded-xl">
              <Activity size={27} />
            </div>
            <div>
              <h1 className="text-xl font-bold">MediFlow</h1>
              <p className="text-xs text-blue-200">
                Clinic Management
              </p>
            </div>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          <div className="flex items-center gap-3 bg-white/15 rounded-xl px-4 py-3 font-medium">
            <LayoutDashboard size={19} />
            Dashboard
          </div>
          <div className="flex items-center gap-3 px-4 py-3 text-blue-100">
            <Users size={19} />
            Patients
          </div>
          <div className="flex items-center gap-3 px-4 py-3 text-blue-100">
            <Stethoscope size={19} />
            Doctors
          </div>
          <div className="flex items-center gap-3 px-4 py-3 text-blue-100">
            <CalendarDays size={19} />
            Appointments
          </div>
          <div className="flex items-center gap-3 px-4 py-3 text-blue-100">
            <Settings size={19} />
            Settings
          </div>
        </nav>

        <div className="mt-auto p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full hover:bg-white/10 rounded-xl"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64">

        {/* Navbar */}
        <header className="bg-white border-b border-gray-100 px-5 md:px-8 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              Admin Dashboard
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Welcome back! Here's your clinic overview.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="font-semibold text-sm text-gray-800">
                {user?.first_name || user?.username || 'Admin'}
              </p>
              <p className="text-xs text-gray-500">Administrator</p>
            </div>
            <div className="bg-primary text-white rounded-full h-10 w-10 flex items-center justify-center font-bold">
              {(user?.username || 'A')[0].toUpperCase()}
            </div>
          </div>
        </header>

        <div className="p-5 md:p-8">

          {/* Page Heading */}
          <div className="flex flex-wrap justify-between items-center gap-3 mb-7">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Overview
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Monitor your clinic's performance.
              </p>
            </div>

            <button
              onClick={fetchDashboard}
              disabled={loading}
              className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl text-sm hover:bg-secondary disabled:opacity-60"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6">
              {error}
            </div>
          )}

          {/* Loading */}
          {loading && !data && (
            <div className="bg-white rounded-xl p-8 text-center text-gray-500">
              Loading dashboard statistics...
            </div>
          )}

          {/* Statistics */}
          {data && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {stats.map((item) => (
                  <StatCard key={item.title} {...item} />
                ))}
              </div>

              {/* Appointment Statistics */}
              <section className="mt-8">
                <h2 className="text-lg font-bold text-gray-800 mb-4">
                  Appointment Statistics
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                  {appointmentStats.map((item) => {
                    const Icon = item.icon

                    return (
                      <div
                        key={item.title}
                        className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-gray-500">
                            {item.title}
                          </p>
                          <Icon size={21} className={item.color} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 mt-3">
                          {item.value ?? 0}
                        </h3>
                      </div>
                    )
                  })}
                </div>
              </section>

              {/* Queue Overview */}
              <section className="mt-8">
                <h2 className="text-lg font-bold text-gray-800 mb-4">
                  Today's Queue Overview
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="bg-white rounded-2xl p-5 border border-gray-100">
                    <p className="text-gray-500 text-sm">Waiting</p>
                    <h3 className="text-2xl font-bold mt-2 text-orange-600">
                      {data.queue_statistics?.waiting ?? 0}
                    </h3>
                  </div>

                  <div className="bg-white rounded-2xl p-5 border border-gray-100">
                    <p className="text-gray-500 text-sm">In Progress</p>
                    <h3 className="text-2xl font-bold mt-2 text-blue-600">
                      {data.queue_statistics?.in_progress ?? 0}
                    </h3>
                  </div>

                  <div className="bg-white rounded-2xl p-5 border border-gray-100">
                    <p className="text-gray-500 text-sm">Completed</p>
                    <h3 className="text-2xl font-bold mt-2 text-green-600">
                      {data.queue_statistics?.completed ?? 0}
                    </h3>
                  </div>
                </div>
              </section>
              {/* Patient Management */}
              <section className="mt-10">

                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      Patient Management
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Manage registered clinic patients.
                    </p>
                  </div>

                  <span className="bg-blue-50 text-blue-700 px-4 py-2 rounded-xl text-sm font-semibold">
                    {patients.length} Patients
                  </span>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">

                  <table className="w-full text-left">

                    <thead className="bg-gray-50 text-gray-500 text-sm">
                      <tr>
                        <th className="p-4">Patient ID</th>
                        <th className="p-4">Name</th>
                        <th className="p-4">Username</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Phone</th>
                        <th className="p-4">Blood Group</th>
                      </tr>
                    </thead>

                    <tbody>
                      {patients.map(patient => (
                        <tr key={patient.id} className="border-t border-gray-100 text-sm">

                          <td className="p-4">{patient.id}</td>

                          <td className="p-4 font-semibold">
                            {patient.first_name} {patient.last_name}
                          </td>

                          <td className="p-4">{patient.username}</td>

                          <td className="p-4">{patient.email}</td>

                          <td className="p-4">{patient.phone}</td>

                          <td className="p-4">
                            {patient.blood_group || 'Not provided'}
                          </td>

                        </tr>
                      ))}

                      {patients.length === 0 && (
                        <tr>
                          <td colSpan="6" className="p-6 text-center text-gray-400">
                            No patients found.
                          </td>
                        </tr>
                      )}

                    </tbody>
                  </table>

                </div>
              </section>


              {/* Doctor Management */}
              <section className="mt-10">

                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      Doctor Management
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      View registered doctors and their professional details.
                    </p>
                  </div>

                  <span className="bg-teal-50 text-teal-700 px-4 py-2 rounded-xl text-sm font-semibold">
                    {doctors.length} Doctors
                  </span>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">

                  <table className="w-full text-left">

                    <thead className="bg-gray-50 text-gray-500 text-sm">
                      <tr>
                        <th className="p-4">Doctor</th>
                        <th className="p-4">Specialization</th>
                        <th className="p-4">Qualification</th>
                        <th className="p-4">Experience</th>
                        <th className="p-4">Consultation Fee</th>
                        <th className="p-4">Availability</th>
                      </tr>
                    </thead>

                    <tbody>
                      {doctors.map(doctor => (
                        <tr key={doctor.id} className="border-t border-gray-100 text-sm">

                          <td className="p-4 font-semibold">
                            Dr. {doctor.first_name} {doctor.last_name}
                          </td>

                          <td className="p-4">{doctor.specialization}</td>

                          <td className="p-4">{doctor.qualification}</td>

                          <td className="p-4">
                            {doctor.experience_years} Years
                          </td>

                          <td className="p-4">
                            ₹{doctor.consultation_fee}
                          </td>

                          <td className="p-4">
                            <span className={`px-3 py-1 rounded-full text-xs ${doctor.is_available
                                ? 'bg-green-50 text-green-700'
                                : 'bg-red-50 text-red-700'
                              }`}>
                              {doctor.is_available ? 'Available' : 'Unavailable'}
                            </span>
                          </td>

                        </tr>
                      ))}

                      {doctors.length === 0 && (
                        <tr>
                          <td colSpan="6" className="p-6 text-center text-gray-400">
                            No doctors found.
                          </td>
                        </tr>
                      )}

                    </tbody>
                  </table>

                </div>
              </section>
              <AddDoctorForm onCreated={fetchManagementData} />
              <AdminAppointmentManagement />

              {managementError && (
                <div className="mt-5 bg-red-50 text-red-700 p-4 rounded-xl">
                  {managementError}
                </div>
              )}

              <p className="text-xs text-gray-400 mt-8 text-right">
                Dashboard Date: {data.dashboard_date}
              </p>
            </>
          )}

        </div>
      </main>
    </div>
  )
}

export default AdminDashboard