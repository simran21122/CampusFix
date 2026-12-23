import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";

const NotificationContext = createContext(null);
const icons = { success: CheckCircle2, error: AlertCircle, warning: TriangleAlert, info: Info };

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const recent = useRef(new Map());

  const dismiss = useCallback((id) => {
    setNotifications((items) => items.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback((message, type = "info", options = {}) => {
    const text = String(message || "").trim();
    if (!text) return;
    const key = `${type}:${text}`;
    const now = Date.now();
    const previous = recent.current.get(key) || 0;
    if (now - previous < 750) return;
    recent.current.set(key, now);
    const id = `${now}-${Math.random().toString(36).slice(2)}`;
    setNotifications((items) => [...items, { id, message: text, type, duration: options.duration ?? 4000 }]);
  }, []);

  useEffect(() => () => recent.current.clear(), []);

  return (
    <NotificationContext.Provider value={{ notify, dismiss }}>
      {children}
      <div className="toast-region" aria-live="polite" aria-atomic="false">
        {notifications.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

function Toast({ toast, onDismiss }) {
  const Icon = icons[toast.type] || Info;
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), toast.duration);
    return () => window.clearTimeout(timer);
  }, [onDismiss, toast.duration, toast.id]);

  return (
    <div className={`toast toast-${toast.type}`} role={toast.type === "error" ? "alert" : "status"}>
      <Icon className="toast-icon" size={20} aria-hidden="true" />
      <p>{toast.message}</p>
      <button type="button" onClick={() => onDismiss(toast.id)} aria-label="Dismiss notification"><X size={17} /></button>
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useNotifications = () => useContext(NotificationContext);
