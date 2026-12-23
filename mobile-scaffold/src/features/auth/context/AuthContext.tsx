
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

import * as SecureStore from 'expo-secure-store';

import {
  loginArtisan,
  registerArtisan,
  LoginData,
  RegisterData,
} from '../services/auth-api';

import { apiRequest } from '@/lib/api';

const TOKEN_KEY = 'artisian_auth_token';

interface Artisan {
  full_name: string | null;
  preferred_language: string | null;
  artisan_id: string;
  is_active: boolean;
  created_at: string;
}

interface AuthContextType {
  artisan: Artisan | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [artisan, setArtisan] = useState<Artisan | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore the saved session when the app opens.
  useEffect(() => {
    async function restoreSession() {
      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);

        if (!token) return;

        const currentArtisan = await apiRequest<Artisan>(
          '/api/v1/auth/me',
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setArtisan(currentArtisan);
      } catch (error) {
        console.log('Session restoration failed:', error);
        await SecureStore.deleteItemAsync(TOKEN_KEY);
      } finally {
        setIsLoading(false);
      }
    }

    restoreSession();
  }, []);

  async function login(data: LoginData) {
    const response = await loginArtisan(data);

    await SecureStore.setItemAsync(TOKEN_KEY, response.access_token);

    try {
      const currentArtisan = await apiRequest<Artisan>(
        '/api/v1/auth/me',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${response.access_token}`,
          },
        }
      );

      setArtisan(currentArtisan);
    } catch (error) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      throw error;
    }
  }

  async function register(data: RegisterData) {
    await registerArtisan(data);
  }

  async function logout() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setArtisan(null);
  }

  return (
    <AuthContext.Provider
      value={{
        artisan,
        isLoading,
        isAuthenticated: artisan !== null,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
