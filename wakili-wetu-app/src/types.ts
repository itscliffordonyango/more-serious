export type UserRole = 'lawyer' | 'policy_maker' | 'citizen' | null;

export interface LegalCase {
  id: string;
  title: string;
  citation: string;
  date: string;
  court: string;
  summary: string;
  keyPoints: string[];
  tags: string[];
}

export interface Policy {
  id: string;
  title: string;
  category: string;
  description: string;
  impacts: {
    party: string;
    positive: string[];
    negative: string[];
  }[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}
