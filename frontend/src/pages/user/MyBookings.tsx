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
          <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
          <p className="text-sm text-slate-500">View your ticket history and manage cancellations.</p>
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
              className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                statusFilter === tab.value
                  ? "bg-brand-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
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
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Ticket className="mx-auto mb-3 h-10 w-10 text-slate-400" />
          <h2 className="text-lg font-semibold text-slate-800">No bookings found</h2>
          <p className="mt-1 text-sm text-slate-500">
            Explore upcoming events and book your first ticket.
          </p>
          <Link
            to="/events"
            className="mt-4 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-400">
                    Booking #{booking.id}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      booking.status === "CONFIRMED"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900">{booking.event.name}</h2>
                <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {booking.event.venue}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    {formatDateTime(booking.event.event_date)}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Booked on {formatDateTime(booking.booking_date)} • {booking.tickets} ticket
                  {booking.tickets > 1 ? "s" : ""} • Total:{" "}
                  <span className="font-semibold text-slate-800">
                    {formatCurrency(booking.total_price)}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDetail(booking)}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Details
                </button>
                {booking.can_cancel && (
                  <button
                    type="button"
                    onClick={() => setConfirmTarget(booking)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Cancel Booking #{confirmTarget.id}?</h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to cancel your {confirmTarget.tickets} ticket(s) for{" "}
              <span className="font-semibold">{confirmTarget.event.name}</span>? The seats will be
              restored immediately.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmTarget(null)}
                disabled={cancellingId !== null}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={cancellingId !== null}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {cancellingId !== null ? "Cancelling..." : "Confirm Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Booking #{selectedDetail.id}</h3>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Event</dt>
                <dd className="font-semibold text-slate-900">{selectedDetail.event.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Event Code</dt>
                <dd className="font-medium text-slate-800">{selectedDetail.event.event_code}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Venue</dt>
                <dd className="font-medium text-slate-800">{selectedDetail.event.venue}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Event Date</dt>
                <dd className="font-medium text-slate-800">
                  {formatDateTime(selectedDetail.event.event_date)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Tickets</dt>
                <dd className="font-semibold text-slate-900">{selectedDetail.tickets}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Price at Booking</dt>
                <dd className="font-medium text-slate-800">
                  {formatCurrency(selectedDetail.ticket_price_at_booking)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2">
                <dt className="font-semibold text-slate-700">Total Amount</dt>
                <dd className="font-bold text-brand-700">
                  {formatCurrency(selectedDetail.total_price)}
                </dd>
              </div>
            </dl>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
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
