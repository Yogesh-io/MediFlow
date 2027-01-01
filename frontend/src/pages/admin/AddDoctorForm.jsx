import { useState } from 'react'
import { Plus, X, UserPlus, AlertCircle } from 'lucide-react'
import api from '../../services/api'

const AddDoctorForm = ({ onCreated }) => {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const initialData = {
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    phone: '',
    specialization: '',
    qualification: '',
    experience_years: '',
    consultation_fee: '',
    license_number: '',
    bio: '',
    is_available: true,
  }

  const [formData, setFormData] = useState(initialData)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setMessage('')
    setLoading(true)

    try {
      const payload = {
        ...formData,
        experience_years: Number(formData.experience_years),
      }

      const response = await api.post(
        '/doctors/create/',
        payload
      )

      setMessage('Doctor registered successfully!')

      setFormData(initialData)

      if (onCreated) {
        await onCreated()
      }

      setOpen(false)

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
        setError('Unable to register doctor. Please try again.')
      }

    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-primary'

  const labelClass =
    'block text-sm font-semibold text-gray-700 mb-2'

  return (
    <section className="mt-8">

      <div className="flex justify-between items-center gap-3 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            Doctor Registration
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Add a new doctor to MediFlow.
          </p>
        </div>

        <button
          onClick={() => {
            setOpen(!open)
            setError('')
            setMessage('')
          }}
          className="flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-xl hover:bg-secondary"
        >
          {open ? <X size={18} /> : <Plus size={18} />}
          {open ? 'Close Form' : 'Add New Doctor'}
        </button>
      </div>

      {message && (
        <div className="bg-green-50 text-green-700 p-4 rounded-xl mt-5">
          {message}
        </div>
      )}

      {open && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 mt-5"
        >

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-5 flex gap-2">
              <AlertCircle size={19} />
              {error}
            </div>
          )}

          <h3 className="font-bold text-gray-800 mb-5 flex items-center gap-2">
            <UserPlus size={20} />
            Doctor Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {[
              ['first_name', 'First Name'],
              ['last_name', 'Last Name'],
              ['username', 'Username'],
              ['email', 'Email Address'],
              ['phone', 'Phone Number'],
              ['password', 'Password'],
            ].map(([name, label]) => (
              <div key={name}>
                <label className={labelClass}>{label} *</label>
                <input
                  name={name}
                  type={
                    name === 'email'
                      ? 'email'
                      : name === 'password'
                      ? 'password'
                      : 'text'
                  }
                  value={formData[name]}
                  onChange={handleChange}
                  required
                  minLength={name === 'password' ? 8 : undefined}
                  className={inputClass}
                  placeholder={`Enter ${label.toLowerCase()}`}
                />
              </div>
            ))}

            {[
              ['specialization', 'Specialization'],
              ['qualification', 'Qualification'],
              ['license_number', 'Medical License Number'],
            ].map(([name, label]) => (
              <div key={name}>
                <label className={labelClass}>{label} *</label>
                <input
                  name={name}
                  value={formData[name]}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder={`Enter ${label.toLowerCase()}`}
                />
              </div>
            ))}

            <div>
              <label className={labelClass}>
                Experience (Years) *
              </label>
              <input
                type="number"
                name="experience_years"
                min="0"
                value={formData.experience_years}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Consultation Fee (₹) *
              </label>
              <input
                type="number"
                name="consultation_fee"
                min="0"
                step="0.01"
                value={formData.consultation_fee}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Doctor Bio</label>
              <textarea
                name="bio"
                rows="3"
                value={formData.bio}
                onChange={handleChange}
                className={inputClass}
                placeholder="Write a short professional bio..."
              />
            </div>

            <label className="flex items-center gap-3 text-sm text-gray-700 md:col-span-2">
              <input
                type="checkbox"
                name="is_available"
                checked={formData.is_available}
                onChange={handleChange}
                className="w-4 h-4"
              />
              Doctor is currently available
            </label>

          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-7 w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-secondary disabled:opacity-60"
          >
            {loading ? 'Registering Doctor...' : 'Register Doctor'}
          </button>

        </form>
      )}

    </section>
  )
}

export default AddDoctorForm