
import * as SecureStore from 'expo-secure-store';
import { fetch as expoFetch } from 'expo/fetch';

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const TOKEN_KEY = 'artisian_auth_token';

if (!API_URL) {
  throw new Error('EXPO_PUBLIC_API_URL is not configured in your .env file.');
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  let response: Response;

  try {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);

    const headers = new Headers(options.headers);
    const isFormData = options.body instanceof FormData;

    if (isFormData) {
      headers.delete('Content-Type');
    } else {
      headers.set('Content-Type', 'application/json');
    }

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const requestFetch = isFormData ? expoFetch : fetch;

    response = await requestFetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (error) {
    console.error('API REQUEST FAILED:', {
      url: `${API_URL}${endpoint}`,
      method: options.method || 'GET',
      error,
    });

    throw error;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || `Request failed (${response.status})`
    );
  }

  return data as T;
}
