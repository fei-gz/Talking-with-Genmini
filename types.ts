
export enum AppView {
  CHAT = 'CHAT',
  IMAGE = 'IMAGE',
  LIVE = 'LIVE'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  timestamp: number;
}
