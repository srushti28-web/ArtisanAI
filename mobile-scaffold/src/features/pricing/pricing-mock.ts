// Fixed sample prices. No calculation (that is M5).
const prices: Record<string, number> = { '1': 450, '2': 1200, '3': 300 };

export function getSamplePrice(productId: string): number | null {
  return prices[productId] ?? null;
}
