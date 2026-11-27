export interface Profile {
  id: string;
  userId: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  city: string;
  college?: string | null;
  location: string;
  interests: string[];
}

export type TabType = "home" | "discover" | "matches";

export interface SwipeResponse {
  success: boolean;
  isMatch: boolean;
  matchProfile?: Profile | null;
  error?: string;
}
