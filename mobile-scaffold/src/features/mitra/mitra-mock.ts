// Mock only: canned replies and in-memory history. No LLM or backend.
import type { Language } from '@/features/content/content-mock';

export type Message = { id: string; role: 'user' | 'ai'; text: string };
export type Conversation = { id: string; messages: Message[]; updatedAt: number };

let conversations: Conversation[] = [];
let counter = 0;
const failedOnce = new Set<string>();

const nextId = () => `${Date.now()}-${counter++}`;

export function createConversation(): Conversation {
  return { id: nextId(), messages: [], updatedAt: Date.now() };
}

export function addMessage(chat: Conversation, role: Message['role'], text: string): Conversation {
  const updated = { ...chat, updatedAt: Date.now(),
    messages: [...chat.messages, { id: nextId(), role, text }] };
  conversations = [updated, ...conversations.filter((c) => c.id !== chat.id)];
  return updated;
}

export function getConversations(): Conversation[] {
  return [...conversations];
}

export const SUGGESTIONS: Record<Language, string[]> = {
  English: ['How do I add a product?', 'How can I price my product?', 'How do I make a catalogue?'],
  Hindi: ['उत्पाद कैसे जोड़ें?', 'उत्पाद का मूल्य कैसे तय करें?', 'कैटलॉग कैसे बनाएँ?'],
};

const REPLIES: { match: RegExp; English: string; Hindi: string }[] = [
  { match: /pric|cost|मूल्य|कीमत/i,
    English: 'Open Smart Pricing from Home, choose a product and enter your costs.',
    Hindi: 'होम से Smart Pricing खोलें, उत्पाद चुनें और अपनी लागत भरें।' },
  { match: /catalog|कैटलॉग/i,
    English: 'Tap Make a Catalogue on Home, select products and preview it.',
    Hindi: 'होम पर Make a Catalogue दबाएँ, उत्पाद चुनें और प्रीव्यू देखें।' },
  { match: /product|stock|उत्पाद/i,
    English: 'Tap Add New Product on Home, then add a photo, name, category and quantity.',
    Hindi: 'होम पर Add New Product दबाएँ, फिर फ़ोटो, नाम, श्रेणी और मात्रा भरें।' },
];

// Send "test error" to see the error state; Retry then succeeds.
export async function getReply(message: Message, language: Language): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (message.text.toLowerCase() === 'test error' && !failedOnce.has(message.id)) {
    failedOnce.add(message.id);
    throw new Error('Mock failure');
  }
  const found = REPLIES.find((reply) => reply.match.test(message.text));
  if (found) return found[language];
  return language === 'Hindi'
    ? 'यह एक नमूना सहायक है। उत्पाद, मूल्य या कैटलॉग के बारे में पूछें।'
    : 'I am a sample assistant. Ask me about products, pricing or catalogues.';
}
