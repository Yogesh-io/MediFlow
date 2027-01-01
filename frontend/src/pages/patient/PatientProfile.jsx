
import { useEffect, useState } from 'react'
import {
  UserRound,
  Pencil,
  Save,
  X,
  RefreshCw,
  AlertCircle,
  CheckCircle,
} from 'lucide-react'

import api from '../../services/api'

const PatientProfile = () => {
  const [profile, setProfile] = useState(null)
  const [formData, setFormData] = useState({
    date_of_birth: '',
    gender: '',
    blood_group: '',
    address: '',
    emergency_contact: '',
  })

  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // Fetch Patient Profile
  const fetchProfile = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/patients/profile/')

      setProfile(response.data)

      setFormData({
        date_of_birth: response.data.date_of_birth || '',
        gender: response.data.gender || '',
        blood_group: response.data.blood_group || '',
        address: response.data.address || '',
        emergency_contact: response.data.emergency_contact || '',
      })

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load patient profile.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  // Handle Form Change
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  // Edit Profile
  const handleEdit = () => {
    setMessage('')
    setError('')
    setEditing(true)
  }

  // Cancel Editing
  const handleCancel = () => {
    setFormData({
      date_of_birth: profile?.date_of_birth || '',
      gender: profile?.gender || '',
      blood_group: profile?.blood_group || '',
      address: profile?.address || '',
      emergency_contact: profile?.emergency_contact || '',
    })

    setEditing(false)
    setError('')
    setMessage('')
  }

  // Update Profile
  const handleSubmit = async (e) => {
    e.preventDefault()

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const response = await api.patch(
        '/patients/profile/',
        formData
      )

      setProfile(response.data)

      setFormData({
        date_of_birth: response.data.date_of_birth || '',
        gender: response.data.gender || '',
        blood_group: response.data.blood_group || '',
        address: response.data.address || '',
        emergency_contact: response.data.emergency_contact || '',
      })

      setEditing(false)
      setMessage('Patient profile updated successfully!')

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
        setError('Unable to update profile.')
      }

    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:bg-gray-50 disabled:text-gray-600'

  const labelClass =
    'block text-sm font-semibold text-gray-700 mb-2'

  if (loading) {
    return (
      <div className="bg-white p-8 rounded-2xl border text-center text-gray-500">
        Loading patient profile...
      </div>
    )
  }

  return (
    <section className="mt-9 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">

      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-7">

        <div className="flex items-center gap-3">

          <div className="bg-blue-50 text-primary p-3 rounded-xl">
            <UserRound size={25} />
          </div>

          <div>
            <h3 className="text-xl font-bold text-gray-800">
              My Profile
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              View and manage your personal information.
            </p>
          </div>

        </div>

        {!editing ? (
          <button
            type="button"
            onClick={handleEdit}
            disabled={!profile}
            className="flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-xl hover:bg-secondary disabled:opacity-50"
          >
            <Pencil size={17} />
            Edit Profile
          </button>
        ) : (
          <button
            type="button"
            onClick={handleCancel}
            className="flex items-center gap-2 border border-gray-200 text-gray-600 px-5 py-3 rounded-xl hover:bg-gray-50"
          >
            <X size={17} />
            Cancel
          </button>
        )}

      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-5 flex gap-2">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      {message && (
        <div className="bg-green-50 text-green-700 p-4 rounded-xl mb-5 flex gap-2">
          <CheckCircle size={19} />
          {message}
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Account Details */}
        <div>
          <h4 className="font-bold text-gray-800 mb-4">
            Account Information
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label className={labelClass}>
                First Name
              </label>

              <input
                value={profile?.first_name || ''}
                disabled
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Last Name
              </label>

              <input
                value={profile?.last_name || ''}
                disabled
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Username
              </label>

              <input
                value={profile?.username || ''}
                disabled
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Email Address
              </label>

              <input
                value={profile?.email || ''}
                disabled
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Phone Number
              </label>

              <input
                value={profile?.phone || ''}
                disabled
                className={inputClass}
              />
            </div>

          </div>
        </div>

        {/* Personal Details */}
        <div className="border-t border-gray-100 pt-6">

          <h4 className="font-bold text-gray-800 mb-4">
            Personal Information
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label className={labelClass}>
                Date of Birth
              </label>

              <input
                type="date"
                name="date_of_birth"
                max={new Date(
                  Date.now() - new Date().getTimezoneOffset() * 60000
                ).toISOString().slice(0, 10)}
                value={formData.date_of_birth}
                onChange={handleChange}
                disabled={!editing}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Gender
              </label>

              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                disabled={!editing}
                className={inputClass}
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                Blood Group
              </label>

              <select
                name="blood_group"
                value={formData.blood_group}
                onChange={handleChange}
                disabled={!editing}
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
              <label className={labelClass}>
                Emergency Contact
              </label>

              <input
                type="tel"
                name="emergency_contact"
                value={formData.emergency_contact}
                onChange={handleChange}
                disabled={!editing}
                maxLength={15}
                className={inputClass}
                placeholder="Emergency contact number"
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>
                Address
              </label>

              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                disabled={!editing}
                rows={3}
                className={inputClass}
                placeholder="Enter your address"
              />
            </div>

          </div>

        </div>

        {/* Save Button */}
        {editing && (
          <div className="border-t border-gray-100 pt-5">

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-primary text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-secondary disabled:opacity-50"
            >
              {saving ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Changes
                </>
              )}
            </button>

          </div>
        )}

      </form>

      {/* Profile Metadata */}
      <div className="border-t border-gray-100 mt-7 pt-5 text-xs text-gray-400">
        <p>Patient ID: {profile?.id}</p>
        <p className="mt-1">
          Profile Created: {profile?.created_at
            ? new Date(profile.created_at).toLocaleDateString()
            : 'Not available'}
        </p>
      </div>

    </section>
  )
}

export default PatientProfile
