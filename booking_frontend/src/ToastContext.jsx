import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { AlertIcon, CheckIcon, CloseIcon } from "./components/Icons";

// Toasts are the small messages in the corner ("Booking saved").
// Any component can show one:   const toast = useToast();   toast.success("Saved!");

const ToastContext = createContext(null);

const LIFETIME_MS = 3800; // how long a toast stays on screen

export function ToastProvider({ children }) {
  // The toasts that are on screen right now
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (message, type) => {
      const id = Date.now() + Math.random();
      // keep at most 4 on screen: drop the oldest ones
      setToasts((list) => [...list.slice(-3), { id, message, type }]);
      setTimeout(() => dismiss(id), LIFETIME_MS);
    },
    [dismiss]
  );

  // The three helpers other components use. useMemo keeps this object the same
  // between renders, so components that read it are not redrawn for nothing.
  const value = useMemo(
    () => ({
      success: (message) => show(message, "success"),
      error: (message) => show(message, "error"),
      info: (message) => show(message, "info"),
    }),
    [show]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <span className="toast-icon">{t.type === "error" ? <AlertIcon size={16} /> : <CheckIcon size={16} />}</span>
            <span className="toast-text">{t.message}</span>
            <button type="button" className="icon-btn toast-close" onClick={() => dismiss(t.id)} aria-label="Dismiss">
              <CloseIcon size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
