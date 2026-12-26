export type PlanTier = 'free' | 'silver' | 'gold' | 'diamond' | 'platinum' | 'prime' | string;

export type ScreenName =
  | 'landing'
  | 'splash'
  | 'auth'
  | 'onboarding'
  | 'home'
  | 'matches'
  | 'profile-detail'
  | 'interests'
  | 'chats'
  | 'chat-thread'
  | 'subscriptions'
  | 'checkout'
  | 'my-profile'
  | 'notifications'
  | 'support'
  | 'static-page'
  | 'admin';

export interface MemberProfile {
  id: string;
  memberId: string;
  name: string;
  gender: 'Female' | 'Male';
  age: number;
  dob: string;
  height: string;
  heightCm: number;
  weight?: string;
  maritalStatus: 'Never Married' | 'Divorced' | 'Widowed' | 'Awaiting Divorce';
  motherTongue: string;
  religion: string;
  caste: string;
  subCaste?: string;
  gothram?: string;
  star?: string;
  horoscopeAvailable?: boolean;
  city: string;
  state: string;
  country: string;
  residingStatus?: string;
  nativePlace?: string;
  education: string;
  college?: string;
  profession: string;
  employer?: string;
  annualIncome: string;
  workLocation?: string;
  fatherOccupation: string;
  motherOccupation: string;
  siblings: string;
  familyType: 'Nuclear' | 'Joint';
  familyStatus: 'Middle Class' | 'Upper Middle Class' | 'Rich / Affluent';
  diet: 'Vegetarian' | 'Eggetarian' | 'Non-Vegetarian';
  smoking: 'Non-Smoker' | 'Occasional' | 'Yes';
  drinking: 'Non-Drinker' | 'Occasional Drinker' | 'Yes';
  hobbies: string[];
  aboutMe: string;
  photos: string[];
  verified: boolean;
  profileFor?: string;
  creatorName?: string;
  createdByLabel?: string;
  willingAnyCaste?: boolean;
  matchPercent: number;
  phone: string;
  email: string;
  plan: PlanTier;
  status: 'Active' | 'Pending Approval' | 'Blocked' | 'Hidden';
  joinedDate: string;
  lastActive: string;
  recentlyJoined?: boolean;
  highlighted?: boolean;
}

export interface InterestRequest {
  id: string;
  profileId: string;
  direction: 'received' | 'sent';
  status: 'pending' | 'accepted' | 'declined';
  timestamp: string;
  note?: string;
}

export interface ChatMessage {
  id: string;
  senderId: 'me' | string;
  text: string;
  time: string;
  timestampMs?: number;
}

export interface ChatThread {
  id: string;
  profileId: string;
  name: string;
  avatar: string;
  verified: boolean;
  lastMessage: string;
  time: string;
  lastMessageAt?: number;
  unread: number;
  archived: boolean;
  accepted: boolean;
  minPlan: PlanTier;
  messages: ChatMessage[];
}

export interface SubscriptionPlan {
  id: PlanTier;
  name: string;
  price: number;
  originalPrice?: number;
  validityLabel: string;
  validityDays: number;
  description: string;
  mostPopular?: boolean;
  active: boolean;
  durationPrices?: Record<string, number>;
  benefits?: string[];
  permissions?: Record<string, boolean>;
  limits: {
    profileViews: number;
    contactViews: number;
    interests: number;
    dailyMessages?: number;
    chatAccess: boolean;
    horoscopeAccess: boolean;
    profileHighlight: boolean;
  };
}

export interface SavedSearch {
  id: string;
  name: string;
  summary: string;
  filters: MatchFilters;
  createdAt: string;
}

export interface MatchFilters {
  query: string;
  minAge: number;
  maxAge: number;
  religion: string;
  motherTongue: string;
  maritalStatus: string;
  city: string;
  diet: string;
  verifiedOnly: boolean;
  withPhotoOnly: boolean;
  recentlyJoinedOnly: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'interest' | 'match' | 'view' | 'plan' | 'system';
  read: boolean;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
  message: string;
  reply?: string;
}

export interface PaymentRecord {
  id: string;
  transactionId: string;
  memberName: string;
  memberId: string;
  plan: PlanTier;
  amount: number;
  method: 'UPI' | 'Card' | 'Net Banking' | 'Wallet';
  status: 'Success' | 'Pending' | 'Refunded';
  date: string;
}

export interface OnboardingData {
  profileFor: string;
  relativeRelation?: string;
  fullName: string;
  email?: string;
  phone?: string;
  gender: 'Male' | 'Female';
  dob: string;
  height: string;
  weight: string;
  maritalStatus: string;
  motherTongue: string;
  religion: string;
  caste: string;
  subCaste: string;
  gothram: string;
  star: string;
  // Step 2: Education & Career
  qualification: string;
  college: string;
  occupation: string;
  employer: string;
  annualIncome: string;
  workLocation: string;
  // Step 3: Family
  fatherOccupation: string;
  motherOccupation: string;
  siblings: string;
  familyType: string;
  familyStatus: string;
  nativePlace: string;
  // Step 4: Lifestyle & Location
  diet: string;
  smoking: string;
  drinking: string;
  hobbies: string;
  interests?: string[];
  company?: string;
  aboutMe: string;
  willingAnyCaste?: boolean;
  creatorName?: string;
  country: string;
  state: string;
  city: string;
  residingStatus: string;
  // Step 5: Partner Preferences & Verification
  prefMinAge: number;
  prefMaxAge: number;
  prefMinHeight: string;
  prefReligion: string;
  prefEducation: string;
  prefLocation: string;
  prefMaritalStatus: string;
  idVerified: boolean;
  horoscopeUploaded: boolean;
}
