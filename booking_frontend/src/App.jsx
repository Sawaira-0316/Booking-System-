import { Link, Navigate, NavLink, Outlet, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext";
import Avatar from "./components/Avatar";
import { LogoIcon } from "./components/Icons";
import AuthPage from "./pages/AuthPage";
import Bookings from "./pages/Bookings";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";

function PageLoading() {
  return (
    <div className="page-loading">
      <span className="spinner" />
      Loading…
    </div>
  );
}

function Layout() {
  const { user, logout, isAdmin } = useAuth();
  return (
    <>
      <header className="topbar">
        <Link to="/bookings" className="brand">
          <span className="brand-logo">
            <LogoIcon />
          </span>
          Booking System
        </Link>
        <nav>
          <NavLink to="/bookings">Bookings</NavLink>
          <NavLink to="/profile">Profile</NavLink>
          {isAdmin && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="spacer" />
        <div className="user-chip">
          <div className="who">
            <strong>{user.full_name}</strong>
            <small>{user.role}</small>
          </div>
          <Avatar name={user.full_name} />
        </div>
        <button className="btn nav-btn" onClick={logout}>
          Log out
        </button>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}

// Redirects to /login when signed out.
function RequireAuth() {
  const { user, loading } = useAuth();
  if (loading) return <PageLoading />;
  return user ? <Layout /> : <Navigate to="/login" replace />;
}

function RequireAdmin({ children }) {
  const { isAdmin } = useAuth();
  return isAdmin ? children : <Navigate to="/bookings" replace />;
}

// Signed-in users don't need the login/register screens.
function GuestOnly({ mode }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoading />;
  return user ? <Navigate to="/bookings" replace /> : <AuthPage mode={mode} />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly mode="login" />} />
      <Route path="/register" element={<GuestOnly mode="register" />} />
      <Route element={<RequireAuth />}>
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/profile" element={<Profile />} />
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <Admin />
            </RequireAdmin>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/bookings" replace />} />
    </Routes>
  );
}
