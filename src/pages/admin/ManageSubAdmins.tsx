import { useState, useEffect } from 'react';
import { getSubAdmins, createSubAdmin, updateSubAdminPassword, updateSubAdminPermissions, deleteSubAdmin } from '../../api/admin.api';
import { Plus, X, KeyRound, ShieldCheck, Trash2, Eye, ChevronLeft, ChevronRight } from 'lucide-react';

const MAIN_PERMISSION_OPTIONS = [
  { key: 'talents', label: 'Manage Talents' },
  { key: 'companies', label: 'Manage Companies' },
  { key: 'jobs', label: 'Manage Jobs' },
  { key: 'contracts', label: 'Manage Contracts' },
  { key: 'country', label: 'Manage Country' },
  { key: 'city', label: 'Manage City' },
  { key: 'language', label: 'Manage Language' },
  { key: 'nationality', label: 'Manage Nationality' },
  { key: 'ethnicity', label: 'Manage Ethnicity' },
  { key: 'work', label: 'Manage Work' },
  { key: 'category', label: 'Manage Category' },
];

const TOOL_PERMISSION_OPTIONS = [
  { key: 'templates', label: 'Manage Templates' },
  { key: 'cms', label: 'CMS' },
  { key: 'report', label: 'Report' },
];

interface SubAdmin {
  id: string;
  email: string;
  name: string;
  role: string;
  permissions: string[];
  createdAt: string;
}

const PAGE_SIZE = 10;

const inputClass =
  'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const modalOverlay = 'fixed inset-0 z-50 flex items-center justify-center bg-[rgba(6,18,74,0.8)] p-5';
const modalCard =
  'max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-[32px] border-2 border-[#0B1E6B] bg-white p-6 shadow-2xl sm:p-[30px]';
const modalEyebrow = 'text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]';
const modalTitle = 'mt-1 font-grotesque text-[26px] font-extrabold leading-[1.15] text-[#0B1E6B] [overflow-wrap:anywhere]';
const closeBtn =
  'flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]';
const pinkPill =
  'cursor-pointer rounded-full bg-[#FF4FA3] px-7 py-3 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95 disabled:pointer-events-none disabled:opacity-50';
const cancelBtn = 'cursor-pointer px-3 py-2 text-sm font-extrabold text-[#4A5588] transition-colors hover:text-[#0B1E6B]';
const errorBox = 'rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]';
const successBox = 'rounded-2xl border-2 border-[#0B1E6B] bg-white px-5 py-3 text-sm font-bold text-[#0B1E6B]';

