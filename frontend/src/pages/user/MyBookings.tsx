import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Ticket, XCircle } from "lucide-react";
import { bookingService } from "../../services/bookingService";
import { BookingItem } from "../../types/booking";
import { formatCurrency, formatDateTime, getApiErrorMessage } from "../../utils/formatters";
import { useNotification } from "../../context/NotificationContext";
import Spinner from "../../components/common/Spinner";

const MyBookings: React.FC = () => {
  const { notify } = useNotification();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<BookingItem | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<BookingItem | null>(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await bookingService.getMyBookings(
        statusFilter ? { status: statusFilter } : {}
      );
      setBookings(data.results);
    } catch (err) {
      notify("error", getApiErrorMessage(err, "Failed to load bookings."));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, notify]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleConfirmCancel = async () => {
    if (!confirmTarget) return;
    setCancellingId(confirmTarget.id);
    try {
      const updated = await bookingService.cancelBooking(confirmTarget.id);
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      notify("success", "Booking cancelled successfully.");
      setConfirmTarget(null);
    } catch (err) {
      notify("error", getApiErrorMessage(err, "Could not cancel booking."));
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">My Bookings</h1>
          <p className="text-sm text-zinc-400">View your ticket history and manage cancellations.</p>
        </div>

        <div className="flex gap-2">
          {[
            { label: "All", value: "" },
            { label: "Confirmed", value: "CONFIRMED" },
            { label: "Cancelled", value: "CANCELLED" },
          ].map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.value
                  ? "bg-[#e11d48] text-white"
                  : "border border-zinc-700 bg-[#14161d] text-zinc-300 hover:border-zinc-500"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading your bookings..." />
      ) : bookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 bg-[#14161d] py-16 text-center">
          <Ticket className="mx-auto mb-3 h-10 w-10 text-zinc-500" />
          <h2 className="text-lg font-semibold text-white">No bookings found</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Explore upcoming events and book your first ticket.
          </p>
          <Link
            to="/events"
            className="mt-4 inline-block rounded-lg bg-[#e11d48] px-4 py-2 text-sm font-semibold text-white hover:bg-[#be123c]"
          >
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-800 bg-[#14161d] p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-zinc-400">
                    Booking #{booking.id}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      booking.status === "CONFIRMED"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-rose-500/15 text-rose-400"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-white">{booking.event.name}</h2>
                <div className="flex flex-wrap gap-4 text-sm text-zinc-400">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-zinc-500" />
                    {booking.event.venue}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-zinc-500" />
                    {formatDateTime(booking.event.event_date)}
                  </span>
                </div>
                <p className="text-xs text-zinc-400">
                  Booked on {formatDateTime(booking.booking_date)} • {booking.tickets} ticket
                  {booking.tickets > 1 ? "s" : ""} • Total:{" "}
                  <span className="font-semibold text-emerald-400">
                    {formatCurrency(booking.total_price)}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDetail(booking)}
                  className="rounded-lg border border-zinc-700 px-3.5 py-2 text-sm font-medium text-zinc-200 hover:border-zinc-500"
                >
                  Details
                </button>
                {booking.can_cancel && (
                  <button
                    type="button"
                    onClick={() => setConfirmTarget(booking)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3.5 py-2 text-sm font-semibold text-rose-400 hover:bg-rose-950/70"
                  >
                    <XCircle className="h-4 w-4" />
                    Cancel Booking
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {confirmTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#14161d] p-6 shadow-xl">
            <h3 className="text-lg font-bold text-white">Cancel Booking #{confirmTarget.id}?</h3>
            <p className="mt-2 text-sm text-zinc-400">
              Are you sure you want to cancel your {confirmTarget.tickets} ticket(s) for{" "}
              <span className="font-semibold text-white">{confirmTarget.event.name}</span>? The seats will be
              restored immediately.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmTarget(null)}
                disabled={cancellingId !== null}
                className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={cancellingId !== null}
                className="rounded-lg bg-[#e11d48] px-4 py-2 text-sm font-semibold text-white hover:bg-[#be123c] disabled:opacity-60"
              >
                {cancellingId !== null ? "Cancelling..." : "Confirm Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#14161d] p-6 shadow-xl">
            <h3 className="text-lg font-bold text-white">Booking #{selectedDetail.id}</h3>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-zinc-400">Event</dt>
                <dd className="font-semibold text-white">{selectedDetail.event.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-400">Event Code</dt>
                <dd className="font-medium text-zinc-200">{selectedDetail.event.event_code}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-400">Venue</dt>
                <dd className="font-medium text-zinc-200">{selectedDetail.event.venue}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-400">Event Date</dt>
                <dd className="font-medium text-zinc-200">
                  {formatDateTime(selectedDetail.event.event_date)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-400">Tickets</dt>
                <dd className="font-semibold text-white">{selectedDetail.tickets}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-400">Price at Booking</dt>
                <dd className="font-medium text-zinc-200">
                  {formatCurrency(selectedDetail.ticket_price_at_booking)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-zinc-800 pt-2">
                <dt className="font-semibold text-zinc-300">Total Amount</dt>
                <dd className="font-bold text-emerald-400">
                  {formatCurrency(selectedDetail.total_price)}
                </dd>
              </div>
            </dl>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="rounded-lg bg-[#e11d48] px-4 py-2 text-sm font-semibold text-white hover:bg-[#be123c]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
