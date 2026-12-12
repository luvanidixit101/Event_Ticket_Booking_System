import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Ticket, CheckCircle2, XCircle, ArrowRight, User as UserIcon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { eventService } from "../../services/eventService";
import { bookingService } from "../../services/bookingService";
import { EventItem } from "../../types/event";
import { BookingItem } from "../../types/booking";
import { formatCurrency, formatDateTime, getApiErrorMessage } from "../../utils/formatters";
import { useNotification } from "../../context/NotificationContext";
import EventCard from "../../components/events/EventCard";
import Spinner from "../../components/common/Spinner";

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { notify } = useNotification();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      try {
        const [evRes, bkRes] = await Promise.all([
          eventService.getEvents({ page_size: 4 }),
          bookingService.getMyBookings(),
        ]);
        setEvents(evRes.results);
        setBookings(bkRes.results);
      } catch (err) {
        notify("error", getApiErrorMessage(err, "Failed to load dashboard."));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [notify]);

  const confirmedCount = bookings.filter((b) => b.status === "CONFIRMED").length;
  const cancelledCount = bookings.filter((b) => b.status === "CANCELLED").length;

  if (loading) return <Spinner label="Loading your dashboard..." />;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-[#14161d] p-6 text-white shadow-lg sm:p-8">
        <img
          src="/images/hero-banner.jpg"
          alt="Events banner"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">
              Welcome back
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{user?.name}</h1>
            <p className="mt-1 text-sm text-zinc-300">{user?.email}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/events"
              className="rounded-lg bg-[#e11d48] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#be123c]"
            >
              Browse Events
            </Link>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-600 bg-black/40 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur hover:border-zinc-400"
            >
              <UserIcon className="h-4 w-4" />
              Profile
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-[#14161d] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-400">Total Bookings</span>
            <Ticket className="h-5 w-5 text-rose-500" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">{bookings.length}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-[#14161d] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-400">Confirmed</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">{confirmedCount}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-[#14161d] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-400">Cancelled</span>
            <XCircle className="h-5 w-5 text-rose-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">{cancelledCount}</p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xl font-bold text-white">
            <Calendar className="h-5 w-5 text-rose-500" />
            Popular Upcoming Events
          </h2>
          <Link
            to="/events"
            className="inline-flex items-center gap-1 text-sm font-semibold text-rose-500 hover:text-rose-400"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {events.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-[#14161d] p-8 text-center text-sm text-zinc-400">
            No upcoming events available right now.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Recent Bookings</h2>
          <Link
            to="/my-bookings"
            className="inline-flex items-center gap-1 text-sm font-semibold text-rose-500 hover:text-rose-400"
          >
            Manage all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {bookings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-[#14161d] p-8 text-center text-sm text-zinc-400">
            You haven&apos;t booked any tickets yet.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-[#14161d]">
            <table className="min-w-full divide-y divide-zinc-800 text-sm">
              <thead className="bg-[#0d0e12] text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Tickets</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {bookings.slice(0, 5).map((booking) => (
                  <tr key={booking.id} className="hover:bg-zinc-900/60">
                    <td className="px-4 py-3 font-medium text-white">#{booking.id}</td>
                    <td className="px-4 py-3 font-medium text-zinc-200">{booking.event.name}</td>
                    <td className="px-4 py-3 text-zinc-400">{formatDateTime(booking.event.event_date)}</td>
                    <td className="px-4 py-3 text-zinc-300">{booking.tickets}</td>
                    <td className="px-4 py-3 font-semibold text-emerald-400">
                      {formatCurrency(booking.total_price)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          booking.status === "CONFIRMED"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-rose-500/15 text-rose-400"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
