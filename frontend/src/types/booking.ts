export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface BookingEventSummary {
  id: number;
  event_code: string;
  name: string;
  venue: string;
  category: string;
  event_date: string;
}

export interface BookingUserSummary {
  id: number;
  name: string;
  email: string;
}

export interface BookingItem {
  id: number;
  user: BookingUserSummary;
  event: BookingEventSummary;
  tickets: number;
  ticket_price_at_booking: string;
  total_price: string;
  booking_date: string;
  status: BookingStatus;
  can_cancel: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminDashboardStats {
  total_users: number;
  total_events: number;
  upcoming_events: number;
  total_bookings: number;
  confirmed_bookings: number;
  cancelled_bookings: number;
  sold_out_events: number;
}
