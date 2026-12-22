import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Bell,
  ChevronRight,
  Crown,
  DollarSign,
  FileText,
  Heart,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  Sparkles,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export type AdminNavId =
  | 'dashboard'
  | 'members'
  | 'subscriptions'
  | 'revenue'
  | 'matches-interests'
  | 'profile-approval'
  | 'fraud-detection'
  | 'religions'
  | 'staff'
  | 'content'
  | 'notifications'
  | 'support'
  | 'roles-permissions'
  | 'settings';

interface AdminLayoutProps {
  activeTab: AdminNavId;
  onSelectTab: (tab: AdminNavId) => void;
  adminName: string;
  adminRole: string;
  allowedPermissions?: string[];
  onLogout: () => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  children: React.ReactNode;
}

export const ADMIN_NAV_ITEMS: {
  id: AdminNavId;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'subscriptions', label: 'Subscriptions', icon: Crown },
  { id: 'revenue', label: 'Revenue & Payments', icon: DollarSign },
  { id: 'matches-interests', label: 'Matches & Interests', icon: Heart },
  { id: 'profile-approval', label: 'Profile Approval', icon: UserCheck },
  { id: 'fraud-detection', label: 'Fraud Detection', icon: ShieldAlert },
  { id: 'religions', label: 'Religions & Castes', icon: Sparkles },
  { id: 'staff', label: 'STAFF', icon: UserCog },
  { id: 'content', label: 'Content Management', icon: FileText },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'support', label: 'Customer Support & Complaints', icon: HelpCircle },
  { id: 'roles-permissions', label: 'Roles & Permissions', icon: Shield },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeTab,
  onSelectTab,
  adminName,
  adminRole,
  allowedPermissions,
  onLogout,
  globalSearch,
  setGlobalSearch,
  children,
}) => {
  const { navigate, platformSettings } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const visibleNavItems =
    adminRole === 'staff' && Array.isArray(allowedPermissions)
      ? ADMIN_NAV_ITEMS.filter((i) => allowedPermissions.includes(i.id))
      : ADMIN_NAV_ITEMS;

  const activeItem = visibleNavItems.find((i) => i.id === activeTab) || visibleNavItems[0] || ADMIN_NAV_ITEMS[0];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#0b1b4f] via-[#1b1663] to-[#9b0e6a] text-white select-none">
      {/* Top White Logo Card */}
      <div className="p-4">
        <div className="bg-white rounded-2xl px-4 py-3 shadow-lg flex items-center justify-center">
          <img
            src={platformSettings.logo_url || '/assets/logo.png'}
            alt={platformSettings.platform_name}
            className="h-11 w-auto object-contain"
          />
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 pb-4 space-y-1 overflow-y-auto no-scrollbar">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-semibold transition ${
                active
                  ? 'bg-gradient-to-r from-[#ff1b8d] to-[#e1006f] text-white shadow-lg shadow-pink-600/30 font-bold'
                  : 'text-white/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {!active && <ChevronRight className="w-3.5 h-3.5 text-white/40 shrink-0" />}
            </button>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="p-3 border-t border-white/15 space-y-1.5">
        <button
          onClick={() => navigate('home')}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>View Live Website</span>
        </button>
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-rose-500/25 hover:bg-rose-500/40 text-xs font-bold text-rose-100 transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[#f4f6fb] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-[100dvh] shadow-xl z-20">
        <SidebarContent />
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-68 max-w-[82vw] h-full shadow-2xl relative z-10">
            <SidebarContent />
          </div>
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 bg-black/45 backdrop-blur-xs flex justify-end p-3"
          >
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="w-9 h-9 rounded-full bg-white text-[#0c1f57] flex items-center justify-center shadow"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top White Navbar */}
        <header className="sticky top-0 z-10 bg-white border-b border-slate-200/80 px-4 lg:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 -ml-2 rounded-xl hover:bg-slate-100 text-[#0c1f57]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-extrabold text-[#0c1f57] truncate">
              {activeTab === 'dashboard' ? 'Admin Panel' : activeItem.label}
            </h1>
          </div>

          {/* Search Bar (hidden on tiny phones, shown sm+) */}
          <div className="hidden sm:flex items-center bg-slate-100/90 rounded-full px-3.5 py-1.5 w-72 lg:w-80 border border-slate-200/70">
            <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search by Member ID, Name, Email..."
              className="w-full bg-transparent text-xs font-medium text-[#0c1f57] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => onSelectTab('notifications')}
              className="relative p-2 rounded-full hover:bg-slate-100 text-[#0c1f57]"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#ec0075]" />
            </button>

            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#0a4bb5] to-[#ec0075] text-white font-bold text-xs flex items-center justify-center">
                {adminName.slice(0, 1).toUpperCase()}
              </div>
              <div className="hidden md:block leading-tight">
                <div className="text-xs font-extrabold text-[#0c1f57]">Admin</div>
                <div className="text-[10px] font-semibold text-slate-500 capitalize">
                  {adminRole.replace('_', ' ')}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 space-y-5 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
};
