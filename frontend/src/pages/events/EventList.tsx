import React, { useCallback, useEffect, useState } from "react";
import { CalendarX, Music, Briefcase, Trophy, Theater, Sparkles } from "lucide-react";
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

const CATEGORY_TABS = [
  { label: "All Events", value: "", icon: Sparkles },
  { label: "Concert", value: "Concert", icon: Music },
  { label: "Conference", value: "Conference", icon: Briefcase },
  { label: "Sports", value: "Sports", icon: Trophy },
  { label: "Theatre", value: "Theatre", icon: Theater },
];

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
      <section className="relative overflow-hidden rounded-2xl bg-slate-900 text-white shadow-md">
        <img
          src="/images/hero-banner.jpg"
          alt="Live events across India"
          className="h-52 w-full object-cover opacity-55 sm:h-60"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10">
          <span className="mb-2 inline-block w-fit rounded-full bg-rose-600/90 px-3 py-0.5 text-xs font-semibold uppercase tracking-wider">
            Live Experiences
          </span>
          <h1 className="max-w-xl text-2xl font-extrabold sm:text-4xl">
            Discover &amp; Book Unforgettable Events
          </h1>
          <p className="mt-2 max-w-lg text-sm text-slate-200">
            Showing {count} upcoming event{count === 1 ? "" : "s"} across concerts, conferences,
            sports, and theatre.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {CATEGORY_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = (filters.category || "") === tab.value;
          return (
            <button
              key={tab.label}
              type="button"
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  category: tab.value || undefined,
                  page: 1,
                }))
              }
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
                active
                  ? "bg-rose-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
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
            Try adjusting your search keywords, city, or category filters.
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
