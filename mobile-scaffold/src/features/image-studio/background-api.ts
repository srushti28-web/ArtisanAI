
import { apiRequest } from '@/lib/api';

export type BackgroundCategory =
  | 'clean'
  | 'creative'
  | 'lifestyle';

export interface Background {
  id: string;
  name: string;
  file: string;
  description: string;
  suitable_for: string[];
}

export interface BackgroundCatalog {
  clean: Background[];
  creative: Background[];
  lifestyle: Background[];
}

export async function getBackgrounds(): Promise<BackgroundCatalog> {
  return apiRequest<BackgroundCatalog>(
    '/image-studio/backgrounds',
    { method: 'GET' }
  );
}
