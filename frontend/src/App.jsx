import { Routes, Route, Navigate } from 'react-router-dom'

import Register from './pages/auth/Register'
import Login from './pages/auth/Login'
import ActivateWalkIn from './pages/auth/ActivateWalkIn'

import ProtectedRoute from './components/ProtectedRoute'

import AdminDashboard from './pages/admin/AdminDashboard'
import DoctorDashboard from './pages/doctor/DoctorDashboard'
import ReceptionistDashboard from './pages/receptionist/ReceptionistDashboard'
import PatientDashboard from './pages/patient/PatientDashboard'

const DashboardPlaceholder = ({ title }) => (
  <div className="min-h-screen bg-background p-8">
    <h1 className="text-3xl font-bold text-primary">
      {title}
    </h1>

    <p className="text-gray-500 mt-2">
      Welcome to MediFlow Clinic Management System.
    </p>
  </div>
)

function App() {

  return (
    <Routes>

      {/* Authentication Routes */}

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route
        path="/activate-walkin"
        element={<ActivateWalkIn />}
      />

      {/* Admin Dashboard */}

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Doctor Dashboard */}

      <Route
        path="/doctor/dashboard"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorDashboard />
          </ProtectedRoute>
        }
      />

      {/* Receptionist Dashboard */}

      <Route
        path="/receptionist/dashboard"
        element={
          <ProtectedRoute allowedRoles={['receptionist']}>
            <ReceptionistDashboard />
          </ProtectedRoute>
        }
      />

      {/* Patient Dashboard */}

      <Route
        path="/patient/dashboard"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientDashboard />
          </ProtectedRoute>
        }
      />

      {/* Unauthorized Page */}

      <Route
        path="/unauthorized"
        element={
          <div className="min-h-screen flex items-center justify-center">
            <h1 className="text-2xl font-bold text-red-600">
              403 - Unauthorized Access
            </h1>
          </div>
        }
      />

      {/* Default Routes */}

      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />

    </Routes>
  )
}

export default App