
export enum AppView {
  TEXT_LAB = 'TEXT_LAB',
  IMAGE_CANVAS = 'IMAGE_CANVAS',
  VOICE_LIVE = 'VOICE_LIVE',
  VAULT = 'VAULT'
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  thinking?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  company: string;
  bio: string;
  useCase: 'personal' | 'business' | 'creative';
  avatar?: string;
}

export interface VaultItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  prompt: string;
  timestamp: number;
  metadata?: {
    aspectRatio?: string;
    resolution?: string;
  };
}
