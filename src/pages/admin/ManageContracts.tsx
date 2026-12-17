import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getContracts, deleteContract } from '../../api/contracts.api';
import { Search, Plus, Eye, Trash2 } from 'lucide-react';

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: 'bg-[#0B1E6B] text-white',
  EXPIRING_SOON: 'bg-[#FF4FA3] text-[#0B1E6B]',
  EXPIRED: 'bg-[#C71E7B] text-white',
  NOT_RENEWED: 'bg-[#E7E8EF] text-[#5B6285]',
};

const getBadge = (status: string, isExpiringSoon?: boolean): { label: string; style: string } => {
  if (status === 'ACTIVE') {
    return isExpiringSoon
      ? { label: 'Expiring Soon', style: STATUS_STYLES.EXPIRING_SOON }
      : { label: 'Active', style: STATUS_STYLES.ACTIVE };
  }
  return {
    label: status?.replace(/_/g, ' ') || status,
    style: STATUS_STYLES[status] || STATUS_STYLES.ACTIVE,
  };
};

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'EXPIRING_SOON', label: 'Expiring Soon' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'EXPIRED', label: 'Expired' },
  { value: 'NOT_RENEWED', label: 'Not Renewed' },
];

const pillClass = 'inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition-colors';

const ManageContracts = () => {
  const [contracts, setContracts] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [sort, setSort] = useState('expiry_asc');
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const searchTimeout = useRef<ReturnType<typeof setTimeout>>(null);

  const handleDelete = async (id: string, projectName?: string) => {
    if (!window.confirm(`Delete contract${projectName ? ` "${projectName}"` : ''}? This cannot be undone.`)) return;
    setDeletingId(id);
    setError('');
    try {
      await deleteContract(id);
      setContracts(prev => prev.filter(c => c.id !== id));
      setTotal(prev => Math.max(0, prev - 1));
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to delete contract');
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      setLoading(true);
      setError('');
      getContracts({
        page,
        limit: 20,
        search: search || undefined,
        status: filter || undefined,
        sort: sort || undefined,
      })
        .then(res => {
          setContracts(res.data.data.contracts);
          setTotalPages(res.data.data.totalPages);
          setTotal(res.data.data.total);
        })
        .catch(err => setError(err?.response?.data?.message || 'Failed to load contracts'))
        .finally(() => setLoading(false));
    }, 400);
    return () => { if (searchTimeout.current) clearTimeout(searchTimeout.current); };
  }, [page, search, filter, sort]);

  const pageNumbers = (() => {
    const pages: (number | string)[] = []; const t = totalPages, c = page;
    if (t <= 7) { for (let i = 1; i <= t; i++) pages.push(i); }
    else {
      let s = c - 2, e = c + 2;
      if (s < 1) { e += 1 - s; s = 1; }
      if (e > t) { s -= e - t; e = t; }
      s = Math.max(1, s); e = Math.min(t, e);
      if (s > 1) { pages.push(1); if (s > 2) pages.push('...'); }
      for (let i = s; i <= e; i++) pages.push(i);
      if (e < t) { if (e < t - 1) pages.push('...'); pages.push(t); }
    }
    return pages;
  })();

  return (
    <div className="-m-6 bg-white font-jakarta text-[#0B1E6B]">
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div>
            <span className="text-[13px] font-bold text-[#4A5588]">Admin / Jobs</span>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px]">Contracts</h1>
            <div className="mt-1.5 text-[15px] text-[#4A5588]">Contract tracking &middot; {total.toLocaleString('en-US')} total contracts</div>
          </div>
          <Link
            to="/admin/contracts/create"
            className="inline-flex items-center gap-2 rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95"
          >
            <Plus className="h-4 w-4" /> Create contract
          </Link>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          <div className="mb-[18px] flex flex-wrap items-center gap-3">
            <div className="relative w-full max-w-[360px] flex-[1_1_240px]">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0B1E6B]" strokeWidth={2.2} />
              <input
                type="text"
                placeholder="Search project or job..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full rounded-full border-2 border-[#0B1E6B] bg-white py-[9px] pl-11 pr-4 text-sm font-bold text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/60 focus:border-[#FF4FA3]"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {STATUS_FILTERS.map(f => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => { setFilter(f.value); setPage(1); }}
                  className={`rounded-full px-4 py-2 text-[13px] font-extrabold transition-colors ${
                    filter === f.value
                      ? 'bg-[#FF4FA3] text-[#0B1E6B]'
                      : 'border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="mb-5 rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">{error}</div>
          )}

          <div className="overflow-x-auto rounded-[24px] border-2 border-[#0B1E6B]">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="bg-[#0B1E6B] text-white">
                  {['No', 'Project', 'Job', 'Company', 'Start', 'Expiry', 'Talents', 'Status', 'Action'].map(h => (
                    <th key={h} className="whitespace-nowrap px-4 py-3.5 text-xs font-extrabold uppercase tracking-[1px]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr className="border-t border-[#0B1E6B]/15">
                    <td colSpan={9} className="px-4 py-14 text-center text-sm font-bold text-[#4A5588]">Loading...</td>
                  </tr>
                ) : contracts.length === 0 ? (
                  <tr className="border-t border-[#0B1E6B]/15">
                    <td colSpan={9} className="px-4 py-14 text-center text-sm font-bold text-[#4A5588]">No contracts found</td>
                  </tr>
                ) : contracts.map((c, idx) => {
                  const slNo = (page - 1) * 20 + idx + 1;
                  return (
                    <tr key={c.id} className={`border-t border-[#0B1E6B]/15 ${idx % 2 ? 'bg-[#FFEAF4]/40' : 'bg-white'}`}>
                      <td className="px-4 py-3.5 text-sm text-[#4A5588]">{slNo}</td>
                      <td className="px-4 py-3.5 text-sm font-extrabold">{c.projectName || '\u2014'}</td>
                      <td className="px-4 py-3.5 text-sm text-[#4A5588]">{c.jobTitle || '\u2014'}</td>
                      <td className="px-4 py-3.5 text-sm text-[#4A5588]">{c.company?.companyName || '\u2014'}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-sm text-[#4A5588]">
                        {new Date(c.contractStart).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-sm text-[#4A5588]">
                        {new Date(c.contractExpiry).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-[#4A5588]">{c.talents?.length || 0}</td>
                      <td className="px-4 py-3.5">
                        <span className={`inline-block rounded-full px-3.5 py-[5px] text-xs font-extrabold uppercase tracking-[0.5px] ${getBadge(c.status, c.isExpiringSoon).style}`}>
                          {getBadge(c.status, c.isExpiringSoon).label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="flex flex-wrap gap-1.5">
                          <Link to={`/admin/contracts/${c.id}`} className={`${pillClass} border-[#0B1E6B] bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]`}>
                            <Eye className="h-3.5 w-3.5" /> View
                          </Link>
                          <button
                            onClick={() => handleDelete(c.id, c.projectName)}
                            disabled={deletingId === c.id}
                            className={`${pillClass} border-[#C71E7B] bg-white text-[#C71E7B] hover:bg-[#FFEAF4] disabled:opacity-50`}
                          >
                            <Trash2 className="h-3.5 w-3.5" /> {deletingId === c.id ? 'Deleting...' : 'Delete'}
                          </button>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-[#4A5588]">
                Showing {(page - 1) * 20 + 1} to {Math.min(page * 20, total)} of {total}
              </span>
              <span className="flex flex-wrap items-center gap-1.5">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="flex h-[38px] w-[38px] items-center justify-center rounded-full border-2 border-[#0B1E6B] text-base font-extrabold transition-colors hover:bg-[#FFEAF4] disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Previous page"
                >
                  &lsaquo;
                </button>
                {pageNumbers.map((p, idx) => p === '...' ? (
                  <span key={`e-${idx}`} className="flex h-[38px] min-w-[38px] items-center justify-center px-1 text-sm font-extrabold text-[#4A5588]">&hellip;</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setPage(p as number)}
                    className={`flex h-[38px] min-w-[38px] items-center justify-center rounded-full text-[13px] font-extrabold transition-colors ${
                      page === p
                        ? 'border-2 border-[#0B1E6B] bg-[#0B1E6B] text-white'
                        : 'border-2 border-[#0B1E6B] text-[#0B1E6B] hover:bg-[#FFEAF4]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="flex h-[38px] w-[38px] items-center justify-center rounded-full border-2 border-[#0B1E6B] text-base font-extrabold transition-colors hover:bg-[#FFEAF4] disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Next page"
                >
                  &rsaquo;
                </button>
              </span>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default ManageContracts;
