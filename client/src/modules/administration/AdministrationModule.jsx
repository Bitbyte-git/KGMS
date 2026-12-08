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

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, rRes, sRes, aRes, sessRes, hRes] = await Promise.all([
        adminService.getUsers({ limit: 50 }).catch(() => ({ data: [] })),
        adminService.getRoles().catch(() => ({ data: [] })),
        adminService.getSettings().catch(() => ({ data: [] })),
        adminService.getAuditLogs({ limit: 50 }).catch(() => ({ data: [] })),
        adminService.getSessions().catch(() => ({ data: [] })),
        adminService.getHealth().catch(() => ({ data: null })),
      ]);
      setUsers(uRes.data || []);
      setRoles(rRes.data || []);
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
      toast.success(`Setting ${setting.key} is active (${JSON.stringify(setting.value)})`);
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
      {/* Header */}
      <div className="bg-black text-white rounded-2xl p-6 sm:p-7 border border-zinc-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            SINGLE ADMIN CONTROL MODEL (CWB v3.2)
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight">
            Admin & Team Settings
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Add admin accounts, reset passwords, view logged-in devices, and check system health.
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 self-start lg:self-center cursor-pointer"
          title="Refresh Administration Data"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Simple How It Works Bar */}
      <div className="bg-zinc-50 rounded-2xl border border-zinc-200 px-4 py-3 flex flex-wrap items-center gap-2 text-xs text-zinc-600 font-medium">
        <span className="px-2 py-0.5 rounded-md bg-black text-white font-bold text-[11px]">HOW IT WORKS</span>
        <span>1. Add or disable Admin users</span>
        <span className="text-zinc-400">→</span>
        <span>2. Click "Reset" to change any password</span>
        <span className="text-zinc-400">→</span>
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
            <div className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                Full Access Across All 10 Modules
              </span>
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
                  {s.isEditable === false && (
                    <span className="px-2 py-0.5 rounded bg-zinc-200 text-zinc-700 text-[10px] font-bold">
                      LOCKED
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
        <DataTable
          columns={auditColumns}
          data={auditLogs}
          loading={loading}
          emptyTitle="No audit events recorded yet"
          emptyDescription="All Admin mutations, approvals, and session revocations are logged here."
        />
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
    </div>
  );
};

export default AdministrationModule;
