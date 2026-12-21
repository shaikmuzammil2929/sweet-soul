import React, { useEffect, useState } from 'react';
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
import { NEUTRAL_AVATAR_URL } from '../../components/NeutralAvatar';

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
  const [statusFilter, setStatusFilter] = useState<'all' | 'New' | 'Under Review' | 'Red Flagged' | 'Resolved' | 'Rejected'>('all');
  const [search, setSearch] = useState('');
  const [reports, setReports] = useState<any[]>([]);
  const [counts, setCounts] = useState({ total: 0, newReports: 0, underReview: 0, redFlagged: 0, resolved: 0, rejected: 0 });
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [reviewing, setReviewing] = useState<any | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    setLoading(true);
    try {
      const { api } = await import('../../services/api');
      const res = await api.getAdminReports();
      setReports(res.reports || []);
      if (res.counts) setCounts(res.counts);
      setAuditLogs(res.auditLogs || []);
    } catch (err: any) {
      showToast(err.message || 'Failed to load fraud reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleAction = async (id: string, action: string) => {
    try {
      const { api } = await import('../../services/api');
      const res = await api.actionAdminReport(id, { action, adminNotes });
      setReviewing(res.report);
      showToast(`Report updated (${action.replace(/_/g, ' ')})`);
      loadReports();
    } catch (err: any) {
      showToast(err.message || 'Action failed');
    }
  };

  const filtered = reports.filter((r) => {
    if (statusFilter === 'New' && r.status !== 'New') return false;
    if (statusFilter === 'Under Review' && r.status !== 'Under Review') return false;
    if (statusFilter === 'Red Flagged' && !r.red_flag) return false;
    if (statusFilter === 'Resolved' && !['Resolved', 'Verified', 'Fraudulent'].includes(r.status)) return false;
    if (statusFilter === 'Rejected' && r.status !== 'Rejected') return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        String(r.id).toLowerCase().includes(q) ||
        String(r.reported_user_name).toLowerCase().includes(q) ||
        String(r.reported_member_id).toLowerCase().includes(q) ||
        String(r.reason).toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#0c1f57]">Fraud &amp; Detection — Report Management</h2>
          <p className="text-xs text-slate-500">Investigate user-submitted profile reports, Red Flags, and enforcement actions.</p>
        </div>
        <button onClick={loadReports} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#0c1f57] flex items-center gap-1.5">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <RoleKpi icon={<ShieldAlert className="w-5 h-5 text-[#0c1f57]" />} bg="bg-slate-100" title="Total Reports" value={`${counts.total}`} sub="All Submissions" />
        <RoleKpi icon={<AlertTriangle className="w-5 h-5 text-rose-600" />} bg="bg-rose-50" title="New Reports" value={`${counts.newReports}`} sub="Pending Triage" />
        <RoleKpi icon={<Eye className="w-5 h-5 text-amber-500" />} bg="bg-amber-50" title="Under Review" value={`${counts.underReview}`} sub="Investigating" />
        <RoleKpi icon={<ShieldBan className="w-5 h-5 text-red-600" />} bg="bg-red-50" title="Red Flagged" value={`${counts.redFlagged}`} sub="High Priority" />
        <RoleKpi icon={<ShieldCheck className="w-5 h-5 text-emerald-600" />} bg="bg-emerald-50" title="Resolved" value={`${counts.resolved}`} sub="Actioned / Verified" />
        <RoleKpi icon={<XCircle className="w-5 h-5 text-slate-500" />} bg="bg-slate-100" title="Rejected" value={`${counts.rejected}`} sub="Dismissed" />
      </div>

      {/* Reports Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <div className="p-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'New', 'Under Review', 'Red Flagged', 'Resolved', 'Rejected'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setStatusFilter(t)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                  statusFilter === t ? 'bg-[#0a4bb5] text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {t === 'all' ? `All (${reports.length})` : t}
              </button>
            ))}
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Report ID, User, Reason..."
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
          />
        </div>

        <table className="w-full text-left text-xs min-w-[880px]">
          <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
            <tr>
              <th className="p-3">Report ID</th>
              <th className="p-3">Reported User</th>
              <th className="p-3">Reporter ID</th>
              <th className="p-3">Reason &amp; Description</th>
              <th className="p-3">Red Flag</th>
              <th className="p-3">Date</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={8} className="p-6 text-center text-slate-400">Loading reports...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={8} className="p-6 text-center text-slate-400">No reports found.</td></tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id}>
                  <td className="p-3 font-extrabold text-[#0a4bb5]">{r.id}</td>
                  <td className="p-3">
                    <div className="font-extrabold text-[#0c1f57]">{r.reported_user_name || 'Member'}</div>
                    <div className="text-[10px] text-slate-500">{r.reported_member_id || r.reported_user_id}</div>
                  </td>
                  <td className="p-3 text-slate-600 font-mono text-[10px]">{r.reporter_id}</td>
                  <td className="p-3 max-w-[240px]">
                    <div className="font-bold text-[#0c1f57]">{r.reason}</div>
                    <div className="text-[10px] text-slate-500 truncate">{r.description}</div>
                  </td>
                  <td className="p-3">
                    {r.red_flag ? (
                      <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-extrabold">Red Flag</span>
                    ) : (
                      <span className="text-[10px] text-slate-400">—</span>
                    )}
                  </td>
                  <td className="p-3 text-slate-500 text-[10px]">{r.created_at}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      r.status === 'New' ? 'bg-rose-50 text-rose-700' :
                      r.status === 'Under Review' ? 'bg-amber-50 text-amber-700' :
                      r.status === 'Rejected' ? 'bg-slate-100 text-slate-600' :
                      'bg-emerald-50 text-emerald-700'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => { setReviewing(r); setAdminNotes(r.admin_notes || ''); }}
                      className="px-3 py-1 rounded-lg bg-[#0a4bb5] text-white text-xs font-bold"
                    >
                      View Full Report
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Audit History */}
      {auditLogs.length > 0 && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
          <h3 className="text-xs font-extrabold uppercase text-[#0c1f57]">Fraud Investigation Audit History</h3>
          <div className="max-h-36 overflow-y-auto space-y-1 text-[11px]">
            {auditLogs.map((a) => (
              <div key={a.id} className="p-2 rounded-lg bg-slate-50 flex justify-between gap-2">
                <span><strong>{a.action}</strong> • {a.target} — {a.details}</span>
                <span className="text-slate-400">{a.actor} • {a.created_at}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {reviewing && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 w-full max-w-lg space-y-3 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Report Investigation: {reviewing.id}</h3>
              <button onClick={() => setReviewing(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="bg-slate-50 rounded-2xl p-3 text-xs space-y-1">
              <p><strong>Reported User:</strong> {reviewing.reported_user_name} ({reviewing.reported_member_id || reviewing.reported_user_id})</p>
              <p><strong>Reporter ID:</strong> {reviewing.reporter_id}</p>
              <p><strong>Reason:</strong> {reviewing.reason}</p>
              <p><strong>Description:</strong> {reviewing.description}</p>
              {reviewing.evidence_url && <p><strong>Evidence:</strong> <span className="text-[#0a4bb5] break-all">{reviewing.evidence_url}</span></p>}
              <p><strong>Status:</strong> {reviewing.status} • <strong>Red Flag:</strong> {reviewing.red_flag ? 'Yes' : 'No'}</p>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-600">Internal Admin Notes</label>
              <textarea
                rows={2}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add investigation notes..."
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-[11px] font-bold">
              <button onClick={() => handleAction(reviewing.id, 'under_review')} className="py-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">Mark Under Review</button>
              <button onClick={() => handleAction(reviewing.id, 'verify')} className="py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">Verify Report</button>
              <button onClick={() => handleAction(reviewing.id, 'fraudulent')} className="py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200">Mark Fraudulent</button>
              <button onClick={() => handleAction(reviewing.id, 'reject')} className="py-2 rounded-xl bg-slate-100 text-slate-700">Reject Report</button>
              <button
                onClick={() => handleAction(reviewing.id, reviewing.red_flag ? 'remove_red_flag' : 'apply_red_flag')}
                className="py-2 rounded-xl bg-red-50 text-red-700 border border-red-200"
              >
                {reviewing.red_flag ? 'Remove Red Flag' : 'Apply Red Flag'}
              </button>
              <button onClick={() => handleAction(reviewing.id, 'save_notes')} className="py-2 rounded-xl bg-blue-50 text-[#0a4bb5] border border-blue-200">Save Notes</button>
              <button onClick={() => handleAction(reviewing.id, 'suspend_profile')} className="py-2 rounded-xl bg-orange-600 text-white">Suspend Profile</button>
              <button onClick={() => handleAction(reviewing.id, 'block_user')} className="py-2 rounded-xl bg-rose-600 text-white">Block User</button>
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
export const ProfileApprovalTab: React.FC<{
  dbUsers?: any[];
  setDbUsers?: React.Dispatch<React.SetStateAction<any[]>>;
}> = ({ dbUsers = [], setDbUsers }) => {
  const { showToast } = useApp();
  const [selectedQueueId, setSelectedQueueId] = useState(dbUsers[0]?.id || '');
  const [previewTab, setPreviewTab] = useState<'details' | 'docs' | 'activity' | 'audit'>('details');
  const [rejectReason, setRejectReason] = useState('Select Reason');
  const [rejectNote, setRejectNote] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const queue = dbUsers.map((u) => ({
    id: u.id,
    memberId: u.memberId,
    name: u.fullName,
    age: u.profile?.dob || '—',
    gender: u.profile?.gender || 'Female',
    city: u.profile?.city || 'India',
    registered: u.createdAt,
    photo: u.avatarUrl || NEUTRAL_AVATAR_URL,
    education: u.profile?.education || '—',
    occupation: u.profile?.occupation || '—',
    religion: u.profile?.religion || 'Hindu',
    caste: u.profile?.caste || '—',
    status: u.verifiedBadge ? 'Approved' : !u.active ? 'Rejected' : 'Pending',
  }));

  const [auditHistory, setAuditHistory] = useState<any[]>([]);
  const [idVerifications, setIdVerifications] = useState<any[]>([]);
  const [idRejectReason, setIdRejectReason] = useState('');

  useEffect(() => {
    import('../../services/api').then(({ api }) => {
      api.getAdminIdProofs().then((r) => setIdVerifications(r.verifications || [])).catch(() => {});
    });
  }, []);

  const handleIdReview = async (id: string, status: 'Approved' | 'Rejected') => {
    try {
      const { api } = await import('../../services/api');
      const res = await api.reviewIdProof(id, { status, rejectionReason: status === 'Rejected' ? idRejectReason : '' });
      setIdVerifications((prev) => prev.map((v) => (v.id === id ? { ...v, ...res.verification } : v)));
      showToast(`ID Proof ${status}`);
    } catch (err: any) {
      showToast(err.message || 'Failed to update ID verification');
    }
  };

  const active = queue.find((q) => q.id === selectedQueueId) || queue[0];

  const handleAction = async (status: 'Approved' | 'Rejected') => {
    if (!active) return;
    try {
      const { api } = await import('../../services/api');
      const res = await api.patchAdminUser(active.id, {
        verifiedBadge: status === 'Approved',
        active: status === 'Approved',
      });
      if (setDbUsers) {
        setDbUsers((prev) => prev.map((u) => (u.id === active.id ? res.user : u)));
      }
      setAuditHistory((prev) => [
        {
          time: 'Just now',
          action: status === 'Approved' ? 'Profile Approved' : 'Profile Rejected',
          by: 'Super Admin',
          remarks: status === 'Approved' ? 'Verified & published live' : `${rejectReason} ${rejectNote}`.trim(),
        },
        ...prev,
      ]);
      showToast(`${active.name} (${active.memberId}) ${status}!`);
    } catch (err: any) {
      showToast(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#0c1f57] flex items-center gap-2">
          <Users className="w-5 h-5 text-[#0a4bb5]" /> Profile Approval
        </h2>
      </div>

      {/* 4 Top KPI Cards (Real Zeroed DB Counts) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <RoleKpi icon={<Users className="w-5 h-5 text-[#0a4bb5]" />} bg="bg-blue-50" title="Pending Approval" value={queue.filter((q) => q.status === 'Pending').length} sub="Verification Queue" />
        <RoleKpi icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />} bg="bg-emerald-50" title="Approved" value={queue.filter((q) => q.status === 'Approved').length} sub="Live on Website" />
        <RoleKpi icon={<XCircle className="w-5 h-5 text-rose-600" />} bg="bg-rose-50" title="Rejected" value={queue.filter((q) => q.status === 'Rejected').length} sub="Declined Profiles" />
        <RoleKpi icon={<Users className="w-5 h-5 text-purple-600" />} bg="bg-purple-50" title="Total Members" value={queue.length} sub="All Profiles" />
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

      {/* ID Proof & Age Verification Queue */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-[#0c1f57]">ID Proof &amp; Age Verification Queue ({idVerifications.length})</h3>
          <input
            value={idRejectReason}
            onChange={(e) => setIdRejectReason(e.target.value)}
            placeholder="Rejection reason (if rejecting)"
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold w-64"
          />
        </div>
        {idVerifications.length === 0 ? (
          <p className="text-xs text-slate-400">No ID proof documents submitted yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {idVerifications.map((v) => (
              <div key={v.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-extrabold text-[#0c1f57]">{v.full_name || 'Member'}</span>
                  <span className="text-slate-500 ml-2">{v.member_id} • {v.doc_type} {v.doc_number_last4 ? `(****${v.doc_number_last4})` : ''}</span>
                  {v.doc_url && (
                    <a href={v.doc_url} target="_blank" rel="noreferrer" className="ml-2 text-[#0a4bb5] underline font-bold">
                      View Document
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    v.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                    v.status === 'Rejected' ? 'bg-rose-50 text-rose-700' :
                    'bg-amber-50 text-amber-700'
                  }`}>
                    {v.status}
                  </span>
                  <button type="button" onClick={() => handleIdReview(v.id, 'Approved')} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold">
                    Approve
                  </button>
                  <button type="button" onClick={() => handleIdReview(v.id, 'Rejected')} className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-bold">
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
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
