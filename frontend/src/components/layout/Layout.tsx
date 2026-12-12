import React from "react";
import Navbar from "./Navbar";
import NotificationToast from "../common/NotificationToast";

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <NotificationToast />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        EventPass &copy; {new Date().getFullYear()} Event Ticket Booking System.
      </footer>
    </div>
  );
};

export default Layout;
