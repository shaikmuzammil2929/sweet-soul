import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Database,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';

const STAFF_PERMISSION_OPTIONS: { id: string; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard Overview' },
  { id: 'members', label: 'Members & Visibility' },
  { id: 'profile-approval', label: 'Profile Approval' },
  { id: 'matches-interests', label: 'Matches & Interests' },
  { id: 'subscriptions', label: 'Subscriptions' },
  { id: 'revenue', label: 'Revenue & Payments' },
  { id: 'religions', label: 'Religions & Castes' },
  { id: 'content', label: 'Content Management' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'support', label: 'Support & Enquiries' },
];

export const StaffTab: React.FC = () => {
  const { showToast } = useApp();
  const [staffList, setStaffList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewStaff, setViewStaff] = useState<any | null>(null);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    username: '',
    password: '',
    confirmPassword: '',
    designation: 'Profile Verification Executive',
    department: 'Operations',
    permissions: ['dashboard', 'profile-approval'] as string[],
    responsibilities: '',
    active: true,
  });

  const loadStaff = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminStaff();
      setStaffList(res.staff || []);
    } catch (err: any) {
      showToast(err.message || 'Failed to load staff');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      fullName: '',
      email: '',
      phone: '',
      username: '',
      password: '',
      confirmPassword: '',
      designation: 'Profile Verification Executive',
      department: 'Operations',
      permissions: ['dashboard', 'profile-approval'],
      responsibilities: '',
      active: true,
    });
  };

  const togglePerm = (id: string) => {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(id)
        ? prev.permissions.filter((p) => p !== id)
        : [...prev.permissions, id],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId && form.password.length < 6) {
      showToast('Password must be at least 6 characters');
      return;
    }
    if (form.password && form.password !== form.confirmPassword) {
      showToast('Confirm Password does not match Password');
      return;
    }
    try {
      if (editingId) {
        await api.updateAdminStaff(editingId, {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          designation: form.designation,
          department: form.department,
          permissions: form.permissions,
          responsibilities: form.responsibilities,
          active: form.active,
          ...(form.password ? { password: form.password } : {}),
        });
        showToast('Staff member updated!');
      } else {
        await api.createAdminStaff(form);
        showToast('Staff account created successfully!');
      }
      setShowForm(false);
      resetForm();
      loadStaff();
    } catch (err: any) {
      showToast(err.message || 'Failed to save staff');
    }
  };

  const handleEdit = (s: any) => {
    setEditingId(s.id);
    setForm({
      fullName: s.fullName,
      email: s.email,
      phone: s.phone || '',
      username: s.username,
      password: '',
      confirmPassword: '',
      designation: s.designation || 'Executive',
      department: s.department || 'Operations',
      permissions: s.permissions || [],
      responsibilities: s.responsibilities || '',
      active: Boolean(s.active),
    });
    setShowForm(true);
  };

  const handleToggleActive = async (s: any) => {
    try {
      await api.updateAdminStaff(s.id, { active: !s.active });
      showToast(`Staff ${!s.active ? 'activated' : 'deactivated'}`);
      loadStaff();
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteAdminStaff(id);
      showToast('Staff deleted');
      loadStaff();
    } catch (err: any) {
      showToast(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#0c1f57]">STAFF Management</h1>
          <p className="text-xs font-medium text-[#0c1f57]/65">
            Create staff login credentials, assign role-based permissions, and monitor staff access.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="bg-sweet-btn text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-md flex items-center gap-1.5"
        >
          <UserPlus className="w-4 h-4" /> Add Staff
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Total Staff</p>
          <p className="text-2xl font-extrabold text-[#0c1f57] mt-1">{staffList.length}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Active Staff</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">
            {staffList.filter((s) => s.active).length}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Inactive Staff</p>
          <p className="text-2xl font-extrabold text-rose-600 mt-1">
            {staffList.filter((s) => !s.active).length}
          </p>
        </div>
      </div>

      {/* Staff Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden">
        {loading ? (
          <p className="p-6 text-xs font-semibold text-slate-400">Loading staff records...</p>
        ) : staffList.length === 0 ? (
          <div className="p-8 text-center">
            <Users className="w-10 h-10 text-pink-300 mx-auto mb-2" />
            <p className="text-sm font-extrabold text-[#0c1f57]">No staff accounts yet</p>
            <p className="text-xs text-slate-500 mt-1">Click &quot;Add Staff&quot; to create a role-restricted staff login.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[#0c1f57]/70 font-bold border-b border-slate-100">
                <tr>
                  <th className="p-3.5">Staff Member</th>
                  <th className="p-3.5">Username / Contact</th>
                  <th className="p-3.5">Designation &amp; Dept</th>
                  <th className="p-3.5">Permissions</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Last Login</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {staffList.map((s) => (
                  <tr key={s.id} className="hover:bg-pink-50/20">
                    <td className="p-3.5">
                      <div className="font-extrabold text-[#0c1f57]">{s.fullName}</div>
                      <div className="text-[10px] text-slate-400">Created: {String(s.createdAt).slice(0, 10)}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-[#ec0075]">@{s.username}</div>
                      <div className="text-[11px] text-slate-600">{s.email}</div>
                      {s.phone && <div className="text-[10px] text-slate-400">{s.phone}</div>}
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-[#0c1f57]">{s.designation}</div>
                      <div className="text-[11px] text-slate-500">{s.department}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {(s.permissions || []).map((p: string) => (
                          <span key={p} className="px-2 py-0.5 rounded-full bg-blue-50 text-[#0a4bb5] text-[10px] font-bold">
                            {p}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(s)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                          s.active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {s.active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="p-3.5 text-[11px] text-slate-500">
                      {s.lastLogin ? String(s.lastLogin).slice(0, 16) : 'Never'}
                    </td>
                    <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setViewStaff(s)}
                        className="p-1.5 rounded-lg bg-slate-100 text-[#0c1f57] hover:bg-slate-200"
                        title="View Staff"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(s)}
                        className="p-1.5 rounded-lg bg-pink-50 text-[#ec0075] hover:bg-pink-100"
                        title="Edit Staff"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(s.id)}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                        title="Delete Staff"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Staff Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-[#0c1f57]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-pink-100 space-y-3 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#0c1f57]">
                {editingId ? 'Edit Staff Account' : 'Create Staff Account'}
              </h2>
              <button type="button" onClick={() => setShowForm(false)} className="p-1 rounded-full hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <input
                required
                placeholder="Full Name *"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="border border-slate-200 rounded-xl px-3 py-2.5 font-semibold"
              />
              <input
                required
                disabled={Boolean(editingId)}
                placeholder="Username *"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="border border-slate-200 rounded-xl px-3 py-2.5 font-semibold disabled:bg-slate-100"
              />
              <input
                required
                type="email"
                placeholder="Email Address *"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="border border-slate-200 rounded-xl px-3 py-2.5 font-semibold"
              />
              <input
                placeholder="Mobile Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="border border-slate-200 rounded-xl px-3 py-2.5 font-semibold"
              />
              <input
                placeholder="Designation"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="border border-slate-200 rounded-xl px-3 py-2.5 font-semibold"
              />
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="border border-slate-200 rounded-xl px-3 py-2.5 font-semibold"
              >
                {['Operations', 'Verification', 'Customer Support', 'Billing & Subscriptions', 'Trust & Safety'].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="relative">
                <input
                  required={!editingId}
                  type={showPass ? 'text' : 'password'}
                  placeholder={editingId ? 'New Password (optional)' : 'Password *'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 pr-8 font-semibold"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-2.5 top-2.5 text-slate-400"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="relative">
                <input
                  required={!editingId && Boolean(form.password)}
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Confirm Password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 pr-8 font-semibold"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((s) => !s)}
                  className="absolute right-2.5 top-2.5 text-slate-400"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs font-extrabold text-[#0c1f57] mb-1.5">
                Assigned Permissions (Restricted RBAC)
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {STAFF_PERMISSION_OPTIONS.map((perm) => (
                  <label
                    key={perm.id}
                    className="flex items-center gap-2 text-xs font-semibold text-[#0c1f57] bg-slate-50 px-2.5 py-1.5 rounded-lg cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={form.permissions.includes(perm.id)}
                      onChange={() => togglePerm(perm.id)}
                      className="accent-[#ec0075]"
                    />
                    <span>{perm.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <textarea
              rows={2}
              placeholder="Assigned Responsibilities..."
              value={form.responsibilities}
              onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold"
            />

            <label className="flex items-center gap-2 text-xs font-bold text-[#0c1f57]">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="accent-[#ec0075]"
              />
              Account Active
            </label>

            <button type="submit" className="w-full bg-sweet-btn text-white font-bold text-sm py-3 rounded-full shadow-lg">
              {editingId ? 'Save Staff Changes' : 'Create Staff Account'}
            </button>
          </form>
        </div>
      )}

      {/* View Staff Modal */}
      {viewStaff && (
        <div className="fixed inset-0 z-50 bg-[#0c1f57]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Staff Profile</h3>
              <button type="button" onClick={() => setViewStaff(null)}><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-1.5 bg-slate-50 p-3.5 rounded-2xl">
              <p><strong>Name:</strong> {viewStaff.fullName}</p>
              <p><strong>Username:</strong> @{viewStaff.username}</p>
              <p><strong>Email:</strong> {viewStaff.email}</p>
              <p><strong>Phone:</strong> {viewStaff.phone || 'N/A'}</p>
              <p><strong>Designation:</strong> {viewStaff.designation} ({viewStaff.department})</p>
              <p><strong>Responsibilities:</strong> {viewStaff.responsibilities || 'General Operations'}</p>
              <p><strong>Created:</strong> {viewStaff.createdAt}</p>
              <p><strong>Last Login:</strong> {viewStaff.lastLogin || 'Never'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const ReligionsCastesTab: React.FC = () => {
  const { religions, refreshMatchesFromDb, showToast } = useApp();
  const [newReligion, setNewReligion] = useState('');
  const [selectedRelId, setSelectedRelId] = useState('');
  const [newCaste, setNewCaste] = useState('');

  useEffect(() => {
    if (!selectedRelId && religions.length > 0) {
      setSelectedRelId(religions[0].id);
    }
  }, [religions]);

  const handleAddReligion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReligion.trim()) return;
    try {
      await api.addAdminReligion(newReligion.trim());
      setNewReligion('');
      await refreshMatchesFromDb();
      showToast('Religion added!');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleAddCaste = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRelId || !newCaste.trim()) return;
    try {
      await api.addAdminCaste(selectedRelId, newCaste.trim());
      setNewCaste('');
      await refreshMatchesFromDb();
      showToast('Caste added!');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleBackup = async () => {
    try {
      const res = await api.createDbBackup('Admin Manual Snapshot');
      showToast(`Backup created (${res.backupId}): ${res.counts.users} users saved.`);
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleCleanup = async () => {
    try {
      const res = await api.cleanupDummyData();
      showToast(`Backup ${res.backupId} saved. Removed ${res.removed.dummyUsers} dummy users.`);
      await refreshMatchesFromDb();
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const activeRel = religions.find((r) => r.id === selectedRelId) || religions[0];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-[#0c1f57]">Religions, Castes &amp; Database Maintenance</h1>
        <p className="text-xs font-medium text-[#0c1f57]/65">
          Dynamically manage religion &amp; caste lists used by the matching algorithm and run safe database backups.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <form onSubmit={handleAddReligion} className="bg-white rounded-3xl p-4 border border-slate-100 shadow-xs space-y-3">
          <h2 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#ec0075]" /> Add Religion
          </h2>
          <div className="flex gap-2">
            <input
              value={newReligion}
              onChange={(e) => setNewReligion(e.target.value)}
              placeholder="e.g., Zoroastrian"
              className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold"
            />
            <button type="submit" className="bg-sweet-btn text-white text-xs font-bold px-4 rounded-xl flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </form>

        <form onSubmit={handleAddCaste} className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-xs space-y-3">
          <h2 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#ec0075]" /> Add Caste to Religion
          </h2>
          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={selectedRelId}
              onChange={(e) => setSelectedRelId(e.target.value)}
              className="w-full sm:w-auto border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"
            >
              {religions.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
            <div className="flex gap-2 flex-1 min-w-0">
              <input
                value={newCaste}
                onChange={(e) => setNewCaste(e.target.value)}
                placeholder="Caste name"
                className="flex-1 min-w-0 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold"
              />
              <button type="submit" className="bg-sweet-btn text-white text-xs font-bold px-4 py-2 rounded-xl shrink-0">
                Add
              </button>
            </div>
          </div>
        </form>
      </div>

      {activeRel && (
        <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0c1f57]">
              Castes under {activeRel.name} ({activeRel.castes.length})
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {activeRel.castes.map((c) => (
              <span key={c.id} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 text-[#0c1f57] text-xs font-bold border border-pink-100">
                {c.name}
                <button
                  type="button"
                  onClick={async () => {
                    await api.deleteAdminCaste(c.id);
                    await refreshMatchesFromDb();
                    showToast('Caste removed');
                  }}
                  className="text-rose-500 hover:text-rose-700"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Database Backup & Safe Dummy Cleanup */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-1.5">
            <Database className="w-4 h-4 text-[#0a4bb5] shrink-0" /> Database Backup &amp; Safe Dummy Cleanup
          </h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Creates a reversible snapshot in SQLite before cleaning test/dev placeholder rows. Genuine users and paid transactions are never deleted.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 shrink-0 w-full sm:w-auto">
          <button type="button" onClick={handleBackup} className="w-full sm:w-auto px-4 py-2.5 rounded-full bg-blue-50 text-[#0a4bb5] text-xs font-bold text-center whitespace-nowrap">
            Create DB Backup
          </button>
          <button type="button" onClick={handleCleanup} className="w-full sm:w-auto px-4 py-2.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold text-center whitespace-nowrap">
            Backup &amp; Clean Dummy Data
          </button>
        </div>
      </div>
    </div>
  );
};
