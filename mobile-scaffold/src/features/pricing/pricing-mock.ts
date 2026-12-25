// Mock history: in memory, resets on reload.
import type { PricingInput, PricingResult } from './calculate';

export type PricingRecord = {
  id: string; productId: string; productName: string; savedAt: number;
  input: PricingInput; result: PricingResult;
};

let history: PricingRecord[] = [];

export async function savePricing(record: Omit<PricingRecord, 'id' | 'savedAt'>): Promise<void> {
  const savedAt = Date.now();
  history = [{ ...record, id: `${savedAt}-${history.length}`, savedAt }, ...history];
}

export async function getPricingHistory(): Promise<PricingRecord[]> {
  return [...history];
}
