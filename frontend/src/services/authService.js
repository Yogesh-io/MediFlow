import api from './api'

// Patient Registration
export const registerPatient = async (patientData) => {
  const response = await api.post('/auth/register/',patientData)

  return response.data
}

// Login
export const loginUser = async (username, password) => {
  const response = await api.post('/auth/token/', {
    username,
    password,
  })

  localStorage.setItem('access_token', response.data.access)
  localStorage.setItem('refresh_token', response.data.refresh)

  return response.data
}

// Get User Profile
export const getUserProfile = async () => {
  const response = await api.get('/auth/profile/')
  return response.data
}

// Logout
export const logoutUser = () => {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
}