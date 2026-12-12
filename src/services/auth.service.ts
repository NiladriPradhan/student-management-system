import { api } from "./api";
import { logout as clearStoredAuth } from "../utils/auth";
import type { ApiResponse, AuthPayload, AuthUser, LoginRequest } from "../types/auth";

export const login = async (
  payload: LoginRequest,
): Promise<ApiResponse<AuthPayload>> => {
  const response = await api.post<ApiResponse<AuthPayload>>(
    "/auth/login",
    payload,
  );

  return response.data;
};

export const getProfile = async (): Promise<ApiResponse<AuthUser>> => {
  const response = await api.get<ApiResponse<AuthUser>>("/auth/profile");

  return response.data;
};

export const updateProfile = async (
  payload: Partial<Pick<AuthUser, "name" | "email" | "phone" | "course" | "gender" | "date_of_birth" | "address">>,
): Promise<ApiResponse<AuthUser>> => {
  const response = await api.put<ApiResponse<AuthUser>>("/auth/profile", payload);
  return response.data;
};

export const changePassword = async (
  currentPassword: string,
  newPassword: string,
): Promise<ApiResponse<null>> => {
  const response = await api.put<ApiResponse<null>>("/auth/password", {
    currentPassword,
    newPassword,
  });
  return response.data;
};

export const logoutUser = async (): Promise<void> => {
  try {
    await api.post("/auth/logout");
  } finally {
    clearStoredAuth();
  }
};
