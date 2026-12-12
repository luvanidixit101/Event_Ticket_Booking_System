import React, { useState } from "react";
import { EventCategory, EventItem, EventPayload } from "../../types/event";

interface EventFormProps {
  initialData?: EventItem;
  submitLabel: string;
  submitting: boolean;
  onSubmit: (payload: EventPayload) => Promise<void>;
  onCancel: () => void;
}

const CATEGORIES: EventCategory[] = ["Concert", "Conference", "Sports", "Theatre", "Other"];

function toLocalDateTimeInput(isoString?: string): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

const fieldClass =
  "w-full rounded-lg border border-zinc-700 bg-[#0d0e12] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none";

const EventForm: React.FC<EventFormProps> = ({
  initialData,
  submitLabel,
  submitting,
  onSubmit,
  onCancel,
}) => {
  const [eventCode, setEventCode] = useState(initialData?.event_code || "");
  const [name, setName] = useState(initialData?.name || "");
  const [venue, setVenue] = useState(initialData?.venue || "");
  const [category, setCategory] = useState<EventCategory>(initialData?.category || "Concert");
  const [description, setDescription] = useState(initialData?.description || "");
  const [eventDate, setEventDate] = useState(toLocalDateTimeInput(initialData?.event_date));
  const [ticketPrice, setTicketPrice] = useState(initialData?.ticket_price || "");
  const [totalSeats, setTotalSeats] = useState(initialData?.total_seats?.toString() || "");
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!eventCode.trim() || !name.trim() || !venue.trim() || !description.trim() || !eventDate) {
      setError("Please fill in all required fields.");
      return;
    }

    const seatsNum = parseInt(totalSeats, 10);
    if (Number.isNaN(seatsNum) || seatsNum < 1) {
      setError("Total seats must be at least 1.");
      return;
    }

    const priceNum = parseFloat(ticketPrice);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      setError("Ticket price cannot be negative.");
      return;
    }

    await onSubmit({
      event_code: eventCode.trim(),
      name: name.trim(),
      venue: venue.trim(),
      category,
      description: description.trim(),
      event_date: new Date(eventDate).toISOString(),
      ticket_price: ticketPrice,
      total_seats: seatsNum,
      image,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-zinc-800 bg-[#14161d] p-6">
      {error && (
        <div role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/50 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="event_code" className="mb-1 block text-sm font-medium text-zinc-300">
            Unique Event Code *
          </label>
          <input
            id="event_code"
            type="text"
            required
            value={eventCode}
            onChange={(e) => setEventCode(e.target.value)}
            placeholder="EVT-2026-01"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="category" className="mb-1 block text-sm font-medium text-zinc-300">
            Category *
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as EventCategory)}
            className={fieldClass}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium text-zinc-300">
          Event Name *
        </label>
        <input
          id="name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Summer Music Festival"
          className={fieldClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="venue" className="mb-1 block text-sm font-medium text-zinc-300">
            Venue *
          </label>
          <input
            id="venue"
            type="text"
            required
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="NSCI Dome, Mumbai"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="event_date" className="mb-1 block text-sm font-medium text-zinc-300">
            Event Date &amp; Time *
          </label>
          <input
            id="event_date"
            type="datetime-local"
            required
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className={fieldClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ticket_price" className="mb-1 block text-sm font-medium text-zinc-300">
            Ticket Price (₹) *
          </label>
          <input
            id="ticket_price"
            type="number"
            min="0"
            step="0.01"
            required
            value={ticketPrice}
            onChange={(e) => setTicketPrice(e.target.value)}
            placeholder="500.00"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="total_seats" className="mb-1 block text-sm font-medium text-zinc-300">
            Total Seats *
          </label>
          <input
            id="total_seats"
            type="number"
            min="1"
            required
            value={totalSeats}
            onChange={(e) => setTotalSeats(e.target.value)}
            placeholder="100"
            className={fieldClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium text-zinc-300">
          Description *
        </label>
        <textarea
          id="description"
          rows={4}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the event schedule, artists, and highlights..."
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="image" className="mb-1 block text-sm font-medium text-zinc-300">
          Event Image (Optional)
        </label>
        <input
          id="image"
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files?.[0] || null)}
          className="w-full text-sm text-zinc-400 file:mr-4 file:rounded-lg file:border-0 file:bg-rose-600/20 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-rose-400 hover:file:bg-rose-600/30"
        />
      </div>

      <div className="flex justify-end gap-3 border-t border-zinc-800 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-300 hover:border-zinc-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-[#e11d48] px-5 py-2 text-sm font-semibold text-white hover:bg-[#be123c] disabled:opacity-60"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default EventForm;
