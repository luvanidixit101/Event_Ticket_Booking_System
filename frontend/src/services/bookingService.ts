import api from "./api";
import { AdminDashboardStats, BookingItem } from "../types/booking";
import { PaginatedResponse } from "../types/event";

export const bookingService = {
  async bookTickets(eventId: number | string, tickets: number): Promise<BookingItem> {
    const response = await api.post<BookingItem>(`/events/${eventId}/book`, { tickets });
    return response.data;
  },

  async getMyBookings(params: { status?: string; page?: number } = {}): Promise<PaginatedResponse<BookingItem>> {
    const response = await api.get<PaginatedResponse<BookingItem>>("/bookings/me", { params });
    return response.data;
  },

  async getBookingById(bookingId: number | string): Promise<BookingItem> {
    const response = await api.get<BookingItem>(`/bookings/${bookingId}`);
    return response.data;
  },

  async cancelBooking(bookingId: number | string): Promise<BookingItem> {
    const response = await api.post<BookingItem>(`/bookings/${bookingId}/cancel`);
    return response.data;
  },

  async getAdminDashboardStats(): Promise<AdminDashboardStats> {
    const response = await api.get<AdminDashboardStats>("/admin/dashboard");
    return response.data;
  },

  async getAdminBookings(params: {
    booking_id?: string;
    status?: string;
    event_id?: string;
    page?: number;
  } = {}): Promise<PaginatedResponse<BookingItem>> {
    const response = await api.get<PaginatedResponse<BookingItem>>("/admin/bookings", { params });
    return response.data;
  },
};
