import api from "./api";
import { EventItem, EventPayload, EventSearchParams, PaginatedResponse } from "../types/event";

export const eventService = {
  async getEvents(params: EventSearchParams = {}): Promise<PaginatedResponse<EventItem>> {
    const response = await api.get<PaginatedResponse<EventItem>>("/events", { params });
    return response.data;
  },

  async searchEvents(params: EventSearchParams = {}): Promise<PaginatedResponse<EventItem>> {
    const response = await api.get<PaginatedResponse<EventItem>>("/events/search", { params });
    return response.data;
  },

  async getEventById(id: number | string): Promise<EventItem> {
    const response = await api.get<EventItem>(`/events/${id}`);
    return response.data;
  },

  async createEvent(payload: EventPayload): Promise<EventItem> {
    const formData = new FormData();
    formData.append("event_code", payload.event_code);
    formData.append("name", payload.name);
    formData.append("venue", payload.venue);
    formData.append("category", payload.category);
    formData.append("description", payload.description);
    formData.append("event_date", payload.event_date);
    formData.append("ticket_price", String(payload.ticket_price));
    formData.append("total_seats", String(payload.total_seats));
    if (payload.image) {
      formData.append("image", payload.image);
    }

    const response = await api.post<EventItem>("/events", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  async updateEvent(id: number | string, payload: Partial<EventPayload>): Promise<EventItem> {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (key === "image" && value instanceof File) {
          formData.append("image", value);
        } else if (key !== "image") {
          formData.append(key, String(value));
        }
      }
    });

    const response = await api.put<EventItem>(`/events/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  async deleteEvent(id: number | string): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/events/${id}`);
    return response.data;
  },

  async addSeats(id: number | string, seats: number): Promise<EventItem> {
    const response = await api.post<EventItem>(`/events/${id}/add-seats`, { seats });
    return response.data;
  },
};
