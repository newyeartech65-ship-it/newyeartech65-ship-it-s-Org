export interface GroundingSource {
  uri: string;
  title: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  sources?: GroundingSource[];
}

// FIX: Add UserProfile interface for ProfileGate component
export interface UserProfile {
  name: string;
  age: number;
  dob: string;
  isInvestor: boolean;
}
