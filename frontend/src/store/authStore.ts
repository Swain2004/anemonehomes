import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authApi, LoginResponse, RegisterInput } from "@/api/endpoints";

interface AuthState {
  token: string | null;
  user: LoginResponse["user"] | null;
  isLoading: boolean;
  hydrate: () => Promise<void>;
  login: (identifier: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isLoading: true,

  hydrate: async () => {
    try {
      const [token, userJson] = await Promise.all([
        AsyncStorage.getItem("auth_token"),
        AsyncStorage.getItem("auth_user"),
      ]);
      set({
        token,
        user: userJson ? JSON.parse(userJson) : null,
        isLoading: false,
      });
    } catch (e) {
      console.error("[authStore] hydrate failed:", e);
      set({ token: null, user: null, isLoading: false });
    }
  },

  login: async (identifier, password) => {
    const result = await authApi.login(identifier, password);
    await AsyncStorage.setItem("auth_token", result.token);
    await AsyncStorage.setItem("auth_user", JSON.stringify(result.user));
    set({ token: result.token, user: result.user });
  },

  register: async (input) => {
    const result = await authApi.register(input);
    await AsyncStorage.setItem("auth_token", result.token);
    await AsyncStorage.setItem("auth_user", JSON.stringify(result.user));
    set({ token: result.token, user: result.user });
  },

  logout: async () => {
    await AsyncStorage.multiRemove(["auth_token", "auth_user"]);
    set({ token: null, user: null });
  },
}));
