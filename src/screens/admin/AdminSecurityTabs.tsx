import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Download,
  Edit3,
  Eye,
  FileText,
  Filter,
  Headphones,
  Heart,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Lock,
  MapPin,
  MessageSquare,
  MoreHorizontal,
  PhoneOff,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldBan,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PHOTOS } from '../../data/mockData';

/* -------------------------------------------------------------------------- */
/* 1. ROLES & PERMISSIONS TAB (image copy 44.png)                             */
/* -------------------------------------------------------------------------- */
const ALL_PERMISSIONS = [
  'Dashboard',
  'User Management',
  'Profile Management',
  'Matches & Interests',
  'Subscriptions',
  'Payments & Revenue',
  'Content Management',
  'Reports & Analytics',
  'Settings',
  'Roles & Permissions',
];

export const RolesPermissionsTab: React.FC = () => {
  const { showToast } = useApp();
  const [subTab, setSubTab] = useState<'roles' | 'permissions' | 'users' | 'logs'>('roles');
  const [search, setSearch] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState('role-admin');
  const [showAddRole, setShowAddRole] = useState(false);
  const [newRole, setNewRole] = useState({ name: '', badge: 'Staff', description: '' });

  const [roles, setRoles] = useState([
    {
      id: 'role-super',
      name: 'Super Admin',
      badge: 'Super Admin',
      description: 'Full access to all features, settings, users and data',
      users: 1,
      permCount: 28,
      active: true,
      permissions: ALL_PERMISSIONS,
    },
    {
      id: 'role-admin',
      name: 'Admin',
      badge: 'Admin',
      description: 'Manage users, profiles, subscriptions and reports',
      users: 2,
      permCount: 20,
      active: true,
      permissions: ALL_PERMISSIONS.slice(0, 8),
    },
    {
      id: 'role-support',
      name: 'Support Staff',
      badge: 'Staff',
      description: 'Handle user enquiries, tickets and basic profile updates',
      users: 3,
      permCount: 12,
      active: true,
      permissions: ['Dashboard', 'User Management', 'Profile Management', 'Matches & Interests'],
    },
    {
      id: 'role-content',
      name: 'Content Manager',
      badge: 'Staff',
      description: 'Manage content, banners, blog and notifications',
      users: 2,
      permCount: 10,
      active: true,
      permissions: ['Dashboard', 'Content Management', 'Matches & Interests'],
    },
  ]);

  const [staffMembers, setStaffMembers] = useState([
    { id: 'st-1', name: 'Rajeshwar G.', email: 'admin@sweetsouls.in', role: 'Super Admin', status: 'Online' },
    { id: 'st-2', name: 'Ananya Sharma', email: 'ananya.ops@sweetsouls.in', role: 'Admin', status: 'Active' },
    { id: 'st-3', name: 'Karthik Rao', email: 'support1@sweetsouls.in', role: 'Support Staff', status: 'Active' },
    { id: 'st-4', name: 'Divya Menon', email: 'content@sweetsouls.in', role: 'Content Manager', status: 'Active' },
  ]);

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || roles[1];

  const togglePerm = (perm: string) => {
    setRoles((prev) =>
      prev.map((r) => {
        if (r.id !== selectedRole.id) return r;
        const has = r.permissions.includes(perm);
        const nextPerms = has ? r.permissions.filter((p) => p !== perm) : [...r.permissions, perm];
        const nextCount = Math.min(28, Math.round((nextPerms.length / ALL_PERMISSIONS.length) * 28));
        return { ...r, permissions: nextPerms, permCount: nextCount };
      })
    );
    showToast(`Updated "${perm}" permission for ${selectedRole.name}`);
  };

  const filteredRoles = roles.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#0c1f57] flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#0a4bb5]" /> Roles &amp; Permissions
          </h2>
          <p className="text-xs text-slate-500">Manage administrator roles, permissions and staff access</p>
        </div>
        <div className="text-xs font-semibold text-slate-400">Admin / Roles &amp; Permissions</div>
      </div>

      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <RoleKpi icon={<Crown className="w-5 h-5 text-[#0a4bb5]" />} bg="bg-blue-50" title="Super Admin" value="1" sub="Full System Access" />
        <RoleKpi icon={<Users className="w-5 h-5 text-[#0a4bb5]" />} bg="bg-sky-50" title="Staff Members" value={staffMembers.length + 4} sub="With Limited Access" />
        <RoleKpi icon={<KeyRound className="w-5 h-5 text-purple-600" />} bg="bg-purple-50" title="Roles" value={roles.length} sub="Configured Roles" />
        <RoleKpi icon={<Lock className="w-5 h-5 text-emerald-600" />} bg="bg-emerald-50" title="Total Permissions" value="28" sub="System Permissions" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Role Hierarchy & Quick Actions */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
            <h3 className="text-sm font-extrabold text-[#0c1f57]">Role Hierarchy</h3>
            {[
              { title: 'Super Admin', lvl: 'Level 1', desc: 'Full control over the entire system', icon: Crown, cls: 'bg-amber-50 text-amber-600' },
              { title: 'Admin', lvl: 'Level 2', desc: 'Manage modules & team', icon: Users, cls: 'bg-emerald-50 text-emerald-600' },
              { title: 'Staff', lvl: 'Level 3', desc: 'Limited, assigned module access', icon: Headphones, cls: 'bg-purple-50 text-purple-600' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-xl ${item.cls} flex items-center justify-center shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#0c1f57]">{item.title}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#0a4bb5]">{item.lvl}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
            <h3 className="text-sm font-extrabold text-[#0c1f57]">⚡ Quick Actions</h3>
            <button onClick={() => setShowAddRole(true)} className="w-full py-2.5 rounded-xl bg-[#0a4bb5] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow">
              <Plus className="w-4 h-4" /> Create Role
            </button>
            <button onClick={() => setSubTab('users')} className="w-full py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[#0c1f57] text-xs font-bold flex items-center justify-center gap-1.5">
              <UserPlus className="w-4 h-4 text-[#0a4bb5]" /> Add Staff Member
            </button>
            <button onClick={() => setSubTab('permissions')} className="w-full py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[#0c1f57] text-xs font-bold flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#0a4bb5]" /> Manage Permissions
            </button>
            <button onClick={() => setSubTab('logs')} className="w-full py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[#0c1f57] text-xs font-bold flex items-center justify-center gap-1.5">
              <FileText className="w-4 h-4 text-[#0a4bb5]" /> Access Logs
            </button>
          </div>
        </div>

        {/* Right: Sub-tabs + Roles Management + Permission Management */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'roles', label: 'Roles', icon: Users },
                { id: 'permissions', label: 'Permissions', icon: Shield },
                { id: 'users', label: 'User Access', icon: UserCheck },
                { id: 'logs', label: 'Access Logs', icon: FileText },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setSubTab(t.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                    subTab === t.id ? 'bg-[#0a4bb5] text-white shadow' : 'bg-white text-[#0c1f57] border border-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {(subTab === 'roles' || subTab === 'permissions') && (
            <>
              {subTab === 'roles' && (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                  <div className="p-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#0c1f57]">Roles Management</h3>
                      <p className="text-[11px] text-slate-500">Create and manage admin roles with specific permissions</p>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex items-center bg-slate-50 rounded-xl px-3 py-1.5 border border-slate-200">
                        <Search className="w-3.5 h-3.5 text-slate-400 mr-1.5" />
                        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search roles..." className="text-xs bg-transparent focus:outline-none w-28 sm:w-36" />
                      </div>
                      <button onClick={() => setShowAddRole(true)} className="px-3 py-1.5 rounded-xl bg-[#0a4bb5] text-white text-xs font-bold flex items-center gap-1">
                        <Plus className="w-3.5 h-3.5" /> Add Role
                      </button>
                    </div>
                  </div>
                  <table className="w-full text-left text-xs min-w-[640px]">
                    <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                      <tr>
                        <th className="p-3">#</th>
                        <th className="p-3">Role Name</th>
                        <th className="p-3">Description</th>
                        <th className="p-3">Users</th>
                        <th className="p-3">Permission Access</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRoles.map((r, i) => {
                        const pct = Math.round((r.permCount / 28) * 100);
                        return (
                          <tr key={r.id}>
                            <td className="p-3 font-bold">{i + 1}</td>
                            <td className="p-3">
                              <div className="font-extrabold text-[#0c1f57]">{r.name}</div>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-bold">{r.badge}</span>
                            </td>
                            <td className="p-3 text-slate-600 max-w-[200px]">{r.description}</td>
                            <td className="p-3 font-bold">{r.users}</td>
                            <td className="p-3">
                              <div className="w-32">
                                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                                  <div className="h-full bg-[#0a4bb5] rounded-full" style={{ width: `${pct}%` }} />
                                </div>
                                <div className="text-[10px] text-slate-500 mt-0.5">{r.permCount} / 28 ({pct}%)</div>
                              </div>
                            </td>
                            <td className="p-3">
                              <button
                                onClick={() => setRoles((prev) => prev.map((x) => (x.id === r.id ? { ...x, active: !x.active } : x)))}
                                className={`w-9 h-5 rounded-full relative transition ${r.active ? 'bg-emerald-500' : 'bg-slate-300'}`}
                              >
                                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition ${r.active ? 'right-0.5' : 'left-0.5'}`} />
                              </button>
                            </td>
                            <td className="p-3 text-right space-x-1">
                              <button onClick={() => setSelectedRoleId(r.id)} className="p-1.5 rounded-lg bg-blue-50 text-[#0a4bb5]">
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              {r.id !== 'role-super' && (
                                <button onClick={() => setRoles((prev) => prev.filter((x) => x.id !== r.id))} className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Permission Management Checkboxes */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0c1f57]">Permission Management</h3>
                    <p className="text-[11px] text-slate-500">Define and assign permissions for the selected role</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-slate-500">Select Role:</span>
                    <select value={selectedRole.id} onChange={(e) => setSelectedRoleId(e.target.value)} className="px-3 py-1.5 rounded-xl border border-slate-200 font-bold text-[#0c1f57]">
                      {roles.map((r) => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {ALL_PERMISSIONS.map((perm) => {
                    const checked = selectedRole.permissions.includes(perm);
                    return (
                      <label
                        key={perm}
                        onClick={() => togglePerm(perm)}
                        className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer text-xs font-bold transition ${
                          checked ? 'bg-blue-50/50 border-blue-200 text-[#0c1f57]' : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        <span>{perm}</span>
                        <span className={`w-4 h-4 rounded flex items-center justify-center ${checked ? 'bg-[#0a4bb5] text-white' : 'bg-white border border-slate-300'}`}>
                          {checked && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {subTab === 'users' && (
            <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
              <h3 className="text-sm font-extrabold text-[#0c1f57]">Staff &amp; Admin Access</h3>
              <div className="divide-y divide-slate-100">
                {staffMembers.map((s) => (
                  <div key={s.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-extrabold text-[#0c1f57]">{s.name}</div>
                      <div className="text-slate-500">{s.email}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0a4bb5] font-bold">{s.role}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">{s.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {subTab === 'logs' && (
            <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2 text-xs">
              <h3 className="text-sm font-extrabold text-[#0c1f57]">Role &amp; Access Logs</h3>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">Super Admin updated Admin role permissions • Just now</div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">Support Staff logged in from Hyderabad • Today, 10:12 AM</div>
            </div>
          )}
        </div>
      </div>

      {showAddRole && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setRoles((prev) => [
                ...prev,
                {
                  id: `role-${Date.now()}`,
                  name: newRole.name,
                  badge: newRole.badge,
                  description: newRole.description || 'Custom staff role',
                  users: 0,
                  permCount: 10,
                  active: true,
                  permissions: ['Dashboard', 'User Management'],
                },
              ]);
              setShowAddRole(false);
              setNewRole({ name: '', badge: 'Staff', description: '' });
              showToast('New role created!');
            }}
            className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-2xl"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Create New Role</h3>
              <button type="button" onClick={() => setShowAddRole(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <input required placeholder="Role Name (e.g. Verification Officer)" value={newRole.name} onChange={(e) => setNewRole({ ...newRole, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <input placeholder="Description" value={newRole.description} onChange={(e) => setNewRole({ ...newRole, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <button type="submit" className="w-full bg-[#0a4bb5] text-white font-bold py-2.5 rounded-full text-xs">Create Role</button>
          </form>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. MEMBER FRAUD DETECTION TAB (image copy 45.png)                          */
/* -------------------------------------------------------------------------- */
export const FraudDetectionTab: React.FC = () => {
  const { showToast } = useApp();
  const [riskTab, setRiskTab] = useState<'all' | 'High Risk' | 'Medium Risk' | 'Low Risk' | 'Under Review'>('all');
  const [search, setSearch] = useState('');
  const [reviewing, setReviewing] = useState<any | null>(null);

  const [alerts, setAlerts] = useState([
    { id: 'SSM105672', name: 'Rahul Verma', meta: '32 Yrs • Hyderabad, TS', photo: PHOTOS.rohit, score: 96, risk: 'High Risk', indicators: ['Fake Photos', 'Duplicate Profile', 'Unusual Activity'], lastActivity: 'Today, 04:20 PM', status: 'Under Review' },
    { id: 'SSM105489', name: 'Priya Sharma', meta: '28 Yrs • Bengaluru, KA', photo: PHOTOS.priya, score: 88, risk: 'High Risk', indicators: ['Fake Photos', 'Location Mismatch', 'Spam Messages'], lastActivity: 'Today, 02:11 PM', status: 'Flagged' },
    { id: 'SSM105321', name: 'Amit Kumar', meta: '34 Yrs • Chennai, TN', photo: PHOTOS.sandeep, score: 72, risk: 'Medium Risk', indicators: ['Invalid Phone', 'Multiple Accounts'], lastActivity: 'Today, 11:36 AM', status: 'Under Review' },
    { id: 'SSM105298', name: 'Neha Reddy', meta: '27 Yrs • Vijayawada, AP', photo: PHOTOS.divya, score: 68, risk: 'Medium Risk', indicators: ['Suspicious Activity', 'Bulk Messaging'], lastActivity: 'Yesterday, 08:47 PM', status: 'Flagged' },
    { id: 'SSM104987', name: 'Vikram Singh', meta: '31 Yrs • Mumbai, MH', photo: PHOTOS.karthik, score: 54, risk: 'Low Risk', indicators: ['Profile-Location Mismatch'], lastActivity: 'Yesterday, 05:12 PM', status: 'Active' },
  ]);

  const filtered = alerts.filter((a) => {
    if (riskTab === 'Under Review' && a.status !== 'Under Review') return false;
    if (riskTab !== 'all' && riskTab !== 'Under Review' && a.risk !== riskTab) return false;
    if (search && !a.name.toLowerCase().includes(search.toLowerCase()) && !a.id.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#0c1f57]">Member Fraud Detection</h2>
        <p className="text-xs text-slate-500">Detect, review and take action on suspicious member activity.</p>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <RoleKpi icon={<ShieldAlert className="w-5 h-5 text-rose-600" />} bg="bg-rose-50" title="Fraud Alerts" value="142" sub="↑ +18%" />
        <RoleKpi icon={<Users className="w-5 h-5 text-[#0a4bb5]" />} bg="bg-blue-50" title="Members Flagged" value="78" sub="↑ +12%" />
        <RoleKpi icon={<ShieldCheck className="w-5 h-5 text-emerald-600" />} bg="bg-emerald-50" title="Verified Members" value="24,368" sub="↑ +4.6%" />
        <RoleKpi icon={<Eye className="w-5 h-5 text-amber-500" />} bg="bg-amber-50" title="Under Review" value="36" sub="Active Queue" />
        <RoleKpi icon={<ShieldBan className="w-5 h-5 text-purple-600" />} bg="bg-purple-50" title="Blocked Members" value="215" sub="Auto & Manual" />
      </div>

      {/* 3 Charts Row: Donut | Trend | Top Indicators */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
          <h3 className="text-sm font-extrabold text-[#0c1f57]">Fraud Risk Overview</h3>
          <div className="flex items-center justify-around gap-3 pt-1">
            <div className="relative w-28 h-28">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="38" fill="none" stroke="#ef4444" strokeWidth="14" strokeDasharray="69 239" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#f59e0b" strokeWidth="14" strokeDasharray="98 239" strokeDashoffset="-69" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#2563eb" strokeWidth="14" strokeDasharray="48 239" strokeDashoffset="-167" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#cbd5e1" strokeWidth="14" strokeDasharray="24 239" strokeDashoffset="-215" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-base font-extrabold text-[#0c1f57]">142</span>
                <span className="text-[9px] text-slate-500 font-semibold">Total Alerts</span>
              </div>
            </div>
            <div className="space-y-1.5 text-[11px] font-bold">
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> High Risk: 42 (29%)</div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Medium Risk: 58 (41%)</div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Low Risk: 28 (20%)</div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-300" /> Under Review: 14 (10%)</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-extrabold text-[#0c1f57]">Fraud Alerts Trend</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg border border-slate-200">Last 7 Days</span>
          </div>
          <svg viewBox="0 0 360 120" className="w-full h-28 overflow-visible">
            <defs>
              <linearGradient id="fraudGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <path d="M20,90 C70,70 110,60 150,68 C200,75 240,42 340,22 L340,105 L20,105 Z" fill="url(#fraudGrad)" />
            <path d="M20,90 C70,70 110,60 150,68 C200,75 240,42 340,22" fill="none" stroke="#2563eb" strokeWidth="2.5" />
            {[
              { x: 20, y: 90, d: 'Dec 4' },
              { x: 75, y: 74, d: 'Dec 5' },
              { x: 130, y: 64, d: 'Dec 6' },
              { x: 185, y: 70, d: 'Dec 7' },
              { x: 240, y: 52, d: 'Dec 8' },
              { x: 290, y: 36, d: 'Dec 9' },
              { x: 340, y: 22, d: 'Dec 10' },
            ].map((p) => (
              <g key={p.d}>
                <circle cx={p.x} cy={p.y} r="3.5" fill="#fff" stroke="#2563eb" strokeWidth="2" />
                <text x={p.x} y="118" textAnchor="middle" className="fill-slate-400 text-[9px]">{p.d}</text>
              </g>
            ))}
          </svg>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
          <h3 className="text-sm font-extrabold text-[#0c1f57]">Top Fraud Indicators</h3>
          {[
            { label: 'Fake Profile Photos', pct: 38 },
            { label: 'Duplicate Accounts', pct: 24 },
            { label: 'Invalid / Disposable Phone', pct: 18 },
            { label: 'Location Mismatch', pct: 12 },
            { label: 'Suspicious Messaging', pct: 8 },
          ].map((ind) => (
            <div key={ind.label} className="space-y-0.5 text-[11px]">
              <div className="flex justify-between font-bold text-[#0c1f57]">
                <span>{ind.label}</span>
                <span>{ind.pct}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-[#2563eb] rounded-full" style={{ width: `${ind.pct * 2}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Fraud Alerts Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <div className="p-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-extrabold text-[#0c1f57]">Fraud Alerts ({filtered.length})</h3>
            {(['all', 'High Risk', 'Medium Risk', 'Low Risk', 'Under Review'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setRiskTab(t)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                  riskTab === t ? 'bg-[#0a4bb5] text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {t === 'all' ? 'All Alerts (142)' : t}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ID or Name..." className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs" />
            <button onClick={() => showToast('Fraud alerts exported to CSV')} className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold flex items-center gap-1">
              <Download className="w-3.5 h-3.5" /> Export Report
            </button>
          </div>
        </div>

        <table className="w-full text-left text-xs min-w-[820px]">
          <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
            <tr>
              <th className="p-3">Member ID</th>
              <th className="p-3">Member Details</th>
              <th className="p-3">Risk Score</th>
              <th className="p-3">Fraud Indicators</th>
              <th className="p-3">Last Activity</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((a) => (
              <tr key={a.id}>
                <td className="p-3 font-bold text-[#0a4bb5] underline">{a.id}</td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <img src={a.photo} alt={a.name} className="w-8 h-8 rounded-full object-cover" />
                    <div>
                      <div className="font-extrabold text-[#0c1f57]">{a.name}</div>
                      <div className="text-[10px] text-slate-500">{a.meta}</div>
                    </div>
                  </div>
                </td>
                <td className="p-3">
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold inline-block text-center ${
                    a.risk === 'High Risk' ? 'bg-rose-100 text-rose-700' : a.risk === 'Medium Risk' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {a.score} • {a.risk}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-1">
                    {a.indicators.map((ind) => (
                      <span key={ind} className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[10px] font-bold">
                        {ind}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="p-3 text-slate-500">{a.lastActivity}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    a.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : a.status === 'Blocked' ? 'bg-rose-100 text-rose-700' : 'bg-amber-50 text-amber-700'
                  }`}>
                    {a.status}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <button onClick={() => setReviewing(a)} className="px-3 py-1 rounded-lg bg-[#0a4bb5] text-white text-xs font-bold">
                    Review
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {reviewing && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Review Fraud Alert: {reviewing.id}</h3>
              <button onClick={() => setReviewing(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <p className="text-xs text-slate-600">
              <strong>{reviewing.name}</strong> ({reviewing.meta}) — Risk Score: <strong>{reviewing.score}</strong>
            </p>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => {
                  setAlerts((prev) => prev.map((x) => (x.id === reviewing.id ? { ...x, status: 'Active' } : x)));
                  setReviewing(null);
                  showToast(`${reviewing.name} cleared & marked Active`);
                }}
                className="flex-1 py-2 rounded-full bg-emerald-600 text-white text-xs font-bold"
              >
                Clear Alert
              </button>
              <button
                onClick={() => {
                  setAlerts((prev) => prev.map((x) => (x.id === reviewing.id ? { ...x, status: 'Blocked' } : x)));
                  setReviewing(null);
                  showToast(`${reviewing.name} blocked`);
                }}
                className="flex-1 py-2 rounded-full bg-rose-600 text-white text-xs font-bold"
              >
                Block Member
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. PROFILE APPROVAL TAB (image copy 46.png)                                */
/* -------------------------------------------------------------------------- */
export const ProfileApprovalTab: React.FC = () => {
  const { profiles, approveMember, toggleBlockMemberAdmin, showToast } = useApp();
  const [selectedQueueId, setSelectedQueueId] = useState('SSM100458');
  const [previewTab, setPreviewTab] = useState<'details' | 'docs' | 'activity' | 'audit'>('details');
  const [rejectReason, setRejectReason] = useState('Select Reason');
  const [rejectNote, setRejectNote] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>(['SSM100458']);

  const [queue, setQueue] = useState([
    { id: 'SSM100458', name: 'Priya Reddy', age: 26, gender: 'Female', city: 'Hyderabad, Telangana', registered: '10 Dec 2026, 04:12 PM', photo: PHOTOS.priya, education: 'B.Tech (CSE)', occupation: 'Software Engineer', religion: 'Hindu', caste: 'Reddy', status: 'Pending' },
    { id: 'SSM100457', name: 'Arjun Kumar', age: 29, gender: 'Male', city: 'Vijayawada, AP', registered: '10 Dec 2026, 03:48 PM', photo: PHOTOS.rohit, education: 'MBA', occupation: 'Product Manager', religion: 'Hindu', caste: 'Kamma', status: 'Pending' },
    { id: 'SSM100456', name: 'Sneha Varma', age: 27, gender: 'Female', city: 'Visakhapatnam, AP', registered: '10 Dec 2026, 03:21 PM', photo: PHOTOS.sneha, education: 'M.Sc', occupation: 'Data Analyst', religion: 'Hindu', caste: 'Raju', status: 'Pending' },
    { id: 'SSM100455', name: 'Rahul Chowdary', age: 31, gender: 'Male', city: 'Bengaluru, KA', registered: '10 Dec 2026, 02:57 PM', photo: PHOTOS.sandeep, education: 'B.E.', occupation: 'Tech Lead', religion: 'Hindu', caste: 'Chowdary', status: 'Pending' },
    { id: 'SSM100454', name: 'Meghana Sri', age: 25, gender: 'Female', city: 'Warangal, TS', registered: '10 Dec 2026, 02:34 PM', photo: PHOTOS.ananya, education: 'B.Com', occupation: 'Financial Analyst', religion: 'Hindu', caste: 'Velama', status: 'Pending' },
  ]);

  const [auditHistory, setAuditHistory] = useState([
    { time: '10 Dec 2026, 04:12 PM', action: 'Profile Submitted', by: 'Priya Reddy (User)', remarks: 'New profile registration' },
    { time: '10 Dec 2026, 04:14 PM', action: 'Under Review', by: 'Admin', remarks: 'Profile moved to verification queue' },
  ]);

  const active = queue.find((q) => q.id === selectedQueueId) || queue[0];

  const handleAction = (status: 'Approved' | 'Rejected') => {
    if (!active) return;
    setQueue((prev) => prev.map((q) => (q.id === active.id ? { ...q, status } : q)));
    setAuditHistory((prev) => [
      {
        time: 'Just now',
        action: status === 'Approved' ? 'Profile Approved' : 'Profile Rejected',
        by: 'Super Admin',
        remarks: status === 'Approved' ? 'Verified & published live' : `${rejectReason} ${rejectNote}`.trim(),
      },
      ...prev,
    ]);
    // Also sync with website profiles if matching
    const match = profiles.find((p) => p.name.includes(active.name.split(' ')[0]));
    if (match) {
      if (status === 'Approved') approveMember(match.id);
      else toggleBlockMemberAdmin(match.id);
    }
    showToast(`${active.name} (${active.id}) ${status}!`);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#0c1f57] flex items-center gap-2">
          <Users className="w-5 h-5 text-[#0a4bb5]" /> Profile Approval
        </h2>
      </div>

      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <RoleKpi icon={<Users className="w-5 h-5 text-[#0a4bb5]" />} bg="bg-blue-50" title="Pending Approval" value={queue.filter((q) => q.status === 'Pending').length + 40} sub="Verification Queue" />
        <RoleKpi icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />} bg="bg-emerald-50" title="Approved" value={queue.filter((q) => q.status === 'Approved').length + 3280} sub="Live on Website" />
        <RoleKpi icon={<XCircle className="w-5 h-5 text-rose-600" />} bg="bg-rose-50" title="Rejected" value={queue.filter((q) => q.status === 'Rejected').length + 126} sub="Declined Profiles" />
        <RoleKpi icon={<Users className="w-5 h-5 text-purple-600" />} bg="bg-purple-50" title="Total Members" value="3,451" sub="All Profiles" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Pending Profiles Queue */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0c1f57]">Pending Profiles ({queue.length})</h3>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg border border-slate-200">Newest First</span>
          </div>

          <div className="space-y-2">
            {queue.map((item) => {
              const checked = selectedIds.includes(item.id);
              const isSelected = active?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedQueueId(item.id)}
                  className={`p-2.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition ${
                    isSelected ? 'border-[#0a4bb5] bg-blue-50/40' : 'border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() =>
                      setSelectedIds((prev) =>
                        prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]
                      )
                    }
                    className="accent-[#0a4bb5]"
                  />
                  <img src={item.photo} alt={item.name} className="w-11 h-11 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-bold text-slate-400">{item.id}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : item.status === 'Rejected' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                    <div className="text-xs font-extrabold text-[#0c1f57] truncate">{item.name}</div>
                    <div className="text-[10px] text-slate-500 truncate">{item.age} Yrs • {item.gender} • {item.city.split(',')[0]}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-500">{selectedIds.length} selected</span>
            <div className="flex gap-1.5">
              <button onClick={() => handleAction('Approved')} className="px-3 py-1.5 rounded-lg bg-[#0a4bb5] text-white font-bold">
                ✓ Approve
              </button>
              <button onClick={() => handleAction('Rejected')} className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold">
                ✕ Reject
              </button>
            </div>
          </div>
        </div>

        {/* Right: Profile Preview & Action */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-4 border border-slate-200 space-y-4">
          {active && (
            <>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-sm font-extrabold text-[#0c1f57]">Profile Preview</h3>
                <span className="text-xs font-bold text-slate-500">Profile ID: {active.id}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-4">
                  <img src={active.photo} alt={active.name} className="w-full h-36 rounded-2xl object-cover" />
                </div>
                <div className="md:col-span-5 text-xs space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-extrabold text-[#0c1f57]">{active.name}</h4>
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold">{active.status}</span>
                  </div>
                  <p className="text-slate-500">{active.age} Years • {active.gender} • {active.city}</p>
                  <p><strong>Education:</strong> {active.education}</p>
                  <p><strong>Occupation:</strong> {active.occupation}</p>
                  <p><strong>Religion / Caste:</strong> {active.religion} • {active.caste}</p>
                </div>
                <div className="md:col-span-3 bg-slate-50 rounded-xl p-2.5 border border-slate-100 text-[11px] space-y-1">
                  <div className="font-extrabold text-[#0c1f57]">Verification</div>
                  <div className="text-emerald-600 font-semibold">✓ Mobile Verified</div>
                  <div className="text-emerald-600 font-semibold">✓ Email Verified</div>
                  <div className="text-amber-600 font-semibold">○ ID Proof Pending</div>
                  <div className="text-amber-600 font-semibold">○ Address Pending</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'details', label: 'Profile Details' },
                    { id: 'docs', label: 'Documents' },
                    { id: 'activity', label: 'Activity History' },
                    { id: 'audit', label: 'Audit History' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setPreviewTab(t.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                      previewTab === t.id ? 'bg-[#0a4bb5] text-white' : 'bg-slate-100 text-[#0c1f57]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Action on Profile */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50 rounded-2xl p-3 border border-slate-100">
                <div className="text-xs space-y-1.5">
                  <div className="font-extrabold text-[#0c1f57]">About</div>
                  <p className="text-slate-600">Family-oriented professional who values relationships and mutual respect.</p>
                  <div className="font-extrabold text-[#0c1f57] pt-1">Preferences</div>
                  <p className="text-slate-600">Age: 27–32 Yrs | Any Graduate | Telangana / AP</p>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-extrabold text-[#0c1f57]">Action on Profile</div>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => handleAction('Approved')} className="py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">
                      ✓ Approve Profile
                    </button>
                    <button onClick={() => handleAction('Rejected')} className="py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">
                      ✕ Reject Profile
                    </button>
                  </div>
                  <select value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white">
                    <option>Select Reason</option>
                    <option>Blurry / Invalid Photo</option>
                    <option>Incomplete ID Proof</option>
                    <option>Duplicate Profile</option>
                  </select>
                  <input value={rejectNote} onChange={(e) => setRejectNote(e.target.value)} placeholder="Add specific reason (optional)..." className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white" />
                </div>
              </div>

              {/* Audit History */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-extrabold text-[#0c1f57]">Audit History</h4>
                <div className="divide-y divide-slate-100 text-[11px] bg-slate-50 rounded-xl px-3">
                  {auditHistory.map((h, i) => (
                    <div key={i} className="py-2 flex flex-wrap justify-between gap-2">
                      <span className="text-slate-500">{h.time}</span>
                      <span className="font-bold text-[#0a4bb5]">{h.action}</span>
                      <span className="text-[#0c1f57]">{h.by}</span>
                      <span className="text-slate-500">{h.remarks}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const RoleKpi: React.FC<{ icon: React.ReactNode; bg: string; title: string; value: string | number; sub: string }> = ({
  icon,
  bg,
  title,
  value,
  sub,
}) => (
  <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-2xs flex items-center gap-3">
    <div className={`w-11 h-11 rounded-2xl ${bg} flex items-center justify-center shrink-0`}>{icon}</div>
    <div className="min-w-0">
      <div className="text-[11px] font-bold text-slate-500 truncate">{title}</div>
      <div className="text-lg font-extrabold text-[#0c1f57] leading-tight">{value}</div>
      <div className="text-[10px] font-semibold text-emerald-600 truncate">{sub}</div>
    </div>
  </div>
);
