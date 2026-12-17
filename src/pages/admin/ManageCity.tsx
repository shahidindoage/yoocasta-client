import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getAdminCities, createCity, deleteCity, updateCity, getAllCountries } from '../../api/admin.api';
import { Plus, X, ArrowLeft } from 'lucide-react';

const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const pillClass = 'inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition-colors';

const ManageCity = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const filterCountryId = searchParams.get('countryId');
  const countryName = searchParams.get('countryName') || '';

  const [items, setItems] = useState<{ id: string; name: string; countryId: string | null; country: string }[]>([]);
  const [countries, setCountries] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [countryId, setCountryId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetch = async (p: number) => {
    setLoading(true);
    try {
      const [cityRes, countryRes] = await Promise.all([getAdminCities(p, 20, filterCountryId || undefined), getAllCountries()]);
      const d = cityRes.data.data;
      setItems(d.cities || []);
      setTotalPages(d.pagination.totalPages);
      setTotal(d.pagination.total);
      setCountries(countryRes.data.data || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetch(page); }, [page, filterCountryId]);

  const openAdd = () => {
    setEditId(null); setName(''); setCountryId(filterCountryId || ''); setError(''); setSuccess(''); setModalOpen(true);
  };

  const openEdit = (item: { id: string; name: string; countryId: string | null }) => {
    setEditId(item.id); setName(item.name); setCountryId(item.countryId || ''); setError(''); setSuccess(''); setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false); setEditId(null); setName(''); setCountryId(''); setError(''); setSuccess('');
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this city?')) return;
    try { await deleteCity(id); setItems((prev) => prev.filter((i) => i.id !== id)); setTotal((prev) => prev - 1); }
    catch { alert('Failed to delete'); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('City name is required'); return; }
    setError(''); setSuccess(''); setSubmitting(true);
    try {
      const payload = { name: name.trim(), countryId: countryId || null };
      if (editId) {
        const res = await updateCity(editId, payload);
        setItems((prev) => prev.map((i) => i.id === editId ? { ...res.data.data, country: countries.find((c) => c.id === countryId)?.name || '' } : i));
        setSuccess('City updated successfully');
      } else {
        const res = await createCity(payload);
        setItems((prev) => [...prev, { ...res.data.data, country: countries.find((c) => c.id === countryId)?.name || '' }]);
        setTotal((prev) => prev + 1);
        setSuccess('City added successfully');
      }
      setName(''); setCountryId(''); setEditId(null);
      setTimeout(() => closeModal(), 800);
    } catch (err: any) { setError(err.response?.data?.message || 'Failed to save'); }
    finally { setSubmitting(false); }
  };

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
            <span className="text-[13px] font-bold text-[#4A5588]">Admin / Master data</span>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px]">Cities</h1>
            <div className="mt-1.5 text-[15px] text-[#4A5588]">
              {filterCountryId ? `${total} cities in ${countryName || 'country'}` : `${total} total cities`}
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {filterCountryId && (
              <button
                onClick={() => navigate('/admin/country')}
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#0B1E6B] bg-white px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
              >
                <ArrowLeft className="h-4 w-4" /> Countries
              </button>
            )}
            <button
              onClick={openAdd}
              className="inline-flex items-center gap-2 rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95"
            >
              <Plus className="h-4 w-4" /> Add city
            </button>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          {success && !modalOpen && (
            <div className="mb-5 rounded-2xl border-2 border-[#0B1E6B] bg-white px-5 py-3 text-sm font-bold text-[#0B1E6B]">{success}</div>
          )}

          <div className="overflow-x-auto rounded-[24px] border-2 border-[#0B1E6B]">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="bg-[#0B1E6B] text-white">
                  {['Sl no', 'City', 'Country', 'Action'].map((h) => (
                    <th key={h} className="px-4 py-3.5 text-xs font-extrabold uppercase tracking-[1px]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr className="border-t border-[#0B1E6B]/15">
                    <td colSpan={4} className="px-4 py-14 text-center text-sm font-bold text-[#4A5588]">Loading...</td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr className="border-t border-[#0B1E6B]/15">
                    <td colSpan={4} className="px-4 py-14 text-center text-sm font-bold text-[#4A5588]">No cities found</td>
                  </tr>
                ) : items.map((item, idx) => (
                  <tr key={item.id} className={`border-t border-[#0B1E6B]/15 ${idx % 2 ? 'bg-[#FFEAF4]/40' : 'bg-white'}`}>
                    <td className="px-4 py-3.5 text-sm text-[#4A5588]">{(page - 1) * 20 + idx + 1}</td>
                    <td className="px-4 py-3.5 text-sm font-extrabold">{item.name}</td>
                    <td className="px-4 py-3.5 text-sm text-[#4A5588]">{item.country || '—'}</td>
                    <td className="px-4 py-3.5 text-sm">
                      <span className="flex flex-wrap gap-1.5">
                        <button onClick={() => openEdit(item)} className={`${pillClass} border-[#0B1E6B] text-[#0B1E6B] hover:bg-[#FFEAF4]`}>Edit</button>
                        <button onClick={() => handleDelete(item.id)} className={`${pillClass} border-[#C71E7B] text-[#C71E7B] hover:bg-[#FFEAF4]`}>Delete</button>
                      </span>
                    </td>
                  </tr>
                ))}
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
                  ‹
                </button>
                {pageNumbers.map((p, idx) => p === '...' ? (
                  <span key={`e-${idx}`} className="flex h-[38px] min-w-[38px] items-center justify-center px-1 text-sm font-extrabold text-[#4A5588]">…</span>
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
                  ›
                </button>
              </span>
            </div>
          )}
        </div>
      </section>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[rgba(11,30,107,0.6)] p-4 pt-[100px]"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div className="w-full max-w-[480px] rounded-[32px] bg-white p-[30px] shadow-[0_30px_80px_rgba(0,0,0,0.4)]">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-grotesque text-[26px] font-extrabold leading-tight">
                {editId ? 'Edit city' : 'Add new city'}
              </h2>
              <button
                onClick={closeModal}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#0B1E6B] text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="mt-5 rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-4 py-3 text-sm font-bold text-[#C71E7B]">{error}</div>
            )}
            {success && (
              <div className="mt-5 rounded-2xl border-2 border-[#0B1E6B] bg-white px-4 py-3 text-sm font-bold">{success}</div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mt-[18px] space-y-3.5">
                <div>
                  <label className={labelClass}>Country</label>
                  <select
                    value={countryId}
                    onChange={(e) => setCountryId(e.target.value)}
                    className={`${fieldClass} cursor-pointer`}
                  >
                    <option value="">Select country...</option>
                    {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>City name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={fieldClass}
                    placeholder="Enter city name"
                    autoFocus
                  />
                </div>
              </div>
              <div className="mt-[22px] flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeModal}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#0B1E6B] bg-white px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95 disabled:pointer-events-none disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : (editId ? 'Update city' : 'Add city')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCity;