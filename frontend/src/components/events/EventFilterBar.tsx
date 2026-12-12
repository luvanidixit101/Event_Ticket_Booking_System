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

const inputClass =
  "w-full rounded-lg border border-zinc-700/80 bg-[#0d0e12] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none";

const EventFilterBar: React.FC<EventFilterBarProps> = ({ filters, onChange, onReset }) => {
  const update = (key: keyof EventSearchParams, value: string) => {
    onChange({
      ...filters,
      [key]: value || undefined,
      page: 1,
    });
  };

  return (
    <section className="space-y-4 rounded-xl border border-zinc-800 bg-[#14161d] p-5">
      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-800 pb-3">
        <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          <MapPin className="h-3.5 w-3.5 text-rose-500" />
          Locations:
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
                  ? "bg-[#e11d48] text-white"
                  : "border border-zinc-700 bg-[#0d0e12] text-zinc-300 hover:border-zinc-500 hover:text-white"
              }`}
            >
              {city}
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            aria-label="Search by event name"
            placeholder="Search event name..."
            value={filters.name || ""}
            onChange={(e) => update("name", e.target.value)}
            className={`${inputClass} pl-9`}
          />
        </div>

        <input
          type="text"
          aria-label="Search by venue"
          placeholder="Search city or venue..."
          value={filters.venue || ""}
          onChange={(e) => update("venue", e.target.value)}
          className={inputClass}
        />

        <select
          aria-label="Filter by category"
          value={filters.category || ""}
          onChange={(e) => update("category", e.target.value)}
          className={inputClass}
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
          className={inputClass}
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
          className={inputClass}
        />
        <input
          type="date"
          aria-label="End date"
          value={filters.end_date ? filters.end_date.slice(0, 10) : ""}
          onChange={(e) =>
            update("end_date", e.target.value ? `${e.target.value}T23:59:59Z` : "")
          }
          className={inputClass}
        />
        <input
          type="number"
          min="0"
          aria-label="Minimum price"
          placeholder="Min price (₹)"
          value={filters.min_price || ""}
          onChange={(e) => update("min_price", e.target.value)}
          className={inputClass}
        />
        <input
          type="number"
          min="0"
          aria-label="Maximum price"
          placeholder="Max price (₹)"
          value={filters.max_price || ""}
          onChange={(e) => update("max_price", e.target.value)}
          className={inputClass}
        />
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-[#0d0e12] px-3 py-2 text-sm font-medium text-zinc-200 hover:border-zinc-500 hover:text-white"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
      </div>
    </section>
  );
};

export default EventFilterBar;
