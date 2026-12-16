import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getTalentSubscriptionDetails, updateTalentSubscription } from '../../api/admin.api';
import { getPlans } from '../../api/plans.api';
import { ArrowLeft, User, Pencil, X } from 'lucide-react';

const R2_PROFILE_URL = 'https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/profile/';

const inputClass =
  'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const thClass =
  'whitespace-nowrap px-4 py-3 text-left text-[12px] font-extrabold uppercase tracking-[1px] text-white';
const tdClass = 'px-4 py-3.5 text-sm font-bold text-[#4A5588]';

const statusPill = (status: string) => {
  const s = (status || '').toUpperCase();
  if (s === 'ACTIVE') return 'border-[#0B1E6B] bg-[#FF4FA3] text-[#0B1E6B]';
  if (s === 'CANCELLED') return 'border-[#5B6285] bg-[#E7E8EF] text-[#5B6285]';
  return 'border-[#C71E7B] bg-[#FFEAF4] text-[#C71E7B]';
};

interface Profile {
  name: string;
  email: string;
  username: string;
  image: string | null;
  location: string;
}

interface Subscription {
  id: string | null;
  planId: string | null;
  planName: string;
  activatedDate: string;
  expiresAt: string | null;
  duration: string;
  status: string;
}

interface Plan {
  id: string;
  name: string;
}

interface PaymentRecord {
  no: number;
  orderId: string;
  date: string;
  packageName: string;
  duration: string;
  cost: number;
  refId: string;
}

