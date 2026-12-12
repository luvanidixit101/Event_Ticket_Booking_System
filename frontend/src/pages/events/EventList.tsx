import React, { useCallback, useEffect, useState } from "react";
import { CalendarX } from "lucide-react";
import { eventService } from "../../services/eventService";
import { EventItem, EventSearchParams } from "../../types/event";
import { getApiErrorMessage } from "../../utils/formatters";
import { useNotification } from "../../context/NotificationContext";
import EventCard from "../../components/events/EventCard";
import EventFilterBar from "../../components/events/EventFilterBar";
import Spinner from "../../components/common/Spinner";

const INITIAL_FILTERS: EventSearchParams = {
  ordering: "event_date",
  page: 1,
};

const EventList: React.FC = () => {
  const { notify } = useNotification();
  const [filters, setFilters] = useState<EventSearchParams>(INITIAL_FILTERS);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [count, setCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const hasFilters = Boolean(
        filters.name ||
          filters.venue ||
          filters.category ||
          filters.start_date ||
          filters.end_date ||
          filters.min_price ||
          filters.max_price
      );
      const data = hasFilters
        ? await eventService.searchEvents(filters)
        : await eventService.getEvents(filters);
      setEvents(data.results);
      setCount(data.count);
      setTotalPages(data.total_pages || 1);
    } catch (err) {
      notify("error", getApiErrorMessage(err, "Failed to load events."));
    } finally {
      setLoading(false);
    }
  }, [filters, notify]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Upcoming Events</h1>
          <p className="text-sm text-slate-500">
            Browse, search, and book tickets for {count} upcoming event{count === 1 ? "" : "s"}.
          </p>
        </div>
      </div>

      <EventFilterBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      {loading ? (
        <Spinner label="Loading upcoming events..." />
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <CalendarX className="mb-3 h-10 w-10 text-slate-400" />
          <h2 className="text-lg font-semibold text-slate-800">No events found</h2>
          <p className="mt-1 text-sm text-slate-500">
            Try adjusting your search keywords or clearing filters.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={(filters.page || 1) <= 1}
                onClick={() => setFilters((prev) => ({ ...prev, page: (prev.page || 1) - 1 }))}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-slate-600">
                Page {filters.page || 1} of {totalPages}
              </span>
              <button
                type="button"
                disabled={(filters.page || 1) >= totalPages}
                onClick={() => setFilters((prev) => ({ ...prev, page: (prev.page || 1) + 1 }))}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default EventList;
