
export enum Sentiment {
  POSITIVE = 'Positive',
  NEUTRAL = 'Neutral',
  NEGATIVE = 'Negative'
}

export enum Category {
  SAFETY = '안전',
  HEALTH = '보건',
  WORK_ENV = '작업환경',
  NONE = '없음',
  OTHERS = '기타'
}

export interface UserProfile {
  name: string;
  contact: string;
  company: string;
}

export interface Feedback {
  id: string;
  content: string;
  category: Category;
  sentiment: Sentiment;
  createdAt: string;
  isAnonymous: boolean;
  authorName?: string;
  authorContact?: string;
  authorCompany?: string;
  analysis?: {
    summary: string;
    suggestion: string;
  };
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
