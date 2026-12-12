import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarX } from "lucide-react";
import { eventService } from "../../services/eventService";
import { EventItem, EventSearchParams } from "../../types/event";
import { getApiErrorMessage } from "../../utils/formatters";
import { useNotification } from "../../context/NotificationContext";
import EventCard from "../../components/events/EventCard";
import EventFilterBar from "../../components/events/EventFilterBar";
import FeaturedEventSlider from "../../components/events/FeaturedEventSlider";
import Spinner from "../../components/common/Spinner";

type DateQuickTab = "all" | "today" | "tomorrow" | "week";

const EventList: React.FC = () => {
  const { notify } = useNotification();
  const [searchParams] = useSearchParams();
  const [dateTab, setDateTab] = useState<DateQuickTab>("all");
  const [filters, setFilters] = useState<EventSearchParams>(() => ({
    name: searchParams.get("name") || undefined,
    venue: searchParams.get("venue") || undefined,
    category: searchParams.get("category") || undefined,
    ordering: "event_date",
    page: 1,
  }));
  const [events, setEvents] = useState<EventItem[]>([]);
  const [count, setCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      name: searchParams.get("name") || undefined,
      venue: searchParams.get("venue") || undefined,
      category: searchParams.get("category") || undefined,
      page: 1,
    }));
  }, [searchParams]);

  const applyQuickDate = (tab: DateQuickTab) => {
    setDateTab(tab);
    const now = new Date();
    if (tab === "all") {
      setFilters((prev) => ({ ...prev, start_date: undefined, end_date: undefined, page: 1 }));
      return;
    }
    const start = new Date(now);
    const end = new Date(now);
    if (tab === "today") {
      end.setHours(23, 59, 59, 999);
    } else if (tab === "tomorrow") {
      start.setDate(start.getDate() + 1);
      start.setHours(0, 0, 0, 0);
      end.setDate(end.getDate() + 1);
      end.setHours(23, 59, 59, 999);
    } else if (tab === "week") {
      end.setDate(end.getDate() + 7);
      end.setHours(23, 59, 59, 999);
    }
    setFilters((prev) => ({
      ...prev,
      start_date: start.toISOString(),
      end_date: end.toISOString(),
      page: 1,
    }));
  };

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
    <div className="space-y-8">
      {/* IndiaEve-style featured poster slider with thumbnail strip */}
      <FeaturedEventSlider events={events} />

      {/* Browse by Category Thumbnails */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">Explore Categories</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { name: "Concert", img: "/images/concert.jpg" },
            { name: "Conference", img: "/images/conference.jpg" },
            { name: "Sports", img: "/images/sports.jpg" },
            { name: "Theatre", img: "/images/theatre.jpg" },
            { name: "Other", img: "/images/other.jpg" },
          ].map((cat) => {
            const active = filters.category === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    category: active ? undefined : cat.name,
                    page: 1,
                  }))
                }
                className={`group relative h-24 overflow-hidden rounded-xl border text-left transition ${
                  active
                    ? "border-[#e11d48] ring-2 ring-rose-500/40"
                    : "border-zinc-800 hover:border-zinc-600"
                }`}
              >
                <img
                  src={cat.img}
                  alt={cat.name}
                  className="h-full w-full object-cover opacity-70 transition duration-300 group-hover:scale-105 group-hover:opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                <span className="absolute bottom-2.5 left-3 text-sm font-bold text-white">
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* IndiaEve-style Popular Events header + Today / Tomorrow / This Week / All pills */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Popular Events</h1>
          <p className="text-xs text-zinc-400">{count} upcoming event{count === 1 ? "" : "s"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "today", label: "Today" },
              { key: "tomorrow", label: "Tomorrow" },
              { key: "week", label: "This Week" },
              { key: "all", label: "All" },
            ] as const
          ).map((pill) => (
            <button
              key={pill.key}
              type="button"
              onClick={() => applyQuickDate(pill.key)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                dateTab === pill.key
                  ? "bg-[#e11d48] text-white"
                  : "border border-zinc-700 bg-[#14161d] text-zinc-300 hover:border-zinc-500 hover:text-white"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      <EventFilterBar
        filters={filters}
        onChange={setFilters}
        onReset={() => {
          setDateTab("all");
          setFilters({ ordering: "event_date", page: 1 });
        }}
      />

      {loading ? (
        <Spinner label="Loading upcoming events..." />
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-[#14161d] py-16 text-center">
          <CalendarX className="mb-3 h-10 w-10 text-zinc-500" />
          <h2 className="text-lg font-semibold text-white">No events found</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Try adjusting your search keywords, city, or category filters.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                className="rounded-lg border border-zinc-700 bg-[#14161d] px-4 py-2 text-sm font-medium text-zinc-200 hover:border-zinc-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-zinc-400">
                Page {filters.page || 1} of {totalPages}
              </span>
              <button
                type="button"
                disabled={(filters.page || 1) >= totalPages}
                onClick={() => setFilters((prev) => ({ ...prev, page: (prev.page || 1) + 1 }))}
                className="rounded-lg border border-zinc-700 bg-[#14161d] px-4 py-2 text-sm font-medium text-zinc-200 hover:border-zinc-500 disabled:cursor-not-allowed disabled:opacity-40"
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
