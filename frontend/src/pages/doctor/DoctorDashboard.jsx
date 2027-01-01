
import { useEffect, useState } from 'react'
import {
  Activity,
  CalendarDays,
  Clock,
  CheckCircle,
  Users,
  FileText,
  LogOut,
  RefreshCw,
  Stethoscope,
  AlertCircle,
  Sparkles,
  Ticket,
  XCircle,
  ClipboardList,
} from 'lucide-react'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

// Convert current local date to YYYY-MM-DD
const getLocalDate = () => {
  const date = new Date()
  const offset = date.getTimezoneOffset()

  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10)
}

// Format API errors
const getErrorMessage = (err, fallback) => {
  const data = err.response?.data

  if (data && typeof data === 'object') {
    return Object.entries(data)
      .flatMap(([field, value]) => {
        const details = Array.isArray(value) ? value : [value]
        return details.map(item =>
          `${field}: ${typeof item === 'string' ? item : JSON.stringify(item)}`
        )
      })
      .join(' | ')
  }

  return data?.detail || fallback
}

const DoctorDashboard = () => {
  const { user, logout } = useAuth()

  // Dashboard Data
  const [appointments, setAppointments] = useState([])
  const [queue, setQueue] = useState([])
  const [records, setRecords] = useState([])

  const [loading, setLoading] = useState(true)
  const [errors, setErrors] = useState([])

  // Consultation Completion
  const [actionMessage, setActionMessage] = useState('')
  const [actionError, setActionError] = useState('')
  const [completingId, setCompletingId] = useState(null)

  // Medical Record Form
  const initialRecordForm = {
    appointment: '',
    symptoms: '',
    diagnosis: '',
    doctor_notes: '',
    prescription: '',
    treatment_plan: '',
    follow_up_date: '',
  }

  const [recordForm, setRecordForm] = useState(initialRecordForm)
  const [savingRecord, setSavingRecord] = useState(false)
  const [recordMessage, setRecordMessage] = useState('')
  const [recordError, setRecordError] = useState('')

  // AI Assistant
  const [clinicalNotes, setClinicalNotes] = useState('')
  const [summary, setSummary] = useState('')
  const [confirmDeidentified, setConfirmDeidentified] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [aiError, setAiError] = useState('')

  const today = getLocalDate()

  // Fetch Dashboard Data
  const fetchData = async () => {
    setLoading(true)
    setErrors([])

    const results = await Promise.allSettled([
      api.get('/appointments/doctor-appointments/'),
      api.get('/queue/list/'),
      api.get('/medical-records/my-records/'),
    ])

    const newErrors = []

    if (results[0].status === 'fulfilled') {
      setAppointments(results[0].value.data)
    } else {
      newErrors.push('Unable to load appointments.')
    }

    if (results[1].status === 'fulfilled') {
      setQueue(results[1].value.data)
    } else {
      newErrors.push('Unable to load patient queue.')
    }

    if (results[2].status === 'fulfilled') {
      setRecords(results[2].value.data)
    } else {
      newErrors.push('Unable to load medical records.')
    }

    setErrors(newErrors)
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Complete Consultation
  const completeConsultation = async (appointmentId) => {
    const confirmed = window.confirm(
      'Are you sure the consultation has been completed?'
    )

    if (!confirmed) return

    setActionError('')
    setActionMessage('')
    setCompletingId(appointmentId)

    try {
      const response = await api.patch(
        `/appointments/doctor-appointments/${appointmentId}/complete/`
      )

      setActionMessage(response.data.message)

      await fetchData()

    } catch (err) {
      setActionError(
        getErrorMessage(
          err,
          'Unable to complete consultation.'
        )
      )
    } finally {
      setCompletingId(null)
    }
  }

  // Medical Record Form Change
  const handleRecordChange = (e) => {
    const { name, value } = e.target

    setRecordForm(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  // Create Medical Record
  const handleCreateMedicalRecord = async (e) => {
    e.preventDefault()

    setRecordError('')
    setRecordMessage('')
    setSavingRecord(true)

    try {
      const payload = {
        ...recordForm,
        appointment: Number(recordForm.appointment),
      }

      if (!payload.follow_up_date) {
        delete payload.follow_up_date
      }

      await api.post(
        '/medical-records/create/',
        payload
      )

      setRecordMessage(
        'Medical record created successfully!'
      )

      setRecordForm(initialRecordForm)

      await fetchData()

    } catch (err) {
      setRecordError(
        getErrorMessage(
          err,
          'Unable to create medical record.'
        )
      )
    } finally {
      setSavingRecord(false)
    }
  }

  // AI Summary
  const generateSummary = async (e) => {
    e.preventDefault()

    setAiError('')
    setSummary('')
    setGenerating(true)

    try {
      const response = await api.post('/ai/summarize/', {
        notes: clinicalNotes,
        confirm_deidentified: confirmDeidentified,
      })

      if (!response.data.summary) {
        throw new Error('Empty AI response.')
      }

      setSummary(response.data.summary)

    } catch (err) {
      setAiError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        err.message ||
        'Unable to generate AI summary.'
      )
    } finally {
      setGenerating(false)
    }
  }

  // Logout
  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  // Appointment Statistics
  const pending = appointments.filter(
    item => item.status === 'pending'
  ).length

  const completed = appointments.filter(
    item => item.status === 'completed'
  ).length

  // Queue Statistics
  const waiting = queue.filter(
    item => item.status === 'waiting'
  ).length

  const inProgress = queue.filter(
    item => item.status === 'in_progress'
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
      title: 'Waiting Patients',
      value: waiting,
      icon: Users,
      color: 'bg-purple-50 text-purple-700',
    },
    {
      title: 'Medical Records',
      value: records.length,
      icon: FileText,
      color: 'bg-teal-50 text-teal-700',
    },
  ]

  // Only completed appointments without existing records
  const eligibleAppointments = appointments.filter(appointment => (
    appointment.status === 'completed' &&
    !records.some(
      record =>
        Number(record.appointment_id) === Number(appointment.id)
    )
  ))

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
              Doctor Portal
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">

          <div className="hidden sm:block text-right">
            <p className="font-semibold text-sm">
              Dr. {user?.last_name || user?.username}
            </p>
            <p className="text-xs text-blue-200">
              Doctor
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl hover:bg-white/20"
          >
            <LogOut size={17} />
            Logout
          </button>

        </div>

      </header>

      <main className="max-w-7xl mx-auto p-5 md:p-8">

        {/* Welcome Section */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

          <div>
            <p className="text-secondary font-medium text-sm">
              DOCTOR WORKSPACE
            </p>

            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mt-2">
              Welcome, Dr. {user?.last_name || user?.username}
            </h2>

            <p className="text-gray-500 mt-2">
              Manage appointments, patients and medical records.
            </p>
          </div>

          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 bg-primary text-white px-4 py-3 rounded-xl hover:bg-secondary disabled:opacity-60"
          >
            <RefreshCw size={17} />
            Refresh Dashboard
          </button>

        </div>

        {/* Loading / API Errors */}
        {loading && (
          <div className="bg-white p-5 rounded-xl text-gray-500 mb-5">
            Loading dashboard data...
          </div>
        )}

        {errors.map((error, index) => (
          <div
            key={index}
            className="bg-red-50 text-red-700 p-4 rounded-xl mb-3 flex gap-2"
          >
            <AlertCircle size={19} />
            {error}
          </div>
        ))}

        {/* Consultation Messages */}
        {actionMessage && (
          <div className="bg-green-50 text-green-700 p-4 rounded-xl mb-5 flex gap-2">
            <CheckCircle size={19} />
            {actionMessage}
          </div>
        )}

        {actionError && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-5 flex gap-2">
            <AlertCircle size={19} />
            {actionError}
          </div>
        )}

        {/* Statistics */}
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

        {/* My Appointments */}
        <section className="mt-9">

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
                  <th className="p-4">Patient</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Time</th>
                  <th className="p-4">Reason</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>

                {appointments.map(item => {

                  const isFuture = item.appointment_date > today

                  const canComplete = (
                    ['pending', 'confirmed'].includes(item.status) &&
                    !isFuture
                  )

                  return (
                    <tr
                      key={item.id}
                      className="border-t border-gray-100 text-sm"
                    >

                      <td className="p-4 font-semibold">
                        {item.patient_name}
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
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          item.status === 'completed'
                            ? 'bg-green-50 text-green-700'
                            : item.status === 'cancelled'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-orange-50 text-orange-700'
                        }`}>
                          {item.status}
                        </span>
                      </td>

                      <td className="p-4">

                        {canComplete ? (

                          <button
                            onClick={() => completeConsultation(item.id)}
                            disabled={completingId === item.id}
                            className="bg-green-600 text-white px-3 py-2 rounded-lg text-xs font-semibold hover:bg-green-700 disabled:opacity-50 whitespace-nowrap"
                          >
                            {completingId === item.id
                              ? 'Completing...'
                              : 'Complete'}
                          </button>

                        ) : isFuture && ['pending', 'confirmed'].includes(item.status) ? (

                          <span className="text-gray-400 text-xs">
                            Upcoming
                          </span>

                        ) : (

                          <span className="text-gray-400 text-xs">
                            No Action
                          </span>

                        )}

                      </td>

                    </tr>
                  )
                })}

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

        {/* Create Medical Record */}
        <section className="mt-9 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">

          <div className="flex items-center gap-3 mb-6">

            <div className="bg-teal-50 text-teal-700 p-3 rounded-xl">
              <FileText size={24} />
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-800">
                Create Medical Record
              </h3>

              <p className="text-sm text-gray-500">
                Create records for completed consultations.
              </p>
            </div>

          </div>

          {recordError && (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-5">
              {recordError}
            </div>
          )}

          {recordMessage && (
            <div className="bg-green-50 text-green-700 p-4 rounded-xl mb-5">
              {recordMessage}
            </div>
          )}

          <form
            onSubmit={handleCreateMedicalRecord}
            className="space-y-5"
          >

            <div>
              <label className="block text-sm font-semibold mb-2">
                Select Completed Appointment *
              </label>

              <select
                name="appointment"
                value={recordForm.appointment}
                onChange={handleRecordChange}
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3"
              >

                <option value="">
                  Select Appointment
                </option>

                {eligibleAppointments.map(appointment => (
                  <option
                    key={appointment.id}
                    value={appointment.id}
                  >
                    {appointment.patient_name} |
                    {appointment.appointment_date} |
                    {appointment.appointment_time}
                  </option>
                ))}

              </select>

              {eligibleAppointments.length === 0 && (
                <p className="text-xs text-gray-400 mt-2">
                  No completed appointments available for a new medical record.
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Symptoms *
              </label>

              <textarea
                name="symptoms"
                value={recordForm.symptoms}
                onChange={handleRecordChange}
                rows={3}
                required
                placeholder="Enter patient symptoms..."
                className="w-full border border-gray-200 rounded-xl p-4 outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Diagnosis *
              </label>

              <textarea
                name="diagnosis"
                value={recordForm.diagnosis}
                onChange={handleRecordChange}
                rows={3}
                required
                placeholder="Enter clinical diagnosis..."
                className="w-full border border-gray-200 rounded-xl p-4 outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Doctor Notes
              </label>

              <textarea
                name="doctor_notes"
                value={recordForm.doctor_notes}
                onChange={handleRecordChange}
                rows={3}
                placeholder="Additional consultation notes..."
                className="w-full border border-gray-200 rounded-xl p-4 outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Prescription
              </label>

              <textarea
                name="prescription"
                value={recordForm.prescription}
                onChange={handleRecordChange}
                rows={3}
                placeholder="Enter prescribed medicines..."
                className="w-full border border-gray-200 rounded-xl p-4 outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Treatment Plan
              </label>

              <textarea
                name="treatment_plan"
                value={recordForm.treatment_plan}
                onChange={handleRecordChange}
                rows={3}
                placeholder="Enter treatment plan..."
                className="w-full border border-gray-200 rounded-xl p-4 outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Follow-up Date
              </label>

              <input
                type="date"
                name="follow_up_date"
                min={today}
                value={recordForm.follow_up_date}
                onChange={handleRecordChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-3"
              />
            </div>

            <button
              type="submit"
              disabled={
                savingRecord ||
                !recordForm.appointment ||
                eligibleAppointments.length === 0
              }
              className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-secondary disabled:opacity-50"
            >
              {savingRecord
                ? 'Saving Medical Record...'
                : 'Save Medical Record'}
            </button>

          </form>

        </section>

        {/* Patient Queue */}
        <section className="mt-9">

          <div className="flex items-center gap-2 mb-5">
            <Ticket className="text-primary" />

            <h3 className="text-xl font-bold text-gray-800">
              Patient Queue
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

            {queue.map(item => (

              <div
                key={item.id}
                className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
              >

                <div className="flex justify-between items-center">

                  <span className="text-primary font-bold text-xl">
                    {item.token_display}
                  </span>

                  {item.is_emergency && (
                    <span className="text-xs bg-red-50 text-red-600 px-3 py-1 rounded-full">
                      Emergency
                    </span>
                  )}

                </div>

                <p className="font-semibold mt-3">
                  {item.patient_name}
                </p>

                <p className="text-sm text-gray-500 mt-2">
                  {item.status.replace('_', ' ')}
                </p>

                <p className="text-xs text-gray-400 mt-2">
                  Date: {item.queue_date}
                </p>

                <p className="text-xs text-gray-400 mt-1">
                  Estimated Wait: {
                    item.estimated_wait_minutes ?? 'Not available'
                  } minutes
                </p>

              </div>

            ))}

            {!loading && queue.length === 0 && (
              <div className="bg-white rounded-xl p-6 text-gray-400">
                No queue entries found.
              </div>
            )}

          </div>

        </section>

        {/* Medical Records List */}
        <section className="mt-9">

          <div className="flex items-center gap-2 mb-5">
            <ClipboardList className="text-primary" />

            <h3 className="text-xl font-bold text-gray-800">
              My Medical Records
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {records.map(record => (

              <div
                key={record.id}
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
              >

                <div className="flex justify-between items-center mb-4">

                  <span className="font-semibold text-gray-800">
                    {record.patient_name}
                  </span>

                  <FileText className="text-teal-600" />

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

                <p className="text-gray-800 mt-1 mb-4">
                  {record.prescription || 'Not available'}
                </p>

                <p className="text-xs text-secondary mt-4">
                  Follow-up: {record.follow_up_date || 'Not scheduled'}
                </p>

                <p className="text-xs text-gray-400 mt-2">
                  Appointment ID: {record.appointment_id}
                </p>

              </div>

            ))}

            {!loading && records.length === 0 && (
              <div className="bg-white rounded-2xl p-6 text-gray-400">
                No medical records available.
              </div>
            )}

          </div>

        </section>

        {/* AI Clinical Assistant */}
        <section className="mt-9 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">

          <div className="flex items-center gap-3 mb-5">

            <div className="bg-purple-50 text-purple-700 p-3 rounded-xl">
              <Sparkles size={24} />
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-800">
                AI Clinical Assistant
              </h3>

              <p className="text-sm text-gray-500">
                Generate structured summaries from de-identified clinical notes.
              </p>
            </div>

          </div>

          <form onSubmit={generateSummary}>

            <textarea
              value={clinicalNotes}
              onChange={e => setClinicalNotes(e.target.value)}
              minLength={10}
              maxLength={8000}
              required
              rows={5}
              placeholder="Enter de-identified clinical notes..."
              className="w-full border border-gray-200 rounded-xl p-4 outline-none focus:border-primary"
            />

            <label className="flex gap-3 items-start mt-4 text-sm text-gray-600">

              <input
                type="checkbox"
                checked={confirmDeidentified}
                onChange={e => setConfirmDeidentified(e.target.checked)}
                className="mt-1"
                required
              />

              <span>
                I confirm that all patient-identifying information has been removed.
              </span>

            </label>

            <button
              type="submit"
              disabled={generating || !confirmDeidentified}
              className="mt-5 flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-xl disabled:opacity-50 hover:bg-secondary"
            >

              <Sparkles size={18} />

              {generating
                ? 'Generating Summary...'
                : 'Generate AI Summary'}

            </button>

          </form>

          {aiError && (
            <div className="mt-4 bg-red-50 text-red-700 p-4 rounded-xl">
              {aiError}
            </div>
          )}

          {summary && (
            <div className="mt-6 bg-purple-50 rounded-xl p-5">

              <h4 className="font-bold text-purple-900 mb-3">
                Generated Clinical Summary
              </h4>

              <div className="prose prose-sm max-w-none text-gray-700">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {summary}
                </ReactMarkdown>
              </div>

              <p className="text-xs text-purple-800 mt-5 font-semibold">
                Doctor review and approval required before clinical use.
              </p>

            </div>
          )}

        </section>

        {/* Footer */}
        <footer className="text-center text-xs text-gray-400 mt-10 pb-6">
          MediFlow Clinic Management System
        </footer>

      </main>

    </div>
  )
}

export default DoctorDashboard
