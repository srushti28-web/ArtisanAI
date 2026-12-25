// Mock only: fixed templates filled with verified product facts. No network.
import type { Product } from '@/features/products/types';

export const PLATFORMS = ['Instagram', 'Facebook', 'WhatsApp Business', 'Catalogue', 'Other'] as const;
export const CONTENT_TYPES = ['Product title', 'Product description', 'Social media caption',
  'Hashtags', 'Product story', 'Promotional text'] as const;
export const LANGUAGES = ['English', 'Hindi'] as const;

export type Platform = (typeof PLATFORMS)[number];
export type ContentType = (typeof CONTENT_TYPES)[number];
export type Language = (typeof LANGUAGES)[number];

export type ContentRequest = {
  product: Product;
  platform: Platform;
  type: ContentType;
  language: Language;
};

export function generateContent(request: ContentRequest, variant: number): string {
  const { product, platform, type, language } = request;
  const hi = language === 'Hindi';
  const alt = variant % 2 === 1;
  const name = product.product_name;
  const category = product.category || (hi ? 'अन्य' : 'Other');

  const facts = [
    product.description,
    product.materials && (hi ? `सामग्री: ${product.materials}` : `Materials: ${product.materials}`),
  ].filter(Boolean).join('\n');

  const tag = (value: string) => `#${value.replace(/[\s#.,;:!?&'"()\/+-]+/g, '')}`;
  const tags = [...new Set([tag(name), tag(category)])].join(' ');
  const contact = platform === 'Catalogue' || platform === 'Other' ? ''
    : platform === 'WhatsApp Business'
      ? (hi ? 'जानकारी के लिए इस चैट पर जवाब दें।' : 'Reply to this chat for details.')
      : (hi ? 'जानकारी के लिए हमें संदेश भेजें।' : 'Message us for details.');

  const lead: Record<ContentType, string> = {
    'Product title': alt ? `${category}: ${name}` : `${name} | ${category}`,
    'Product description': hi ? `${name} हमारी ${category} श्रेणी में है।` : `${name} is part of our ${category} range.`,
    'Social media caption': alt
      ? (hi ? `${name} पर एक नज़र डालें।` : `Take a look at ${name}.`)
      : (hi ? `पेश है ${name}।` : `Presenting ${name}.`),
    Hashtags: alt ? tags.split(' ').reverse().join(' ') : tags,
    'Product story': hi
      ? `${alt ? 'आइए, जानें' : 'मिलिए'} ${name} से।` : `${alt ? 'Get to know' : 'Meet'} ${name}.`,
    'Promotional text': hi
      ? `${alt ? 'आज ही देखें' : 'ज़रूर देखें'}: ${name}` : `${alt ? 'See it today' : 'Do take a look'}: ${name}`,
  };

  if (type === 'Hashtags' || type === 'Product title') return lead[type];
  const social = type === 'Social media caption' && (platform === 'Instagram' || platform === 'Facebook');
  return [lead[type], facts, contact, social ? tags : ''].filter(Boolean).join('\n\n');
}

export type SavedContent = ContentRequest & { text: string };
const saved: SavedContent[] = [];

export async function saveContent(item: SavedContent): Promise<void> {
  saved.push(item);
}
