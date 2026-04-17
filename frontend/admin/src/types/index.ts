export interface User {
  userId: number;
  userCode: string;
  role: string;
  userName?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface Link {
  linkId: number;
  url: string;
  userId: number;
  isActive: boolean;
  userName?: string; // For display
  userCode?: string; // For display
}

export interface UserCreateRequest {
  userCode: string;
  password?: string;
  userName: string;
  role: string;
  linkIds: string[];
}

export interface UserUpdateRequest {
  userId: number;
  userCode: string;
  userName: string;
  role: string;
  linkIds: string[];
}
