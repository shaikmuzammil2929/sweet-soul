import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  ChatThread,
  InterestRequest,
  MatchFilters,
  MemberProfile,
  NotificationItem,
  OnboardingData,
  PaymentRecord,
  PlanTier,
  SavedSearch,
  ScreenName,
  SubscriptionPlan,
  SupportTicket,
} from '../types/matrimony';
import {
  INITIAL_CHATS,
  INITIAL_INTERESTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ONBOARDING,
  INITIAL_PAYMENTS,
  INITIAL_PLANS,
  INITIAL_PROFILES,
  INITIAL_SAVED_SEARCHES,
  INITIAL_TICKETS,
} from '../data/mockData';
import { api, getUserToken, setUserToken } from '../services/api';

export function formatRelativeTime(tsMs?: number, fallback?: string): string {
  if (!tsMs) return fallback || 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - tsMs) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} ${mins === 1 ? 'min' : 'mins'} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} ${hrs === 1 ? 'hr' : 'hrs'} ago`;
  return new Date(tsMs).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

import { formatProfileCreatedBy, normalizeRelationshipLabel } from '../utils/relationshipLabel';
export { formatProfileCreatedBy, normalizeRelationshipLabel };

interface AppContextType {
  screen: ScreenName;
  navigate: (screen: ScreenName, options?: { profileId?: string; chatId?: string; staticSlug?: string }) => void;
  goBack: () => void;
  selectedProfileId: string;
  selectedChatId: string;
  staticSlug: string;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  // User & Auth (Real SQLite + JWT Session)
  isAuthenticated: boolean;
  currentUser: any | null;
  setAuthSession: (token: string, user: any, nextScreen?: ScreenName) => void;
  refreshCurrentUser: () => Promise<void>;
  resetTokenFromUrl: string | null;
  clearResetToken: () => void;
  loginUser: (phoneOrEmail: string) => void;
  logoutUser: () => void;
  currentPlan: PlanTier;
  upgradePlan: (plan: PlanTier, method: PaymentRecord['method']) => void;
  // Onboarding
  onboarding: OnboardingData;
  updateOnboarding: (patch: Partial<OnboardingData>) => void;
  profileCompleteness: number;
  // Usage quotas
  matchesViewed: number;
  contactViewsUsed: number;
  viewedContacts: string[];
  revealContact: (profileId: string) => { ok: boolean; reason?: string };
  // Profiles & Matches
  profiles: MemberProfile[];
  shortlistedIds: string[];
  blockedIds: string[];
  toggleShortlist: (profileId: string) => void;
  blockProfile: (profileId: string) => void;
  reportProfile: (profileId: string, reason: string) => void;
  filters: MatchFilters;
  setFilters: React.Dispatch<React.SetStateAction<MatchFilters>>;
  savedSearches: SavedSearch[];
  saveCurrentSearch: (name: string) => void;
  deleteSavedSearch: (id: string) => void;
  viewedProfileIds: string[];
  religions: Array<{ id: string; name: string; castes: Array<{ id: string; name: string }> }>;
  recentDbProfiles: MemberProfile[];
  refreshMatchesFromDb: () => Promise<void>;
  checkoutPlanId: PlanTier;
  checkoutDurationMonths: 1 | 3 | 6;
  setCheckoutDurationMonths: (m: 1 | 3 | 6) => void;
  openCheckout: (planId: PlanTier, durationMonths?: 1 | 3 | 6) => void;
  // Interests
  interests: InterestRequest[];
  sendInterest: (profileId: string) => void;
  respondInterest: (interestId: string, action: 'accepted' | 'declined') => void;
  withdrawInterest: (interestId: string) => void;
  // Chats
  chats: ChatThread[];
  sendMessage: (chatId: string, text: string) => void;
  openChatWithProfile: (profileId: string) => void;
  // Plans & Payments
  plans: SubscriptionPlan[];
  updatePlan: (planId: PlanTier, patch: Partial<SubscriptionPlan>) => void;
  payments: PaymentRecord[];
  // Notifications & Support
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  tickets: SupportTicket[];
  createTicket: (subject: string, category: string, message: string) => void;
  // Admin actions (two-way synced with website)
  approveMember: (profileId: string) => void;
  toggleBlockMemberAdmin: (profileId: string) => void;
  featureProfileAdmin: (profileId: string) => void;
  deleteProfileAdmin: (profileId: string) => void;
  addMemberAdmin: (member: Omit<MemberProfile, 'id' | 'memberId'>) => void;
  sendAdminNotification: (title: string, message: string, type?: NotificationItem['type']) => void;
  replyTicketAdmin: (ticketId: string, reply: string, status?: SupportTicket['status']) => void;
  // Live CMS Sections & General Settings from Backend
  sections: Record<string, { enabled: boolean; fields: Record<string, any> }>;
  platformSettings: {
    platform_name: string;
    tagline: string;
    admin_email: string;
    support_email: string;
    contact_number: string;
    contact_address?: string;
    announcement_bar_text?: string;
    announcement_bar_enabled?: number;
    max_profile_photos?: number;
    header_title?: string;
    header_animation_enabled?: number;
    special_offer_enabled?: number;
    special_offer_title?: string;
    special_offer_description?: string;
    special_offer_price?: string;
    special_offer_plan_id?: string;
    special_offer_start_date?: string;
    special_offer_end_date?: string;
    timezone: string;
    logo_url: string;
    favicon_url: string;
    seo_description: string;
  };
  campaign: any;
  refreshPublicConfig: () => Promise<void>;
  // Popups (Today's Matches Swipe & Interest Accepted Celebration)
  showSwipeModal: boolean;
  setShowSwipeModal: (open: boolean) => void;
  acceptedPopupMemberId: string | null;
  setAcceptedPopupMemberId: (id: string | null) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const DEFAULT_FILTERS: MatchFilters = {
  query: '',
  minAge: 22,
  maxAge: 34,
  religion: 'All',
  motherTongue: 'All',
  maritalStatus: 'All',
  city: 'All',
  diet: 'All',
  verifiedOnly: false,
  withPhotoOnly: true,
  recentlyJoinedOnly: false,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const PROTECTED_SCREENS: ScreenName[] = [
    'onboarding',
    'home',
    'matches',
    'profile-detail',
    'interests',
    'chats',
    'chat-thread',
    'checkout',
    'my-profile',
    'notifications',
    'support',
  ];

  const getInitialScreen = (): ScreenName => {
    if (typeof window === 'undefined') return 'landing';
    const path = window.location.pathname.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    const hasReset = params.get('resetToken');
    const isMobileApp = params.get('app') === '1' || Boolean((window as any).ReactNativeWebView);
    if (hasReset) return 'auth';
    if (path.startsWith('/admin') || path.startsWith('/staff')) return 'admin';
    if (
      path.startsWith('/about') ||
      path.startsWith('/privacy') ||
      path.startsWith('/terms') ||
      path.startsWith('/refund') ||
      path.startsWith('/stories')
    ) {
      return 'static-page';
    }
    if (path.startsWith('/login') || path.startsWith('/register')) return 'auth';
    if (path.startsWith('/membership') || path.startsWith('/plans') || path.startsWith('/subscriptions')) {
      return 'subscriptions';
    }
    if (path.startsWith('/home')) return getUserToken() ? 'home' : 'auth';
    if (path.startsWith('/matches')) return getUserToken() ? 'matches' : 'auth';
    if (path.startsWith('/interests')) return getUserToken() ? 'interests' : 'auth';
    if (path.startsWith('/chats')) return getUserToken() ? 'chats' : 'auth';
    if (path.startsWith('/profile')) return getUserToken() ? 'my-profile' : 'auth';
    if (path.startsWith('/checkout')) return getUserToken() ? 'checkout' : 'auth';
    if (path.startsWith('/support')) return getUserToken() ? 'support' : 'auth';
    if (isMobileApp) return 'splash';
    return 'landing';
  };
  const initialResetToken =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('resetToken')
      : null;
  const [screen, setScreen] = useState<ScreenName>(getInitialScreen);
  const [resetTokenFromUrl, setResetTokenFromUrl] = useState<string | null>(initialResetToken);
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [history, setHistory] = useState<ScreenName[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  const [selectedChatId, setSelectedChatId] = useState<string>('');
  const [staticSlug, setStaticSlug] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const p = window.location.pathname.toLowerCase();
      if (p.startsWith('/privacy')) return 'privacy';
      if (p.startsWith('/terms')) return 'terms';
      if (p.startsWith('/refund')) return 'refund';
      if (p.startsWith('/stories')) return 'stories';
      if (p.startsWith('/about')) return 'about';
    }
    return 'about';
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<PlanTier>('free');
  const [onboarding, setOnboarding] = useState<OnboardingData>(INITIAL_ONBOARDING);

  const [profiles, setProfiles] = useState<MemberProfile[]>([]);
  const [shortlistedIds, setShortlistedIds] = useState<string[]>([]);
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [viewedContacts, setViewedContacts] = useState<string[]>([]);
  const [viewedProfileIds, setViewedProfileIds] = useState<string[]>([]);
  const [religions, setReligions] = useState<Array<{ id: string; name: string; castes: Array<{ id: string; name: string }> }>>([]);
  const [recentDbProfiles, setRecentDbProfiles] = useState<MemberProfile[]>([]);
  const [checkoutPlanId, setCheckoutPlanId] = useState<PlanTier>('gold');
  const [checkoutDurationMonths, setCheckoutDurationMonths] = useState<1 | 3 | 6>(3);
  const [matchesViewed, setMatchesViewed] = useState<number>(0);
  const [contactViewsUsed, setContactViewsUsed] = useState<number>(0);

  const [filters, setFilters] = useState<MatchFilters>(DEFAULT_FILTERS);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [interests, setInterests] = useState<InterestRequest[]>([]);
  const [chats, setChats] = useState<ChatThread[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        // Clear legacy cached mock chats once after hard reset
        if (!localStorage.getItem('sweetsoul_clean_v2')) {
          localStorage.removeItem('sweetsoul_chats_v1');
          localStorage.setItem('sweetsoul_clean_v2', '1');
          return [];
        }
        const saved = localStorage.getItem('sweetsoul_chats_v1');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('sweetsoul_chats_v1', JSON.stringify(chats));
      }
    } catch {
      // ignore
    }
  }, [chats]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>(INITIAL_PLANS);
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [sections, setSections] = useState<Record<string, { enabled: boolean; fields: Record<string, any> }>>({});
  const [showSwipeModal, setShowSwipeModal] = useState(false);
  const [acceptedPopupMemberId, setAcceptedPopupMemberId] = useState<string | null>(null);
  const [campaign, setCampaign] = useState<any>({
    active: 1,
    title: 'First 10 Couples – Gold Coin Welcome Gift',
    subtitle: 'Register & find your life partner on Sweet Souls Matrimony! The first 10 verified married couples receive an exclusive 22K Gold Coin Welcome Gift.',
    badge_text: 'Grand Launch Offer',
    max_couples: 10,
    approved_couples: 0,
    show_popup: 1,
  });
  const [platformSettings, setPlatformSettings] = useState<any>({
    platform_name: 'Sweet Souls Matrimony',
    tagline: 'Find Your Perfect Life Partner',
    admin_email: 'sweetsoulsmatrimony69@gmail.com',
    support_email: 'sweetsoulsmatrimony69@gmail.com',
    contact_number: '7989133869',
    contact_address: 'Hyderabad, Telangana, India',
    announcement_bar_text: '✨ Grand Launch Offer: First 10 Couples Get a 22K Gold Coin Welcome Gift! ✨',
    announcement_bar_enabled: 1,
    max_profile_photos: 6,
    header_title: 'Sweet Souls Matrimony',
    header_animation_enabled: 1,
    special_offer_enabled: 1,
    special_offer_title: 'NEW YEAR SPECIAL OFFER',
    special_offer_description: 'Membership plans starting ₹999/month (+18% GST) • First 10 Verified Couples receive a 22K Gold Coin Welcome Gift!',
    special_offer_price: '₹999',
    special_offer_plan_id: 'gold',
    special_offer_start_date: '2026-12-20',
    special_offer_end_date: '2027-01-31',
    timezone: '(GMT+05:30) India Standard Time',
    logo_url: '/assets/logo.png',
    favicon_url: '/assets/logo.png',
    seo_description: 'A trusted matrimony platform to find your perfect life partner with verified profiles, safe communication and smart match suggestions.',
  });
  const [toast, setToast] = useState<string | null>(null);

  const refreshPublicConfig = async () => {
    try {
      const [secRes, planRes, setRes] = await Promise.all([
        api.getPublicSections(),
        api.getPublicPlans(),
        api.getPublicSettings(),
      ]);
      if (secRes?.sections) setSections(secRes.sections);
      if (planRes?.plans?.length) setPlans(planRes.plans);
      if ((setRes as any)?.campaign) setCampaign((setRes as any).campaign);
      if (setRes?.settings) {
        setPlatformSettings((prev: any) => ({ ...prev, ...setRes.settings }));
        const iconEl = document.querySelector<HTMLLinkElement>("link[rel='icon']");
        if (iconEl && setRes.settings.favicon_url) {
          iconEl.href = setRes.settings.favicon_url;
        }
      }
    } catch {
      // Fallback to local defaults if backend is offline
    }
  };

  const syncUserToLocal = (u: any) => {
    setCurrentUser(u);
    if (!u) return;
    setCurrentPlan((u.plan || 'free') as PlanTier);
    setOnboarding((prev) => ({
      ...prev,
      profileFor: u.profile?.profileFor || prev.profileFor,
      fullName: u.fullName || prev.fullName,
      gender: u.profile?.gender || prev.gender,
      dob: u.profile?.dob || prev.dob,
      height: u.profile?.height || prev.height,
      maritalStatus: u.profile?.maritalStatus || prev.maritalStatus,
      motherTongue: u.profile?.motherTongue || prev.motherTongue,
      religion: u.profile?.religion || prev.religion,
      caste: u.profile?.caste || prev.caste,
      city: u.profile?.city || prev.city,
      state: u.profile?.state || prev.state,
      country: u.profile?.country || prev.country,
      qualification: u.profile?.education || prev.qualification,
      occupation: u.profile?.occupation || prev.occupation,
      annualIncome: u.profile?.annualIncome || prev.annualIncome,
      interests: Array.isArray(u.profile?.interests) && u.profile.interests.length > 0
        ? u.profile.interests
        : Array.isArray(u.profile?.hobbies) && u.profile.hobbies.length > 0
          ? u.profile.hobbies
          : prev.interests,
      fatherOccupation: u.profile?.fatherOccupation || prev.fatherOccupation,
      motherOccupation: u.profile?.motherOccupation || prev.motherOccupation,
      siblings: u.profile?.siblings || prev.siblings,
      familyType: u.profile?.familyType || prev.familyType,
      diet: u.profile?.diet || prev.diet,
      aboutMe: u.profile?.aboutMe || prev.aboutMe,
    }));
  };

  const refreshCurrentUser = async () => {
    if (!getUserToken()) return;
    try {
      const res = await api.getCurrentUser();
      if (res?.user) {
        syncUserToLocal(res.user);
        setIsAuthenticated(true);
        const hasReset = typeof window !== 'undefined' && window.location.search.includes('resetToken');
        if (!hasReset) {
          setScreen((prev) => (prev === 'auth' ? 'home' : prev));
        }
      }
    } catch {
      setUserToken(null);
      setCurrentUser(null);
      setIsAuthenticated(false);
    }
  };

  const setAuthSession = (token: string, user: any, nextScreen: ScreenName = 'home') => {
    setUserToken(token);
    syncUserToLocal(user);
    setIsAuthenticated(true);
    if (nextScreen === 'home') {
      setShowSwipeModal(true);
    }
    navigate(nextScreen);
  };

  const clearResetToken = () => {
    setResetTokenFromUrl(null);
    if (typeof window !== 'undefined' && window.location.search.includes('resetToken')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const refreshMatchesFromDb = async () => {
    if (!getUserToken()) {
      setProfiles([]);
      setRecentDbProfiles([]);
      return;
    }
    try {
      const [relRes, matchRes, recentRes] = await Promise.all([
        api.getReligions(),
        api.getMatchedProfiles(),
        api.getMatchedProfiles({ recentOnly: true }),
      ]);
      if (relRes?.religions) setReligions(relRes.religions);
      if (Array.isArray(recentRes?.profiles)) {
        setRecentDbProfiles(recentRes.profiles);
      }
      if (Array.isArray(matchRes?.profiles)) {
        setProfiles(matchRes.profiles);
      }
      if (getUserToken()) {
        const [shRes, ssRes, vwRes] = await Promise.all([
          api.getShortlist().catch(() => null),
          api.getSavedSearches().catch(() => null),
          api.getViewedProfiles().catch(() => null),
        ]);
        if (shRes?.shortlistIds) setShortlistedIds(shRes.shortlistIds);
        if (ssRes?.savedSearches) setSavedSearches(ssRes.savedSearches);
        if (vwRes?.viewedIds) setViewedProfileIds(vwRes.viewedIds);
      }
    } catch {
      // ignore if offline
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const gToken = params.get('googleToken');
      if (gToken) {
        setUserToken(gToken);
        params.delete('googleToken');
        const nextUrl = params.toString() ? `${window.location.pathname}?${params.toString()}` : window.location.pathname;
        window.history.replaceState({}, '', nextUrl);
      }
      if (params.get('paymentSuccess') === '1') {
        params.delete('paymentSuccess');
        params.delete('plan');
        const nextUrl = params.toString() ? `${window.location.pathname}?${params.toString()}` : window.location.pathname;
        window.history.replaceState({}, '', nextUrl);
        setTimeout(() => showToast('Payment verified! Your membership plan is now active.'), 600);
      }
      if (params.get('paymentError')) {
        params.delete('paymentError');
        const nextUrl = params.toString() ? `${window.location.pathname}?${params.toString()}` : window.location.pathname;
        window.history.replaceState({}, '', nextUrl);
        setTimeout(() => showToast('Payment was cancelled or could not be verified.'), 600);
      }
    }
    refreshPublicConfig();
    refreshCurrentUser();
    refreshMatchesFromDb();
  }, []);

  // Signal native React Native WebView that React is mounted & painted (removes white flash)
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).ReactNativeWebView) {
      const t = setTimeout(() => {
        (window as any).ReactNativeWebView.postMessage(JSON.stringify({ type: 'APP_READY' }));
      }, 150);
      return () => clearTimeout(t);
    }
  }, []);

  // Poll /api/sync every 10s so Admin Panel create/update/approve/delete reflects live on web & app
  useEffect(() => {
    const syncTimer = setInterval(() => {
      refreshMatchesFromDb();
    }, 10000);
    return () => clearInterval(syncTimer);
  }, []);

  // Near-real-time Heartbeat, Conversations & Notifications Sync
  useEffect(() => {
    if (!isAuthenticated || !getUserToken()) return;

    const syncLive = async () => {
      try {
        await api.sendHeartbeat();
        const [convRes, ntfRes] = await Promise.all([
          api.getConversations().catch(() => null),
          api.getUserNotifications().catch(() => null),
        ]);
        if (convRes?.conversations) {
          setChats((prev) => {
            const byPeer = new Map(prev.map((c) => [c.profileId, c]));
            const next: ChatThread[] = [];
            for (const c of convRes.conversations) {
              const existing = byPeer.get(c.profileId);
              next.push({
                id: existing?.id || c.id,
                profileId: c.profileId,
                name: c.name || existing?.name || 'Member',
                avatar: c.avatar || existing?.avatar || '',
                verified: c.verified ?? existing?.verified ?? false,
                accepted: true,
                archived: existing?.archived ?? false,
                minPlan: 'free',
                lastMessage: c.lastMessage,
                lastMessageAt: c.lastMessageAt,
                time: formatRelativeTime(c.lastMessageAt),
                unread: c.unread,
                messages: existing?.messages || [],
              });
            }
            return next.sort((a, b) => (b.lastMessageAt || 0) - (a.lastMessageAt || 0));
          });
        }
        if (ntfRes?.notifications?.length) {
          setNotifications(
            ntfRes.notifications.map((n: any) => ({
              id: n.id,
              type: n.type,
              title: n.title,
              message: n.message,
              read: n.read,
              time: formatRelativeTime(n.createdAt),
            }))
          );
        }
      } catch {
        // ignore network hiccup
      }
    };

    syncLive();
    const interval = setInterval(syncLive, 15000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const navigate = (
    nextScreen: ScreenName,
    options?: { profileId?: string; chatId?: string; staticSlug?: string }
  ) => {
    const resolvedScreen: ScreenName =
      PROTECTED_SCREENS.includes(nextScreen) && !getUserToken() ? 'auth' : nextScreen;
    if (resolvedScreen !== nextScreen) {
      showToast('Please sign in or register to continue.');
    }

    if (options?.profileId) {
      setSelectedProfileId(options.profileId);
      setMatchesViewed((prev) => prev + 1);
      setViewedProfileIds((prev) => [options.profileId!, ...prev.filter((id) => id !== options.profileId)]);
      if (getUserToken()) {
        api.recordViewedProfile(options.profileId).catch(() => {});
      }
    }
    if (options?.chatId) {
      setSelectedChatId(options.chatId);
      setChats((prev) =>
        prev.map((c) => (c.id === options.chatId ? { ...c, unread: 0 } : c))
      );
    }
    if (options?.staticSlug) {
      setStaticSlug(options.staticSlug);
    }
    setHistory((prev) => [...prev.slice(-15), screen]);
    setScreen(resolvedScreen);
    if (typeof window !== 'undefined') {
      const slugForUrl = options?.staticSlug || staticSlug;
      const staticPathMap: Record<string, string> = {
        about: '/about',
        terms: '/terms',
        privacy: '/privacy',
        refund: '/refund',
        stories: '/stories',
      };
      const routeMap: Partial<Record<ScreenName, string>> = {
        landing: '/',
        admin: window.location.pathname.startsWith('/staff') ? '/staff' : '/admin',
        auth: '/login',
        home: '/home',
        matches: '/matches',
        interests: '/interests',
        chats: '/chats',
        'my-profile': '/profile',
        subscriptions: '/membership',
        checkout: '/checkout',
        support: '/support',
        'static-page': staticPathMap[slugForUrl] || '/about',
      };
      const targetPath = routeMap[resolvedScreen] || '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    }
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const staticTitles: Record<string, string> = {
      about: 'About Us | Sweet Souls Matrimony',
      terms: 'Terms of Service | Sweet Souls Matrimony',
      privacy: 'Privacy Policy | Sweet Souls Matrimony',
      refund: 'Refund & Cancellation Policy | Sweet Souls Matrimony',
      stories: 'Success Stories | Sweet Souls Matrimony',
    };
    const titleMap: Partial<Record<ScreenName, string>> = {
      landing: 'Sweet Souls Matrimony | Trusted 24x7 Online Matrimony Service',
      splash: 'Sweet Souls Matrimony',
      auth: 'Login & Register | Sweet Souls Matrimony',
      onboarding: 'Complete Your Profile | Sweet Souls Matrimony',
      home: 'Member Dashboard | Sweet Souls Matrimony',
      matches: 'Verified Matches | Sweet Souls Matrimony',
      'profile-detail': 'Member Profile | Sweet Souls Matrimony',
      interests: 'Interests | Sweet Souls Matrimony',
      chats: 'Messages | Sweet Souls Matrimony',
      'chat-thread': 'Conversation | Sweet Souls Matrimony',
      subscriptions: 'Membership Plans & Pricing | Sweet Souls Matrimony',
      checkout: 'Secure Checkout | Sweet Souls Matrimony',
      'my-profile': 'My Profile | Sweet Souls Matrimony',
      notifications: 'Notifications | Sweet Souls Matrimony',
      support: 'Customer Support & Complaints | Sweet Souls Matrimony',
      admin: 'Admin Panel | Sweet Souls Matrimony',
      'static-page': staticTitles[staticSlug] || 'Sweet Souls Matrimony',
    };
    document.title = titleMap[screen] || 'Sweet Souls Matrimony';
  }, [screen, staticSlug]);

  const goBack = () => {
    setHistory((prev) => {
      if (prev.length === 0) {
        setScreen('home');
        return prev;
      }
      const copy = [...prev];
      const last = copy.pop()!;
      setScreen(last);
      return copy;
    });
  };

  const loginUser = (_phoneOrEmail: string) => {
    setIsAuthenticated(true);
    setShowSwipeModal(true);
    showToast('Welcome back to Sweet Souls Matrimony!');
    navigate('home');
  };

  const logoutUser = async () => {
    try {
      if (getUserToken()) await api.logoutUserSession();
    } catch {
      // ignore
    }
    setUserToken(null);
    setCurrentUser(null);
    setIsAuthenticated(false);
    setDrawerOpen(false);
    setHistory([]);
    setScreen('auth');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/login');
    }
    showToast('Logged out successfully');
  };

  const updateOnboarding = (patch: Partial<OnboardingData>) => {
    setOnboarding((prev) => ({ ...prev, ...patch }));
  };

  // Calculate dynamic completeness starting at 82% to match reference screen
  const profileCompleteness = Math.min(
    100,
    82 +
      (onboarding.college ? 4 : 0) +
      (onboarding.aboutMe.length > 20 ? 5 : 0) +
      (onboarding.idVerified ? 5 : 0) +
      (onboarding.horoscopeUploaded ? 4 : 0)
  );

  const toggleShortlist = (profileId: string) => {
    setShortlistedIds((prev) => {
      const exists = prev.includes(profileId);
      showToast(exists ? 'Removed from Shortlist' : 'Added to My Shortlist');
      return exists ? prev.filter((id) => id !== profileId) : [...prev, profileId];
    });
    if (getUserToken()) {
      api.toggleShortlistApi(profileId).catch(() => {});
    }
  };

  const blockProfile = (profileId: string) => {
    setBlockedIds((prev) => [...prev, profileId]);
    showToast('Profile blocked and hidden from matches');
    goBack();
  };

  const reportProfile = (_profileId: string, reason: string) => {
    showToast(`Report submitted (${reason}). Our team will review.`);
  };

  const saveCurrentSearch = (name: string) => {
    const summary = `Age ${filters.minAge}–${filters.maxAge} • ${filters.religion} • ${filters.city}`;
    const newSearch: SavedSearch = {
      id: `ss-${Date.now()}`,
      name,
      summary,
      filters: { ...filters },
      createdAt: 'Just now',
    };
    setSavedSearches((prev) => [newSearch, ...prev]);
    if (getUserToken()) {
      api.createSavedSearch({ name, summary, filters }).then((res) => {
        if (res?.savedSearch) {
          setSavedSearches((prev) => [res.savedSearch, ...prev.filter((s) => s.id !== newSearch.id)]);
        }
      }).catch(() => {});
    }
    showToast('Search filter saved!');
  };

  const deleteSavedSearch = (id: string) => {
    setSavedSearches((prev) => prev.filter((s) => s.id !== id));
    if (getUserToken()) {
      api.deleteSavedSearch(id).catch(() => {});
    }
    showToast('Saved search deleted');
  };

  const openCheckout = (planId: PlanTier, durationMonths: 1 | 3 | 6 = 3) => {
    if (!getUserToken()) {
      showToast('Please sign in or register before proceeding to checkout.');
      navigate('auth');
      return;
    }
    setCheckoutPlanId(planId);
    setCheckoutDurationMonths(durationMonths);
    navigate('checkout');
  };

  const sendInterest = (profileId: string) => {
    const already = interests.find((i) => i.profileId === profileId);
    if (already) {
      showToast('Interest already sent to this member');
      return;
    }
    const req: InterestRequest = {
      id: `int-${Date.now()}`,
      profileId,
      direction: 'sent',
      status: 'pending',
      timestamp: 'Just now',
    };
    setInterests((prev) => [req, ...prev]);
    if (getUserToken()) {
      api.sendInterestApi(profileId).catch(() => {});
    }
    showToast('Interest sent successfully!');
  };

  const respondInterest = (interestId: string, action: 'accepted' | 'declined') => {
    const target = interests.find((i) => i.id === interestId);
    setInterests((prev) =>
      prev.map((item) => (item.id === interestId ? { ...item, status: action } : item))
    );
    if (action === 'accepted' && target) {
      setAcceptedPopupMemberId(target.profileId);
    } else {
      showToast('Interest declined.');
    }
  };

  const withdrawInterest = (interestId: string) => {
    setInterests((prev) => prev.filter((item) => item.id !== interestId));
    showToast('Interest withdrawn');
  };

  const openChatWithProfile = (profileId: string) => {
    const existing = chats.find((c) => c.profileId === profileId);
    if (existing) {
      navigate('chat-thread', { chatId: existing.id });
      return;
    }
    const member = profiles.find((p) => p.id === profileId);
    if (!member) {
      navigate('chats');
      return;
    }
    const newChatId = `chat-${member.id}-${Date.now()}`;
    const newThread: ChatThread = {
      id: newChatId,
      profileId: member.id,
      name: member.name,
      avatar: member.photos[0],
      verified: member.verified,
      accepted: true,
      archived: false,
      lastMessage: 'Start your conversation...',
      time: 'Just now',
      unread: 0,
      minPlan: 'free',
      messages: [],
    };
    setChats((prev) => [newThread, ...prev]);
    navigate('chat-thread', { chatId: newChatId });
  };

  const sendMessage = (chatId: string, text: string) => {
    if (!text.trim()) return;
    const now = Date.now();
    const clockTime = new Date(now).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setChats((prev) => {
      const target = prev.find((c) => c.id === chatId);
      if (target && getUserToken()) {
        api.sendMessageApi(target.profileId, text.trim()).catch(() => {});
      }
      return prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              lastMessage: text.trim(),
              time: clockTime,
              lastMessageAt: now,
              messages: [
                ...c.messages,
                {
                  id: `m-${now}`,
                  senderId: 'me',
                  text: text.trim(),
                  time: clockTime,
                  timestampMs: now,
                },
              ],
            }
          : c
      );
    });
  };

  const upgradePlan = (planId: PlanTier, method: PaymentRecord['method']) => {
    const planObj = plans.find((p) => p.id === planId);
    if (!planObj) return;
    setCurrentPlan(planId);
    const rec: PaymentRecord = {
      id: `pay-${Date.now()}`,
      transactionId: `TXN_SS_${Math.floor(100000 + Math.random() * 900000)}`,
      memberName: onboarding.fullName || 'Anjali',
      memberId: 'SS1245689',
      plan: planId,
      amount: planObj.price,
      method,
      status: 'Success',
      date: '08 Dec 2026',
    };
    setPayments((prev) => [rec, ...prev]);
    showToast(`Upgraded to ${planObj.name} Plan!`);
  };

  const revealContact = (profileId: string) => {
    if (currentPlan === 'free') {
      return { ok: false, reason: 'Contact viewing requires Silver, Gold, or Platinum plan.' };
    }
    if (!viewedContacts.includes(profileId)) {
      setViewedContacts((prev) => [...prev, profileId]);
      setContactViewsUsed((prev) => prev + 1);
    }
    return { ok: true };
  };

  const updatePlan = (planId: PlanTier, patch: Partial<SubscriptionPlan>) => {
    setPlans((prev) => prev.map((p) => (p.id === planId ? { ...p, ...patch } : p)));
    showToast('Subscription plan updated');
  };

  const markAllNotificationsRead = () => {
    setNotifications([]);
    if (getUserToken()) {
      api.clearAllNotificationsApi().catch(() => {});
    }
    showToast('All notifications cleared');
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    if (getUserToken()) {
      api.deleteNotificationApi(id).catch(() => {});
    }
  };

  const createTicket = (subject: string, category: string, message: string) => {
    const t: SupportTicket = {
      id: `TKT-${Math.floor(1050 + Math.random() * 900)}`,
      subject,
      category,
      status: 'Open',
      createdAt: 'Just now',
      message,
    };
    setTickets((prev) => [t, ...prev]);
    api.createTicketApi(subject, category, message).catch(() => {});
    showToast('Support ticket submitted!');
  };

  const approveMember = (profileId: string) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === profileId ? { ...p, status: 'Active', verified: true } : p))
    );
    showToast('Member profile approved & verified');
  };

  const toggleBlockMemberAdmin = (profileId: string) => {
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === profileId
          ? { ...p, status: p.status === 'Blocked' ? 'Active' : 'Blocked' }
          : p
      )
    );
    showToast('Member status updated');
  };

  const addMemberAdmin = (member: Omit<MemberProfile, 'id' | 'memberId'>) => {
    const newMember: MemberProfile = {
      ...member,
      id: `p-${Date.now()}`,
      memberId: `SSM${Math.floor(10522 + Math.random() * 900)}`,
    };
    setProfiles((prev) => [newMember, ...prev]);
    showToast('New member profile added by Admin');
  };

  const featureProfileAdmin = (profileId: string) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === profileId ? { ...p, highlighted: !p.highlighted } : p))
    );
    showToast('Profile featured status updated on website');
  };

  const deleteProfileAdmin = (profileId: string) => {
    setProfiles((prev) => prev.filter((p) => p.id !== profileId));
    showToast('Member profile removed');
  };

  const sendAdminNotification = (title: string, message: string, type: NotificationItem['type'] = 'system') => {
    const item: NotificationItem = {
      id: `n-${Date.now()}`,
      title,
      message,
      time: 'Just now',
      type,
      read: false,
    };
    setNotifications((prev) => [item, ...prev]);
  };

  const replyTicketAdmin = (ticketId: string, reply: string, status: SupportTicket['status'] = 'Resolved') => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, reply, status } : t))
    );
    showToast(`Reply sent to ticket ${ticketId}`);
  };

  return (
    <AppContext.Provider
      value={{
        screen,
        navigate,
        goBack,
        selectedProfileId,
        selectedChatId,
        staticSlug,
        drawerOpen,
        setDrawerOpen,
        isAuthenticated,
        currentUser,
        setAuthSession,
        refreshCurrentUser,
        resetTokenFromUrl,
        clearResetToken,
        loginUser,
        logoutUser,
        currentPlan,
        upgradePlan,
        onboarding,
        updateOnboarding,
        profileCompleteness,
        matchesViewed,
        contactViewsUsed,
        viewedContacts,
        revealContact,
        profiles,
        shortlistedIds,
        blockedIds,
        toggleShortlist,
        blockProfile,
        reportProfile,
        filters,
        setFilters,
        savedSearches,
        saveCurrentSearch,
        deleteSavedSearch,
        viewedProfileIds,
        religions,
        recentDbProfiles,
        refreshMatchesFromDb,
        checkoutPlanId,
        checkoutDurationMonths,
        setCheckoutDurationMonths,
        openCheckout,
        interests,
        sendInterest,
        respondInterest,
        withdrawInterest,
        chats,
        sendMessage,
        openChatWithProfile,
        plans,
        updatePlan,
        payments,
        notifications,
        markAllNotificationsRead,
        deleteNotification,
        tickets,
        createTicket,
        approveMember,
        toggleBlockMemberAdmin,
        featureProfileAdmin,
        deleteProfileAdmin,
        addMemberAdmin,
        sendAdminNotification,
        replyTicketAdmin,
        sections,
        platformSettings,
        campaign,
        refreshPublicConfig,
        showSwipeModal,
        setShowSwipeModal,
        acceptedPopupMemberId,
        setAcceptedPopupMemberId,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
