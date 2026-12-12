import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, LogOut, User as UserIcon, Search, Globe, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNotification } from "../../context/NotificationContext";

const CITIES = ["All Cities", "Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Ahmedabad", "Pune"];

const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("All Cities");

  const handleLogout = async () => {
    await logout();
    notify("info", "You have been logged out.");
    navigate("/login");
    setMobileOpen(false);
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickSearch.trim()) params.set("name", quickSearch.trim());
    if (selectedCity !== "All Cities") params.set("venue", selectedCity);
    navigate(`/events${params.toString() ? `?${params.toString()}` : ""}`);
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? "text-rose-500" : "text-zinc-300 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#0a0a0d]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-1 text-xl font-extrabold tracking-tight text-white">
          <span>Event</span>
          <span className="text-rose-600">Pass</span>
          <span className="text-xs font-medium text-zinc-400">.in</span>
        </Link>

        {isAuthenticated && (
          <form
            onSubmit={handleQuickSearch}
            className="hidden max-w-md flex-1 items-center rounded-full border border-zinc-700/80 bg-[#14161d] px-3 py-1.5 lg:flex"
          >
            <Search className="h-4 w-4 shrink-0 text-zinc-400" />
            <input
              type="text"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Search events..."
              className="w-full bg-transparent px-2.5 text-sm text-white placeholder-zinc-400 focus:outline-none"
            />
            <div className="flex items-center gap-1 border-l border-zinc-700 pl-2.5">
              <Globe className="h-3.5 w-3.5 text-zinc-400" />
              <select
                aria-label="Select city"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="bg-transparent text-xs font-medium text-zinc-200 focus:outline-none"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c} className="bg-[#14161d] text-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </form>
        )}

        <nav className="hidden items-center gap-5 md:flex">
          {isAuthenticated && (
            <>
              <NavLink to="/events" className={navLinkClass}>
                Events Near Me
              </NavLink>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/my-bookings" className={navLinkClass}>
                My Bookings
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                Profile
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1 text-rose-400">
                    <ShieldCheck className="h-4 w-4" />
                    Admin
                  </span>
                </NavLink>
              )}
            </>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated && user ? (
            <>
              <div className="text-right">
                <p className="text-xs font-semibold text-white">{user.name}</p>
                <p className="text-[11px] text-zinc-400">{user.role}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 px-3.5 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-rose-500 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 px-4 py-1.5 text-sm font-medium text-zinc-200 transition hover:border-zinc-500 hover:text-white"
              >
                <UserIcon className="h-4 w-4" />
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-[#e11d48] px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-[#be123c]"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-zinc-300 hover:bg-zinc-800 md:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-zinc-800 bg-[#0d0e12] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <NavLink to="/events" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  Events Near Me
                </NavLink>
                <NavLink to="/dashboard" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  Dashboard
                </NavLink>
                <NavLink to="/my-bookings" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  My Bookings
                </NavLink>
                <NavLink to="/profile" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  Profile
                </NavLink>
                {isAdmin && (
                  <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                    Admin Dashboard
                  </NavLink>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm font-medium text-rose-400"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <div className="mt-1 flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full border border-zinc-700 py-2 text-center text-sm font-medium text-zinc-200"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full bg-[#e11d48] py-2 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
