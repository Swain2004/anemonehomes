import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Point this at your backend. For local dev with Expo Go on a
// physical device, replace localhost with your machine's LAN IP.
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000/api";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

apiClient.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error?.response?.status === 401) {
      await AsyncStorage.removeItem("auth_token");
      // Navigation to login is handled by the auth store subscriber.
    }
    return Promise.reject(error);
  }
);
