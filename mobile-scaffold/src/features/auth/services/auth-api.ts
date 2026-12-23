
import { apiRequest } from '@/lib/api';

export interface RegisterData {
  full_name: string;
  preferred_language: string;
  artisan_id: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  artisan_id: string;
}

export interface LoginData {
  artisan_id: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  access_token: string;
  token_type: string;
  artisan_id: string;
}

export async function registerArtisan(
  data: RegisterData
): Promise<RegisterResponse> {
  return apiRequest<RegisterResponse>('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function loginArtisan(
  data: LoginData
): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}
