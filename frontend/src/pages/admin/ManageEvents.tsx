import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Armchair, Search } from "lucide-react";
import { eventService } from "../../services/eventService";
import { EventItem } from "../../types/event";
import { formatCurrency, formatDateTime, getApiErrorMessage } from "../../utils/formatters";
import { useNotification } from "../../context/NotificationContext";
import Spinner from "../../components/common/Spinner";

const ManageEvents: React.FC = () => {
  const { notify } = useNotification();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [seatsTarget, setSeatsTarget] = useState<EventItem | null>(null);
  const [additionalSeats, setAdditionalSeats] = useState("10");
  const [busy, setBusy] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await eventService.getEvents({
        include_past: true,
        name: search.trim() || undefined,
        page_size: 50,
      });
      setEvents(data.results);
    } catch (err) {
      notify("error", getApiErrorMessage(err, "Failed to load events."));
    } finally {
      setLoading(false);
    }
  }, [search, notify]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const res = await eventService.deleteEvent(deleteTarget.id);
      setEvents((prev) => prev.filter((e) => e.id !== deleteTarget.id));
      notify("success", res.message || "Event deleted successfully.");
      setDeleteTarget(null);
    } catch (err) {
      notify("error", getApiErrorMessage(err, "Failed to delete event."));
    } finally {
      setBusy(false);
    }
  };

  const handleAddSeats = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seatsTarget) return;
    const qty = parseInt(additionalSeats, 10);
    if (Number.isNaN(qty) || qty < 1) {
      notify("error", "Please enter a valid number of seats (at least 1).");
      return;
    }
    setBusy(true);
    try {
      const updated = await eventService.addSeats(seatsTarget.id, qty);
      setEvents((prev) => prev.map((ev) => (ev.id === updated.id ? updated : ev)));
      notify("success", "Seats updated successfully.");
      setSeatsTarget(null);
    } catch (err) {
      notify("error", getApiErrorMessage(err, "Failed to add seats."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Manage Events</h1>
          <p className="text-sm text-zinc-400">Add, edit, delete, or add seats to events.</p>
        </div>
        <Link
          to="/admin/events/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#e11d48] px-4 py-2 text-sm font-semibold text-white hover:bg-[#be123c]"
        >
          <Plus className="h-4 w-4" />
          Add Event
        </Link>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-zinc-500" />
        <input
          type="text"
          placeholder="Search events by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-zinc-700 bg-[#14161d] py-2 pl-9 pr-3 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none"
        />
      </div>

      {loading ? (
        <Spinner label="Loading events..." />
      ) : events.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 bg-[#14161d] p-12 text-center text-sm text-zinc-400">
          No events found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-[#14161d]">
          <table className="min-w-full divide-y divide-zinc-800 text-sm">
            <thead className="bg-[#0d0e12] text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {events.map((ev) => (
                <tr key={ev.id} className="hover:bg-zinc-900/60">
                  <td className="px-4 py-3 font-mono text-xs text-zinc-400">{ev.event_code}</td>
                  <td className="px-4 py-3">
                    <Link to={`/events/${ev.id}`} className="font-semibold text-white hover:text-rose-400">
                      {ev.name}
                    </Link>
                    <p className="text-xs text-zinc-400">{ev.venue}</p>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{ev.category}</td>
                  <td className="px-4 py-3 text-zinc-400">{formatDateTime(ev.event_date)}</td>
                  <td className="px-4 py-3 font-medium text-emerald-400">{formatCurrency(ev.ticket_price)}</td>
                  <td className="px-4 py-3 text-zinc-300">
                    {ev.available_seats} / {ev.total_seats}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSeatsTarget(ev);
                          setAdditionalSeats("10");
                        }}
                        title="Add Seats"
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-zinc-500"
                      >
                        <Armchair className="h-3.5 w-3.5" />
                        Add Seats
                      </button>
                      <Link
                        to={`/admin/events/${ev.id}/edit`}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-zinc-500"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(ev)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 px-2.5 py-1.5 text-xs font-medium text-rose-400 hover:bg-rose-950/50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#14161d] p-6 shadow-xl">
            <h3 className="text-lg font-bold text-white">Delete {deleteTarget.name}?</h3>
            <p className="mt-2 text-sm text-zinc-400">
              If this event has existing bookings, it will be safely archived to preserve historical
              booking records.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={busy}
                className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={busy}
                className="rounded-lg bg-[#e11d48] px-4 py-2 text-sm font-semibold text-white hover:bg-[#be123c]"
              >
                {busy ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {seatsTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form onSubmit={handleAddSeats} className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#14161d] p-6 shadow-xl">
            <h3 className="text-lg font-bold text-white">Add Seats to {seatsTarget.name}</h3>
            <p className="mt-1 text-sm text-zinc-400">
              Current availability: {seatsTarget.available_seats} / {seatsTarget.total_seats} seats
            </p>
            <div className="mt-4">
              <label htmlFor="add-seats-qty" className="mb-1 block text-sm font-medium text-zinc-300">
                Additional Seats
              </label>
              <input
                id="add-seats-qty"
                type="number"
                min="1"
                required
                value={additionalSeats}
                onChange={(e) => setAdditionalSeats(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-[#0d0e12] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSeatsTarget(null)}
                disabled={busy}
                className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[#e11d48] px-4 py-2 text-sm font-semibold text-white hover:bg-[#be123c]"
              >
                {busy ? "Updating..." : "Add Seats"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ManageEvents;
