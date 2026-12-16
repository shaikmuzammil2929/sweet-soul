import React, { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api, getAdminToken, setAdminToken } from '../services/api';
import { AdminLayout, AdminNavId } from './admin/AdminLayout';
import {
  DashboardTab,
  MembersTab,
  RevenueTab,
  SubscriptionsTab,
} from './admin/AdminCoreTabs';
import {
  ContentManagementTab,
  MatchesInterestsTab,
} from './admin/AdminEngagementTabs';
import {
  NotificationsTab,
  SettingsTab,
  SupportEnquiriesTab,
} from './admin/AdminOpsTabs';
import {
  FraudDetectionTab,
  ProfileApprovalTab,
  RolesPermissionsTab,
} from './admin/AdminSecurityTabs';
import { ReligionsCastesTab, StaffTab } from './admin/AdminStaffAndDataTabs';

export const AdminPanelScreen: React.FC = () => {
  const { navigate, showToast } = useApp();

  const isStaffPath = typeof window !== 'undefined' && window.location.pathname.startsWith('/staff');
  const [adminUser, setAdminUser] = useState<{ email: string; name: string; role: string; permissions?: string[] } | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [loginMode, setLoginMode] = useState<'admin' | 'staff'>(isStaffPath ? 'staff' : 'admin');
  const [loginEmail, setLoginEmail] = useState(isStaffPath ? '' : 'admin@sweetsouls.in');
  const [loginPassword, setLoginPassword] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminNavId>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');

  const [monitoring, setMonitoring] = useState<any>(null);
  const [sectionsList, setSectionsList] = useState<any[]>([]);
  const [keys, setKeys] = useState<any[]>([]);
  const [csvImports, setCsvImports] = useState<any[]>([]);
  const [pemCerts, setPemCerts] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [adminPlans, setAdminPlans] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [broadcasts, setBroadcasts] = useState<any[]>([]);
  const [dbUsers, setDbUsers] = useState<any[]>([]);
  const [emailLogs, setEmailLogs] = useState<any[]>([]);
  const [resetLogs, setResetLogs] = useState<any[]>([]);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setAuthChecking(false);
      return;
    }
    api
      .adminMe()
      .then((res) => {
        setAdminUser(res.user);
        if (res.user?.role === 'staff' && Array.isArray(res.user?.permissions) && res.user.permissions.length > 0) {
          setActiveTab((prev) =>
            res.user.permissions.includes(prev) ? prev : (res.user.permissions[0] as AdminNavId)
          );
        }
        loadAllAdminData();
      })
      .catch(() => {
        setAdminToken(null);
      })
      .finally(() => setAuthChecking(false));
  }, []);

  const loadAllAdminData = async () => {
    const pick = <T,>(r: PromiseSettledResult<T>, fallback: T): T =>
      r.status === 'fulfilled' ? r.value : fallback;
    try {
      const results = await Promise.allSettled([
        api.getMonitoring(),
        api.getAdminSections(),
        api.getKeys(),
        api.getCsvImports(),
        api.getPemCertificates(),
        api.getAdminPayments(),
        api.getAdminPlans(),
        api.getOffers(),
        api.getBroadcastNotifications(),
        api.getAdminUsers(),
        api.getAdminEmailLogs(),
      ]);
      setMonitoring(pick(results[0], null));
      setSectionsList(pick(results[1], { sections: [] }).sections || []);
      setKeys(pick(results[2], { keys: [] }).keys || []);
      setCsvImports(pick(results[3], { imports: [] }).imports || []);
      setPemCerts(pick(results[4], { certificates: [] }).certificates || []);
      setTransactions(pick(results[5], { transactions: [] }).transactions || []);
      setAdminPlans(pick(results[6], { plans: [] }).plans || []);
      setOffers(pick(results[7], { offers: [] }).offers || []);
      setBroadcasts(pick(results[8], { notifications: [] }).notifications || []);
      setDbUsers(pick(results[9], { users: [] }).users || []);
      const logs = pick(results[10], { emailLogs: [], resetLogs: [] });
      setEmailLogs(logs.emailLogs || []);
      setResetLogs(logs.resetLogs || []);
    } catch (err: any) {
      showToast(err.message || 'Loaded partial data');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res =
        loginMode === 'staff'
          ? await api.staffLogin(loginEmail, loginPassword)
          : await api.adminLogin(loginEmail, loginPassword);
      setAdminToken(res.token);
      setAdminUser(res.user);
      if (res.user?.role === 'staff' && Array.isArray(res.user?.permissions) && res.user.permissions.length > 0) {
        setActiveTab(res.user.permissions[0] as AdminNavId);
      }
      showToast(`Welcome back, ${res.user?.name || 'Admin'}!`);
      loadAllAdminData();
    } catch (err: any) {
      setLoginError(err.message || 'Invalid credentials');
    }
  };

  const handleLogout = async () => {
    try {
      await api.adminLogout();
    } catch {
      // ignore
    }
    setAdminToken(null);
    setAdminUser(null);
  };

  if (authChecking) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-[#f4f6fb] text-sm font-bold text-[#0c1f57]">
        Verifying Admin Session...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="min-h-[100dvh] bg-gradient-to-br from-[#0b1b4f] via-[#1b1663] to-[#9b0e6a] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <img src="/assets/logo.png" alt="Sweet Souls" className="h-10 w-auto" />
            <button
              onClick={() => navigate('home')}
              className="text-xs font-bold text-[#0a4bb5] hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Website
            </button>
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#0c1f57] flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#ec0075]" /> Admin Panel Login
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Sign in to manage Members, Plans, Content, Razorpay, AWS S3 & Redis
            </p>
          </div>

          {loginError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold p-3 rounded-xl">
              {loginError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-full mb-3 text-xs font-bold">
            <button
              type="button"
              onClick={() => { setLoginMode('admin'); setLoginEmail('admin@sweetsouls.in'); setLoginError(''); }}
              className={`py-1.5 rounded-full transition ${loginMode === 'admin' ? 'bg-sweet-btn text-white shadow-xs' : 'text-[#0c1f57]/70'}`}
            >
              Super Admin
            </button>
            <button
              type="button"
              onClick={() => { setLoginMode('staff'); setLoginEmail(''); setLoginError(''); }}
              className={`py-1.5 rounded-full transition ${loginMode === 'staff' ? 'bg-sweet-btn text-white shadow-xs' : 'text-[#0c1f57]/70'}`}
            >
              Staff Login
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="text-xs font-bold text-[#0c1f57]/75">
                {loginMode === 'staff' ? 'Staff Username or Email' : 'Admin Email'}
              </label>
              <input
                type={loginMode === 'staff' ? 'text' : 'email'}
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder={loginMode === 'staff' ? 'Enter staff username or email' : 'admin@sweetsouls.in'}
                required
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:border-[#ec0075]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#0c1f57]/75">Password</label>
              <div className="relative mt-1">
                <input
                  type={showAdminPass ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:border-[#ec0075]"
                />
                <button
                  type="button"
                  onClick={() => setShowAdminPass((s) => !s)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-[#ec0075]"
                >
                  {showAdminPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-sweet-btn text-white font-bold py-3 rounded-full shadow-lg shadow-pink-500/25"
            >
              {loginMode === 'staff' ? 'Sign In as Staff' : 'Sign In to Admin Panel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      adminName={adminUser.name}
      adminRole={adminUser.role}
      allowedPermissions={adminUser.permissions}
      onLogout={handleLogout}
      globalSearch={globalSearch}
      setGlobalSearch={setGlobalSearch}
    >
      {adminUser.role === 'staff' && !(adminUser.permissions || []).includes(activeTab) ? (
        <div className="bg-white rounded-3xl p-8 text-center border border-pink-100 shadow-sm space-y-2">
          <p className="text-base font-extrabold text-[#0c1f57]">Access Restricted</p>
          <p className="text-xs text-slate-500">
            Your staff role does not have permission to access this module.
          </p>
        </div>
      ) : (
        <>
          {activeTab === 'dashboard' && (
        <DashboardTab onNavigateTab={setActiveTab} transactions={transactions} dbUsers={dbUsers} />
      )}
      {activeTab === 'members' && (
        <MembersTab globalSearch={globalSearch} dbUsers={dbUsers} setDbUsers={setDbUsers} />
      )}
      {activeTab === 'subscriptions' && (
        <SubscriptionsTab
          adminPlans={adminPlans}
          setAdminPlans={setAdminPlans}
          transactions={transactions}
        />
      )}
      {activeTab === 'revenue' && (
        <RevenueTab transactions={transactions} setTransactions={setTransactions} />
      )}
      {activeTab === 'matches-interests' && <MatchesInterestsTab />}
      {activeTab === 'profile-approval' && <ProfileApprovalTab dbUsers={dbUsers} setDbUsers={setDbUsers} />}
      {activeTab === 'fraud-detection' && <FraudDetectionTab />}
      {activeTab === 'religions' && <ReligionsCastesTab />}
      {activeTab === 'staff' && <StaffTab />}
      {activeTab === 'content' && (
        <ContentManagementTab
          sectionsList={sectionsList}
          setSectionsList={setSectionsList}
        />
      )}
      {activeTab === 'notifications' && (
        <NotificationsTab
          broadcasts={broadcasts}
          setBroadcasts={setBroadcasts}
          emailLogs={emailLogs}
          resetLogs={resetLogs}
        />
      )}
      {activeTab === 'support' && <SupportEnquiriesTab />}
      {activeTab === 'roles-permissions' && <RolesPermissionsTab />}
      {activeTab === 'settings' && (
        <SettingsTab
          keys={keys}
          setKeys={setKeys}
          csvImports={csvImports}
          setCsvImports={setCsvImports}
          pemCerts={pemCerts}
          setPemCerts={setPemCerts}
        />
      )}
        </>
      )}
    </AdminLayout>
  );
};
