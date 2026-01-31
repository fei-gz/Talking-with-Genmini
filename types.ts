
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  WORK_HUB = 'WORK_HUB',
  VISUALS = 'VISUALS',
  LIVE_MEETING = 'LIVE_MEETING'
}

export interface CareerStats {
  wealth: number;
  happiness: number;
  stress: number;
  title: string;
  company: string;
  level: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface GeneratedVisual {
  url: string;
  prompt: string;
  timestamp: number;
}
