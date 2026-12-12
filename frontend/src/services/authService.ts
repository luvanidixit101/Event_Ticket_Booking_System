import api, { clearAuthStorage, getStoredTokens, setStoredTokens } from "./api";
import { AuthResponse, LoginPayload, RegisterPayload, User } from "../types/auth";

export const authService = {
  async register(payload: RegisterPayload): Promise<{ message: string; user: User }> {
    const response = await api.post("/auth/register", payload);
    return response.data;
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/auth/login", payload);
    setStoredTokens(response.data.tokens);
    localStorage.setItem("eventpass_user", JSON.stringify(response.data.user));
    return response.data;
  },

  async logout(): Promise<void> {
    const tokens = getStoredTokens();
    try {
      if (tokens?.refresh) {
        await api.post("/auth/logout", { refresh: tokens.refresh });
      }
    } finally {
      clearAuthStorage();
    }
  },

  async getProfile(): Promise<User> {
    const response = await api.get<User>("/auth/me");
    localStorage.setItem("eventpass_user", JSON.stringify(response.data));
    return response.data;
  },
};
