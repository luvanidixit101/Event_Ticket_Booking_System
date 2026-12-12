import React from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Users } from "lucide-react";
import { EventItem } from "../../types/event";
import { formatCurrency, formatDateTime } from "../../utils/formatters";
import { getEventImage } from "../../utils/eventImages";

interface EventCardProps {
  event: EventItem;
}

const CATEGORY_COLORS: Record<string, string> = {
  Concert: "bg-rose-600 text-white",
  Conference: "bg-indigo-600 text-white",
  Sports: "bg-emerald-600 text-white",
  Theatre: "bg-amber-600 text-white",
  Other: "bg-slate-700 text-white",
};

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const unavailable = event.is_sold_out || event.has_started;
  const badgeClass = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.Other;
  const dateObj = new Date(event.event_date);
  const monthLabel = dateObj.toLocaleString("en-IN", { month: "short" }).toUpperCase();
  const dayLabel = dateObj.getDate();

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative h-48 w-full overflow-hidden bg-slate-900">
        <img
          src={getEventImage(event)}
          alt={event.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/20" />

        <div className="absolute left-3 top-3 flex flex-col items-center rounded-xl bg-white/95 px-2.5 py-1 text-center shadow-sm backdrop-blur">
          <span className="text-[10px] font-bold tracking-wider text-rose-600">{monthLabel}</span>
          <span className="text-base font-extrabold leading-tight text-slate-900">{dayLabel}</span>
        </div>

        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-semibold shadow-sm ${badgeClass}`}
        >
          {event.category}
        </span>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <span className="rounded-lg bg-slate-950/75 px-2.5 py-1 text-xs font-bold text-white backdrop-blur">
            {formatCurrency(event.ticket_price)}
          </span>
          {event.is_sold_out ? (
            <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-semibold text-white">
              Sold Out
            </span>
          ) : event.has_started ? (
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-white">
              Started
            </span>
          ) : (
            <span className="rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-xs font-semibold text-white">
              Available
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-lg font-bold text-slate-900 group-hover:text-brand-600">
          {event.name}
        </h3>

        <div className="mt-2.5 space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-rose-500" />
            <span className="line-clamp-1">{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-brand-500" />
            <span>{formatDateTime(event.event_date)}</span>
          </p>
          <p className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              {event.available_seats} of {event.total_seats} seats available
            </span>
          </p>
        </div>

        <div className="mt-auto pt-4">
          <div className="flex gap-2 border-t border-slate-100 pt-4">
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
                className="flex-1 rounded-lg bg-rose-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-sm hover:bg-rose-700"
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
