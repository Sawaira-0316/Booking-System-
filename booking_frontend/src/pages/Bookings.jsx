import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import BookingForm from "../components/BookingForm";
import { LogoIcon, PlusIcon } from "../components/Icons";
import { formatDate, formatTime, greeting } from "../dates";
import { useToast } from "../ToastContext";

const PAGE_SIZE = 10;
const STATUSES = ["pending", "confirmed", "cancelled"];

// The tab buttons above the table. value "" means "no status filter" (show all).
const TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled" },
];

const emptyFilters = {
  search: "",
  status: "",
  from_date: "",
  to_date: "",
  sort_by: "created_at",
  order: "desc",
};

export default function Bookings() {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const firstName = user.full_name.split(" ")[0];

  // The dashboard cards link here with a status ("pending"...), so start on that tab.
  const location = useLocation();
  const startFilters = { ...emptyFilters, status: location.state?.status ?? "" };

  const [filters, setFilters] = useState(startFilters);
  // `applied` only changes when the user submits the filter form,
  // so typing in the search box doesn't fire a request per keystroke.
  const [applied, setApplied] = useState(startFilters);
  const [skip, setSkip] = useState(0);

  const [page, setPage] = useState({ items: [], total: 0, has_more: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // null = closed, {} = new booking, {…booking} = editing
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setPage(await api.listBookings({ ...applied, skip, limit: PAGE_SIZE }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [applied, skip]);

  useEffect(() => {
    load();
  }, [load]);

  function applyFilters(e) {
    e.preventDefault();
    setSkip(0);
    setApplied(filters);
  }

  function resetFilters() {
    setFilters(emptyFilters);
    setApplied(emptyFilters);
    setSkip(0);
  }

  // Clicking a tab: go back to page 1 and use that status straight away.
  // We also update `filters` so the Status dropdown below shows the same choice.
  function pickTab(status) {
    setSkip(0);
    setFilters({ ...filters, status });
    setApplied({ ...applied, status });
  }

  async function remove(b) {
    if (!window.confirm(`Delete "${b.title}"? This can't be undone.`)) return;
    try {
      await api.deleteBooking(b.id);
      toast.success(`"${b.title}" was deleted`);
      // If that was the last item on a later page, step back one page.
      if (page.items.length === 1 && skip > 0) setSkip(Math.max(0, skip - PAGE_SIZE));
      else load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function quickStatus(b, status) {
    try {
      await api.updateBooking(b.id, { status });
      toast.success(`"${b.title}" is now ${status}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  const setFilter = (field) => (e) => setFilters({ ...filters, [field]: e.target.value });
  const from = page.total === 0 ? 0 : skip + 1;
  const to = skip + page.items.length;

  // The small grey line under the heading
  const subtitle =
    loading && page.items.length === 0
      ? "Loading…"
      : `${page.total} ${page.total === 1 ? "booking" : "bookings"} found`;

  return (
    <>
      <section className="hero">
        <div>
          <p className="hero-kicker">
            {greeting()}, {firstName}
          </p>
          <h1>{isAdmin ? "All bookings" : "My bookings"}</h1>
          <p className="hero-sub">{subtitle}</p>
        </div>
        <button className="btn light" onClick={() => setEditing({})}>
          <PlusIcon size={16} />
          New booking
        </button>
      </section>

      <div className="tabs" role="tablist" aria-label="Filter by status">
        {TABS.map((t) => (
          <button
            key={t.label}
            type="button"
            role="tab"
            aria-selected={applied.status === t.value}
            className={"tab" + (applied.status === t.value ? " active" : "")}
            onClick={() => pickTab(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form className="card toolbar" onSubmit={applyFilters}>
        <label>
          Search title
          <input value={filters.search} onChange={setFilter("search")} maxLength={100} placeholder="e.g. dentist" />
        </label>
        <label>
          Status
          <select value={filters.status} onChange={setFilter("status")}>
            <option value="">Any</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          From
          <input type="date" value={filters.from_date} onChange={setFilter("from_date")} />
        </label>
        <label>
          To
          <input type="date" value={filters.to_date} onChange={setFilter("to_date")} />
        </label>
        <label>
          Sort by
          <select value={filters.sort_by} onChange={setFilter("sort_by")}>
            <option value="created_at">Created</option>
            <option value="booking_date">Booking date</option>
            <option value="status">Status</option>
          </select>
        </label>
        <label>
          Order
          <select value={filters.order} onChange={setFilter("order")}>
            <option value="desc">Newest first</option>
            <option value="asc">Oldest first</option>
          </select>
        </label>
        <div className="row">
          <button className="btn primary">Apply</button>
          <button type="button" className="btn ghost" onClick={resetFilters}>
            Reset
          </button>
        </div>
      </form>

      {error && <p className="error">{error}</p>}

      <div className="card flush">
        {loading ? (
          <div className="page-loading">
            <span className="spinner" />
            Loading bookings…
          </div>
        ) : page.items.length === 0 ? (
          <div className="empty">
            <span className="empty-icon">
              <LogoIcon size={30} />
            </span>
            <h3>No bookings found</h3>
            <p>Nothing matches yet. Create a booking, or change the filters above.</p>
            <button className="btn primary" onClick={() => setEditing({})}>
              <PlusIcon size={16} />
              New booking
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="bookings-table">
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>When</th>
                  <th>Status</th>
                  {isAdmin && <th>User</th>}
                  <th />
                </tr>
              </thead>
              <tbody>
                {page.items.map((b) => (
                  <tr key={b.id}>
                    <td data-label="Booking">
                      <div className="title-cell">
                        <span className={`title-icon ${b.status}`}>{b.title.charAt(0).toUpperCase()}</span>
                        <div>
                          <strong>{b.title}</strong>
                          {b.notes && <div className="note">{b.notes}</div>}
                        </div>
                      </div>
                    </td>
                    <td data-label="When">
                      <div className="when">
                        <strong>{formatDate(b.booking_date)}</strong>
                        <span>{formatTime(b.booking_date)}</span>
                      </div>
                    </td>
                    <td data-label="Status">
                      <span className={`badge ${b.status}`}>{b.status}</span>
                    </td>
                    {isAdmin && <td data-label="User">#{b.user_id}</td>}
                    <td className="actions">
                      {b.status === "pending" && (
                        <button className="btn small success" onClick={() => quickStatus(b, "confirmed")}>
                          Confirm
                        </button>
                      )}
                      {b.status !== "cancelled" && (
                        <button className="btn small" onClick={() => quickStatus(b, "cancelled")}>
                          Cancel
                        </button>
                      )}
                      <button className="btn small" onClick={() => setEditing(b)}>
                        Edit
                      </button>
                      <button className="btn small danger" onClick={() => remove(b)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="row between pager">
          <span className="muted">
            Showing {from}–{to} of {page.total}
          </span>
          <div className="row">
            <button
              className="btn small"
              disabled={skip === 0 || loading}
              onClick={() => setSkip(Math.max(0, skip - PAGE_SIZE))}
            >
              ← Prev
            </button>
            <button className="btn small" disabled={!page.has_more || loading} onClick={() => setSkip(skip + PAGE_SIZE)}>
              Next →
            </button>
          </div>
        </div>
      </div>

      {editing && (
        <BookingForm
          booking={editing.id ? editing : null}
          statuses={STATUSES}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </>
  );
}
