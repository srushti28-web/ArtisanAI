// Mock only: in memory, resets on reload. No PDF is created yet.
import type { Language } from '@/features/content/content-mock';
import type { Product } from '@/features/products/types';

// The same document drives the preview now and the PDF later.
export type CatalogueDocument = {
  name: string;
  identity: string;
  language: Language;
  showPrice: boolean;
  items: Product[]; // snapshot, so later product edits don't change history
};
export type CatalogueRecord = CatalogueDocument & { id: string; createdAt: number };

let draft: CatalogueDocument | null = null;
let history: CatalogueRecord[] = [];

export function setDraft(document: CatalogueDocument): void {
  draft = document;
}
export function getDraft(): CatalogueDocument | null {
  return draft;
}
export function getCatalogue(id: string): CatalogueRecord | null {
  return history.find((item) => item.id === id) ?? null;
}
export async function getCatalogueHistory(): Promise<CatalogueRecord[]> {
  return [...history];
}
export async function generatePdfMock(document: CatalogueDocument): Promise<CatalogueRecord> {
  const createdAt = Date.now();
  const record = { ...document, id: `${createdAt}-${history.length}`, createdAt };
  history = [record, ...history];
  return record;
}
