import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { EventItem } from "../../types/event";
import { getEventImage } from "../../utils/eventImages";

interface FeaturedEventSliderProps {
  events: EventItem[];
}

const FeaturedEventSlider: React.FC<FeaturedEventSliderProps> = ({ events }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const total = events.length;

  useEffect(() => {
    if (total <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4000);
    return () => clearInterval(timer);
  }, [total, paused]);

  if (total === 0) return null;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  // Show a 3-slide window on desktop wrapping smoothly around the events list
  const visibleCount = Math.min(3, total);
  const visibleEvents = Array.from({ length: visibleCount }, (_, offset) => {
    return events[(activeIndex + offset) % total];
  });

  return (
    <section
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Featured Events Slider"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleEvents.map((ev, idx) => (
          <Link
            key={`${ev.id}-${idx}`}
            to={`/events/${ev.id}`}
            className="group relative h-48 overflow-hidden rounded-xl border border-zinc-800 bg-[#14161d] shadow-lg transition-all duration-300"
          >
            <img
              src={getEventImage(ev)}
              alt={ev.name}
              className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
            <div className="absolute bottom-3 left-3.5 right-3.5">
              <span className="inline-block rounded bg-[#e11d48] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                {ev.category}
              </span>
              <h2 className="mt-1 line-clamp-1 text-sm font-bold text-white">{ev.name}</h2>
              <p className="line-clamp-1 text-xs text-zinc-300">{ev.venue}</p>
            </div>
          </Link>
        ))}
      </div>

      {total > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous slide"
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full border border-zinc-700 bg-black/75 p-2 text-white backdrop-blur transition hover:border-rose-500 hover:bg-[#e11d48]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next slide"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-zinc-700 bg-black/75 p-2 text-white backdrop-blur transition hover:border-rose-500 hover:bg-[#e11d48]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="mt-3 flex items-center justify-center gap-1.5">
            {events.map((ev, idx) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIndex
                    ? "w-6 bg-[#e11d48]"
                    : "w-2 bg-zinc-700 hover:bg-zinc-500"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default FeaturedEventSlider;
