export type EventCategory =
  | "Concert"
  | "Conference"
  | "Sports"
  | "Theatre"
  | "Other";

export interface EventItem {
  id: number;
  event_code: string;
  name: string;
  venue: string;
  category: EventCategory;
  description: string;
  event_date: string;
  ticket_price: string;
  total_seats: number;
  available_seats: number;
  image: string | null;
  is_sold_out: boolean;
  has_started: boolean;
  created_at: string;
  updated_at: string;
}

export interface EventSearchParams {
  name?: string;
  venue?: string;
  category?: string;
  start_date?: string;
  end_date?: string;
  min_price?: string;
  max_price?: string;
  ordering?: string;
  page?: number;
  page_size?: number;
  include_past?: boolean;
}

export interface PaginatedResponse<T> {
  count: number;
  total_pages: number;
  current_page: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface EventPayload {
  event_code: string;
  name: string;
  venue: string;
  category: EventCategory;
  description: string;
  event_date: string;
  ticket_price: string | number;
  total_seats: number;
  image?: File | null;
}
