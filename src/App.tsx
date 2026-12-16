import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { SplashScreen } from './screens/SplashScreen';
import { AuthScreen } from './screens/AuthScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MatchesScreen } from './screens/MatchesScreen';
import { ProfileDetailScreen } from './screens/ProfileDetailScreen';
import { InterestsScreen } from './screens/InterestsScreen';
import { ChatsScreen, ChatThreadScreen } from './screens/ChatsScreen';
import { SubscriptionsScreen } from './screens/SubscriptionsScreen';
import { CheckoutScreen } from './screens/CheckoutScreen';
import { MyProfileScreen } from './screens/MyProfileScreen';
import {
  NotificationsScreen,
  SideDrawer,
  StaticPageScreen,
  SupportScreen,
} from './screens/NotificationsAndSupportScreen';
import { AdminPanelScreen } from './screens/AdminPanelScreen';
import { BottomNav } from './components/BottomNav';
import { TodayMatchesSwipeModal } from './components/TodayMatchesSwipeModal';
import { InterestAcceptedModal } from './components/InterestAcceptedModal';
import { ScreenName } from './types/matrimony';

const AppRouter: React.FC = () => {
  const { screen, navigate, toast } = useApp();

  if (screen === 'admin') {
    return (
      <>
        <AdminPanelScreen />
        <ToastBanner message={toast} />
      </>
    );
  }

  const renderScreen = () => {
    switch (screen) {
      case 'splash':
        return <SplashScreen />;
      case 'auth':
        return <AuthScreen />;
      case 'onboarding':
        return <OnboardingScreen />;
      case 'home':
        return <HomeScreen />;
      case 'matches':
        return <MatchesScreen />;
      case 'profile-detail':
        return <ProfileDetailScreen />;
      case 'interests':
        return <InterestsScreen />;
      case 'chats':
        return <ChatsScreen />;
      case 'chat-thread':
        return <ChatThreadScreen />;
      case 'subscriptions':
        return <SubscriptionsScreen />;
      case 'checkout':
        return <CheckoutScreen />;
      case 'my-profile':
        return <MyProfileScreen />;
      case 'notifications':
        return <NotificationsScreen />;
      case 'support':
        return <SupportScreen />;
      case 'static-page':
        return <StaticPageScreen />;
      default:
        return <HomeScreen />;
    }
  };

  const quickNav: { id: ScreenName; label: string }[] = [
    { id: 'splash', label: 'Splash' },
    { id: 'auth', label: 'Login' },
    { id: 'onboarding', label: 'Onboarding' },
    { id: 'home', label: 'Home' },
    { id: 'matches', label: 'Matches' },
    { id: 'profile-detail', label: 'Profile' },
    { id: 'interests', label: 'Interests' },
    { id: 'chats', label: 'Chats' },
    { id: 'subscriptions', label: 'Plans' },
    { id: 'admin', label: 'Admin' },
  ];

  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-br from-[#e7effd] via-[#f7e9f6] to-[#fce7f3] lg:py-4 lg:px-4 flex flex-col items-center">
      {/* Desktop Quick Navigation Bar */}
      <div className="hidden lg:flex items-center gap-1.5 mb-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-sm border border-pink-100 sticky top-3 z-40">
        {quickNav.map((item) => (
          <button
            key={item.id}
            onClick={() => navigate(item.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
              screen === item.id
                ? 'bg-sweet-btn text-white shadow-xs'
                : 'text-[#0c1f57]/75 hover:bg-pink-50 hover:text-[#ec0075]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Responsive Mobile + Desktop App Container */}
      <div className="relative w-full max-w-6xl min-h-[100dvh] lg:min-h-[calc(100dvh-5.5rem)] bg-sweet-canvas lg:rounded-[28px] lg:shadow-[0_24px_60px_rgba(12,31,87,0.14)] lg:border lg:border-white overflow-x-hidden flex flex-col">
        {renderScreen()}
        {screen !== 'splash' && screen !== 'auth' && screen !== 'onboarding' && <BottomNav />}
        <TodayMatchesSwipeModal />
        <InterestAcceptedModal />
        <SideDrawer />
      </div>

      <ToastBanner message={toast} />
    </div>
  );
};

const ToastBanner: React.FC<{ message: string | null }> = ({ message }) => {
  if (!message) return null;
  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[60] max-w-[calc(100vw-32px)] sm:max-w-[388px] w-max bg-[#0c1f57] text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-xl border border-white/15 text-center whitespace-normal leading-snug">
      {message}
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}

export default App;
