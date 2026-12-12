import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { EventItem } from "../../types/event";
import { getEventImage } from "../../utils/eventImages";

interface FeaturedEventSliderProps {
  events: EventItem[];
}

function getVisibleSlidesCount(): number {
  if (typeof window === "undefined") return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 640) return 2;
  return 1;
}

const FeaturedEventSlider: React.FC<FeaturedEventSliderProps> = ({ events }) => {
  const [visibleSlides, setVisibleSlides] = useState<number>(getVisibleSlidesCount);
  const [activeIndex, setActiveIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const onResize = () => setVisibleSlides(getVisibleSlidesCount());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const total = events.length;
  const canLoop = total > visibleSlides;

  // Append leading clones so forward transitions loop seamlessly round-robin
  const trackEvents = canLoop
    ? [...events, ...events.slice(0, visibleSlides)]
    : events;

  useEffect(() => {
    if (!canLoop || paused) return;
    const timer = setInterval(() => {
      setAnimate(true);
      setActiveIndex((prev) => prev + 1);
    }, 3200);
    return () => clearInterval(timer);
  }, [canLoop, paused]);

  if (total === 0) return null;

  const handleTransitionEnd = () => {
    if (!canLoop) return;
    if (activeIndex >= total) {
      setAnimate(false);
      setActiveIndex(activeIndex % total);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setAnimate(true));
      });
    }
  };

  const handlePrev = () => {
    if (!canLoop) return;
    if (activeIndex <= 0) {
      setAnimate(false);
      setActiveIndex(total);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setAnimate(true);
          setActiveIndex(total - 1);
        });
      });
    } else {
      setAnimate(true);
      setActiveIndex((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (!canLoop) return;
    setAnimate(true);
    setActiveIndex((prev) => prev + 1);
  };

  const stepPercent = 100 / visibleSlides;
  const normalizedDot = total > 0 ? activeIndex % total : 0;

  return (
    <section
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Featured Events Slider"
    >
      <div className="overflow-hidden">
        <div
          onTransitionEnd={handleTransitionEnd}
          className={`-mx-2 flex ${
            animate ? "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]" : ""
          }`}
          style={{ transform: `translateX(-${activeIndex * stepPercent}%)` }}
        >
          {trackEvents.map((ev, idx) => (
            <div
              key={`${ev.id}-${idx}`}
              className="w-full shrink-0 px-2 sm:w-1/2 lg:w-1/3"
            >
              <Link
                to={`/events/${ev.id}`}
                className="group relative block h-48 overflow-hidden rounded-xl border border-zinc-800 bg-[#14161d] shadow-lg"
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
            </div>
          ))}
        </div>
      </div>

      {canLoop && (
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

          <div className="mt-4 flex gap-2.5 overflow-x-auto pb-1">
            {events.map((ev, idx) => {
              const isActive = idx === normalizedDot;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    setAnimate(true);
                    setActiveIndex(idx);
                  }}
                  aria-label={`Select thumbnail ${ev.name}`}
                  className={`group relative h-16 w-28 shrink-0 overflow-hidden rounded-lg border transition-all duration-300 ${
                    isActive
                      ? "border-[#e11d48] ring-2 ring-rose-500/40 opacity-100"
                      : "border-zinc-800 opacity-55 hover:border-zinc-600 hover:opacity-90"
                  }`}
                >
                  <img
                    src={getEventImage(ev)}
                    alt={ev.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  <span className="absolute bottom-1 left-1.5 right-1.5 truncate text-left text-[10px] font-semibold text-white">
                    {ev.name}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
};

export default FeaturedEventSlider;
