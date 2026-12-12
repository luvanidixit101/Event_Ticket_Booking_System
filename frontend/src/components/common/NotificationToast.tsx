import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useNotification } from "../../context/NotificationContext";

const NotificationToast: React.FC = () => {
  const { notifications, dismiss } = useNotification();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-2">
      {notifications.map((n) => {
        const styles =
          n.type === "success"
            ? "border-emerald-200 bg-emerald-50 text-emerald-900"
            : n.type === "error"
            ? "border-rose-200 bg-rose-50 text-rose-900"
            : "border-indigo-200 bg-indigo-50 text-indigo-900";

        const Icon =
          n.type === "success" ? CheckCircle2 : n.type === "error" ? AlertCircle : Info;

        return (
          <div
            key={n.id}
            role="alert"
            className={`flex items-start gap-3 rounded-xl border p-4 shadow-lg transition-all ${styles}`}
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0" />
            <p className="flex-1 text-sm font-medium">{n.message}</p>
            <button
              type="button"
              onClick={() => dismiss(n.id)}
              aria-label="Close notification"
              className="rounded p-0.5 opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default NotificationToast;
