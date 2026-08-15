import { Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Loader2 } from 'lucide-react'

type ProtectedRouteProps = {
  children: React.ReactNode
  requireAdmin?: boolean
  requireSuperAdmin?: boolean
}

export default function ProtectedRoute({ children, requireAdmin = false, requireSuperAdmin = false }: ProtectedRouteProps) {
  const { user, profile, loading, isSuperAdmin } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <Loader2 className="w-8 h-8 text-[#d4a853] animate-spin" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (requireSuperAdmin && !isSuperAdmin) {
    // If super admin is required and user is not super admin, redirect them
    return <Navigate to="/admin" replace />
  }

  if (requireAdmin && profile?.role !== 'admin') {
    // Both super_admin and coach will have role 'admin' for now, so this allows both
    // If not admin, send them to client dashboard
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}