const ManageSubAdmins = () => {
  const [admins, setAdmins] = useState<SubAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedPerms, setSelectedPerms] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [pwdAdmin, setPwdAdmin] = useState<SubAdmin | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [pwdSubmitting, setPwdSubmitting] = useState(false);

  const [permAdmin, setPermAdmin] = useState<SubAdmin | null>(null);
  const [permValues, setPermValues] = useState<string[]>([]);
  const [permSubmitting, setPermSubmitting] = useState(false);

  const [viewAdmin, setViewAdmin] = useState<SubAdmin | null>(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await getSubAdmins();
      setAdmins(res.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load sub admins');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const togglePerm = (list: string[], setList: (v: string[]) => void, key: string) => {
    if (list.includes(key)) setList(list.filter((k) => k !== key));
    else setList([...list, key]);
  };

  const permissionGrid = (checked: string[], toggle: (key: string) => void) => (
    <>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {MAIN_PERMISSION_OPTIONS.map((opt) => (
          <label key={opt.key} className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-bold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]">
            <input type="checkbox" checked={checked.includes(opt.key)}
              onChange={() => toggle(opt.key)}
              className="h-4 w-4 cursor-pointer accent-[#FF4FA3]" />
            {opt.label}
          </label>
        ))}
      </div>
      <div className="mt-3 border-t border-[#0B1E6B]/10 pt-3">
        <span className="mb-2 block text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">Tools</span>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {TOOL_PERMISSION_OPTIONS.map((opt) => (
            <label key={opt.key} className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-bold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]">
              <input type="checkbox" checked={checked.includes(opt.key)}
                onChange={() => toggle(opt.key)}
                className="h-4 w-4 cursor-pointer accent-[#FF4FA3]" />
              {opt.label}
            </label>
          ))}
        </div>
      </div>
    </>
  );

  const openCreate = () => {
    setName(''); setEmail(''); setPassword(''); setSelectedPerms([]);
    setError(''); setSuccess(''); setCreateOpen(true);
  };

  const closeCreate = () => {
    setCreateOpen(false); setName(''); setEmail(''); setPassword(''); setSelectedPerms([]);
    setError(''); setSuccess('');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Name is required'); return; }
    if (!email.trim()) { setError('Email is required'); return; }
    if (!password) { setError('Password is required'); return; }
    setError(''); setSuccess(''); setSubmitting(true);
    try {
      const res = await createSubAdmin({
        email: email.trim(),
        name: name.trim(),
        password,
        permissions: selectedPerms,
      });
      setAdmins((prev) => [...prev, res.data.data]);
      setSuccess('Sub admin created successfully');
      setTimeout(() => closeCreate(), 800);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create sub admin');
    } finally { setSubmitting(false); }
  };

  const openPassword = (a: SubAdmin) => {
    setPwdAdmin(a); setNewPassword(''); setError(''); setSuccess(''); setPwdSubmitting(false);
  };

  const closePassword = () => {
    setPwdAdmin(null); setNewPassword(''); setError(''); setSuccess('');
  };

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword) { setError('New password is required'); return; }
    setError(''); setSuccess(''); setPwdSubmitting(true);
    try {
      await updateSubAdminPassword(pwdAdmin!.id, newPassword);
      setSuccess('Password updated successfully');
      setTimeout(() => closePassword(), 800);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update password');
    } finally { setPwdSubmitting(false); }
  };

  const openPermissions = (a: SubAdmin) => {
    setPermAdmin(a); setPermValues(a.permissions || []); setError(''); setSuccess('');
  };

  const closePermissions = () => {
    setPermAdmin(null); setPermValues([]); setError(''); setSuccess('');
  };

  const handlePermissions = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess(''); setPermSubmitting(true);
    try {
      const res = await updateSubAdminPermissions(permAdmin!.id, permValues);
      setAdmins((prev) => prev.map((a) => (a.id === permAdmin!.id ? { ...a, permissions: res.data.data.permissions } : a)));
      setSuccess('Permissions updated successfully');
      setTimeout(() => closePermissions(), 800);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update permissions');
    } finally { setPermSubmitting(false); }
  };

  const handleDelete = async (a: SubAdmin) => {
    if (!window.confirm(`Delete sub admin "${a.name}" (${a.email})? This cannot be undone.`)) return;
    setError(''); setSuccess('');
    try {
      await deleteSubAdmin(a.id);
      setAdmins((prev) => prev.filter((x) => x.id !== a.id));
      setSuccess('Sub admin deleted successfully');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete sub admin');
    }
  };

  const openView = (a: SubAdmin) => {
    setViewAdmin(a);
  };

  const closeView = () => {
    setViewAdmin(null);
  };

  const anyModalOpen = createOpen || !!pwdAdmin || !!permAdmin;

  const totalPages = Math.max(1, Math.ceil(admins.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedAdmins = admins.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const pageCircle =
    'flex h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-full text-[13px] font-extrabold transition-colors';
  const pageInactive = 'border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]';
  const pageDisabled = 'cursor-not-allowed border-2 border-[#0B1E6B]/25 text-[#4A5588]/60';

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero band */}
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div>
            <span className="text-[13px] font-bold text-[#4A5588]">Admin / People</span>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px] text-[#0B1E6B]">
              Sub Admins
            </h1>
            <div className="mt-1.5 text-[15px] text-[#4A5588]">{admins.length} total sub admins</div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95"
            >
              <Plus className="h-4 w-4" strokeWidth={2.6} /> Add Sub Admin
            </button>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          {error && !anyModalOpen && <div className={`${errorBox} mb-4`}>{error}</div>}
          {success && !anyModalOpen && <div className={`${successBox} mb-4`}>{success}</div>}

          {/* Table */}
          <div className="overflow-hidden overflow-x-auto rounded-[24px] border-2 border-[#0B1E6B] bg-white">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead>
                <tr className="bg-[#0B1E6B] text-white">
                  {['Sl No', 'Name', 'Email', 'Permissions', 'Created', 'Action'].map((h) => (
                    <th key={h} className={`whitespace-nowrap px-4 py-3.5 text-[12px] font-extrabold uppercase tracking-[1px] ${h === 'Action' ? 'text-center' : 'text-left'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-14">
                      <div className="flex flex-col items-center gap-4">
                        <div className="h-11 w-11 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
                        <span className="text-sm font-bold text-[#4A5588]">Loading sub admins...</span>
                      </div>
                    </td>
                  </tr>
                ) : admins.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-sm font-bold text-[#4A5588]">No sub admins found</td>
                  </tr>
                ) : (
                  pagedAdmins.map((a, idx) => (
                    <tr key={a.id} className={`border-t border-[#0B1E6B]/15 text-[#0B1E6B] ${idx % 2 === 1 ? 'bg-[#FFEAF4]/40' : ''}`}>
                      <td className="px-4 py-3.5 text-[#4A5588]">{(safePage - 1) * PAGE_SIZE + idx + 1}</td>
                      <td className="px-4 py-3.5 font-extrabold">{a.name}</td>
                      <td className="px-4 py-3.5 text-[#4A5588]">{a.email}</td>
                      <td className="px-4 py-3.5">
                        <button onClick={() => openView(a)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#FFEAF4] px-3.5 py-1.5 text-[12px] font-extrabold text-[#C71E7B] transition hover:brightness-95">
                          <Eye className="h-3.5 w-3.5" />
                          {a.permissions.length === 0 ? 'View (No access)' : `View (${a.permissions.length})`}
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[#4A5588]">
                        {new Date(a.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          <button onClick={() => openPermissions(a)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#0B1E6B] bg-white px-3.5 py-1.5 text-[12px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]">
                            <ShieldCheck className="h-3.5 w-3.5 text-[#C71E7B]" strokeWidth={2.4} /> Permissions
                          </button>
                          <button onClick={() => openPassword(a)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#0B1E6B] bg-white px-3.5 py-1.5 text-[12px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]">
                            <KeyRound className="h-3.5 w-3.5 text-[#C71E7B]" strokeWidth={2.4} /> Change Password
                          </button>
                          <button onClick={() => handleDelete(a)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#C71E7B] bg-white px-3.5 py-1.5 text-[12px] font-extrabold text-[#C71E7B] transition-colors hover:bg-[#FFEAF4]">
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={2.4} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-[#4A5588]">
              Showing {admins.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1} to {Math.min(admins.length, safePage * PAGE_SIZE)} of {admins.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous page"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => p - 1)}
                className={`${pageCircle} ${safePage <= 1 ? pageDisabled : pageInactive}`}
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={2.4} />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`${pageCircle} ${safePage === p ? 'bg-[#0B1E6B] text-white' : pageInactive}`}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                type="button"
                aria-label="Next page"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className={`${pageCircle} ${safePage >= totalPages ? pageDisabled : pageInactive}`}
              >
                <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Create Sub Admin Modal */}
      {createOpen && (
        <div className={modalOverlay} onClick={(e) => { if (e.target === e.currentTarget) closeCreate(); }}>
          <div role="dialog" aria-modal="true" aria-label="Add New Sub Admin" className={modalCard}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className={modalEyebrow}>Sub admin</div>
                <h3 className={modalTitle}>Add New Sub Admin</h3>
              </div>
              <button onClick={closeCreate} aria-label="Close" className={closeBtn}><X className="h-5 w-5" /></button>
            </div>

            {error && <div className={`${errorBox} mt-4`}>{error}</div>}
            {success && <div className={`${successBox} mt-4`}>{success}</div>}

            <form onSubmit={handleCreate} className="mt-5 space-y-5">
              <div>
                <label htmlFor="sa-name" className={labelClass}>Name *</label>
                <input id="sa-name" type="text" value={name} onChange={(e) => setName(e.target.value)}
                  className={inputClass} placeholder="Enter sub admin name" autoFocus />
              </div>
              <div>
                <label htmlFor="sa-email" className={labelClass}>Email *</label>
                <input id="sa-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className={inputClass} placeholder="subadmin@yoocasta.com" />
              </div>
              <div>
                <label htmlFor="sa-password" className={labelClass}>Password *</label>
                <input id="sa-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  className={inputClass} placeholder="••••••••" />
              </div>
              <div>
                <span className={labelClass}>Permissions</span>
                {permissionGrid(selectedPerms, (key) => togglePerm(selectedPerms, setSelectedPerms, key))}
              </div>
              <div className="flex items-center justify-end gap-3">
                <button type="button" onClick={closeCreate} className={cancelBtn}>Cancel</button>
                <button type="submit" disabled={submitting} className={pinkPill}>
                  {submitting ? 'Saving...' : 'Create Sub Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {pwdAdmin && (
        <div className={modalOverlay} onClick={(e) => { if (e.target === e.currentTarget) closePassword(); }}>
          <div role="dialog" aria-modal="true" aria-label="Change Password" className={modalCard}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className={modalEyebrow}>Security</div>
                <h3 className={modalTitle}>Change Password</h3>
              </div>
              <button onClick={closePassword} aria-label="Close" className={closeBtn}><X className="h-5 w-5" /></button>
            </div>
            <p className="mt-3 text-[15px] leading-[1.6] text-[#4A5588]">
              Sub Admin: <span className="font-extrabold text-[#0B1E6B]">{pwdAdmin.name}</span> ({pwdAdmin.email})
            </p>

            {error && <div className={`${errorBox} mt-4`}>{error}</div>}
            {success && <div className={`${successBox} mt-4`}>{success}</div>}

            <form onSubmit={handlePassword} className="mt-5 space-y-5">
              <div>
                <label htmlFor="sa-new-password" className={labelClass}>New Password *</label>
                <input id="sa-new-password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                  className={inputClass} placeholder="••••••••" autoFocus />
              </div>
              <div className="flex items-center justify-end gap-3">
                <button type="button" onClick={closePassword} className={cancelBtn}>Cancel</button>
                <button type="submit" disabled={pwdSubmitting} className={pinkPill}>
                  {pwdSubmitting ? 'Saving...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Permissions Modal */}
      {permAdmin && (
        <div className={modalOverlay} onClick={(e) => { if (e.target === e.currentTarget) closePermissions(); }}>
          <div role="dialog" aria-modal="true" aria-label="Edit Permissions" className={modalCard}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className={modalEyebrow}>Access</div>
                <h3 className={modalTitle}>Edit Permissions</h3>
              </div>
              <button onClick={closePermissions} aria-label="Close" className={closeBtn}><X className="h-5 w-5" /></button>
            </div>
            <p className="mt-3 text-[15px] leading-[1.6] text-[#4A5588]">
              Sub Admin: <span className="font-extrabold text-[#0B1E6B]">{permAdmin.name}</span> ({permAdmin.email})
            </p>

            {error && <div className={`${errorBox} mt-4`}>{error}</div>}
            {success && <div className={`${successBox} mt-4`}>{success}</div>}

            <form onSubmit={handlePermissions} className="mt-5 space-y-5">
              <div>
                <span className={labelClass}>Allowed Tabs</span>
                {permissionGrid(permValues, (key) => togglePerm(permValues, setPermValues, key))}
              </div>
              <div className="flex items-center justify-end gap-3">
                <button type="button" onClick={closePermissions} className={cancelBtn}>Cancel</button>
                <button type="submit" disabled={permSubmitting} className={pinkPill}>
                  {permSubmitting ? 'Saving...' : 'Update Permissions'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Permissions Modal */}
      {viewAdmin && (
        <div className={modalOverlay} onClick={(e) => { if (e.target === e.currentTarget) closeView(); }}>
          <div role="dialog" aria-modal="true" aria-label="Sub Admin Permissions" className={modalCard}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className={modalEyebrow}>Access</div>
                <h3 className={modalTitle}>Sub Admin Permissions</h3>
              </div>
              <button onClick={closeView} aria-label="Close" className={closeBtn}><X className="h-5 w-5" /></button>
            </div>
            <p className="mt-3 text-[15px] leading-[1.6] text-[#4A5588]">
              Sub Admin: <span className="font-extrabold text-[#0B1E6B]">{viewAdmin.name}</span> ({viewAdmin.email})
            </p>

            {viewAdmin.permissions.length === 0 ? (
              <div className="mt-4 rounded-2xl bg-[#FFEAF4] px-4 py-4 text-center text-sm font-bold text-[#4A5588]">
                No access granted
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {viewAdmin.permissions.map((p) => {
                  const opt = [...MAIN_PERMISSION_OPTIONS, ...TOOL_PERMISSION_OPTIONS].find((o) => o.key === p);
                  return (
                    <div key={p} className="flex items-center gap-2.5 rounded-2xl bg-[#FFEAF4] px-4 py-2.5 text-sm font-extrabold text-[#0B1E6B]">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C71E7B]" />
                      {opt?.label || p}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button type="button" onClick={closeView} className={pinkPill}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageSubAdmins;
