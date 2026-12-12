import React from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import NotificationToast from "../common/NotificationToast";

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex min-h-screen flex-col bg-[#0a0a0d] text-zinc-100">
      <Navbar />
      <NotificationToast />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      <footer className="border-t border-zinc-800/80 bg-[#0d0e12] text-zinc-400">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-zinc-800 pb-6 sm:flex-row sm:items-center">
            <div>
              <span className="text-xl font-extrabold text-white">
                Event<span className="text-rose-600">Pass</span>
              </span>
              <p className="mt-1 text-xs text-zinc-400">
                India&apos;s Event Hub — Discover, Book &amp; Celebrate!
              </p>
            </div>
            <div className="text-xs text-zinc-400">
              <span>support@eventpass.in</span>
            </div>
          </div>

          <div className="grid gap-8 text-xs sm:grid-cols-3">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-white">Categories</h3>
              <ul className="grid grid-cols-2 gap-2">
                <li><Link to="/events?category=Concert" className="hover:text-white">Concert</Link></li>
                <li><Link to="/events?category=Conference" className="hover:text-white">Conference</Link></li>
                <li><Link to="/events?category=Sports" className="hover:text-white">Sports</Link></li>
                <li><Link to="/events?category=Theatre" className="hover:text-white">Theatre</Link></li>
                <li><Link to="/events?category=Other" className="hover:text-white">Other</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-white">Quick Menu</h3>
              <ul className="grid grid-cols-2 gap-2">
                <li><Link to="/dashboard" className="hover:text-white">Dashboard</Link></li>
                <li><Link to="/events" className="hover:text-white">Upcoming Events</Link></li>
                <li><Link to="/my-bookings" className="hover:text-white">My Bookings</Link></li>
                <li><Link to="/profile" className="hover:text-white">Profile</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-white">Locations</h3>
              <ul className="grid grid-cols-2 gap-2">
                <li><Link to="/events?venue=Mumbai" className="hover:text-white">Mumbai</Link></li>
                <li><Link to="/events?venue=Delhi" className="hover:text-white">Delhi</Link></li>
                <li><Link to="/events?venue=Bengaluru" className="hover:text-white">Bengaluru</Link></li>
                <li><Link to="/events?venue=Hyderabad" className="hover:text-white">Hyderabad</Link></li>
                <li><Link to="/events?venue=Ahmedabad" className="hover:text-white">Ahmedabad</Link></li>
                <li><Link to="/events?venue=Pune" className="hover:text-white">Pune</Link></li>
              </ul>
            </div>
          </div>

          <p className="mt-8 border-t border-zinc-800/80 pt-6 text-center text-xs text-zinc-500">
            EventPass &copy; {new Date().getFullYear()} Event Ticket Booking System.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
