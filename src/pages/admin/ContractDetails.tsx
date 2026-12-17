import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getContractDetails, renewContract, closeContract } from '../../api/contracts.api';
import { ArrowLeft, RefreshCw, XCircle, AlertTriangle } from 'lucide-react';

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

const ACTION_STYLES: Record<string, string> = {
  RENEWED: 'bg-[#FF4FA3] text-[#0B1E6B]',
  NOT_RENEWED: 'bg-[#E7E8EF] text-[#5B6285]',
};

const cardClass = 'rounded-[28px] bg-[#FFEAF4] p-6 sm:px-7 sm:py-[26px]';
const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';

const ContractDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<'renew' | 'close' | null>(null);
  const [renewForm, setRenewForm] = useState({ newExpiryDate: '', remarks: '', usageDurationDays: '', usageDurationLabel: '' });
  const [closeRemarks, setCloseRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  const fetchData = () => {
    if (!id) return;
    setLoading(true);
    setError('');
    getContractDetails(id)
      .then(res => setData(res.data.data))
      .catch(err => setError(err?.response?.data?.message || 'Failed to load contract'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [id]);

  const formatDurationLabel = (days: number) => {
    if (days < 1) return '';
    if (days < 30) return days === 1 ? '1 day' : `${days} days`;
    const months = days / 30;
    if (months < 12) {
      const wholeMonths = Math.floor(months);
      const remDays = days - wholeMonths * 30;
      const monthPart = `${wholeMonths} month${wholeMonths > 1 ? 's' : ''}`;
      return remDays > 0 ? `${monthPart} ${remDays} day${remDays > 1 ? 's' : ''}` : monthPart;
    }
    const years = days / 365;
    const wholeYears = Math.floor(years);
    const remMonths = Math.round((years - wholeYears) * 12);
    const yearPart = `${wholeYears} year${wholeYears > 1 ? 's' : ''}`;
    return remMonths > 0 ? `${yearPart} ${remMonths} month${remMonths > 1 ? 's' : ''}` : yearPart;
  };

  const handleRenewExpiryChange = (value: string) => {
    setRenewForm(prev => {
      const next = { ...prev, newExpiryDate: value };
      if (next.newExpiryDate && data?.contractStart) {
        const start = new Date(data.contractStart);
        const expiry = new Date(next.newExpiryDate);
        if (!isNaN(start.getTime()) && !isNaN(expiry.getTime()) && expiry > start) {
          const days = Math.round((expiry.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
          next.usageDurationDays = String(days);
          next.usageDurationLabel = formatDurationLabel(days);
        } else {
          next.usageDurationDays = '';
          next.usageDurationLabel = '';
        }
      } else {
        next.usageDurationDays = '';
        next.usageDurationLabel = '';
      }
      return next;
    });
  };

  const handleRenew = async () => {
    if (!renewForm.newExpiryDate) { setError('New expiry date is required'); return; }
    setSubmitting(true);
    setError('');
    try {
      await renewContract(id!, {
        newExpiryDate: renewForm.newExpiryDate,
        remarks: renewForm.remarks || undefined,
        usageDurationDays: renewForm.usageDurationDays ? Number(renewForm.usageDurationDays) : undefined,
        usageDurationLabel: renewForm.usageDurationLabel || undefined,
      });
      setModal(null);
      setRenewForm({ newExpiryDate: '', remarks: '', usageDurationDays: '', usageDurationLabel: '' });
      setMsg('Contract renewed successfully');
      fetchData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to renew contract');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = async () => {
    setSubmitting(true);
    setError('');
    try {
      await closeContract(id!, closeRemarks || undefined);
      setModal(null);
      setCloseRemarks('');
      setMsg('Contract marked as not renewed');
      fetchData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to close contract');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="-m-6 flex min-h-[320px] w-full items-center justify-center bg-white font-jakarta">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading contract</span>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="-m-6 flex min-h-[320px] w-full items-center justify-center bg-white px-5 font-jakarta">
        <div className="w-full max-w-md rounded-[24px] border-2 border-[#0B1E6B] bg-[#FFEAF4] px-6 py-10 text-center">
          <p className="m-0 text-sm font-bold text-[#0B1E6B]">{error}</p>
        </div>
      </div>
    );
  }

  const fmt = (d: string | null | undefined) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

  const badge = getBadge(data?.status, data?.isExpiringSoon);

  return (
    <div className="-m-6 bg-white font-jakarta text-[#0B1E6B]">
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div className="min-w-0">
            <Link to="/admin/contracts" className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#C71E7B] hover:underline">
              <ArrowLeft className="h-4 w-4" /> Back to contracts
            </Link>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px] [overflow-wrap:anywhere]">
              {data?.projectName || 'Contract'}
            </h1>
            <div className="mt-1.5 text-[15px] text-[#4A5588]">{data?.jobTitle || '—'} · {data?.company?.companyName || '—'}</div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className={`rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-[0.5px] ${badge.style}`}>{badge.label}</span>
            {data?.status !== 'NOT_RENEWED' && (
              <>
                <button
                  onClick={() => { setModal('renew'); setError(''); }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FF4FA3] px-5 py-2.5 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95"
                >
                  <RefreshCw className="h-4 w-4" /> Renew
                </button>
                <button
                  onClick={() => { setModal('close'); setError(''); }}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#C71E7B] bg-white px-5 py-2.5 text-sm font-extrabold text-[#C71E7B] hover:bg-[#FFEAF4]"
                >
                  <XCircle className="h-4 w-4" /> Not renew
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          {msg && <div className="mb-5 rounded-2xl border-2 border-[#0B1E6B] bg-white px-5 py-3 text-sm font-bold">{msg}</div>}
          {error && <div className="mb-5 rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">{error}</div>}

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
            <div className={cardClass}>
              <h2 className="mb-[18px] font-grotesque text-[22px] font-extrabold">Contract details</h2>
              <div className="space-y-2.5 text-sm">
                {[
                  ['Start date', fmt(data?.contractStart)],
                  ['Expiry date', fmt(data?.contractExpiry)],
                  ['Usage duration', data?.usageDurationDays ? `${data.usageDurationDays} days` : data?.usageDurationLabel || '—'],
                  ['Company', data?.company?.companyName || '—'],
                  ['Job', data?.jobTitle || '—'],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 rounded-[12px] bg-white px-4 py-3">
                    <span className="text-[#4A5588]">{label}</span>
                    <span className="text-right font-extrabold">{value}</span>
                  </div>
                ))}
                {data?.notes && (
                  <div className="rounded-[12px] bg-white px-4 py-3">
                    <p className="mb-1 text-xs font-extrabold uppercase tracking-[1px] text-[#C71E7B]">Notes</p>
                    <p className="text-[#4A5588]">{data.notes}</p>
                  </div>
                )}
                <p className="pt-1 text-xs text-[#4A5588]">
                  Created {fmt(data?.createdAt)} by {data?.creator?.firstName || 'Admin'}
                  {data?.lastUpdater && <> · Updated {fmt(data?.updatedAt)} by {data?.lastUpdater?.firstName}</>}
                </p>
              </div>
            </div>

            <div className={cardClass}>
              <div className="mb-[18px] flex items-center justify-between gap-2">
                <h2 className="font-grotesque text-[22px] font-extrabold">Talents</h2>
                <span className="rounded-full bg-white px-4 py-[7px] text-xs font-extrabold text-[#C71E7B]">{data?.talents?.length || 0}</span>
              </div>
              <div className="space-y-2.5">
                {(data?.talents || []).map((t: any) => (
                  <div key={t.id} className="flex items-center gap-3 rounded-[14px] border-2 border-[#0B1E6B] bg-white px-3.5 py-2.5">
                    <img
                      src={t.image || 'https://via.placeholder.com/80x80?text=No+Photo'}
                      alt={t.name}
                      className="h-10 w-10 rounded-[12px] bg-[#FFEAF4] object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold">{t.name}</p>
                      <p className="truncate text-xs text-[#4A5588]">@{t.username} · {t.email}</p>
                    </div>
                    <span className="shrink-0 text-xs font-extrabold uppercase text-[#4A5588]">{t.applicationStatus || '—'}</span>
                  </div>
                ))}
                {(data?.talents || []).length === 0 && (
                  <p className="rounded-[14px] bg-white px-4 py-8 text-center text-sm font-bold text-[#4A5588]">No talents assigned.</p>
                )}
              </div>
            </div>

            <div className={cardClass}>
              <h2 className="mb-[18px] font-grotesque text-[22px] font-extrabold">Audit trail</h2>
              <div className="max-h-[480px] space-y-2.5 overflow-y-auto pr-1">
                {(data?.renewalHistory || []).map((h: any) => (
                  <div key={h.id} className="rounded-[14px] bg-white px-4 py-3">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className={`rounded-full px-2.5 py-[3px] text-[11px] font-extrabold uppercase tracking-[0.5px] ${ACTION_STYLES[h.action] || 'bg-[#E7E8EF] text-[#5B6285]'}`}>
                        {h.action?.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs font-bold text-[#4A5588]">
                        {new Date(h.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                    <p className="text-xs text-[#4A5588]">
                      {h.action === 'RENEWED'
                        ? <>Expiry: <b>{fmt(h.oldExpiryDate)}</b> → <b className="text-[#C71E7B]">{fmt(h.newExpiryDate)}</b></>
                        : <>Final expiry: <b>{fmt(h.oldExpiryDate)}</b></>}
                    </p>
                    {h.remarks && <p className="mt-1 text-xs italic text-[#4A5588]">"{h.remarks}"</p>}
                    {h.updatedByName && <p className="mt-1 text-xs font-extrabold text-[#4A5588]">By {h.updatedByName}</p>}
                  </div>
                ))}
                {(data?.renewalHistory || []).length === 0 && (
                  <p className="rounded-[14px] bg-white px-4 py-8 text-center text-sm font-bold text-[#4A5588]">No renewal activity yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {modal === 'renew' && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[rgba(11,30,107,0.6)] p-4 pt-[100px]" onClick={(e) => { if (e.target === e.currentTarget) setModal(null); }}>
          <div className="w-full max-w-[480px] rounded-[32px] bg-white p-[30px] shadow-[0_30px_80px_rgba(0,0,0,0.4)]">
            <div className="flex items-center gap-2.5">
              <RefreshCw className="h-5 w-5 text-[#C71E7B]" />
              <h3 className="font-grotesque text-[24px] font-extrabold">Renew contract</h3>
            </div>
            <p className="mt-2 text-sm text-[#4A5588]">Contract will return to <b>Active</b> with a new expiry date. The reminder cycle will restart.</p>
            <div className="mt-5 space-y-4">
              <div>
                <label className={labelClass}>New expiry date *</label>
                <input
                  type="date"
                  value={renewForm.newExpiryDate}
                  min={data?.contractExpiry ? new Date(data.contractExpiry).toISOString().slice(0, 10) : undefined}
                  onChange={e => handleRenewExpiryChange(e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Usage duration (days)</label>
                  <input type="number" min={1} value={renewForm.usageDurationDays} readOnly className={`${fieldClass} cursor-not-allowed bg-white/70`} />
                </div>
                <div>
                  <label className={labelClass}>Duration label</label>
                  <input type="text" value={renewForm.usageDurationLabel} readOnly className={`${fieldClass} cursor-not-allowed bg-white/70`} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Remarks</label>
                <textarea value={renewForm.remarks} onChange={e => setRenewForm(prev => ({ ...prev, remarks: e.target.value }))} rows={3} className={`${fieldClass} resize-y`} />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button onClick={() => setModal(null)} disabled={submitting} className="rounded-full border-2 border-[#0B1E6B] bg-white px-6 py-3 text-sm font-extrabold hover:bg-[#FFEAF4]">Cancel</button>
              <button onClick={handleRenew} disabled={submitting} className="rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] disabled:opacity-60">
                {submitting ? 'Renewing...' : 'Renew'}
              </button>
            </div>
          </div>
        </div>
      )}

      {modal === 'close' && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[rgba(11,30,107,0.6)] p-4 pt-[100px]" onClick={(e) => { if (e.target === e.currentTarget) setModal(null); }}>
          <div className="w-full max-w-[480px] rounded-[32px] bg-white p-[30px] shadow-[0_30px_80px_rgba(0,0,0,0.4)]">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-5 w-5 text-[#C71E7B]" />
              <h3 className="font-grotesque text-[24px] font-extrabold">Mark as not renewed</h3>
            </div>
            <p className="mt-2 text-sm text-[#4A5588]">This will set the contract status to <b>Not Renewed</b>. This action is recorded in the audit trail.</p>
            <div className="mt-5">
              <label className={labelClass}>Remarks</label>
              <textarea value={closeRemarks} onChange={e => setCloseRemarks(e.target.value)} rows={3} className={`${fieldClass} resize-y`} />
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button onClick={() => setModal(null)} disabled={submitting} className="rounded-full border-2 border-[#0B1E6B] bg-white px-6 py-3 text-sm font-extrabold hover:bg-[#FFEAF4]">Cancel</button>
              <button onClick={handleClose} disabled={submitting} className="rounded-full bg-[#C71E7B] px-6 py-3 text-sm font-extrabold text-white disabled:opacity-60">
                {submitting ? 'Saving...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractDetails;