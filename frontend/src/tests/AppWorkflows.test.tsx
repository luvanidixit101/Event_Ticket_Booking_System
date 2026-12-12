import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi, describe, it, expect, beforeEach } from "vitest";
import EventCard from "../components/events/EventCard";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import { NotificationProvider } from "../context/NotificationContext";
import { AuthProvider } from "../context/AuthContext";
import { EventItem } from "../types/event";
import { authService } from "../services/authService";

vi.mock("../services/authService", () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    getProfile: vi.fn(),
  },
}));

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <MemoryRouter>
      <NotificationProvider>
        <AuthProvider>{ui}</AuthProvider>
      </NotificationProvider>
    </MemoryRouter>
  );
};

describe("EventCard", () => {
  const baseEvent: EventItem = {
    id: 1,
    event_code: "EVT-1",
    name: "Rock Concert",
    venue: "Mumbai Arena",
    category: "Concert",
    description: "Live music",
    event_date: new Date(Date.now() + 86400000).toISOString(),
    ticket_price: "500.00",
    total_seats: 100,
    available_seats: 25,
    image: null,
    is_sold_out: false,
    has_started: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  it("renders event details and enabled Book Tickets link when available", () => {
    renderWithProviders(<EventCard event={baseEvent} />);
    expect(screen.getByText("Rock Concert")).toBeInTheDocument();
    expect(screen.getByText("Mumbai Arena")).toBeInTheDocument();
    expect(screen.getByText("25 of 100 seats available")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Book Tickets/i })).toBeInTheDocument();
  });

  it("disables booking button when event is sold out", () => {
    renderWithProviders(
      <EventCard event={{ ...baseEvent, available_seats: 0, is_sold_out: true }} />
    );
    const btn = screen.getByRole("button", { name: /Sold Out/i });
    expect(btn).toBeDisabled();
  });

  it("disables booking button when event has already started", () => {
    renderWithProviders(
      <EventCard event={{ ...baseEvent, has_started: true }} />
    );
    const btn = screen.getByRole("button", { name: /Event Started/i });
    expect(btn).toBeDisabled();
  });
});

describe("Auth Forms", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("submits login form and calls authService.login", async () => {
    vi.mocked(authService.login).mockResolvedValueOnce({
      user: {
        id: 1,
        name: "Alice",
        email: "alice@example.com",
        role: "USER",
        created_at: new Date().toISOString(),
      },
      tokens: { access: "acc", refresh: "ref" },
    });

    renderWithProviders(<Login />);
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "alice@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: "Password123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign In/i }));

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        email: "alice@example.com",
        password: "Password123!",
      });
    });
  });

  it("validates short password on register form", async () => {
    renderWithProviders(<Register />);
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Bob" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "bob@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: "123" },
    });
    fireEvent.submit(screen.getByRole("button", { name: /Create Account/i }).closest("form")!);

    expect(await screen.findByText(/Password must be at least 8 characters long/i)).toBeInTheDocument();
    expect(authService.register).not.toHaveBeenCalled();
  });
});
