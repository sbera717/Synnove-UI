export type UserInterest = 
  | "Backend" 
  | "Frontend" 
  | "DevOps" 
  | "AI/ML" 
  | "Cloud" 
  | "Security" 
  | "Data" 
  | "Mobile" 
  | "Tools";

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  joiningDate?: string;
  interests: UserInterest[];
  isFirstLogin?: boolean;
  isPreferenceSaved?: boolean;
}

export interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  user: User | null;
  loading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignUpRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface UpdateProfileData {
  name: string;
  interests: UserInterest[];
  avatar?: string;
  joiningDate?: string;
}

export interface ChangePasswordData {
  newPassword: string;
  confirmPassword: string;
}
