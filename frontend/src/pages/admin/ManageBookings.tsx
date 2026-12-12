import React, { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { bookingService } from "../../services/bookingService";
import { BookingItem } from "../../types/booking";
import { formatCurrency, formatDateTime, getApiErrorMessage } from "../../utils/formatters";
import { useNotification } from "../../context/NotificationContext";
import Spinner from "../../components/common/Spinner";

const ManageBookings: React.FC = () => {
  const { notify } = useNotification();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [bookingId, setBookingId] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await bookingService.getAdminBookings({
        booking_id: bookingId.trim() || undefined,
        status: statusFilter || undefined,
      });
      setBookings(data.results);
    } catch (err) {
      notify("error", getApiErrorMessage(err, "Failed to load bookings."));
    } finally {
      setLoading(false);
    }
  }, [bookingId, statusFilter, notify]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manage Bookings</h1>
        <p className="text-sm text-slate-500">View all customer bookings, filter by status, or search by booking ID.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative w-64">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Booking ID..."
            value={bookingId}
            onChange={(e) => setBookingId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter bookings by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <Spinner label="Loading all bookings..." />
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No bookings match the current filter.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Tickets</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Booked At</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">#{b.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{b.user.name}</p>
                    <p className="text-xs text-slate-500">{b.user.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{b.event.name}</p>
                    <p className="text-xs text-slate-500">{b.event.event_code}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{b.tickets}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {formatCurrency(b.total_price)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{formatDateTime(b.booking_date)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        b.status === "CONFIRMED"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageBookings;
