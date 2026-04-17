export interface User {
  id: number;
  userCode: string;
  userName: string;
  role: 'Admin' | 'Customer';
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface LoginData {
  accessToken: string;
  user: User;
}

export type LoginResponse = ApiResponse<LoginData>;
