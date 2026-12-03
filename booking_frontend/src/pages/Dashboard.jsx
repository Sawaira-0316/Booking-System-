import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { AlertIcon, CheckIcon, ClockIcon, CloseIcon, LogoIcon, PlusIcon } from "../components/Icons";
import { formatTime, greeting, parseApiDate } from "../dates";

// One card per number. `status` is what the card sends to the Bookings page when clicked.
const STATS = [
  { key: "total", label: "Total bookings", status: "", tone: "total", Icon: LogoIcon },
  { key: "pending", label: "Pending", status: "pending", tone: "pending", Icon: ClockIcon },
  { key: "confirmed", label: "Confirmed", status: "confirmed", tone: "confirmed", Icon: CheckIcon },
  { key: "cancelled", label: "Cancelled", status: "cancelled", tone: "cancelled", Icon: CloseIcon },
];

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const firstName = user.full_name.split(" ")[0];

  const [counts, setCounts] = useState({ total: 0, pending: 0, confirmed: 0, cancelled: 0 });
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false; // don't update the screen if we leave the page mid-request

    async function load() {
      try {
        const today = new Date().toLocaleDateString("en-CA"); // "2026-12-05"
        // limit: 1 means "send me almost nothing": we only want the `total` number.
        // All five requests run at the same time.
        const [all, pending, confirmed, cancelled, soonest] = await Promise.all([
          api.listBookings({ limit: 1 }),
          api.listBookings({ limit: 1, status: "pending" }),
          api.listBookings({ limit: 1, status: "confirmed" }),
          api.listBookings({ limit: 1, status: "cancelled" }),
          api.listBookings({ sort_by: "booking_date", order: "asc", from_date: today, limit: 20 }),
        ]);
        if (ignore) return;

        setCounts({
          total: all.total,
          pending: pending.total,
          confirmed: confirmed.total,
          cancelled: cancelled.total,
        });

        // Keep only bookings that are still ahead of us and not cancelled
        const now = new Date();
        setUpcoming(
          soonest.items.filter((b) => b.status !== "cancelled" && parseApiDate(b.booking_date) >= now).slice(0, 5)
        );
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, []);

  // The sentence under the heading changes with the situation
  let summary = "Here is your schedule at a glance.";
  if (!loading && counts.total === 0) summary = "No bookings yet. Create your first one!";
  else if (!loading && counts.pending > 0)
    summary = `${counts.pending} pending ${counts.pending === 1 ? "booking is" : "bookings are"} waiting for a decision.`;
  else if (!loading) summary = "You are all caught up.";

  // Width of each coloured part of the bar, as a percentage of the total
  const percent = (n) => (counts.total ? (n / counts.total) * 100 : 0);

  return (
    <>
      <section className="hero">
        <div>
          <p className="hero-kicker">
            {greeting()}, {firstName}
          </p>
          <h1>{isAdmin ? "All bookings overview" : "Your dashboard"}</h1>
          <p className="hero-sub">{summary}</p>
        </div>
        <Link to="/bookings" className="btn light">
          <PlusIcon size={16} />
          Manage bookings
        </Link>
      </section>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <div className="card">
          <div className="page-loading">
            <span className="spinner" />
            Loading your dashboard…
          </div>
        </div>
      ) : (
        <>
          <div className="stat-grid">
            {STATS.map(({ key, label, status, tone, Icon }) => (
              <Link key={key} to="/bookings" state={{ status }} className={`stat ${tone}`}>
                <span className="stat-icon">
                  <Icon size={22} />
                </span>
                <span>
                  <span className="stat-number">{counts[key]}</span>
                  <span className="stat-label">{label}</span>
                </span>
              </Link>
            ))}
          </div>

          <div className="dash-grid">
            <section className="card">
              <h2 className="section-title">Status overview</h2>
              <p className="sub">How your bookings are split</p>

              {counts.total === 0 ? (
                <p className="muted" style={{ marginTop: "1rem" }}>
                  Nothing to show yet.
                </p>
              ) : (
                <>
                  <div className="dist" role="img" aria-label="Share of pending, confirmed and cancelled bookings">
                    <span className="pending" style={{ width: `${percent(counts.pending)}%` }} />
                    <span className="confirmed" style={{ width: `${percent(counts.confirmed)}%` }} />
                    <span className="cancelled" style={{ width: `${percent(counts.cancelled)}%` }} />
                  </div>
                  <div className="legend">
                    <span>
                      <i className="pending" />
                      Pending {Math.round(percent(counts.pending))}%
                    </span>
                    <span>
                      <i className="confirmed" />
                      Confirmed {Math.round(percent(counts.confirmed))}%
                    </span>
                    <span>
                      <i className="cancelled" />
                      Cancelled {Math.round(percent(counts.cancelled))}%
                    </span>
                  </div>
                </>
              )}
            </section>

            <section className="card">
              <h2 className="section-title">Coming up</h2>
              <p className="sub">Your next bookings</p>

              {upcoming.length === 0 ? (
                <div className="up-empty">
                  <AlertIcon size={20} />
                  <span>No upcoming bookings.</span>
                </div>
              ) : (
                <ul className="up-list">
                  {upcoming.map((b) => {
                    const when = parseApiDate(b.booking_date);
                    return (
                      <li key={b.id} className="up-item">
                        <span className="date-chip">
                          <strong>{when.getDate()}</strong>
                          <span>{when.toLocaleDateString(undefined, { month: "short" })}</span>
                        </span>
                        <span className="grow">
                          <strong>{b.title}</strong>
                          <span className="up-time">{formatTime(b.booking_date)}</span>
                        </span>
                        <span className={`badge ${b.status}`}>{b.status}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}
