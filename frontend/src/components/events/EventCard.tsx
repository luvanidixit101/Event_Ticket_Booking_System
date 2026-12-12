import React from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Share2 } from "lucide-react";
import { EventItem } from "../../types/event";
import { formatCurrency, formatDateTime } from "../../utils/formatters";
import { getEventImage } from "../../utils/eventImages";

interface EventCardProps {
  event: EventItem;
}

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const unavailable = event.is_sold_out || event.has_started;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#14161d] p-3.5 shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-700">
      <Link to={`/events/${event.id}`} className="relative block h-44 w-full overflow-hidden rounded-lg bg-zinc-900">
        <img
          src={getEventImage(event)}
          alt={event.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute left-2.5 top-2.5 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-zinc-200 backdrop-blur">
          {event.category}
        </span>
        {event.is_sold_out && (
          <span className="absolute right-2.5 top-2.5 rounded-md bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white">
            Sold Out
          </span>
        )}
        {!event.is_sold_out && event.has_started && (
          <span className="absolute right-2.5 top-2.5 rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold text-zinc-200">
            Started
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col pt-3.5">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/events/${event.id}`} className="line-clamp-2 text-sm font-bold text-white hover:text-rose-400">
            {event.name}
          </Link>
          <Link
            to={`/events/${event.id}`}
            aria-label="View Details"
            title="View Details"
            className="shrink-0 rounded-md p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <Share2 className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-2.5 space-y-1.5 text-xs text-zinc-400">
          <p className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            <span className="line-clamp-1">{event.venue}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            <span className="line-clamp-1">{formatDateTime(event.event_date)}</span>
          </p>
          <p className="text-[11px] text-zinc-500">
            {event.available_seats} of {event.total_seats} seats available
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          {unavailable ? (
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded-lg bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-500"
            >
              {event.has_started ? "Event Started" : "Sold Out"}
            </button>
          ) : (
            <Link
              to={`/events/${event.id}#book`}
              className="rounded-lg bg-[#e11d48] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#be123c]"
            >
              Book Tickets
            </Link>
          )}
          <span className="text-xs font-semibold text-emerald-400">
            From {formatCurrency(event.ticket_price)}
          </span>
        </div>
      </div>
    </article>
  );
};

export default EventCard;
