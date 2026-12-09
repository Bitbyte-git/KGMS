import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  Shield,
  Settings,
  History,
  Activity,
  Monitor,
  RefreshCw,
  Trash2,
  CheckCircle2,
  Users,
  UserPlus,
  Power,
  KeyRound,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectUser } from '../../store/slices/authSlice';
import DataTable from '../../components/tables/DataTable';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { formatDate } from '../../utils/formatters';
import adminService from '../../services/admin.service';

export const AdministrationModule = () => {
  const currentUser = useSelector(selectUser);
  const [activeTab, setActiveTab] = useState('profile');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [settings, setSettings] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [health, setHealth] = useState(null);

  const [isCreateUserOpen, setIsCreateUserOpen] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [resetTarget, setResetTarget] = useState(null);
  const [resetPwd, setResetPwd] = useState('');
  const [departments, setDepartments] = useState([]);

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [profileFirstName, setProfileFirstName] = useState('');
  const [profileLastName, setProfileLastName] = useState('');
  const [profileMobile, setProfileMobile] = useState('');

  const [editSettingTarget, setEditSettingTarget] = useState(null);
  const [editSettingValue, setEditSettingValue] = useState('');

  const [auditSearch, setAuditSearch] = useState('');
  const [auditActionFilter, setAuditActionFilter] = useState('ALL');

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, rRes, dRes, sRes, aRes, sessRes, hRes] = await Promise.all([
        adminService.getUsers({ limit: 50 }).catch(() => ({ data: [] })),
        adminService.getRoles().catch(() => ({ data: [] })),
        adminService.getDepartments().catch(() => ({ data: [] })),
        adminService.getSettings().catch(() => ({ data: [] })),
        adminService.getAuditLogs({ limit: 50 }).catch(() => ({ data: [] })),
        adminService.getSessions().catch(() => ({ data: [] })),
        adminService.getHealth().catch(() => ({ data: null })),
      ]);
      setUsers(uRes.data || []);
      setRoles(rRes.data || []);
      setDepartments(dRes.data || []);
      setSettings(sRes.data || []);
      setAuditLogs(aRes.data || []);
      setSessions(sessRes.data || []);
      setHealth(hRes.data || null);
    } catch (err) {
      toast.error('Failed to load administration data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleRevokeSession = async (sessionId) => {
    try {
      await adminService.revokeSession(sessionId);
      toast.success('Session revoked and logged to Audit Trail');
      fetchAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to revoke session');
    }
  };

  const handleToggleSetting = async (setting) => {
    if (setting.isEditable === false) {
      toast.error(`${setting.key} is system-locked per CWB rules`);
      return;
    }
    const newVal = typeof setting.value === 'boolean' ? !setting.value : setting.value;
    if (typeof setting.value !== 'boolean') {
      setEditSettingTarget(setting);
      setEditSettingValue(
        typeof setting.value === 'object' ? JSON.stringify(setting.value) : String(setting.value ?? '')
      );
      return;
    }
    try {
      await adminService.updateSetting(setting.key, newVal);
      toast.success(`Updated ${setting.key} and logged to Audit Trail`);
      fetchAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update setting');
    }
  };

  const filteredUsers = users.filter((u) => {
    const term = search.toLowerCase();
    return (
      !term ||
      (u.firstName || '').toLowerCase().includes(term) ||
      (u.lastName || '').toLowerCase().includes(term) ||
      (u.email || '').toLowerCase().includes(term)
    );
  });

  const userColumns = [
    {
      key: 'firstName',
      label: 'Admin Account',
      render: (_, row) => (
        <div>
          <p className="font-bold text-black">
            {row.firstName} {row.lastName}
          </p>
          <span className="text-2xs text-zinc-500">{row.email}</span>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Access Role (CWB v3.2)',
      render: () => (
        <span className="px-2.5 py-0.5 rounded bg-black text-white font-mono text-2xs font-bold">
          ADMIN (Full Control)
        </span>
      ),
    },
    {
      key: 'allowedEditions',
      label: 'Edition Context',
      render: (val) => (
        <div className="flex flex-wrap gap-1">
          {(val || ['HONDA', 'CUMMINS', 'SOLAR']).map((ed) => (
            <span key={ed} className="px-2 py-0.5 rounded bg-zinc-100 text-black border border-zinc-200 text-[10px] font-bold">
              {ed}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (val) => (
        <span
          className={`px-2 py-0.5 rounded text-2xs font-mono font-bold border ${
            val !== false
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : 'bg-rose-50 text-rose-800 border-rose-300'
          }`}
        >
          {val !== false ? 'ACTIVE' : 'DISABLED'}
        </span>
      ),
    },
    {
      key: 'lastLoginAt',
      label: 'Last Sign-In',
      render: (val, row) => <span className="text-xs text-zinc-500">{formatDate(val || row.updatedAt)}</span>,
    },
    {
      key: 'actions',
      label: 'Control',
      render: (_, row) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setResetTarget(row);
              setResetPwd('');
            }}
            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-zinc-100 hover:bg-black hover:text-white text-black transition-colors cursor-pointer inline-flex items-center gap-1"
            title="Reset Password"
          >
            <KeyRound size={11} /> Reset
          </button>
          <button
            onClick={async () => {
              try {
                const nextActive = row.isActive === false;
                await adminService.updateUser(row._id, { isActive: nextActive });
                toast.success(`${row.email} ${nextActive ? 'activated' : 'disabled'}`);
                fetchAdminData();
              } catch (err) {
                toast.error(err.response?.data?.message || 'Failed to update account status');
              }
            }}
            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-zinc-100 hover:bg-black hover:text-white text-black transition-colors cursor-pointer inline-flex items-center gap-1"
          >
            <Power size={11} /> {row.isActive !== false ? 'Disable' : 'Enable'}
          </button>
        </div>
      ),
    },
  ];

  const auditColumns = [
    {
      key: 'createdAt',
      label: 'Timestamp',
      render: (val) => <span className="font-mono text-2xs text-zinc-500">{formatDate(val)}</span>,
    },
    {
      key: 'actor',
      label: 'Admin Actor',
      render: (val) => (
        <span className="font-bold text-black text-xs">
          {val?.email || `${val?.firstName || 'Admin'} ${val?.lastName || ''}`}
        </span>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      render: (val) => (
        <span className="px-2 py-0.5 rounded bg-zinc-100 text-black border border-zinc-200 font-mono text-2xs font-bold">
          {val}
        </span>
      ),
    },
    {
      key: 'module',
      label: 'Module / Entity',
      render: (val, row) => (
        <span className="text-xs text-zinc-700 font-semibold">
          {val} · {row.entityType || 'Record'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6 w-full max-w-full overflow-hidden">
      {/* Editorial Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E9EC] shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#1E1E1E] text-white mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
            SINGLE ADMIN CONTROL MODEL (CWB v3.2)
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight">
            Admin & Team Settings
          </h1>
          <p className="text-xs text-[#71717A] mt-1">
            Add admin accounts, reset passwords, view logged-in devices, and check system health.
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          className="p-2.5 rounded-full bg-[#F2F3F5] hover:bg-[#E8E9EC] text-[#18181B] border border-[#E8E9EC] self-start lg:self-center cursor-pointer transition-colors"
          title="Refresh Administration Data"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Simple How It Works Bar */}
      <div className="bg-white rounded-2xl border border-[#E8E9EC] px-4 py-3 flex flex-wrap items-center gap-2 text-xs text-[#71717A] font-medium">
        <span className="px-2.5 py-0.5 rounded-full bg-[#1E1E1E] text-white font-bold text-[10px]">FLOW</span>
        <span>1. Add or disable Admin users</span>
        <span className="text-[#E8E9EC]">→</span>
        <span>2. Click "Reset" to change any password</span>
        <span className="text-[#E8E9EC]">→</span>
        <span>3. Review activity history & active sessions</span>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-2 shadow-xs flex flex-wrap gap-1">
        {[
          { id: 'profile', label: 'Admin Accounts', icon: Users },
          { id: 'settings', label: `System Settings (${settings.length})`, icon: Settings },
          { id: 'sessions', label: `Active Sessions (${sessions.length})`, icon: Monitor },
          { id: 'audit', label: `Audit Trail (${auditLogs.length})`, icon: History },
          { id: 'health', label: 'System Health', icon: Activity },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === t.id ? 'bg-black text-white font-black' : 'text-zinc-600 hover:text-black'
              }`}
            >
              <Icon size={13} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Admin Profile & Accounts */}
      {activeTab === 'profile' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center font-black text-lg">
                <Shield size={20} />
              </div>
              <div>
                <h3 className="font-display font-black text-base text-black">
                  {currentUser?.firstName || 'Super'} {currentUser?.lastName || 'Admin'}
                </h3>
                <p className="text-xs text-zinc-500">
                  {currentUser?.email || 'admin@kgmsenergy.com'} · Role: <strong className="text-black">ADMIN</strong>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                Full Access Across All 10 Modules
              </span>
              {currentUser?._id && (
                <>
                  <button
                    onClick={() => {
                      setProfileFirstName(currentUser.firstName || '');
                      setProfileLastName(currentUser.lastName || '');
                      setProfileMobile(currentUser.mobile || '');
                      setIsEditProfileOpen(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-zinc-100 hover:bg-black hover:text-white text-black text-xs font-bold transition-all cursor-pointer"
                  >
                    Edit My Profile
                  </button>
                  <button
                    onClick={() => {
                      setResetTarget(currentUser);
                      setResetPwd('');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-zinc-100 hover:bg-black hover:text-white text-black text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1"
                  >
                    <KeyRound size={13} /> Change Password
                  </button>
                </>
              )}
              <button
                onClick={() => setIsCreateUserOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs font-extrabold transition-all cursor-pointer"
              >
                <UserPlus size={14} /> New Admin Account
              </button>
            </div>
          </div>

          <DataTable
            columns={userColumns}
            data={filteredUsers}
            loading={loading}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search admin accounts..."
            emptyTitle="No admin accounts found"
            emptyDescription="Ensure MongoDB database is seeded with the initial Admin account."
          />
        </div>
      )}

      {/* Tab 2: System Settings */}
      {activeTab === 'settings' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase text-zinc-400 block">
                Business Editions
              </span>
              <p className="font-display font-black text-sm text-black mt-1">
                Cummins DG · Honda Portable · Solar Plants
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Multi-division scope active across ERP modules
              </p>
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase text-zinc-400 block">
                Master Data: Roles
              </span>
              <p className="font-display font-black text-sm text-black mt-1">
                {roles.length} Configured Role{roles.length === 1 ? '' : 's'}
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                {roles.map((r) => r.name || r.code).join(', ') || 'ADMIN'}
              </p>
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase text-zinc-400 block">
                Master Data: Departments
              </span>
              <p className="font-display font-black text-sm text-black mt-1">
                {departments.length} Active Department{departments.length === 1 ? '' : 's'}
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                {departments.map((d) => d.name || d.code).join(', ') || 'Sales, Service, Inventory, Finance'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {settings.map((s) => (
              <div
                key={s._id || s.key}
                onClick={() => handleToggleSetting(s)}
                className="bg-white rounded-2xl p-5 border border-zinc-200 hover:border-black shadow-xs transition-all cursor-pointer flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-black text-black">{s.key}</span>
                    <span className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-600 text-[10px] font-bold uppercase">
                      {s.group || 'SYSTEM'}
                    </span>
                    {s.isEditable === false ? (
                      <span className="px-2 py-0.5 rounded bg-zinc-200 text-zinc-700 text-[10px] font-bold">
                        LOCKED
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 text-[10px] font-bold">
                        {typeof s.value === 'boolean' ? 'TOGGLE' : 'EDIT'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-zinc-800">{s.label}</p>
                  {s.description && <p className="text-[11px] text-zinc-500 mt-0.5">{s.description}</p>}
                </div>
                <span className="font-mono text-xs font-bold text-black bg-zinc-50 px-2.5 py-1 rounded border border-zinc-200 shrink-0 max-w-[160px] truncate">
                  {typeof s.value === 'object' ? JSON.stringify(s.value) : String(s.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Active Sessions */}
      {activeTab === 'sessions' && (
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs divide-y divide-zinc-100">
          {sessions.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">No active sessions found in database.</div>
          ) : (
            sessions.map((sess) => (
              <div key={sess._id} className="p-4 flex items-center justify-between gap-4 text-xs">
                <div>
                  <p className="font-bold text-black">
                    {sess.user?.email || 'Admin Session'} · <span className="font-mono text-zinc-500">{sess.ipAddress || 'localhost'}</span>
                    <span className="ml-2 text-[11px] font-normal text-zinc-500">
                      Signed in: {formatDate(sess.createdAt || sess.lastUsedAt || sess.updatedAt)}
                    </span>
                  </p>
                  <p className="text-[11px] text-zinc-400 truncate max-w-xl">{sess.userAgent || 'Browser Session'}</p>
                </div>
                <button
                  onClick={() => handleRevokeSession(sess._id)}
                  className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white border border-rose-200 font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Trash2 size={12} />
                  <span>Revoke</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 4: Audit Trail */}
      {activeTab === 'audit' && (
        <div className="space-y-3">
          <div className="bg-white rounded-2xl p-4 border border-zinc-200 flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              placeholder="Filter audit logs by actor, module, or action..."
              className="w-full sm:w-72 px-3 py-1.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-black focus:outline-none focus:border-black"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              {['ALL', 'CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'REVOKE'].map((act) => (
                <button
                  key={act}
                  onClick={() => setAuditActionFilter(act)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    auditActionFilter === act ? 'bg-black text-white' : 'bg-zinc-100 text-zinc-600'
                  }`}
                >
                  {act}
                </button>
              ))}
            </div>
          </div>
          <DataTable
            columns={auditColumns}
            data={auditLogs.filter((log) => {
              if (
                auditActionFilter !== 'ALL' &&
                !String(log.action || '').toUpperCase().includes(auditActionFilter)
              ) {
                return false;
              }
              if (!auditSearch.trim()) return true;
              const q = auditSearch.trim().toLowerCase();
              return (
                String(log.actor?.email || '').toLowerCase().includes(q) ||
                String(log.action || '').toLowerCase().includes(q) ||
                String(log.module || '').toLowerCase().includes(q) ||
                String(log.entityType || '').toLowerCase().includes(q)
              );
            })}
            loading={loading}
            emptyTitle="No audit events recorded yet"
            emptyDescription="All Admin mutations, approvals, and session revocations are logged here."
          />
        </div>
      )}

      {/* Tab 5: System Health */}
      {activeTab === 'health' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
              API & Database Status
            </span>
            <span className="font-display text-2xl font-black text-black flex items-center gap-2 mt-2">
              <CheckCircle2 size={20} className="text-emerald-600" />
              {health?.status || 'HEALTHY'}
            </span>
            <span className="text-2xs text-zinc-500 font-mono block mt-1">
              MongoDB: {health?.database || 'CONNECTED'}
            </span>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
              Server Uptime
            </span>
            <span className="font-display text-2xl font-black text-black block mt-2">
              {health ? `${health.uptimeSeconds}s` : 'Active'}
            </span>
            <span className="text-2xs text-zinc-500 font-mono block mt-1">
              Checked: {health?.checkedAt ? formatDate(health.checkedAt) : 'Just now'}
            </span>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
              Audit Events Logged
            </span>
            <span className="font-display text-2xl font-black text-black block mt-2">
              {health?.metrics?.auditEvents ?? auditLogs.length}
            </span>
            <span className="text-2xs text-zinc-500 font-mono block mt-1">
              Append-Only Compliance Store
            </span>
          </div>
        </div>
      )}

      {/* Create Admin User Modal */}
      <Modal
        isOpen={isCreateUserOpen}
        onClose={() => setIsCreateUserOpen(false)}
        title="Create Admin Account"
        subtitle="Provision a new ADMIN account under CWB v3.2 access policy"
        size="md"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const adminRole =
              roles.find((r) => r.isSuperAdmin || /super|admin/i.test(r.name)) || roles[0];
            if (!adminRole?._id) {
              toast.error('No admin role found in database');
              return;
            }
            setIsSubmitting(true);
            try {
              await adminService.createUser({
                firstName,
                lastName,
                email,
                password,
                mobile: mobile || undefined,
                role: adminRole._id,
                allowedEditions: ['HONDA', 'CUMMINS', 'SOLAR'],
              });
              toast.success('Admin account created');
              setIsCreateUserOpen(false);
              setFirstName('');
              setLastName('');
              setEmail('');
              setPassword('');
              setMobile('');
              fetchAdminData();
            } catch (err) {
              toast.error(err.response?.data?.message || 'Failed to create admin account');
            } finally {
              setIsSubmitting(false);
            }
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <Input label="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            <Input label="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
          </div>
          <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Password (min 8 chars)"
              type="password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Input label="Mobile" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="+91 98..." />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsCreateUserOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Create Admin
            </Button>
          </div>
        </form>
      </Modal>

      {/* Reset Admin Password Modal */}
      <Modal
        isOpen={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title="Reset Admin Password"
        subtitle={resetTarget?.email}
        size="sm"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!resetTarget?._id) return;
            setIsSubmitting(true);
            try {
              await adminService.resetUserPassword(resetTarget._id, resetPwd);
              toast.success(`Password reset for ${resetTarget.email}`);
              setResetTarget(null);
              fetchAdminData();
            } catch (err) {
              toast.error(err.response?.data?.message || 'Failed to reset password');
            } finally {
              setIsSubmitting(false);
            }
          }}
          className="space-y-4"
        >
          <Input
            label="New Password (min 8 chars)"
            type="password"
            minLength={8}
            value={resetPwd}
            onChange={(e) => setResetPwd(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setResetTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Update Password
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit My Profile Modal */}
      <Modal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        title="Edit My Profile"
        subtitle={currentUser?.email}
        size="sm"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!currentUser?._id) return;
            setIsSubmitting(true);
            try {
              await adminService.updateUser(currentUser._id, {
                firstName: profileFirstName,
                lastName: profileLastName,
                mobile: profileMobile,
              });
              toast.success('Profile details updated');
              setIsEditProfileOpen(false);
              fetchAdminData();
            } catch (err) {
              toast.error(err.response?.data?.message || 'Failed to update profile');
            } finally {
              setIsSubmitting(false);
            }
          }}
          className="space-y-4"
        >
          <Input
            label="First Name"
            value={profileFirstName}
            onChange={(e) => setProfileFirstName(e.target.value)}
            required
          />
          <Input
            label="Last Name"
            value={profileLastName}
            onChange={(e) => setProfileLastName(e.target.value)}
            required
          />
          <Input
            label="Mobile Number"
            value={profileMobile}
            onChange={(e) => setProfileMobile(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsEditProfileOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Save Profile
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Non-Boolean System Setting Modal */}
      <Modal
        isOpen={Boolean(editSettingTarget)}
        onClose={() => setEditSettingTarget(null)}
        title="Update System Setting"
        subtitle={editSettingTarget?.key}
        size="sm"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!editSettingTarget) return;
            setIsSubmitting(true);
            let parsedValue = editSettingValue;
            try {
              if (
                editSettingValue.trim().startsWith('{') ||
                editSettingValue.trim().startsWith('[') ||
                !Number.isNaN(Number(editSettingValue))
              ) {
                parsedValue = JSON.parse(editSettingValue);
              }
            } catch {
              parsedValue = editSettingValue;
            }
            try {
              await adminService.updateSetting(editSettingTarget.key, parsedValue);
              toast.success(`Updated ${editSettingTarget.key}`);
              setEditSettingTarget(null);
              fetchAdminData();
            } catch (err) {
              toast.error(err.response?.data?.message || 'Failed to update setting');
            } finally {
              setIsSubmitting(false);
            }
          }}
          className="space-y-4"
        >
          <Input
            label={editSettingTarget?.label || 'Setting Value'}
            value={editSettingValue}
            onChange={(e) => setEditSettingValue(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setEditSettingTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Save Setting
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdministrationModule;
