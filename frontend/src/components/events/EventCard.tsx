import React from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Users, Ticket } from "lucide-react";
import { EventItem } from "../../types/event";
import { formatCurrency, formatDateTime } from "../../utils/formatters";

interface EventCardProps {
  event: EventItem;
}

const CATEGORY_COLORS: Record<string, string> = {
  Concert: "bg-purple-50 text-purple-700 border-purple-200",
  Conference: "bg-blue-50 text-blue-700 border-blue-200",
  Sports: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Theatre: "bg-amber-50 text-amber-700 border-amber-200",
  Other: "bg-slate-100 text-slate-700 border-slate-200",
};

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const unavailable = event.is_sold_out || event.has_started;
  const badgeClass = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.Other;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative h-44 w-full bg-gradient-to-br from-brand-600 via-indigo-600 to-purple-700">
        {event.image ? (
          <img src={event.image} alt={event.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center text-white/90">
            <Ticket className="mb-2 h-10 w-10 opacity-80" />
            <span className="text-xs font-semibold uppercase tracking-widest opacity-80">
              {event.event_code}
            </span>
          </div>
        )}
        <span
          className={`absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
        >
          {event.category}
        </span>
        {event.is_sold_out && (
          <span className="absolute right-3 top-3 rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-semibold text-white">
            Sold Out
          </span>
        )}
        {!event.is_sold_out && event.has_started && (
          <span className="absolute right-3 top-3 rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-white">
            Started
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-lg font-bold text-slate-900">{event.name}</h3>

        <div className="mt-3 space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="line-clamp-1">{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{formatDateTime(event.event_date)}</span>
          </p>
          <p className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              {event.available_seats} of {event.total_seats} seats available
            </span>
          </p>
        </div>

        <div className="mt-auto pt-5">
          <div className="mb-4 flex items-baseline justify-between border-t border-slate-100 pt-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Ticket Price
            </span>
            <span className="text-lg font-bold text-slate-900">
              {formatCurrency(event.ticket_price)}
            </span>
          </div>

          <div className="flex gap-2">
            <Link
              to={`/events/${event.id}`}
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              View Details
            </Link>
            {unavailable ? (
              <button
                type="button"
                disabled
                className="flex-1 cursor-not-allowed rounded-lg bg-slate-200 px-3 py-2 text-sm font-semibold text-slate-500"
              >
                {event.has_started ? "Event Started" : "Sold Out"}
              </button>
            ) : (
              <Link
                to={`/events/${event.id}#book`}
                className="flex-1 rounded-lg bg-brand-600 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-brand-700"
              >
                Book Tickets
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export default EventCard;
