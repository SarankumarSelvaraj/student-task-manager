import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { AppLayout } from './layouts/AppLayout'
import { GuestRoute, ProtectedRoute } from './components/ProtectedRoute'
import { LoadingState } from './components/LoadingState'

const AnalyticsPage = lazy(() =>
  import('./pages/AnalyticsPage').then((module) => ({ default: module.AnalyticsPage })),
)
const CalendarPage = lazy(() =>
  import('./pages/CalendarPage').then((module) => ({ default: module.CalendarPage })),
)
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((module) => ({ default: module.DashboardPage })),
)
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((module) => ({ default: module.LoginPage })),
)
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((module) => ({ default: module.ProfilePage })),
)
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((module) => ({ default: module.RegisterPage })),
)
const TaskManagerPage = lazy(() =>
  import('./pages/TaskManagerPage').then((module) => ({ default: module.TaskManagerPage })),
)

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              border: '1px solid #dce4dc',
              borderRadius: '14px',
              boxShadow: '0 12px 32px rgb(27 49 34 / 10%)',
              fontSize: '13px',
            },
          }}
        />
        <Suspense fallback={<LoadingState />}>
          <Routes>
            <Route element={<GuestRoute />}>
              <Route element={<LoginPage />} path="/login" />
              <Route element={<RegisterPage />} path="/register" />
            </Route>
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route element={<Navigate replace to="/dashboard" />} index />
                <Route element={<DashboardPage />} path="/dashboard" />
                <Route element={<TaskManagerPage category="Task" />} path="/tasks" />
                <Route element={<TaskManagerPage category="Assignment" />} path="/assignments" />
                <Route element={<CalendarPage />} path="/calendar" />
                <Route element={<AnalyticsPage />} path="/analytics" />
                <Route element={<ProfilePage />} path="/profile" />
              </Route>
            </Route>
            <Route element={<Navigate replace to="/" />} path="*" />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
