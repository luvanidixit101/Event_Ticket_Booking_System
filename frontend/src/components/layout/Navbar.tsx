import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, LogOut, User as UserIcon, Search, Globe, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNotification } from "../../context/NotificationContext";

const CITIES = ["All Cities", "Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Ahmedabad", "Pune", "Kochi"];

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
    `text-sm font-medium transition-colors whitespace-nowrap ${
      isActive ? "text-rose-500" : "text-zinc-200 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-900 bg-black/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex shrink-0 items-baseline tracking-tight">
          <span className="text-xl font-bold text-sky-500">Event</span>
          <span className="bg-gradient-to-r from-rose-500 to-amber-400 bg-clip-text text-xl font-extrabold text-transparent">
            Pass
          </span>
          <span className="ml-0.5 text-[10px] font-semibold text-sky-400">.in</span>
        </Link>

        {/* Center Pill Search + Nested City Pill */}
        <form
          onSubmit={handleQuickSearch}
          className="hidden max-w-md flex-1 items-center justify-between rounded-full border border-zinc-800 bg-[#050507] py-1.5 pl-4 pr-1.5 md:flex"
        >
          <div className="flex flex-1 items-center gap-2.5">
            <Search className="h-4 w-4 shrink-0 text-white" />
            <input
              type="text"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Search"
              className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-[#1a1c23] px-3 py-1.5">
            <Globe className="h-3.5 w-3.5 shrink-0 text-zinc-300" />
            <select
              aria-label="Select city"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="cursor-pointer bg-transparent text-xs font-medium text-zinc-200 focus:outline-none"
            >
              {CITIES.map((c) => (
                <option key={c} value={c} className="bg-[#14161d] text-white">
                  {c}
                </option>
              ))}
            </select>
          </div>
        </form>

        {/* Right Nav Links + Outlined Pill Login / Account Button */}
        <div className="hidden items-center gap-6 md:flex">
          <nav className="flex items-center gap-5">
            <NavLink to="/events" className={navLinkClass}>
              Events Near Me
            </NavLink>
            {isAuthenticated ? (
              <>
                <NavLink to="/dashboard" className={navLinkClass}>
                  Dashboard
                </NavLink>
                <NavLink to="/my-bookings" className={navLinkClass}>
                  My Bookings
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
            ) : (
              <NavLink to="/register" className={navLinkClass}>
                Register
              </NavLink>
            )}
          </nav>

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-700/80 bg-[#121318] p-1 pr-3.5 text-xs font-medium text-white transition hover:border-zinc-500"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-600 bg-zinc-900">
                  <UserIcon className="h-3.5 w-3.5 text-zinc-200" />
                </span>
                <span>{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Logout"
                className="inline-flex items-center gap-1 rounded-full border border-zinc-800 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-rose-500 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2.5 rounded-full border border-zinc-700/80 bg-[#121318] p-1 pr-4 text-sm font-medium text-white transition hover:border-zinc-500"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-600 bg-zinc-900">
                <UserIcon className="h-3.5 w-3.5 text-zinc-200" />
              </span>
              <span>Login</span>
            </Link>
          )}
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-zinc-300 hover:bg-zinc-900 md:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-zinc-900 bg-black px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2.5">
            <NavLink to="/events" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Events Near Me
            </NavLink>
            {isAuthenticated ? (
              <>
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
                  className="mt-1 flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-sm font-medium text-rose-400"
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
                  className="flex-1 rounded-full border border-zinc-700 py-2 text-center text-sm font-medium text-white"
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
