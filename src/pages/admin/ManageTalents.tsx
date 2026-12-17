import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getTalents, updateTalentStatus, loginAsTalent } from '../../api/admin.api';
import { Search, ExternalLink, LogIn, Check, X, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

interface Talent {
  slNo: number;
  id: string;
  name: string;
  username: string;
  profileCompleted: boolean;
  userId: string;
  country: string;
  city: string;
  email: string;
  phone: string;
  whatsapp: string;
  subscriptionPlan: string;
  registeredDate: string;
  status: string;
}

const ManageTalents = () => {
  const [talents, setTalents] = useState<Talent[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('');
  const [search, setSearch] = useState<string>('');

  const [contactPopup, setContactPopup] = useState<Talent | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [pendingStatus, setPendingStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');
  const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [selectedTalentIds, setSelectedTalentIds] = useState<Set<string>>(new Set());
  const [zCardLoading, setZCardLoading] = useState(false);

  const searchTimeout = useRef<ReturnType<typeof setTimeout>>(null);

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      const fetchTalents = async () => {
        setLoading(true);
        try {
          const res = await getTalents(page, 20, filter || undefined, search || undefined);
          setTalents(res.data.data.talents);
          setTotalPages(res.data.data.pagination.totalPages);
          setTotal(res.data.data.pagination.total);
        } catch {
          // handle
        } finally {
          setLoading(false);
        }
      };
      fetchTalents();
    }, 400);
    return () => { if (searchTimeout.current) clearTimeout(searchTimeout.current); };
  }, [page, filter, search]);

  const handleLoginAsTalent = async (talentId: string) => {
    try {
      const win = window.open('', '_blank');
      const res = await loginAsTalent(talentId);
      const { user, accessToken, refreshToken } = res.data.data;
      const userStr = encodeURIComponent(JSON.stringify(user));
      const url = `/dashboard/talent#access_token=${accessToken}&refresh_token=${refreshToken}&user=${userStr}`;
      if (win) {
        win.location.href = url;
      } else {
        window.location.href = url;
      }
    } catch (err: any) {
      console.error('Login as talent failed:', err?.response?.data || err?.message || err);
    }
  };

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
      setOpenDropdownId(null);
      setDropdownPos(null);
    }
  }, []);

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [handleClickOutside]);

  const handleStatusClick = (t: Talent, e: React.MouseEvent<HTMLButtonElement>) => {
    if (openDropdownId === t.id) {
      setOpenDropdownId(null);
      setDropdownPos(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const dropdownWidth = 160;
    let left = rect.left;
    if (left + dropdownWidth > window.innerWidth) {
      left = window.innerWidth - dropdownWidth - 8;
    }
    setDropdownPos({ top: rect.bottom + 4, left });
    setOpenDropdownId(t.id);
    setPendingStatus(t.status === 'active' ? 'INACTIVE' : 'ACTIVE');
  };

  const handleBulkZedCard = async () => {
    const ids = Array.from(selectedTalentIds);
    if (ids.length === 0) return;
    setZCardLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const apiBase = import.meta.env.VITE_API_URL || '/api/v1';
      const res = await fetch(`${apiBase}/recruiter/z-card`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ talentIds: ids }),
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || `HTTP ${res.status}`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `zcard-${ids.length}-talents.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (err: any) {
      alert('ZedCard failed: ' + (err?.message || 'Unknown error'));
    } finally {
      setZCardLoading(false);
    }
  };

  const handleConfirmStatus = async (talentId: string) => {
    try {
      const res = await updateTalentStatus(talentId, pendingStatus);
      const { id, status: newStatus } = res.data.data;
      setTalents((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t)),
      );
      setOpenDropdownId(null);
      setDropdownPos(null);
    } catch {
      // handle
    }
  };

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
              Talents
            </h1>
            <div className="mt-1.5 text-[15px] text-[#4A5588]">{total.toLocaleString('en-US')} total talents</div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (selectedTalentIds.size === 0) {
                alert('Please select at least one talent to create a ZedCard.');
                return;
              }
              handleBulkZedCard();
            }}
            disabled={zCardLoading}
            className="cursor-pointer rounded-full border-2 border-[#0B1E6B] bg-transparent px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:bg-white disabled:pointer-events-none disabled:opacity-50"
          >
            {zCardLoading ? 'Generating...' : selectedTalentIds.size > 0 ? `Create ZedCard (${selectedTalentIds.size})` : 'Create ZedCard'}
          </button>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          {/* Toolbar */}
          <div className="mb-[18px] flex flex-wrap items-center gap-3">
            <div className="relative w-full max-w-[360px] flex-[1_1_240px]">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0B1E6B]" strokeWidth={2.2} />
              <input
                type="text"
                placeholder="Search talents..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full rounded-full border-2 border-[#0B1E6B] bg-white py-[9px] pl-11 pr-4 text-sm text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/70 focus:border-[#FF4FA3]"
              />
            </div>
            <div className="flex gap-2">
              {[
                { value: '', label: 'All' },
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => { setFilter(opt.value); setPage(1); }}
                  className={`cursor-pointer rounded-full px-4 py-2 text-[13px] font-extrabold transition-colors ${
                    filter === opt.value
                      ? 'bg-[#FF4FA3] text-[#0B1E6B]'
                      : 'border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-hidden overflow-x-auto rounded-[24px] border-2 border-[#0B1E6B] bg-white">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead>
                <tr className="bg-[#0B1E6B] text-white">
                  <th className="w-10 px-4 py-3.5 text-center">
                    <input
                      type="checkbox"
                      aria-label="Select all talents"
                      className="h-4 w-4 cursor-pointer accent-[#FF4FA3]"
                      checked={talents.length > 0 && selectedTalentIds.size === talents.length}
                      ref={(el) => {
                        if (el) el.indeterminate = selectedTalentIds.size > 0 && selectedTalentIds.size < talents.length;
                      }}
                      onChange={() => {
                        if (selectedTalentIds.size === talents.length) {
                          setSelectedTalentIds(new Set());
                        } else {
                          setSelectedTalentIds(new Set(talents.map((t) => t.id)));
                        }
                      }}
                    />
                  </th>
                  {['No', 'Name', 'User ID', 'Subscription', 'Registered', 'Actions', 'Status'].map(
                    (h) => (
                      <th key={h} className="px-4 py-3.5 text-left text-[12px] font-extrabold uppercase tracking-[1px]">
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-14">
                      <div className="flex flex-col items-center gap-4">
                        <div className="h-11 w-11 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
                        <span className="text-sm font-bold text-[#4A5588]">Loading talents...</span>
                      </div>
                    </td>
                  </tr>
                ) : talents.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-sm font-bold text-[#4A5588]">
                      No talents found
                    </td>
                  </tr>
                ) : (
                  talents.map((t, idx) => (
                    <tr key={t.id} className={`border-t border-[#0B1E6B]/15 text-[#0B1E6B] ${idx % 2 === 1 ? 'bg-[#FFEAF4]/40' : ''}`}>
                      <td className="px-4 py-3.5 text-center">
                        <input
                          type="checkbox"
                          aria-label={`Select ${t.name}`}
                          className="h-4 w-4 cursor-pointer accent-[#FF4FA3]"
                          checked={selectedTalentIds.has(t.id)}
                          onChange={() => {
                            setSelectedTalentIds((prev) => {
                              const next = new Set(prev);
                              if (next.has(t.id)) next.delete(t.id);
                              else next.add(t.id);
                              return next;
                            });
                          }}
                        />
                      </td>
                      <td className="px-4 py-3.5">{t.slNo}</td>
                      <td className="px-4 py-3.5">
                        <Link
                          to={`/talent/${t.username}`}
                          target="_blank"
                          className="inline-flex items-center gap-1.5 font-extrabold text-[#0B1E6B] transition-colors hover:text-[#C71E7B]"
                        >
                          {t.name}
                          <span
                            title={t.profileCompleted ? 'Profile Completed' : 'Profile Incomplete'}
                            className={t.profileCompleted ? 'text-[#C71E7B]' : 'text-[#5B6285]'}
                          >
                            {t.profileCompleted ? <Check className="h-4 w-4" strokeWidth={3} /> : <X className="h-4 w-4" strokeWidth={3} />}
                          </span>
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">{t.userId}</td>
                      <td className="px-4 py-3.5">
                        <Link
                          to={`/admin/talents/${t.id}/subscription`}
                          className="inline-flex items-center gap-1 rounded-full bg-[#FFEAF4] px-3.5 py-1.5 text-[12px] font-extrabold text-[#C71E7B] transition hover:brightness-95"
                        >
                          {t.subscriptionPlan}
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        {(() => { const d = new Date(t.registeredDate); return `${d.getDate()} ${d.toLocaleDateString('en-US', { month: 'short' })},${d.getFullYear()}`; })()}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setContactPopup(t)}
                            className="cursor-pointer rounded-full border-2 border-[#0B1E6B] bg-white px-3.5 py-1.5 text-[12px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                          >
                            Contact Details
                          </button>
                          <button
                            type="button"
                            onClick={() => handleLoginAsTalent(t.id)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#0B1E6B] bg-white px-3.5 py-1.5 text-[12px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                            title={`Login as ${t.name}`}
                          >
                            <LogIn className="h-3.5 w-3.5 text-[#C71E7B]" strokeWidth={2.4} />
                            Login
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={(e) => handleStatusClick(t, e)}
                          className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-extrabold transition-opacity hover:opacity-85 ${
                            t.status === 'active'
                              ? 'bg-[#0B1E6B] text-white'
                              : 'bg-[#E7E8EF] text-[#5B6285]'
                          }`}
                        >
                          {t.status}
                        </button>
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
              Showing {total === 0 ? 0 : (page - 1) * 20 + 1} to {Math.min(total, page * 20)} of {total.toLocaleString('en-US')}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous page"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className={`${pageCircle} ${page <= 1 ? pageDisabled : pageInactive}`}
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={2.4} />
              </button>

              {(() => {
                const pages: (number | string)[] = [];
                const tot = totalPages;
                const current = page;
                if (tot <= 7) {
                  for (let i = 1; i <= tot; i++) pages.push(i);
                } else {
                  let start = current - 2;
                  let end = current + 2;
                  if (start < 1) { end += (1 - start); start = 1; }
                  if (end > tot) { start -= (end - tot); end = tot; }
                  start = Math.max(1, start);
                  end = Math.min(tot, end);
                  if (start > 1) { pages.push(1); if (start > 2) pages.push('...'); }
                  for (let i = start; i <= end; i++) pages.push(i);
                  if (end < tot) { if (end < tot - 1) pages.push('...'); pages.push(tot); }
                }
                return pages.map((p, idx) =>
                  p === '...' ? (
                    <span key={`ellipsis-${idx}`} className={`${pageCircle} ${pageInactive} cursor-default`}>
                      …
                    </span>
                  ) : (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p as number)}
                      className={`${pageCircle} ${page === p ? 'bg-[#0B1E6B] text-white' : pageInactive}`}
                    >
                      {p}
                    </button>
                  ),
                );
              })()}

              <button
                type="button"
                aria-label="Next page"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className={`${pageCircle} ${page >= totalPages ? pageDisabled : pageInactive}`}
              >
                <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Status dropdown */}
      {dropdownPos && (
        <div
          ref={dropdownRef}
          style={{ position: 'fixed', top: dropdownPos.top, left: dropdownPos.left, zIndex: 9999 }}
          className="min-w-[160px] rounded-2xl border-2 border-[#0B1E6B] bg-white p-2 shadow-[0_18px_40px_rgba(11,30,107,0.25)]"
        >
          <div className="flex items-center gap-1.5">
            <select
              value={pendingStatus}
              onChange={(e) => setPendingStatus(e.target.value as 'ACTIVE' | 'INACTIVE')}
              className="flex-1 cursor-pointer rounded-full border-2 border-[#0B1E6B] bg-white px-3 py-2 text-xs font-extrabold text-[#0B1E6B] outline-none transition-colors focus:border-[#FF4FA3]"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
            <button
              type="button"
              aria-label="Confirm status change"
              onClick={() => handleConfirmStatus(openDropdownId!)}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FF4FA3] text-[#0B1E6B] transition hover:brightness-95"
            >
              <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
            </button>
          </div>
        </div>
      )}

      {/* Contact Details modal */}
      {contactPopup && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[rgba(11,30,107,0.6)] p-4 pt-[100px]"
          onClick={() => setContactPopup(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Contact Details"
            className="w-full max-w-[520px] rounded-[28px] bg-white p-7 shadow-[0_30px_80px_rgba(0,0,0,0.35)] sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="m-0 font-grotesque text-[26px] font-extrabold leading-tight text-[#0B1E6B]">Contact details</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setContactPopup(null)}
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
              >
                <X className="h-4 w-4" strokeWidth={2.4} />
              </button>
            </div>

            <div className="mt-5">
              {[
                { label: 'Country', value: contactPopup.country },
                { label: 'City', value: contactPopup.city },
                { label: 'Email', value: contactPopup.email },
                { label: 'Phone', value: contactPopup.phone },
                { label: 'WhatsApp', value: contactPopup.whatsapp },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-6 border-b border-[#0B1E6B]/15 py-4">
                  <span className="text-[15px] font-semibold text-[#4A5588]">{item.label}</span>
                  <span className="text-right text-[15px] font-extrabold text-[#0B1E6B] [overflow-wrap:anywhere]">{item.value || '—'}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setContactPopup(null)}
                className="rounded-full border-2 border-[#0B1E6B] bg-white px-6 py-2.5 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageTalents;
