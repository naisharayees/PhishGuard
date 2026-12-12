import { Navigate } from "react-router-dom";
import { lazy } from "react";
const Shell = lazy(() => import("../components/layout/Shell"));
import { useAuth } from "../context/Auth";
export default function Protected({ role }) {
  const { user } = useAuth();
  if (user === undefined) return <p className="auth">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  return user.role === role ? (
    <Shell />
  ) : (
    <Navigate to="/unauthorised" replace />
  );
}
