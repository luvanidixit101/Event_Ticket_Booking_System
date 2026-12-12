import React from "react";
import { Search, RotateCcw, MapPin } from "lucide-react";
import { EventSearchParams } from "../../types/event";

interface EventFilterBarProps {
  filters: EventSearchParams;
  onChange: (next: EventSearchParams) => void;
  onReset: () => void;
}

const CATEGORIES = ["Concert", "Conference", "Sports", "Theatre", "Other"];
const POPULAR_CITIES = ["Mumbai", "Delhi", "Bengaluru", "Ahmedabad", "Hyderabad", "Pune"];

const EventFilterBar: React.FC<EventFilterBarProps> = ({ filters, onChange, onReset }) => {
  const update = (key: keyof EventSearchParams, value: string) => {
    onChange({
      ...filters,
      [key]: value || undefined,
      page: 1,
    });
  };

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-3">
        <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <MapPin className="h-3.5 w-3.5 text-rose-500" />
          Popular Cities:
        </span>
        {POPULAR_CITIES.map((city) => {
          const active = filters.venue?.toLowerCase() === city.toLowerCase();
          return (
            <button
              key={city}
              type="button"
              onClick={() => update("venue", active ? "" : city)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                active
                  ? "bg-rose-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {city}
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            aria-label="Search by event name"
            placeholder="Search event name..."
            value={filters.name || ""}
            onChange={(e) => update("name", e.target.value)}
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-100"
          />
        </div>

        <input
          type="text"
          aria-label="Search by venue"
          placeholder="Search city or venue..."
          value={filters.venue || ""}
          onChange={(e) => update("venue", e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-100"
        />

        <select
          aria-label="Filter by category"
          value={filters.category || ""}
          onChange={(e) => update("category", e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-100"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort events"
          value={filters.ordering || "event_date"}
          onChange={(e) => update("ordering", e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-100"
        >
          <option value="event_date">Date: Soonest First</option>
          <option value="-event_date">Date: Latest First</option>
          <option value="ticket_price">Price: Low to High</option>
          <option value="-ticket_price">Price: High to Low</option>
        </select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="date"
          aria-label="Start date"
          value={filters.start_date ? filters.start_date.slice(0, 10) : ""}
          onChange={(e) =>
            update("start_date", e.target.value ? `${e.target.value}T00:00:00Z` : "")
          }
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
        />
        <input
          type="date"
          aria-label="End date"
          value={filters.end_date ? filters.end_date.slice(0, 10) : ""}
          onChange={(e) =>
            update("end_date", e.target.value ? `${e.target.value}T23:59:59Z` : "")
          }
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
        />
        <input
          type="number"
          min="0"
          aria-label="Minimum price"
          placeholder="Min price (₹)"
          value={filters.min_price || ""}
          onChange={(e) => update("min_price", e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
        />
        <input
          type="number"
          min="0"
          aria-label="Maximum price"
          placeholder="Max price (₹)"
          value={filters.max_price || ""}
          onChange={(e) => update("max_price", e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
      </div>
    </section>
  );
};

export default EventFilterBar;
