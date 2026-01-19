
export enum MessageRole {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system'
}

export interface Attachment {
  data: string;
  mimeType: string;
  name?: string;
}

export interface Message {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: number;
  attachments?: Attachment[];
  isStreaming?: boolean;
}

export interface Chat {
  id: string;
  title: string;
  lastMessage?: string;
  updatedAt: number;
  messages: Message[];
}

export type ThemeMode = 'light' | 'dark';

export interface ThemeSettings {
  mode: ThemeMode;
  accentColor: string;
  temperature: number;
  useTts: boolean;
  isCompact: boolean;
  largeFont: boolean;
}
