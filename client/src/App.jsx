import { lazy, Suspense } from "react";
import { Routes, Route, Link } from "react-router-dom";
import Protected from "./routes/Protected";
import Landing from "./pages/Landing";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
const Dashboard = lazy(() => import("./pages/user/Dashboard"));
const Profile = lazy(() => import("./pages/user/Profile"));
const Scanner = lazy(() => import("./pages/user/Scanner"));
const ScanReport = lazy(() => import("./pages/user/ScanReport"));
const ScanHistory = lazy(() => import("./pages/user/ScanHistory"));
const Awareness = lazy(() => import("./pages/user/Awareness"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminProfile = lazy(() => import("./pages/admin/AdminProfile"));
const UserManagement = lazy(() => import("./pages/admin/UserManagement"));
const ScanManagement = lazy(() => import("./pages/admin/ScanManagement"));
function ErrorPage({ title }) {
  return (
    <main className="auth">
      <div className="panel stack">
        <h1>{title}</h1>
        <Link to="/">Return home</Link>
      </div>
    </main>
  );
}
export default function App() {
  return (
    <Suspense fallback={<div className="auth">Loading…</div>}>
      <Routes>
        <Route index element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<Protected role="user" />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="scanner" element={<Scanner />} />
          <Route path="report/:id" element={<ScanReport />} />
          <Route path="history" element={<ScanHistory />} />
          <Route path="awareness" element={<Awareness />} />
        </Route>
        <Route path="admin" element={<Protected role="admin" />}>
          <Route index element={<AdminDashboard />} />
          <Route path="profile" element={<AdminProfile />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="scans" element={<ScanManagement />} />
          <Route path="report/:id" element={<ScanReport />} />
        </Route>
        <Route
          path="/unauthorised"
          element={<ErrorPage title="Access denied" />}
        />
        <Route path="*" element={<ErrorPage title="Page not found" />} />
      </Routes>
    </Suspense>
  );
}
