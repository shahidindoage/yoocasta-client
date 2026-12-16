import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getAdminJobApplications, updateAdminApplicationStatus } from '../../api/admin.api';
import { ArrowLeft, Briefcase, Search } from 'lucide-react';

const STATUS_STYLES: Record<string, string> = {
  APPLIED: 'border-[#FF4FA3] bg-[#FFEAF4] text-[#C71E7B]',
  UNDER_REVIEW: 'border-[#0B1E6B] bg-white text-[#0B1E6B]',
  SHORTLISTED: 'border-[#0B1E6B] bg-[#FF4FA3] text-[#0B1E6B]',
  SELECTED: 'border-[#0B1E6B] bg-[#0B1E6B] text-white',
  REJECTED: 'border-[#5B6285] bg-[#E7E8EF] text-[#5B6285]',
};

const STATUS_OPTIONS = ['APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'SELECTED', 'REJECTED'];

const AdminJobApplications = () => {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  const fetchData = () => {
    if (!id) return;
    setLoading(true);
    getAdminJobApplications(id)
      .then(res => setData(res.data.data))
      .catch(err => setError(err?.response?.data?.message || 'Failed to load applications'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleStatusChange = async (applicationId: string, status: string) => {
    setUpdatingId(applicationId);
    setMsg('');
    try {
      const res = await updateAdminApplicationStatus(applicationId, status);
      setData((prev: any) => ({
        ...prev,
        applications: prev.applications.map((a: any) =>
          a.id === applicationId ? { ...a, status: res.data.data.status } : a
        ),
      }));
      setMsg('Status updated');
    } catch {
      setMsg('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = (data?.applications || []).filter((a: any) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (a.talent?.firstName || '').toLowerCase().includes(q) ||
      (a.talent?.lastName || '').toLowerCase().includes(q) ||
      (a.talent?.email || '').toLowerCase().includes(q) ||
      (a.roleTitle || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero band */}
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div className="min-w-0">
            <Link
              to="/admin/jobs"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#C71E7B] transition-opacity hover:opacity-70"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2.4} />
              Back to jobs
            </Link>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px] text-[#0B1E6B] [overflow-wrap:anywhere]">
              Applications
            </h1>
            <div className="mt-1.5 text-[15px] text-[#4A5588]">
              {data?.jobTitle || 'Job applications'} · {data?.total ?? 0} talent{data?.total !== 1 ? 's' : ''} applied
            </div>
          </div>
          {msg && (
            <span
              className={`rounded-full border-2 px-4 py-2 text-[13px] font-extrabold ${
                msg === 'Status updated'
                  ? 'border-[#0B1E6B] bg-[#FF4FA3] text-[#0B1E6B]'
                  : 'border-[#C71E7B] bg-[#FFEAF4] text-[#C71E7B]'
              }`}
            >
              {msg}
            </span>
          )}
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
              <span className="mt-5 text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading applications</span>
            </div>
          ) : error ? (
            <div className="rounded-[24px] border-2 border-[#FF4FA3] bg-[#FFEAF4] px-6 py-10 text-center">
              <p className="m-0 text-sm font-bold text-[#C71E7B]">{error}</p>
            </div>
          ) : data?.applications?.length === 0 ? (
            <div className="rounded-[24px] bg-[#FFEAF4] px-6 py-12 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FF4FA3]">
                <Briefcase className="h-7 w-7 text-[#0B1E6B]" strokeWidth={2.2} />
              </span>
              <p className="m-0 mt-5 font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">No applications yet for this job</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-[24px] border-2 border-[#0B1E6B] bg-white">
              <div className="flex items-center gap-3 border-b-2 border-[#0B1E6B] bg-white px-5 py-3.5">
                <Search className="h-4 w-4 shrink-0 text-[#0B1E6B]" strokeWidth={2.2} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search by talent, email or role..."
                  aria-label="Search applications"
                  className="min-w-0 flex-1 bg-transparent text-sm text-[#0B1E6B] outline-none placeholder:text-[#4A5588]/60"
                />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-[#0B1E6B] text-white">
                      <th className="px-4 py-3.5 text-[12px] font-extrabold uppercase tracking-[1px]">#</th>
                      <th className="px-4 py-3.5 text-[12px] font-extrabold uppercase tracking-[1px]">Talent</th>
                      <th className="px-4 py-3.5 text-[12px] font-extrabold uppercase tracking-[1px]">Email</th>
                      <th className="px-4 py-3.5 text-[12px] font-extrabold uppercase tracking-[1px]">Role Applied</th>
                      <th className="px-4 py-3.5 text-[12px] font-extrabold uppercase tracking-[1px]">Applied On</th>
                      <th className="px-4 py-3.5 text-center text-[12px] font-extrabold uppercase tracking-[1px]">Status</th>
                      <th className="px-4 py-3.5 text-center text-[12px] font-extrabold uppercase tracking-[1px]">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((a: any, idx: number) => (
                      <tr key={a.id} className={`border-t border-[#0B1E6B]/15 text-[#0B1E6B] ${idx % 2 === 1 ? 'bg-[#FFEAF4]/40' : ''}`}>
                        <td className="px-4 py-3.5 text-[#4A5588]">{idx + 1}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={a.talent?.image || 'https://via.placeholder.com/80x80?text=No+Photo'}
                              alt={a.talent?.firstName}
                              className="h-9 w-9 rounded-xl border-2 border-[#0B1E6B] bg-[#FFEAF4] object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <div className="min-w-0">
                              <p className="m-0 text-sm font-extrabold text-[#0B1E6B]">
                                {a.talent?.firstName} {a.talent?.lastName || ''}
                              </p>
                              <p className="m-0 text-[11px] font-bold text-[#C71E7B]">@{a.talent?.username}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-[#4A5588]">{a.talent?.email}</td>
                        <td className="px-4 py-3.5 font-bold text-[#0B1E6B]">{a.roleTitle}</td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[#4A5588]">
                          {new Date(a.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <select
                            value={a.status}
                            disabled={updatingId === a.id}
                            onChange={(e) => handleStatusChange(a.id, e.target.value)}
                            aria-label={`Status for ${a.talent?.firstName || 'talent'}`}
                            className={`cursor-pointer rounded-full border-2 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.5px] outline-none transition-opacity disabled:opacity-50 ${STATUS_STYLES[a.status] || STATUS_STYLES.APPLIED}`}
                          >
                            {STATUS_OPTIONS.map(s => (
                              <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <Link
                            to={`/talent/${a.talent?.username}`}
                            className="inline-block rounded-full border-2 border-[#0B1E6B] bg-white px-3.5 py-1.5 text-[12px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                          >
                            View profile
                          </Link>
                        </td>
                      </tr>
                    ))}
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-4 py-12 text-center text-sm font-bold text-[#4A5588]">
                          No applications match your search
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default AdminJobApplications;
