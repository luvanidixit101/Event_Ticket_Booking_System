import { EventItem } from "../types/event";

const CATEGORY_IMAGES: Record<string, string> = {
  Concert: "/images/concert.jpg",
  Conference: "/images/conference.jpg",
  Sports: "/images/sports.jpg",
  Theatre: "/images/theatre.jpg",
  Other: "/images/other.jpg",
};

export function getEventImage(event: Pick<EventItem, "image" | "category">): string {
  if (event.image) return event.image;
  return CATEGORY_IMAGES[event.category] || "/images/other.jpg";
}
