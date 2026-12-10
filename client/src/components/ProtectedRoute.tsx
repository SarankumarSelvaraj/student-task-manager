import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { LoadingState } from './LoadingState'

export function ProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) return <LoadingState label="Restoring your session…" />
  return user ? <Outlet /> : <Navigate replace to="/login" />
}

export function GuestRoute() {
  const { user, loading } = useAuth()

  if (loading) return <LoadingState label="Restoring your session…" />
  return user ? <Navigate replace to="/dashboard" /> : <Outlet />
}
