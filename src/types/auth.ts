export type UserRole = "admin" | "teacher" | "student";

export interface AuthUser {
  id: number;
  username: string;
  name?: string;
  email: string;
  role: UserRole;
  created_at?: string;
  student_id?: number | null;
  phone?: string;
  course?: string;
  gender?: string;
  date_of_birth?: string;
  address?: string;
  profile_image?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthPayload {
  token: string;
  user: AuthUser;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