const TalentSubscription = () => {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [editOpen, setEditOpen] = useState(false);
  const [editPlanId, setEditPlanId] = useState<string>('');
  const [editStatus, setEditStatus] = useState<string>('ACTIVE');
  const [editActivatedAt, setEditActivatedAt] = useState<string>('');
  const [editExpiresAt, setEditExpiresAt] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await getTalentSubscriptionDetails(id!);
      const data = res.data.data;
      setProfile(data.profile);
      setSubscription(data.subscription);
      setPaymentHistory(data.paymentHistory);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
    getPlans()
      .then((res) => setPlans(res.data.data || []))
      .catch(() => {});
  }, [id]);

  const openEdit = () => {
    if (!subscription) return;
    setEditPlanId(subscription.planId || '');
    setEditStatus(subscription.status);
    setEditActivatedAt(subscription.activatedDate ? subscription.activatedDate.slice(0, 10) : '');
    setEditExpiresAt(subscription.expiresAt ? subscription.expiresAt.slice(0, 10) : '');
    setSaveError('');
    setSaveSuccess('');
    setEditOpen(true);
  };

  const closeEdit = () => {
    setEditOpen(false);
    setSaveError('');
    setSaveSuccess('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editPlanId) { setSaveError('Please select a plan'); return; }
    setSaveError('');
    setSaveSuccess('');
    setSaving(true);
    try {
      await updateTalentSubscription(id!, {
        planId: editPlanId,
        status: editStatus,
        activatedAt: editActivatedAt ? editActivatedAt : null,
        expiresAt: editExpiresAt ? editExpiresAt : null,
      });
      setSaveSuccess('Subscription updated successfully');
      fetch();
      setTimeout(() => closeEdit(), 800);
    } catch (err: any) {
      setSaveError(err.response?.data?.message || 'Failed to update subscription');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] w-full items-center justify-center bg-white font-jakarta">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading subscription</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero band */}
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div className="min-w-0">
            <Link
              to="/admin/talents"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#C71E7B] transition-opacity hover:opacity-70"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2.4} />
              Back to talents
            </Link>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px] text-[#0B1E6B]">
              Subscription
            </h1>
            <div className="mt-1.5 flex items-center gap-2 text-[15px] text-[#4A5588]">
              {profile?.name}
              {profile?.location ? ` · ${profile.location}` : ''}
            </div>
          </div>
          {subscription && (
            <span
              className={`inline-flex items-center rounded-full border-2 px-4 py-2 text-[13px] font-extrabold uppercase tracking-[0.5px] ${statusPill(subscription.status)}`}
            >
              {subscription.status === 'ACTIVE' ? 'Active subscription' : `${subscription.status} subscription`}
            </span>
          )}
        </div>
      </section>

      <section>
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-start gap-6 px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          {/* Profile card */}
          <div className="w-full flex-none rounded-[24px] border-2 border-[#0B1E6B] bg-white p-6 text-center sm:w-72">
            {profile?.image ? (
              <img
                src={R2_PROFILE_URL + profile.image}
                alt={profile?.name}
                className="mx-auto mb-4 h-24 w-24 rounded-[20px] border-2 border-[#0B1E6B] object-cover"
              />
            ) : (
              <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-[20px] bg-[#FFEAF4]">
                <User className="h-10 w-10 text-[#C71E7B]" />
              </div>
            )}
            <h3 className="m-0 font-grotesque text-[20px] font-extrabold text-[#0B1E6B]">{profile?.name}</h3>
            <p className="m-0 mt-1 text-sm font-bold text-[#4A5588]">{profile?.location}</p>
          </div>

          {/* Right - Details */}
          <div className="min-w-0 flex-1 space-y-7">
            {/* Active Subscription */}
            <div>
              <h2 className="mb-3 font-grotesque text-[24px] font-extrabold text-[#0B1E6B]">Active subscription</h2>
              <div className="overflow-hidden overflow-x-auto rounded-[20px] border-2 border-[#0B1E6B]">
                <table className="w-full min-w-[640px] border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#0B1E6B]">
                      {['Sl no', 'Plan', 'Activated date', 'Expire on', 'Duration', 'Status', 'Action'].map((h) => (
                        <th key={h} className={thClass}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {subscription ? (
                      <tr className="border-t border-[#0B1E6B]/15">
                        <td className={tdClass}>1</td>
                        <td className="px-4 py-3.5 text-sm font-extrabold text-[#0B1E6B]">{subscription.planName}</td>
                        <td className={tdClass}>{new Date(subscription.activatedDate).toLocaleDateString('en-IN')}</td>
                        <td className={tdClass}>
                          {subscription.expiresAt
                            ? new Date(subscription.expiresAt).toLocaleDateString('en-IN')
                            : 'Lifetime'}
                        </td>
                        <td className={tdClass}>{subscription.duration}</td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-block rounded-full px-3.5 py-1.5 text-[12px] font-extrabold uppercase ${subscription.status === 'ACTIVE' ? 'bg-[#0B1E6B] text-white' : 'bg-[#E7E8EF] text-[#5B6285]'}`}>
                            {subscription.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            onClick={openEdit}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#0B1E6B] bg-white px-3.5 py-1.5 text-[12px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                          >
                            <Pencil className="h-3.5 w-3.5 text-[#C71E7B]" strokeWidth={2.4} /> Edit
                          </button>
                        </td>
                      </tr>
                    ) : (
                      <tr>
                        <td colSpan={7} className="px-4 py-10 text-center text-sm font-bold text-[#4A5588]">
                          No active subscription
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Payment Transaction History */}
            <div>
              <h2 className="mb-3 font-grotesque text-[24px] font-extrabold text-[#0B1E6B]">Payment transaction history</h2>
              <div className="overflow-hidden overflow-x-auto rounded-[20px] border-2 border-[#0B1E6B]">
                <table className="w-full min-w-[640px] border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#0B1E6B]">
                      {['No.', 'Order ID', 'Date', 'Package', 'Duration', 'Cost', 'Ref ID'].map((h) => (
                        <th key={h} className={thClass}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paymentHistory.length > 0 ? (
                      paymentHistory.map((p, idx) => (
                        <tr key={p.orderId} className={`border-t border-[#0B1E6B]/15 ${idx % 2 === 1 ? 'bg-[#FFEAF4]/40' : ''}`}>
                          <td className={tdClass}>{p.no}</td>
                          <td className="px-4 py-3.5 text-sm font-extrabold text-[#0B1E6B]">{p.orderId}</td>
                          <td className={`${tdClass} whitespace-nowrap`}>{new Date(p.date).toLocaleDateString('en-IN')}</td>
                          <td className={tdClass}>{p.packageName}</td>
                          <td className={tdClass}>{p.duration}</td>
                          <td className={tdClass}>{p.cost} AED</td>
                          <td className="px-4 py-3.5 text-xs font-bold text-[#4A5588]">{p.refId}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="px-4 py-10 text-center text-sm font-bold text-[#4A5588]">
                          No payment history
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Edit Subscription Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(6,18,74,0.8)] p-5" onClick={(e) => { if (e.target === e.currentTarget) closeEdit(); }}>
          <div role="dialog" aria-modal="true" aria-label="Edit Subscription" className="max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-[32px] border-2 border-[#0B1E6B] bg-white p-6 shadow-2xl sm:p-[30px]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">Subscription</div>
                <h3 className="mt-1 font-grotesque text-[26px] font-extrabold leading-[1.15] text-[#0B1E6B]">Edit Subscription</h3>
              </div>
              <button onClick={closeEdit} aria-label="Close" className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]">
                <X className="h-5 w-5" />
              </button>
            </div>

            {saveError && <div className="mt-4 rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">{saveError}</div>}
            {saveSuccess && <div className="mt-4 rounded-2xl border-2 border-[#0B1E6B] bg-white px-5 py-3 text-sm font-bold text-[#0B1E6B]">{saveSuccess}</div>}

            <form onSubmit={handleSave} className="mt-5 space-y-5">
              <div>
                <label htmlFor="es-plan" className={labelClass}>Plan *</label>
                <select id="es-plan" value={editPlanId} onChange={(e) => setEditPlanId(e.target.value)} className={`${inputClass} cursor-pointer`}>
                  <option value="">Select a plan</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="es-status" className={labelClass}>Status</label>
                <select id="es-status" value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className={`${inputClass} cursor-pointer`}>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="EXPIRED">EXPIRED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>
              <div>
                <label htmlFor="es-activated" className={labelClass}>Activated On</label>
                <input id="es-activated" type="date" value={editActivatedAt} onChange={(e) => setEditActivatedAt(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="es-expires" className={labelClass}>Expire On</label>
                <input id="es-expires" type="date" value={editExpiresAt} onChange={(e) => setEditExpiresAt(e.target.value)} className={inputClass} />
                <p className="mt-1.5 text-xs font-bold text-[#4A5588]">Leave empty for Lifetime / no expiry</p>
              </div>
              <div className="flex items-center justify-end gap-3">
                <button type="button" onClick={closeEdit} className="cursor-pointer px-3 py-2 text-sm font-extrabold text-[#4A5588] transition-colors hover:text-[#0B1E6B]">Cancel</button>
                <button type="submit" disabled={saving} className="cursor-pointer rounded-full bg-[#FF4FA3] px-7 py-3 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95 disabled:pointer-events-none disabled:opacity-50">
                  {saving ? 'Saving...' : 'Update Subscription'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TalentSubscription;
