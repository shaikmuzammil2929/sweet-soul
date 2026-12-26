import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { SplashScreen } from './screens/SplashScreen';
import { LandingHomeScreen } from './screens/LandingHomeScreen';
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
import { DesktopSidebar } from './components/DesktopSidebar';
import { TodayMatchesSwipeModal } from './components/TodayMatchesSwipeModal';
import { InterestAcceptedModal } from './components/InterestAcceptedModal';
import { AnnouncementBar, GoldCoinPopup } from './components/GoldCoinBanner';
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
      case 'landing':
        return <LandingHomeScreen />;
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

  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-br from-[#e7effd] via-[#f7e9f6] to-[#fce7f3] lg:py-4 lg:px-4 flex flex-col items-center">
      {/* Responsive Mobile + Desktop App Container */}
      <div className="relative w-full max-w-7xl min-h-[100dvh] lg:min-h-[calc(100dvh-2rem)] bg-sweet-canvas lg:rounded-[28px] lg:shadow-[0_24px_60px_rgba(12,31,87,0.14)] lg:border lg:border-white overflow-x-hidden flex flex-col lg:flex-row">
        {screen !== 'splash' && screen !== 'landing' && screen !== 'auth' && screen !== 'onboarding' && (
          <DesktopSidebar />
        )}
        <div className="flex-1 min-w-0 flex flex-col">
          {screen !== 'splash' && screen !== 'landing' && <AnnouncementBar />}
          {renderScreen()}
          {screen !== 'splash' && screen !== 'landing' && screen !== 'auth' && screen !== 'onboarding' && <BottomNav />}
        </div>
        <TodayMatchesSwipeModal />
        <InterestAcceptedModal />
        <GoldCoinPopup />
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
