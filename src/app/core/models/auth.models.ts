export interface RegisterRequest {
  firstName: string;
  lastName?: string;
  email: string;
  passwordHash: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export type UserRole = 'SuperAdmin' | 'Admin' | 'Manager' | 'User';

export interface UserResponse {
  id: string;
  email: string;
  firstName: string;
  role: UserRole;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  refreshToken: string;
  expiresAt: string;
  user: UserResponse | null;
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface LogoutRequest {
  refreshToken: string;
}
