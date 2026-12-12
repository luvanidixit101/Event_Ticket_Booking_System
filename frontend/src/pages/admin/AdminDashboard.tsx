import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Calendar, Ticket, CheckCircle2, XCircle, AlertTriangle, Plus } from "lucide-react";
import { bookingService } from "../../services/bookingService";
import { AdminDashboardStats } from "../../types/booking";
import { getApiErrorMessage } from "../../utils/formatters";
import { useNotification } from "../../context/NotificationContext";
import Spinner from "../../components/common/Spinner";

const AdminDashboard: React.FC = () => {
  const { notify } = useNotification();
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await bookingService.getAdminDashboardStats();
        setStats(data);
      } catch (err) {
        notify("error", getApiErrorMessage(err, "Failed to load admin dashboard."));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [notify]);

  if (loading) return <Spinner label="Loading admin overview..." />;

  const cards = [
    { label: "Total Users", value: stats?.total_users ?? 0, icon: Users, color: "text-blue-400" },
    { label: "Total Events", value: stats?.total_events ?? 0, icon: Calendar, color: "text-rose-500" },
    { label: "Upcoming Events", value: stats?.upcoming_events ?? 0, icon: Calendar, color: "text-indigo-400" },
    { label: "Total Bookings", value: stats?.total_bookings ?? 0, icon: Ticket, color: "text-zinc-300" },
    { label: "Confirmed Bookings", value: stats?.confirmed_bookings ?? 0, icon: CheckCircle2, color: "text-emerald-400" },
    { label: "Cancelled Bookings", value: stats?.cancelled_bookings ?? 0, icon: XCircle, color: "text-rose-400" },
    { label: "Sold-Out Events", value: stats?.sold_out_events ?? 0, icon: AlertTriangle, color: "text-amber-400" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-sm text-zinc-400">System overview, event management, and booking analytics.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/events/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#e11d48] px-4 py-2 text-sm font-semibold text-white hover:bg-[#be123c]"
          >
            <Plus className="h-4 w-4" />
            Add Event
          </Link>
          <Link
            to="/admin/events"
            className="rounded-lg border border-zinc-700 bg-[#14161d] px-4 py-2 text-sm font-semibold text-zinc-200 hover:border-zinc-500"
          >
            Manage Events
          </Link>
          <Link
            to="/admin/bookings"
            className="rounded-lg border border-zinc-700 bg-[#14161d] px-4 py-2 text-sm font-semibold text-zinc-200 hover:border-zinc-500"
          >
            Manage Bookings
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-xl border border-zinc-800 bg-[#14161d] p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-400">{card.label}</span>
                <Icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <p className="mt-2 text-3xl font-bold text-white">{card.value}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminDashboard;
