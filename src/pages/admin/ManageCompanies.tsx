import { useState, useEffect, useRef, useCallback } from 'react';
import { getCompanies, updateCompanyVerify, updateCompanyStatus, loginAsRecruiter, toggleInternalCompany } from '../../api/admin.api';
import { Search, LogIn, Check, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface Company {
  slNo: number;
  id: string;
  name: string;
  companyName: string;
  profileCompleted: boolean;
  companyType: string | null;
  website: string | null;
  description: string | null;
  tradeLicense: string | null;
  tradeLicenseFile: string | null;
  isVerified: boolean;
  status: string;
  country: string;
  city: string;
  email: string;
  phone: string;
  registeredDate: string;
  isInternalCompany: boolean;
}

const ManageCompanies = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('');
  const [contactPopup, setContactPopup] = useState<Company | null>(null);

  const searchTimeout = useRef<ReturnType<typeof setTimeout>>(null);

  const [openVerifyId, setOpenVerifyId] = useState<string | null>(null);
  const [verifyDropdownPos, setVerifyDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const verifyDropdownRef = useRef<HTMLDivElement | null>(null);

  const [openStatusId, setOpenStatusId] = useState<string | null>(null);
  const [statusDropdownPos, setStatusDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const statusDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      const fetchCompanies = async () => {
        setLoading(true);
        try {
          const res = await getCompanies(page, 20, search || undefined, filter || undefined);
          setCompanies(res.data.data.companies);
          setTotalPages(res.data.data.pagination.totalPages);
          setTotal(res.data.data.pagination.total);
        } catch {
          // handle
        } finally {
          setLoading(false);
        }
      };
      fetchCompanies();
    }, 400);
    return () => { if (searchTimeout.current) clearTimeout(searchTimeout.current); };
  }, [page, search, filter]);

  const handleVerifyClick = (c: Company, e: React.MouseEvent<HTMLButtonElement>) => {
    if (openVerifyId === c.id) { setOpenVerifyId(null); setVerifyDropdownPos(null); return; }
    const rect = e.currentTarget.getBoundingClientRect();
    let left = rect.left;
    if (left + 160 > window.innerWidth) left = window.innerWidth - 168;
    setVerifyDropdownPos({ top: rect.bottom + 4, left });
    setOpenVerifyId(c.id);
  };

  const handleStatusClick = (c: Company, e: React.MouseEvent<HTMLButtonElement>) => {
    if (openStatusId === c.id) { setOpenStatusId(null); setStatusDropdownPos(null); return; }
    const rect = e.currentTarget.getBoundingClientRect();
    let left = rect.left;
    if (left + 160 > window.innerWidth) left = window.innerWidth - 168;
    setStatusDropdownPos({ top: rect.bottom + 4, left });
    setOpenStatusId(c.id);
  };

  const handleConfirmVerify = async (companyId: string, value: boolean) => {
    try {
      await updateCompanyVerify(companyId, value);
      setCompanies((prev) => prev.map((c) => (c.id === companyId ? { ...c, isVerified: value } : c)));
      setOpenVerifyId(null);
      setVerifyDropdownPos(null);
    } catch {
      // handle
    }
  };

  const handleConfirmStatus = async (companyId: string, value: 'ACTIVE' | 'INACTIVE') => {
    try {
      const res = await updateCompanyStatus(companyId, value);
      const { id, status: newStatus } = res.data.data;
      setCompanies((prev) => prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c)));
      setOpenStatusId(null);
      setStatusDropdownPos(null);
    } catch {
      // handle
    }
  };

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (verifyDropdownRef.current && !verifyDropdownRef.current.contains(e.target as Node)) {
      setOpenVerifyId(null);
      setVerifyDropdownPos(null);
    }
    if (statusDropdownRef.current && !statusDropdownRef.current.contains(e.target as Node)) {
      setOpenStatusId(null);
      setStatusDropdownPos(null);
    }
  }, []);

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [handleClickOutside]);

  const handleLoginAsRecruiter = async (recruiterId: string) => {
    try {
      const win = window.open('', '_blank');
      const res = await loginAsRecruiter(recruiterId);
      const { user, accessToken, refreshToken } = res.data.data;
      const userStr = encodeURIComponent(JSON.stringify(user));
      const url = `/dashboard/recruiter#access_token=${accessToken}&refresh_token=${refreshToken}&user=${userStr}`;
      if (win) {
        win.location.href = url;
      } else {
        window.location.href = url;
      }
    } catch (err: any) {
      console.error('Login as recruiter failed:', err?.response?.data || err?.message || err);
    }
  };

  const pageCircle =
    'flex h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-full text-[13px] font-extrabold transition-colors';
  const pageInactive = 'border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]';
  const pageDisabled = 'cursor-not-allowed border-2 border-[#0B1E6B]/25 text-[#4A5588]/60';
  const dropdownBtn = 'w-full cursor-pointer rounded-[10px] px-3 py-2 text-left text-xs font-extrabold transition-colors';

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero band */}
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div>
            <span className="text-[13px] font-bold text-[#4A5588]">Admin / People</span>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px] text-[#0B1E6B]">
              Companies
            </h1>
            <div className="mt-1.5 text-[15px] text-[#4A5588]">{total.toLocaleString('en-US')} total companies</div>
          </div>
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
                placeholder="Search companies..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full rounded-full border-2 border-[#0B1E6B] bg-white py-[9px] pl-11 pr-4 text-sm text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/70 focus:border-[#FF4FA3]"
              />
            </div>
            <div className="flex gap-2">
              {[
                { value: '', label: 'All' },
                { value: 'verified', label: 'Verified' },
                { value: 'notverified', label: 'Not Verified' },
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
                  {['No', 'Name', 'Company Name', 'Internal', 'Action', 'Status'].map((h) => (
                    <th
                      key={h}
                      className={`px-4 py-3.5 text-[12px] font-extrabold uppercase tracking-[1px] ${
                        h === 'Action' || h === 'Status' || h === 'Internal' ? 'text-center' : 'text-left'
                      }`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-14">
                      <div className="flex flex-col items-center gap-4">
                        <div className="h-11 w-11 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
                        <span className="text-sm font-bold text-[#4A5588]">Loading companies...</span>
                      </div>
                    </td>
                  </tr>
                ) : companies.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-sm font-bold text-[#4A5588]">
                      No companies found
                    </td>
                  </tr>
                ) : (
                  companies.map((c, idx) => (
                    <tr key={c.id} className={`border-t border-[#0B1E6B]/15 text-[#0B1E6B] ${idx % 2 === 1 ? 'bg-[#FFEAF4]/40' : ''}`}>
                      <td className="px-4 py-3.5 text-[#4A5588]">{c.slNo}</td>
                      <td className="px-4 py-3.5 font-extrabold">
                        <span className="flex items-center gap-2">
                          {c.name}
                          <span
                            title={c.profileCompleted ? 'Profile complete' : 'Profile incomplete'}
                            className={c.profileCompleted ? 'text-[#C71E7B]' : 'text-[#5B6285]'}
                          >
                            {c.profileCompleted ? <Check className="h-4 w-4" strokeWidth={3} /> : <X className="h-4 w-4" strokeWidth={3} />}
                          </span>
                        </span>
                      </td>
                      <td className="px-4 py-3.5">{c.companyName}</td>
                      <td className="px-4 py-3.5 text-center">
                        <button
                          onClick={async () => {
                            try {
                              const res = await toggleInternalCompany(c.id);
                              setCompanies((prev) => prev.map((x) => x.id === c.id ? { ...x, isInternalCompany: res.data.data.isInternalCompany } : x));
                            } catch {}
                          }}
                          className={`cursor-pointer rounded-full border-2 px-3.5 py-1.5 text-[12px] font-extrabold transition-colors ${
                            c.isInternalCompany
                              ? 'border-[#0B1E6B] bg-[#FF4FA3] text-[#0B1E6B]'
                              : 'border-[#0B1E6B] bg-white text-[#4A5588] hover:bg-[#FFEAF4]'
                          }`}
                        >
                          {c.isInternalCompany ? 'YES' : 'NO'}
                        </button>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          <button
                            onClick={() => setContactPopup(c)}
                            className="cursor-pointer rounded-full border-2 border-[#0B1E6B] bg-white px-3.5 py-1.5 text-[12px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                          >
                            Contact Details
                          </button>
                          <button
                            onClick={() => handleLoginAsRecruiter(c.id)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#0B1E6B] bg-white px-3.5 py-1.5 text-[12px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                            title={`Login as ${c.name}`}
                          >
                            <LogIn className="h-3.5 w-3.5 text-[#C71E7B]" strokeWidth={2.4} />
                            Login
                          </button>
                          <button
                            onClick={(e) => handleVerifyClick(c, e)}
                            className={`cursor-pointer rounded-full border-2 border-[#0B1E6B] px-3.5 py-1.5 text-[12px] font-extrabold transition-opacity hover:opacity-85 ${
                              c.isVerified ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'bg-white text-[#4A5588]'
                            }`}
                          >
                            {c.isVerified ? 'Verified' : 'Not Verified'}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <button
                          onClick={(e) => handleStatusClick(c, e)}
                          className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-extrabold capitalize transition-opacity hover:opacity-85 ${
                            c.status === 'active'
                              ? 'bg-[#0B1E6B] text-white'
                              : 'bg-[#E7E8EF] text-[#5B6285]'
                          }`}
                        >
                          {c.status}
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
            className="max-h-[86vh] w-full max-w-[520px] overflow-y-auto rounded-[28px] bg-white p-7 shadow-[0_30px_80px_rgba(0,0,0,0.35)] sm:p-8"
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
                { label: 'Company Type', value: contactPopup.companyType },
                { label: 'Website', value: contactPopup.website },
                { label: 'Description', value: contactPopup.description },
                { label: 'License No', value: contactPopup.tradeLicense },
                { label: 'License File', value: contactPopup.tradeLicenseFile, isLink: true },
              ].map((item: any) => (
                <div key={item.label} className="flex items-start justify-between gap-6 border-b border-[#0B1E6B]/15 py-4">
                  <span className="shrink-0 text-[15px] font-semibold text-[#4A5588]">{item.label}</span>
                  {item.isLink && item.value ? (
                    <a href={item.value} target="_blank" rel="noreferrer" className="break-all text-right text-[15px] font-extrabold text-[#C71E7B] underline underline-offset-4">
                      View License ↗
                    </a>
                  ) : (
                    <span className="text-right text-[15px] font-extrabold text-[#0B1E6B] [overflow-wrap:anywhere]">{item.value || '—'}</span>
                  )}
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

      {/* Verify dropdown */}
      {verifyDropdownPos && (
        <div
          ref={verifyDropdownRef}
          style={{ position: 'fixed', top: verifyDropdownPos.top, left: verifyDropdownPos.left, zIndex: 9999 }}
          className="min-w-[160px] rounded-2xl border-2 border-[#0B1E6B] bg-white p-2 shadow-[0_18px_40px_rgba(11,30,107,0.25)]"
        >
          <div className="flex flex-col gap-1">
            <button
              onClick={() => handleConfirmVerify(openVerifyId!, true)}
              className={`${dropdownBtn} text-[#0B1E6B] hover:bg-[#FFEAF4]`}
            >
              Verified
            </button>
            <button
              onClick={() => handleConfirmVerify(openVerifyId!, false)}
              className={`${dropdownBtn} text-[#C71E7B] hover:bg-[#FFEAF4]`}
            >
              Not Verified
            </button>
          </div>
        </div>
      )}

      {/* Status dropdown */}
      {statusDropdownPos && (
        <div
          ref={statusDropdownRef}
          style={{ position: 'fixed', top: statusDropdownPos.top, left: statusDropdownPos.left, zIndex: 9999 }}
          className="min-w-[160px] rounded-2xl border-2 border-[#0B1E6B] bg-white p-2 shadow-[0_18px_40px_rgba(11,30,107,0.25)]"
        >
          <div className="flex flex-col gap-1">
            <button
              onClick={() => handleConfirmStatus(openStatusId!, 'ACTIVE')}
              className={`${dropdownBtn} text-[#0B1E6B] hover:bg-[#FFEAF4]`}
            >
              Active
            </button>
            <button
              onClick={() => handleConfirmStatus(openStatusId!, 'INACTIVE')}
              className={`${dropdownBtn} text-[#5B6285] hover:bg-[#FFEAF4]`}
            >
              Inactive
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCompanies;
