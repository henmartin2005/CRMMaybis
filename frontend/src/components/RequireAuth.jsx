import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RequireAuth({ children, redirectTo }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center text-sm text-ink-400">Cargando…</div>;
  if (!user) return <Navigate to={redirectTo} replace />;
  return children;
}
