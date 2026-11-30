import { useState } from "react";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import Avatar from "../components/Avatar";
import { formatDate } from "../dates";

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ full_name: user.full_name, email: user.email });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setSaved(false);
    setBusy(true);
    try {
      setUser(await api.updateMe(form));
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Your profile</h1>
          <p className="sub">Keep your name and email up to date.</p>
        </div>
      </div>

      <div className="card narrow">
        <div className="profile-top">
          <Avatar name={user.full_name} size="lg" solid />
          <div>
            <strong>{user.full_name}</strong>
            <div className="sub">{user.email}</div>
            <div className="row">
              <span className={`badge ${user.role}`}>{user.role}</span>
              <span className="muted">Member since {formatDate(user.created_at)}</span>
            </div>
          </div>
        </div>

        <form onSubmit={onSubmit}>
          <label>
            Full name
            <input
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>
          {error && <p className="error">{error}</p>}
          {saved && <p className="success">Profile updated.</p>}
          <button className="btn primary" disabled={busy}>
            {busy ? "Saving…" : "Save changes"}
          </button>
        </form>
      </div>
    </>
  );
}
