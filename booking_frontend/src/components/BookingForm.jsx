import { useState } from "react";
import { api } from "../api";
import { parseApiDate } from "../dates";
import { useToast } from "../ToastContext";
import { CloseIcon } from "./Icons";

// <input type="datetime-local"> wants "YYYY-MM-DDTHH:mm" in LOCAL time,
// the API speaks ISO 8601. These two helpers convert between them.
function toLocalInput(iso) {
  if (!iso) return "";
  const d = parseApiDate(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
const toIso = (local) => new Date(local).toISOString();

export default function BookingForm({ booking, statuses, onClose, onSaved }) {
  const editing = Boolean(booking);
  const toast = useToast();

  const [form, setForm] = useState({
    title: booking?.title ?? "",
    notes: booking?.notes ?? "",
    booking_date: toLocalInput(booking?.booking_date),
    status: booking?.status ?? "pending",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const payload = {
        title: form.title.trim(),
        notes: form.notes.trim() || null,
        booking_date: toIso(form.booking_date),
      };
      if (editing) await api.updateBooking(booking.id, { ...payload, status: form.status });
      else await api.createBooking(payload);
      toast.success(editing ? "Booking updated" : "Booking created");
      onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={onSubmit}>
        <div className="modal-head">
          <div>
            <h2>{editing ? "Edit booking" : "New booking"}</h2>
            <p className="sub">{editing ? "Change the details and save." : "Fill in the details to create a booking."}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <label>
          Title
          <input
            value={form.title}
            onChange={set("title")}
            placeholder="e.g. Dentist appointment"
            minLength={2}
            maxLength={255}
            required
            autoFocus
          />
        </label>

        <div className={editing ? "grid-2" : ""}>
          <label>
            Date & time
            <input type="datetime-local" value={form.booking_date} onChange={set("booking_date")} required />
          </label>

          {editing && (
            <label>
              Status
              <select value={form.status} onChange={set("status")}>
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          )}
        </div>

        <label>
          Notes (optional)
          <textarea rows={3} value={form.notes} onChange={set("notes")} placeholder="Anything worth remembering" />
        </label>

        {error && <p className="error">{error}</p>}

        <div className="row end">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn primary" disabled={busy}>
            {busy ? "Saving…" : editing ? "Save changes" : "Create booking"}
          </button>
        </div>
      </form>
    </div>
  );
}
