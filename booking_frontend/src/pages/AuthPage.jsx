import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { LogoIcon } from "../components/Icons";
import { useToast } from "../ToastContext";

// One component for both /login and /register.
export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isRegister) await register(form.fullName.trim(), form.email.trim(), form.password);
      else await login(form.email.trim(), form.password);
      toast.success(isRegister ? "Account created. Welcome!" : "Welcome back!");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-shell">
      {/* Left side: the coloured welcome panel (hidden on phones) */}
      <aside className="auth-hero">
        {/* Soft floating circles. They are only decoration. */}
        <span className="blob blob-1" />
        <span className="blob blob-2" />
        <span className="blob blob-3" />

        <div className="brand">
          <span className="brand-logo">
            <LogoIcon />
          </span>
          Booking System
        </div>

        <div className="hero-copy">
          <h2>Book it. Track it. Done.</h2>
          <p>Create and manage all your bookings in one clean place, from any device.</p>
          <ul className="features">
            <li>Create, edit and confirm bookings in seconds</li>
            <li>Search, filter and sort your whole schedule</li>
            <li>Secure login that keeps your data private</li>
          </ul>
        </div>

        <small className="hero-foot">Built with React, FastAPI and PostgreSQL</small>
      </aside>

      {/* Right side: the form */}
      <section className="auth-panel">
        <form className="auth-card" onSubmit={onSubmit}>
          <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
          <p className="sub">
            {isRegister ? "It takes less than a minute." : "Sign in to manage your bookings."}
          </p>

          {isRegister && (
            <label>
              Full name
              <input
                value={form.fullName}
                onChange={set("fullName")}
                placeholder="Sara Khan"
                minLength={2}
                maxLength={150}
                required
                autoComplete="name"
              />
            </label>
          )}

          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={set("email")}
              placeholder="you@example.com"
              required
              autoComplete="email"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={set("password")}
              placeholder={isRegister ? "At least 8 characters" : "Your password"}
              minLength={isRegister ? 8 : undefined}
              maxLength={128}
              required
              autoComplete={isRegister ? "new-password" : "current-password"}
            />
          </label>

          {error && <p className="error">{error}</p>}

          <button className="btn primary block" disabled={busy}>
            {busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
          </button>

          <p className="muted center switch">
            {isRegister ? (
              <>
                Already have an account? <Link to="/login">Sign in</Link>
              </>
            ) : (
              <>
                No account yet? <Link to="/register">Register</Link>
              </>
            )}
          </p>
        </form>
      </section>
    </div>
  );
}
