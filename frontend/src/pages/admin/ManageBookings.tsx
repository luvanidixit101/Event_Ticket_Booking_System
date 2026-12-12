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
        <h1 className="text-2xl font-bold text-white">Manage Bookings</h1>
        <p className="text-sm text-zinc-400">View all customer bookings, filter by status, or search by booking ID.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative w-64">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search by Booking ID..."
            value={bookingId}
            onChange={(e) => setBookingId(e.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-[#14161d] py-2 pl-9 pr-3 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter bookings by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-zinc-700 bg-[#14161d] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <Spinner label="Loading all bookings..." />
      ) : bookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 bg-[#14161d] p-12 text-center text-sm text-zinc-400">
          No bookings match the current filter.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-[#14161d]">
          <table className="min-w-full divide-y divide-zinc-800 text-sm">
            <thead className="bg-[#0d0e12] text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">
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
            <tbody className="divide-y divide-zinc-800/80">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-zinc-900/60">
                  <td className="px-4 py-3 font-semibold text-white">#{b.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{b.user.name}</p>
                    <p className="text-xs text-zinc-400">{b.user.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{b.event.name}</p>
                    <p className="text-xs text-zinc-400">{b.event.event_code}</p>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{b.tickets}</td>
                  <td className="px-4 py-3 font-semibold text-emerald-400">
                    {formatCurrency(b.total_price)}
                  </td>
                  <td className="px-4 py-3 text-zinc-400">{formatDateTime(b.booking_date)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        b.status === "CONFIRMED"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-rose-500/15 text-rose-400"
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
