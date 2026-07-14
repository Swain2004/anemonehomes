import { apiClient } from "./client";

export interface LoginResponse {
  token: string;
  user: { id: string; name: string; email: string | null; mobile: string | null; role: "ADMIN" | "CUSTOMER" };
}

export interface RegisterInput {
  name: string;
  email?: string;
  mobile?: string;
  password: string;
}

export const authApi = {
  login: (identifier: string, password: string) =>
    apiClient.post<LoginResponse>("/auth/login", { identifier, password }).then((r) => r.data),
  register: (input: RegisterInput) =>
    apiClient.post<LoginResponse>("/auth/register", input).then((r) => r.data),
  me: () => apiClient.get("/auth/me").then((r) => r.data),
};

export const buildingsApi = {
  list: () => apiClient.get("/buildings").then((r) => r.data),
  overview: (buildingId: string) => apiClient.get(`/buildings/${buildingId}`).then((r) => r.data),
};

export const floorsApi = {
  list: (buildingId: string) => apiClient.get(`/floors?buildingId=${buildingId}`).then((r) => r.data),
  detail: (buildingId: string, floorNumber: number) =>
    apiClient.get(`/floors/${buildingId}/${floorNumber}`).then((r) => r.data),
};

export const flatsApi = {
  detail: (flatId: string) => apiClient.get(`/flats/${flatId}`).then((r) => r.data),
  search: (buildingId: string, filters?: { status?: string; categoryId?: string }) =>
    apiClient
      .get("/flats", { params: { buildingId, ...filters } })
      .then((r) => r.data),
  updateStatus: (flatId: string, status: string) =>
    apiClient.patch(`/flats/${flatId}/status`, { status }).then((r) => r.data),
  updatePrice: (flatId: string, price: number) =>
    apiClient.patch(`/flats/${flatId}/price`, { price }).then((r) => r.data),
};

export const customerApi = {
  myProfile: () => apiClient.get("/customers/me").then((r) => r.data),
};

export const paymentsApi = {
  mine: () => apiClient.get("/payments/me").then((r) => r.data),
};

export const notificationsApi = {
  mine: () => apiClient.get("/notifications/me").then((r) => r.data),
  markRead: (id: string) => apiClient.patch(`/notifications/${id}/read`).then((r) => r.data),
};
