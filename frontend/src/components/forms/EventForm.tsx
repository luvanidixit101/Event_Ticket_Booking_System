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
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="event_code" className="mb-1 block text-sm font-medium text-slate-700">
            Unique Event Code *
          </label>
          <input
            id="event_code"
            type="text"
            required
            value={eventCode}
            onChange={(e) => setEventCode(e.target.value)}
            placeholder="EVT-2026-01"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>

        <div>
          <label htmlFor="category" className="mb-1 block text-sm font-medium text-slate-700">
            Category *
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as EventCategory)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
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
        <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700">
          Event Name *
        </label>
        <input
          id="name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Summer Music Festival"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="venue" className="mb-1 block text-sm font-medium text-slate-700">
            Venue *
          </label>
          <input
            id="venue"
            type="text"
            required
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="NSCI Dome, Mumbai"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>

        <div>
          <label htmlFor="event_date" className="mb-1 block text-sm font-medium text-slate-700">
            Event Date &amp; Time *
          </label>
          <input
            id="event_date"
            type="datetime-local"
            required
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ticket_price" className="mb-1 block text-sm font-medium text-slate-700">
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
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>

        <div>
          <label htmlFor="total_seats" className="mb-1 block text-sm font-medium text-slate-700">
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
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium text-slate-700">
          Description *
        </label>
        <textarea
          id="description"
          rows={4}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the event schedule, artists, and highlights..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
      </div>

      <div>
        <label htmlFor="image" className="mb-1 block text-sm font-medium text-slate-700">
          Event Image (Optional)
        </label>
        <input
          id="image"
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files?.[0] || null)}
          className="w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
        />
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default EventForm;
