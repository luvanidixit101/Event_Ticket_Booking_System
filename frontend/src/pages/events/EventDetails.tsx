import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, CheckCircle2, MapPin, Ticket, Users } from "lucide-react";
import { eventService } from "../../services/eventService";
import { bookingService } from "../../services/bookingService";
import { EventItem } from "../../types/event";
import { BookingItem } from "../../types/booking";
import { formatCurrency, formatDateTime, getApiErrorMessage } from "../../utils/formatters";
import { useNotification } from "../../context/NotificationContext";
import Spinner from "../../components/common/Spinner";

const EventDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState(1);
  const [reviewing, setReviewing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const data = await eventService.getEventById(id);
        setEvent(data);
      } catch (err) {
        notify("error", getApiErrorMessage(err, "Could not load event details."));
        navigate("/events");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate, notify]);

  if (loading) return <Spinner label="Loading event details..." />;
  if (!event) return null;

  const unavailable = event.is_sold_out || event.has_started;
  const unitPrice = parseFloat(event.ticket_price);
  const totalPrice = unitPrice * tickets;

  const handleProceedReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (tickets < 1) {
      notify("error", "Please select at least one ticket.");
      return;
    }
    if (tickets > event.available_seats) {
      notify("error", "Selected ticket quantity exceeds available seats.");
      return;
    }
    setReviewing(true);
  };

  const handleConfirmBooking = async () => {
    setSubmitting(true);
    try {
      const booking = await bookingService.bookTickets(event.id, tickets);
      setConfirmedBooking(booking);
      setEvent((prev) =>
        prev
          ? {
              ...prev,
              available_seats: prev.available_seats - tickets,
              is_sold_out: prev.available_seats - tickets <= 0,
            }
          : prev
      );
      setReviewing(false);
      notify("success", "Booking confirmed successfully.");
    } catch (err) {
      notify("error", getApiErrorMessage(err, "Booking failed."));
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Booking Confirmed!</h1>
        <p className="mt-1 text-sm text-slate-600">
          Booking Reference <span className="font-semibold">#{confirmedBooking.id}</span>
        </p>

        <div className="mt-6 space-y-2 rounded-xl bg-slate-50 p-4 text-left text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Event</span>
            <span className="font-semibold text-slate-900">{confirmedBooking.event.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Venue</span>
            <span className="font-medium text-slate-800">{confirmedBooking.event.venue}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Tickets</span>
            <span className="font-semibold text-slate-900">{confirmedBooking.tickets}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2">
            <span className="font-semibold text-slate-700">Total Paid</span>
            <span className="text-base font-bold text-brand-700">
              {formatCurrency(confirmedBooking.total_price)}
            </span>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <Link
            to="/my-bookings"
            className="flex-1 rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Go to My Bookings
          </Link>
          <Link
            to="/events"
            className="flex-1 rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Browse More Events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </Link>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="h-64 w-full bg-gradient-to-br from-brand-600 via-indigo-600 to-purple-700">
              {event.image ? (
                <img src={event.image} alt={event.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-white/90">
                  <Ticket className="mb-2 h-14 w-14 opacity-80" />
                  <span className="text-sm font-semibold uppercase tracking-widest">
                    {event.event_code}
                  </span>
                </div>
              )}
            </div>

            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                  {event.category}
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  Code: {event.event_code}
                </span>
              </div>

              <h1 className="mt-3 text-3xl font-bold text-slate-900">{event.name}</h1>

              <div className="mt-4 grid gap-3 border-y border-slate-100 py-4 text-sm text-slate-600 sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-brand-600" />
                  <span>{event.venue}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-brand-600" />
                  <span>{formatDateTime(event.event_date)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-brand-600" />
                  <span>
                    {event.available_seats} / {event.total_seats} seats left
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                  About this event
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {event.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        <aside id="book" className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Book Tickets</h2>
          <p className="mt-1 text-sm text-slate-500">
            Price per ticket:{" "}
            <span className="font-semibold text-slate-900">{formatCurrency(event.ticket_price)}</span>
          </p>

          {unavailable ? (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
              {event.has_started
                ? "This event has already started. Bookings are closed."
                : "This event is sold out."}
            </div>
          ) : reviewing ? (
            <div className="mt-5 space-y-4">
              <div className="rounded-xl bg-slate-50 p-4 text-sm">
                <p className="font-semibold text-slate-800">Review Booking</p>
                <div className="mt-2 flex justify-between text-slate-600">
                  <span>Tickets</span>
                  <span>{tickets}</span>
                </div>
                <div className="mt-1 flex justify-between font-bold text-slate-900">
                  <span>Total Amount</span>
                  <span>{formatCurrency(totalPrice)}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setReviewing(false)}
                  disabled={submitting}
                  className="flex-1 rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBooking}
                  disabled={submitting}
                  className="flex-1 rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {submitting ? "Confirming..." : "Confirm Booking"}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleProceedReview} className="mt-5 space-y-4">
              <div>
                <label htmlFor="ticket-qty" className="mb-1 block text-sm font-medium text-slate-700">
                  Number of Tickets
                </label>
                <input
                  id="ticket-qty"
                  type="number"
                  min={1}
                  max={event.available_seats}
                  value={tickets}
                  onChange={(e) => setTickets(Math.max(1, parseInt(e.target.value || "1", 10)))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
                <span className="text-sm font-medium text-slate-600">Total Price</span>
                <span className="text-xl font-bold text-brand-700">
                  {formatCurrency(totalPrice)}
                </span>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
              >
                Proceed to Confirmation
              </button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
};

export default EventDetails;
