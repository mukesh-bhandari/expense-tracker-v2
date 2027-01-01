import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Brand, Spinner } from './ui'

interface ProtectedRouteProps {
  children: ReactNode
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated === null) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas px-5">
        <div className="w-full max-w-[340px] rounded-[26px] border border-line bg-paper px-7 py-8 text-center shadow-[0_12px_36px_rgba(16,37,30,0.05)]">
          <div className="flex justify-center">
            <Brand size="lg" />
          </div>
          <div className="mx-auto mt-6 flex h-11 w-11 items-center justify-center rounded-full bg-pine-soft text-pine">
            <Spinner className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-[17px] font-semibold text-ink">Loading your workspace</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Checking your session and preparing the app.
          </p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute
