import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Crown,
  DollarSign,
  Eye,
  FileSpreadsheet,
  KeyRound,
  Layers,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  ShieldBan,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api, getAdminToken, setAdminToken } from '../services/api';
import { PHOTOS } from '../data/mockData';

type AdminTab = 'monitoring' | 'sections' | 'keys' | 'payments' | 'plans' | 'members';

export const AdminPanelScreen: React.FC = () => {
  const {
    profiles,
    approveMember,
    toggleBlockMemberAdmin,
    addMemberAdmin,
    navigate,
    refreshPublicConfig,
    showToast,
  } = useApp();

  // Admin Auth State
  const [adminUser, setAdminUser] = useState<{ email: string; name: string; role: string } | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [loginEmail, setLoginEmail] = useState('admin@sweetsouls.in');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState<AdminTab>('monitoring');

  // Monitoring State
  const [monitoring, setMonitoring] = useState<any>(null);
  const [testingRedis, setTestingRedis] = useState(false);

  // Sections CMS State
  const [sectionsList, setSectionsList] = useState<any[]>([]);
  const [editingSection, setEditingSection] = useState<any | null>(null);
  const [draftFields, setDraftFields] = useState<Record<string, any>>({});
  const [previewSection, setPreviewSection] = useState(false);

  // API Keys, CSV, PEM State
  const [keys, setKeys] = useState<any[]>([]);
  const [newKey, setNewKey] = useState({ provider: 'razorpay', label: '', keyId: '', keySecret: '', mode: 'test' });
  const [testingKeyId, setTestingKeyId] = useState<string | null>(null);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<any | null>(null);
  const [csvImports, setCsvImports] = useState<any[]>([]);
  const [pemFile, setPemFile] = useState<File | null>(null);
  const [pemCerts, setPemCerts] = useState<any[]>([]);

  // Payments & Plans State
  const [transactions, setTransactions] = useState<any[]>([]);
  const [adminPlans, setAdminPlans] = useState<any[]>([]);
  const [memberSearch, setMemberSearch] = useState('');
  const [newMemberName, setNewMemberName] = useState('');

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
        loadAllAdminData();
      })
      .catch(() => {
        setAdminToken(null);
      })
      .finally(() => setAuthChecking(false));
  }, []);

  const loadAllAdminData = async () => {
    try {
      const [mon, sec, k, imp, pem, pay, pl] = await Promise.all([
        api.getMonitoring(),
        api.getAdminSections(),
        api.getKeys(),
        api.getCsvImports(),
        api.getPemCertificates(),
        api.getAdminPayments(),
        api.getAdminPlans(),
      ]);
      setMonitoring(mon);
      setSectionsList(sec.sections || []);
      setKeys(k.keys || []);
      setCsvImports(imp.imports || []);
      setPemCerts(pem.certificates || []);
      setTransactions(pay.transactions || []);
      setAdminPlans(pl.plans || []);
    } catch (err: any) {
      showToast(err.message || 'Failed to load admin data');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await api.adminLogin(loginEmail, loginPassword);
      setAdminToken(res.token);
      setAdminUser(res.user);
      showToast('Admin authenticated');
      loadAllAdminData();
    } catch (err: any) {
      setLoginError(err.message || 'Login failed');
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
      <div className="min-h-[100dvh] flex items-center justify-center bg-slate-50 text-sm font-bold text-[#0c1f57]">
        Verifying Admin Session...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="min-h-[100dvh] bg-gradient-to-br from-slate-100 via-pink-50 to-blue-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-pink-100 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <img src="/assets/logo.png" alt="Sweet Souls" className="h-9 w-auto" />
            <button
              onClick={() => navigate('home')}
              className="text-xs font-bold text-[#0a4bb5] hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Customer App
            </button>
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#0c1f57] flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#ec0075]" /> Sweet Server Admin Login
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Role-based JWT authentication for CMS, Redis, API Keys & Razorpay
            </p>
          </div>

          {loginError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold p-3 rounded-xl">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="text-xs font-bold text-[#0c1f57]/75">Admin Email</label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:border-[#ec0075]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#0c1f57]/75">Password</label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter admin password"
                required
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:border-[#ec0075]"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-sweet-btn text-white font-bold py-3 rounded-full shadow-lg shadow-pink-500/25"
            >
              Sign In to Admin Panel
            </button>
          </form>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'monitoring', label: 'Monitoring & Redis', icon: Activity },
    { id: 'sections', label: 'Frontend CMS', icon: Layers },
    { id: 'keys', label: 'API Keys & CSV/PEM', icon: KeyRound },
    { id: 'payments', label: 'Razorpay Payments', icon: DollarSign },
    { id: 'plans', label: 'Plans', icon: Crown },
    { id: 'members', label: 'Members', icon: Users },
  ];

  // Handlers
  const handleTestRedis = async () => {
    setTestingRedis(true);
    try {
      const res = await api.testRedis();
      showToast(res.ok ? `Redis Connected (${res.pong})` : `Redis Disconnected: ${res.error}`);
      const mon = await api.getMonitoring();
      setMonitoring(mon);
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setTestingRedis(false);
    }
  };

  const handleToggleSection = async (sec: any) => {
    try {
      const res = await api.patchSection(sec.sectionKey, { enabled: !sec.enabled });
      setSectionsList((prev) =>
        prev.map((s) => (s.sectionKey === sec.sectionKey ? res.section : s))
      );
      await refreshPublicConfig();
      showToast(`${sec.title} ${res.section.enabled ? 'enabled' : 'disabled'}`);
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleSaveSectionFields = async (onlyKey?: string) => {
    if (!editingSection) return;
    const payloadFields = onlyKey ? { [onlyKey]: draftFields[onlyKey] } : draftFields;
    try {
      const res = await api.patchSection(editingSection.sectionKey, { fields: payloadFields });
      setSectionsList((prev) =>
        prev.map((s) => (s.sectionKey === editingSection.sectionKey ? res.section : s))
      );
      setEditingSection(res.section);
      setDraftFields(res.section.fields);
      await refreshPublicConfig();
      showToast(onlyKey ? `Saved field "${onlyKey}"` : `Saved "${editingSection.title}"`);
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleAddKey = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.addKey(newKey);
      setKeys((prev) => [res.key, ...prev]);
      setNewKey({ provider: 'razorpay', label: '', keyId: '', keySecret: '', mode: 'test' });
      showToast('API Key encrypted & saved');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleTestKey = async (id: string) => {
    setTestingKeyId(id);
    try {
      const res = await api.testKey(id);
      setKeys((prev) => prev.map((k) => (k.id === id ? res.key : k)));
      showToast(res.message);
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setTestingKeyId(null);
    }
  };

  const handlePreviewCsv = async () => {
    if (!csvFile) return;
    try {
      const res = await api.previewCsv(csvFile);
      setCsvPreview(res);
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleImportCsv = async () => {
    if (!csvFile) return;
    try {
      const res = await api.importCsv(csvFile);
      showToast(`Imported ${res.imported} record(s), ${res.duplicates} duplicate(s)`);
      setCsvPreview(null);
      setCsvFile(null);
      loadAllAdminData();
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleUploadPem = async () => {
    if (!pemFile) return;
    try {
      const res = await api.uploadPem(pemFile);
      setPemCerts((prev) => [res.certificate, ...prev]);
      setPemFile(null);
      showToast('PEM certificate validated & stored securely');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleRefund = async (txnId: string) => {
    try {
      const res = await api.refundPayment(txnId);
      showToast(`Refund issued: ${res.refundId}`);
      const pay = await api.getAdminPayments();
      setTransactions(pay.transactions || []);
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const filteredMembers = profiles.filter(
    (p) =>
      p.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
      p.memberId.toLowerCase().includes(memberSearch.toLowerCase()) ||
      p.city.toLowerCase().includes(memberSearch.toLowerCase())
  );

  return (
    <div className="min-h-[100dvh] bg-slate-50 flex flex-col">
      {/* Top Bar */}
      <header className="bg-sweet-header text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('home')}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25 transition"
            title="Customer App"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="bg-white/95 px-3 py-1 rounded-full">
            <img src="/assets/logo.png" alt="Sweet Souls" className="h-7 w-auto" />
          </div>
          <span className="hidden md:inline-block text-xs font-extrabold uppercase bg-white/20 px-2.5 py-1 rounded-full">
            Sweet Server Admin ({adminUser.role})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadAllAdminData}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => navigate('home')}
            className="text-xs font-bold bg-white text-[#0c1f57] px-3 py-1.5 rounded-full shadow-sm"
          >
            View Frontend
          </button>
          <button
            onClick={handleLogout}
            className="p-2 rounded-full bg-rose-500/80 hover:bg-rose-600"
            title="Logout Admin"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex gap-2 overflow-x-auto no-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
                active
                  ? 'bg-sweet-btn text-white shadow-sm'
                  : 'bg-slate-100 text-[#0c1f57]/80 hover:bg-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 space-y-4">
        {/* 1. INTEGRATION MONITORING DASHBOARD */}
        {tab === 'monitoring' && monitoring && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#0c1f57]">
                Integration Monitoring Dashboard
              </h2>
              <button
                disabled={testingRedis}
                onClick={handleTestRedis}
                className="px-3.5 py-1.5 rounded-full bg-sweet-btn text-white text-xs font-bold shadow-xs"
              >
                {testingRedis ? 'Testing Redis...' : 'Test Redis Connection'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {Object.entries(monitoring.services).map(([name, svc]: [string, any]) => (
                <div key={name} className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase text-[#0c1f57]">{name}</span>
                    <StatusPill status={svc.status} />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5 truncate">{svc.detail}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
                <h3 className="text-xs font-extrabold uppercase text-[#0c1f57]">Redis Connection & Error Logs</h3>
                <div className="max-h-52 overflow-y-auto space-y-1.5 text-[11px]">
                  {monitoring.redisLogs.length === 0 ? (
                    <p className="text-slate-400">No Redis events yet.</p>
                  ) : (
                    monitoring.redisLogs.map((l: any) => (
                      <div key={l.id} className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className={`font-bold uppercase mr-2 ${l.level === 'error' ? 'text-rose-600' : 'text-emerald-600'}`}>
                          [{l.level}]
                        </span>
                        <span className="text-[#0c1f57]">{l.message}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
                <h3 className="text-xs font-extrabold uppercase text-[#0c1f57]">Recent Admin & Payment Audit Logs</h3>
                <div className="max-h-52 overflow-y-auto space-y-1.5 text-[11px]">
                  {monitoring.auditLogs.map((log: any) => (
                    <div key={log.id} className="p-2 rounded-lg bg-slate-50 border border-slate-100 flex justify-between gap-2">
                      <div>
                        <strong className="text-[#0c1f57]">{log.action}</strong> • {log.target}
                        <span className="block text-slate-500">{log.details}</span>
                      </div>
                      <span className="text-slate-400 shrink-0">{log.actor}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. FRONTEND SECTION MANAGEMENT + PARTIAL EDITING */}
        {tab === 'sections' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 space-y-2.5">
              <h2 className="text-base font-extrabold text-[#0c1f57]">
                All Frontend Sections ({sectionsList.length})
              </h2>
              {sectionsList.map((sec) => (
                <div
                  key={sec.sectionKey}
                  className={`bg-white rounded-2xl p-3.5 border transition ${
                    editingSection?.sectionKey === sec.sectionKey
                      ? 'border-[#ec0075] shadow-md'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-[#ec0075]">{sec.category}</span>
                      <h3 className="text-sm font-extrabold text-[#0c1f57]">{sec.title}</h3>
                      <p className="text-[10px] text-slate-400">
                        Updated {sec.updatedAt} by {sec.updatedBy}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleSection(sec)}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          sec.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {sec.enabled ? 'Enabled' : 'Disabled'}
                      </button>
                      <button
                        onClick={() => {
                          setEditingSection(sec);
                          setDraftFields({ ...sec.fields });
                          setPreviewSection(false);
                        }}
                        className="text-xs font-bold px-3 py-1.5 rounded-full bg-pink-50 text-[#ec0075]"
                      >
                        Edit Fields
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-7">
              {editingSection ? (
                <div className="bg-white rounded-2xl p-5 border border-pink-200 shadow-sm space-y-4 sticky top-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-base font-extrabold text-[#0c1f57]">
                        Partial Editor: {editingSection.title}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Edit any individual field and save without overwriting the rest.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setPreviewSection(!previewSection)}
                        className="text-xs font-bold px-3 py-1.5 rounded-full bg-slate-100 text-[#0c1f57] flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> {previewSection ? 'Edit' : 'Preview'}
                      </button>
                      <button onClick={() => setEditingSection(null)}>
                        <X className="w-5 h-5 text-slate-400" />
                      </button>
                    </div>
                  </div>

                  {previewSection ? (
                    <div className="bg-sweet-canvas rounded-2xl p-4 border border-pink-100 space-y-2 text-xs">
                      <p className="font-bold text-[#ec0075] uppercase">Live JSON Preview</p>
                      <pre className="whitespace-pre-wrap text-[#0c1f57] font-mono">
                        {JSON.stringify(draftFields, null, 2)}
                      </pre>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {Object.entries(draftFields).map(([fieldKey, val]) => (
                        <div key={fieldKey} className="bg-slate-50 rounded-xl p-3 border border-slate-200/80">
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-extrabold text-[#0c1f57]">{fieldKey}</label>
                            <button
                              onClick={() => handleSaveSectionFields(fieldKey)}
                              className="text-[11px] font-bold text-[#ec0075] hover:underline flex items-center gap-1"
                            >
                              <Save className="w-3 h-3" /> Save Field
                            </button>
                          </div>
                          {typeof val === 'boolean' ? (
                            <input
                              type="checkbox"
                              checked={val}
                              onChange={(e) =>
                                setDraftFields((f) => ({ ...f, [fieldKey]: e.target.checked }))
                              }
                              className="accent-[#ec0075]"
                            />
                          ) : String(val).length > 65 ? (
                            <textarea
                              rows={3}
                              value={String(val)}
                              onChange={(e) =>
                                setDraftFields((f) => ({ ...f, [fieldKey]: e.target.value }))
                              }
                              className="w-full bg-white px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium"
                            />
                          ) : (
                            <input
                              type="text"
                              value={String(val)}
                              onChange={(e) =>
                                setDraftFields((f) => ({ ...f, [fieldKey]: e.target.value }))
                              }
                              className="w-full bg-white px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium"
                            />
                          )}
                        </div>
                      ))}

                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => handleSaveSectionFields()}
                          className="flex-1 bg-sweet-btn text-white font-bold text-xs py-3 rounded-full shadow"
                        >
                          Save All Changes & Publish Live
                        </button>
                        <button
                          onClick={() => setDraftFields({ ...editingSection.fields })}
                          className="px-4 py-3 rounded-full bg-slate-100 text-xs font-bold text-[#0c1f57]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white rounded-2xl p-8 border border-dashed border-slate-300 text-center text-xs font-semibold text-slate-500">
                  Select any frontend section on the left to partially edit headings, images, or text.
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. API KEYS + CSV / PEM FILE INTEGRATION */}
        {tab === 'keys' && (
          <div className="space-y-4">
            {/* API Key Management */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#ec0075]" /> Encrypted API Key Vault (Secrets Masked)
                </h2>
              </div>

              <div className="space-y-2.5">
                {keys.map((k) => (
                  <div
                    key={k.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-[#0c1f57]">{k.label}</span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-50 text-[#0a4bb5]">
                          {k.provider} • {k.mode}
                        </span>
                        <StatusPill status={k.status} />
                      </div>
                      <p className="text-[11px] font-mono text-slate-600 mt-1">
                        Key ID: {k.keyId} | Secret: {k.maskedSecret}
                      </p>
                      {k.lastTestResult && (
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          Last test: {k.lastTestResult} ({k.lastTestedAt})
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        disabled={testingKeyId === k.id}
                        onClick={() => handleTestKey(k.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#0c1f57] text-white text-xs font-bold"
                      >
                        {testingKeyId === k.id ? 'Testing...' : 'Test Connection'}
                      </button>
                      <button
                        onClick={async () => {
                          const res = await api.patchKey(k.id, { active: !k.active });
                          setKeys((prev) => prev.map((x) => (x.id === k.id ? res.key : x)));
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                          k.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {k.active ? 'Active' : 'Inactive'}
                      </button>
                      <button
                        onClick={async () => {
                          await api.deleteKey(k.id);
                          setKeys((prev) => prev.filter((x) => x.id !== k.id));
                        }}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddKey} className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2 border-t border-slate-100">
                <select
                  value={newKey.provider}
                  onChange={(e) => setNewKey((p) => ({ ...p, provider: e.target.value }))}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                >
                  <option value="razorpay">Razorpay</option>
                  <option value="aws_s3">AWS S3</option>
                  <option value="other">Other</option>
                </select>
                <input
                  type="text"
                  placeholder="Label"
                  value={newKey.label}
                  onChange={(e) => setNewKey((p) => ({ ...p, label: e.target.value }))}
                  required
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
                <input
                  type="text"
                  placeholder="Key ID"
                  value={newKey.keyId}
                  onChange={(e) => setNewKey((p) => ({ ...p, keyId: e.target.value }))}
                  required
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
                <input
                  type="password"
                  placeholder="Secret Key"
                  value={newKey.keySecret}
                  onChange={(e) => setNewKey((p) => ({ ...p, keySecret: e.target.value }))}
                  required
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
                <button type="submit" className="bg-sweet-btn text-white rounded-xl text-xs font-bold py-2">
                  Add Key
                </button>
              </form>
            </div>

            {/* CSV Import & PEM Upload */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* CSV */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-[#ec0075]" /> CSV File Import (Razorpay / AWS / Members)
                </h3>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={(e) => {
                      setCsvFile(e.target.files?.[0] || null);
                      setCsvPreview(null);
                    }}
                    className="text-xs flex-1"
                  />
                  <button
                    disabled={!csvFile}
                    onClick={handlePreviewCsv}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-[#0c1f57] disabled:opacity-50"
                  >
                    Preview
                  </button>
                  <button
                    disabled={!csvFile}
                    onClick={handleImportCsv}
                    className="px-3 py-1.5 rounded-lg bg-sweet-btn text-white text-xs font-bold disabled:opacity-50"
                  >
                    Import
                  </button>
                </div>

                {csvPreview && (
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs space-y-1.5">
                    <p className="font-bold text-[#0c1f57]">
                      Format: <span className="text-[#ec0075]">{csvPreview.formatType}</span> ({csvPreview.totalRows} rows)
                    </p>
                    {csvPreview.preview.map((r: any) => (
                      <div key={r.rowNumber} className="flex items-center justify-between text-[11px]">
                        <span className="truncate">{r.summary}</span>
                        <span className={r.duplicate ? 'text-amber-600 font-bold' : r.valid ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
                          {r.duplicate ? 'Duplicate' : r.valid ? 'Valid' : 'Invalid'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  {csvImports.map((imp) => (
                    <div key={imp.id} className="flex items-center justify-between text-xs bg-slate-50 p-2 rounded-lg">
                      <div>
                        <strong>{imp.filename}</strong> ({imp.formatType})
                        <span className="block text-[10px] text-slate-500">
                          Imported: {imp.importedRows} • Duplicates: {imp.duplicateRows} • Failed: {imp.failedRows}
                        </span>
                      </div>
                      <button
                        onClick={async () => {
                          await api.deleteCsvImport(imp.id);
                          setCsvImports((prev) => prev.filter((x) => x.id !== imp.id));
                        }}
                        className="text-rose-600 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* PEM */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#0a4bb5]" /> PEM Certificate Upload (Encrypted Storage)
                </h3>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept=".pem"
                    onChange={(e) => setPemFile(e.target.files?.[0] || null)}
                    className="text-xs flex-1"
                  />
                  <button
                    disabled={!pemFile}
                    onClick={handleUploadPem}
                    className="px-3.5 py-1.5 rounded-lg bg-sweet-btn text-white text-xs font-bold flex items-center gap-1 disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" /> Upload PEM
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  Private key contents are AES-256-GCM encrypted and never displayed in the UI.
                </p>

                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  {pemCerts.map((cert) => (
                    <div key={cert.id} className="flex items-center justify-between text-xs bg-slate-50 p-2.5 rounded-lg">
                      <div>
                        <strong className="text-[#0c1f57]">{cert.name}</strong> ({cert.keyType})
                        <span className="block text-[10px] font-mono text-slate-500">
                          SHA-256: {cert.fingerprint}
                        </span>
                      </div>
                      <button
                        onClick={async () => {
                          await api.deletePem(cert.id);
                          setPemCerts((prev) => prev.filter((x) => x.id !== cert.id));
                        }}
                        className="text-rose-600 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. RAZORPAY PAYMENTS & REFUNDS */}
        {tab === 'payments' && (
          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
            <h2 className="text-sm font-extrabold text-[#0c1f57]">
              Razorpay Transactions (Test Mode)
            </h2>
            {transactions.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No Razorpay orders created yet. Upgrade a plan on the Subscription Plans screen to test live checkout!
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {transactions.map((t) => (
                  <div key={t.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-extrabold text-[#0c1f57]">
                        {t.member_name} ({t.member_id}) • <span className="uppercase text-[#ec0075]">{t.plan_id}</span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                        Order: {t.razorpay_order_id} {t.razorpay_payment_id ? `| Payment: ${t.razorpay_payment_id}` : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="font-extrabold text-[#0c1f57]">₹{t.amount}</div>
                        <span className="text-[10px] font-bold uppercase text-emerald-600">{t.status} ({t.mode})</span>
                      </div>
                      {t.status === 'paid' && (
                        <button
                          onClick={() => handleRefund(t.id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold flex items-center gap-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Refund
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 5. PLANS */}
        {tab === 'plans' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {adminPlans.map((plan) => (
              <div key={plan.id} className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-[#0c1f57]">{plan.name}</h3>
                  <button
                    onClick={async () => {
                      const res = await api.patchPlan(plan.id, { active: !plan.active });
                      setAdminPlans((prev) => prev.map((p) => (p.id === plan.id ? res.plan : p)));
                      await refreshPublicConfig();
                    }}
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      plan.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {plan.active ? 'Active' : 'Inactive'}
                  </button>
                </div>
                <div className="flex gap-2 items-center">
                  <label className="text-xs font-bold text-slate-500">Price (₹):</label>
                  <input
                    type="number"
                    defaultValue={plan.price}
                    onBlur={async (e) => {
                      const res = await api.patchPlan(plan.id, { price: Number(e.target.value) });
                      setAdminPlans((prev) => prev.map((p) => (p.id === plan.id ? res.plan : p)));
                      await refreshPublicConfig();
                      showToast('Plan price updated');
                    }}
                    className="w-28 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-bold"
                  />
                </div>
                <p className="text-xs text-slate-500">{plan.description}</p>
              </div>
            ))}
          </div>
        )}

        {/* 6. MEMBERS */}
        {tab === 'members' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1 bg-white rounded-xl px-3 py-2 border border-slate-200 flex items-center gap-2">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search member..."
                  className="flex-1 text-xs font-semibold focus:outline-none"
                />
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newMemberName.trim()) return;
                  addMemberAdmin({
                    name: newMemberName.trim(),
                    gender: 'Female',
                    age: 26,
                    dob: '10 May 2000',
                    height: '5 ft 5 in',
                    heightCm: 165,
                    maritalStatus: 'Never Married',
                    motherTongue: 'Tamil',
                    religion: 'Hindu',
                    caste: 'Iyer',
                    city: 'Chennai',
                    state: 'Tamil Nadu',
                    country: 'India',
                    education: 'B.Tech',
                    profession: 'Software Engineer',
                    annualIncome: '₹12 LPA',
                    fatherOccupation: 'Business',
                    motherOccupation: 'Homemaker',
                    siblings: '1 Sister',
                    familyType: 'Nuclear',
                    familyStatus: 'Upper Middle Class',
                    diet: 'Vegetarian',
                    smoking: 'Non-Smoker',
                    drinking: 'Non-Drinker',
                    hobbies: ['Reading'],
                    aboutMe: 'Added via Admin Panel.',
                    photos: [PHOTOS.priya],
                    verified: true,
                    matchPercent: 85,
                    phone: '+91 98400 00000',
                    email: 'member@sweetsouls.in',
                    plan: 'free',
                    status: 'Active',
                    joinedDate: '09 Dec 2026',
                    lastActive: 'Just now',
                  });
                  setNewMemberName('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  placeholder="Add member name..."
                  className="bg-white rounded-xl px-3 py-2 border border-slate-200 text-xs font-semibold"
                />
                <button type="submit" className="bg-sweet-btn text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </form>
            </div>

            <div className="space-y-2">
              {filteredMembers.map((m) => (
                <div key={m.id} className="bg-white rounded-2xl p-3 border border-slate-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img src={m.photos[0]} alt={m.name} className="w-10 h-10 rounded-xl object-cover" />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-extrabold text-[#0c1f57]">{m.name}</span>
                        {m.verified && <BadgeCheck className="w-4 h-4 text-white fill-emerald-500" />}
                      </div>
                      <p className="text-xs text-slate-500">{m.memberId} • {m.city} • {m.profession}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {m.status === 'Pending Approval' && (
                      <button
                        onClick={() => approveMember(m.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                    )}
                    <button
                      onClick={() => toggleBlockMemberAdmin(m.id)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1"
                    >
                      <ShieldBan className="w-3.5 h-3.5" />
                      {m.status === 'Blocked' ? 'Unblock' : 'Block'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const StatusPill: React.FC<{ status: string }> = ({ status }) => {
  const s = (status || 'pending').toLowerCase();
  const cls =
    s === 'connected'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : s === 'error'
      ? 'bg-rose-50 text-rose-700 border-rose-200'
      : s === 'disconnected'
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-slate-100 text-slate-600 border-slate-200';
  return (
    <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${cls}`}>
      {status}
    </span>
  );
};
