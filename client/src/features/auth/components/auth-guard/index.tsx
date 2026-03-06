import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useSessionStore } from '@/features/auth/hooks'

const AuthGuard = () => {
  const autenticado = useSessionStore((state) => state.autenticado)
  const rehydrate = useSessionStore((state) => state.rehydrate)

  useEffect(() => {
    rehydrate()
  }, [rehydrate])

  if (!autenticado) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default AuthGuard
