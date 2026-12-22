import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MessageSquareText, Package, X } from 'lucide-react';
import RecruiterGuard from '../../auth/RecruiterGuard';
import { getCastBags, createCastBag, deleteCastBag, shareCastBag } from '../../api/castBag.api';

const inputClass =
  'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const fieldLabel = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const pinkPill =
  'cursor-pointer rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95 disabled:pointer-events-none disabled:opacity-40';
const modalOverlay = 'fixed inset-0 z-50 flex items-center justify-center bg-[rgba(6,18,74,0.8)] p-5';
const modalCard =
  'max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-[32px] border-2 border-[#0B1E6B] bg-white p-6 shadow-2xl sm:p-[30px]';
const modalEyebrow = 'text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]';
const modalTitle = 'mt-1 font-grotesque text-[26px] font-extrabold leading-[1.15] text-[#0B1E6B] [overflow-wrap:anywhere]';
const closeBtn =
  'flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]';

export default function CastBags() {
 const [bags, setBags] = useState<any[]>([]);
 const [loading, setLoading] = useState(true);
 const [showCreate, setShowCreate] = useState(false);
 const [newName, setNewName] = useState('');
 const [showShare, setShowShare] = useState<any>(null);
 const [shareEmails, setShareEmails] = useState('');
 const [shareValidity, setShareValidity] = useState(7);
 const [sharing, setSharing] = useState(false);
 const [msg, setMsg] = useState('');

 const fetchBags = () => {
  setLoading(true);
  getCastBags()
   .then(res => setBags(res.data.data || []))
   .catch(() => {})
   .finally(() => setLoading(false));
 };

 useEffect(() => { fetchBags(); }, []);

 const handleCreate = async () => {
  if (!newName.trim()) return;
  try {
   await createCastBag(newName.trim());
   setShowCreate(false);
   setNewName('');
   setMsg('Cast bag created');
   fetchBags();
  } catch { setMsg('Failed to create'); }
 };

 const handleDelete = async (id: string) => {
  if (!confirm('Delete this cast bag?')) return;
  try {
   await deleteCastBag(id);
   setMsg('Cast bag deleted');
   fetchBags();
  } catch { setMsg('Failed to delete'); }
 };

 const handleShare = async () => {
  const emails = shareEmails.split(',').map(e => e.trim()).filter(Boolean);
  if (!emails.length) return;
  setSharing(true);
  try {
   await shareCastBag(showShare.id, emails, shareValidity);
   setShowShare(null);
   setShareEmails('');
   setMsg('Cast bag shared successfully');
  } catch { setMsg('Failed to share'); }
  finally { setSharing(false); }
 };

 return (
  <RecruiterGuard>
  <div className="bg-white font-jakarta text-[#0B1E6B]">
   {/* Hero */}
   <section className="relative overflow-hidden bg-[#0B1E6B] text-white">
    <div className="pointer-events-none absolute -right-[70px] -top-[70px] h-[160px] w-[160px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
    <div className="pointer-events-none absolute -bottom-[90px] -left-[70px] h-[160px] w-[160px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
    <div className="relative mx-auto flex max-w-[1440px] flex-wrap items-start justify-between gap-8 px-[clamp(20px,5.5vw,80px)] pb-[70px] pt-16">
     <div className="min-w-0 flex-1 basis-[420px]">
      <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Recruiter</div>
      <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
       Cast <span className="text-[#FF4FA3]">Bags</span>
      </h1>
      <p className="mt-4 text-[17px] font-bold leading-[1.6] text-[#FFD1E8]">Manage your talent collections</p>
     </div>
     <button
      type="button"
      onClick={() => setShowCreate(true)}
      className="cursor-pointer rounded-full bg-[#FF4FA3] px-6 py-3.5 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95"
     >
      + Create Cast Bag
     </button>
    </div>
   </section>

   <section>
    <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-12">
     <div className="space-y-8">
      {msg && (
       <p className="m-0 rounded-2xl border-2 border-[#0B1E6B] bg-white px-5 py-3 text-sm font-bold text-[#0B1E6B]">{msg}</p>
      )}

      {/* Table */}
      {loading ? (
       <div className="flex flex-col items-center justify-center py-20">
        <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
        <span className="mt-5 text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading cast bags</span>
       </div>
      ) : bags.length === 0 ? (
       <div className="rounded-[28px] bg-[#FFEAF4] px-7 py-12 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FF4FA3]">
         <Package className="h-7 w-7 text-[#0B1E6B]" strokeWidth={2.2} />
        </span>
        <p className="m-0 mt-5 font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">No cast bags yet</p>
        <button
         type="button"
         onClick={() => setShowCreate(true)}
         className={`${pinkPill} mt-6 px-7 py-3.5`}
        >
         Create Your First Cast Bag
        </button>
       </div>
      ) : (
       <div className="overflow-x-auto rounded-[28px] border-2 border-[#0B1E6B] bg-white shadow-[0_14px_40px_rgba(11,30,107,0.18)]">
        <table className="w-full min-w-[640px] text-left">
         <thead>
          <tr className="bg-[#FFEAF4] text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">
           <th className="px-6 py-4">Name</th>
           <th className="px-6 py-4">Talents</th>
           <th className="px-6 py-4">Created</th>
           <th className="px-6 py-4 text-right">Actions</th>
          </tr>
         </thead>
         <tbody className="divide-y divide-[#0B1E6B]/10">
          {bags.map(bag => (
           <tr key={bag.id} className="transition-colors hover:bg-[#FFEAF4]/60">
            <td className="px-6 py-4 font-grotesque text-[17px] font-extrabold text-[#0B1E6B]">{bag.name}</td>
            <td className="px-6 py-4 text-[15px] font-bold text-[#4A5588]">{bag.talentCount} talent{bag.talentCount !== 1 ? 's' : ''}</td>
            <td className="px-6 py-4 text-[15px] font-bold text-[#4A5588]">
             {new Date(bag.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
            </td>
            <td className="px-6 py-4 text-right">
             <div className="flex flex-wrap items-center justify-end gap-2">
              <Link
               to={`/dashboard/recruiter/cast-bags/${bag.id}/feedbacks`}
               className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0B1E6B] bg-white px-4 py-2 text-xs font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
              >
               <MessageSquareText className="h-3.5 w-3.5 text-[#C71E7B]" strokeWidth={2.4} />
               Feedbacks
              </Link>
              <button
               type="button"
               onClick={() => setShowShare(bag)}
               className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FF4FA3] px-4 py-2 text-xs font-extrabold text-[#0B1E6B] transition hover:brightness-95"
              >
               <Mail className="h-3.5 w-3.5" strokeWidth={2.4} />
               Email Link
              </button>
              <button
               type="button"
               onClick={() => handleDelete(bag.id)}
               className="cursor-pointer rounded-full border-2 border-[#FF4FA3] bg-white px-4 py-2 text-xs font-extrabold text-[#C71E7B] transition-colors hover:bg-[#FFEAF4]"
              >
               Delete
              </button>
             </div>
            </td>
           </tr>
          ))}
         </tbody>
        </table>
       </div>
      )}
     </div>
    </div>
   </section>

   {/* Create Popup */}
   {showCreate && (
    <div className={modalOverlay} onClick={e => { if (e.target === e.currentTarget) setShowCreate(false); }}>
     <div role="dialog" aria-modal="true" aria-label="Create Cast Bag" className={modalCard} onClick={e => e.stopPropagation()}>
      <div className="flex items-start justify-between gap-3">
       <div>
        <div className={modalEyebrow}>Cast bag</div>
        <h2 className={modalTitle}>Create Cast Bag</h2>
       </div>
       <button type="button" onClick={() => setShowCreate(false)} aria-label="Close" className={closeBtn}>
        <X className="h-5 w-5" />
       </button>
      </div>
      <div className="mt-6">
       <label htmlFor="new-bag-name" className={fieldLabel}>Name *</label>
       <input id="new-bag-name" value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Lead Actors" autoFocus className={inputClass} />
      </div>
      <div className="mt-6 flex items-center justify-end gap-3">
       <button type="button" onClick={() => setShowCreate(false)} className="cursor-pointer px-3 py-2 text-sm font-extrabold text-[#4A5588] transition-colors hover:text-[#0B1E6B]">Cancel</button>
       <button type="button" onClick={handleCreate} disabled={!newName.trim()} className={pinkPill}>Save</button>
      </div>
     </div>
    </div>
   )}

   {/* Share Popup */}
   {showShare && (
    <div className={modalOverlay} onClick={e => { if (e.target === e.currentTarget) setShowShare(null); }}>
     <div role="dialog" aria-modal="true" aria-label={`Share ${showShare.name}`} className={modalCard} onClick={e => e.stopPropagation()}>
      <div className="flex items-start justify-between gap-3">
       <div className="min-w-0">
        <div className={modalEyebrow}>Share cast bag</div>
        <h2 className={modalTitle}>Share: {showShare.name}</h2>
       </div>
       <button type="button" onClick={() => setShowShare(null)} aria-label="Close" className={closeBtn}>
        <X className="h-5 w-5" />
       </button>
      </div>
      <div className="mt-6 space-y-5">
       <div>
        <label htmlFor="share-emails" className={fieldLabel}>Email ID(s) *</label>
        <textarea id="share-emails" value={shareEmails} onChange={e => setShareEmails(e.target.value)} placeholder="email1@example.com, email2@example.com" rows={3} className={`${inputClass} resize-none`} />
        <p className="mt-1.5 text-xs font-bold text-[#4A5588]">Separate multiple emails with commas</p>
       </div>
       <div>
        <label htmlFor="share-validity" className={fieldLabel}>Link Expires In (days)</label>
        <input id="share-validity" type="number" value={shareValidity} onChange={e => setShareValidity(Math.max(1, parseInt(e.target.value) || 7))} min={1} className={inputClass} />
       </div>
      </div>
      <div className="mt-6 flex items-center justify-end gap-3">
       <button type="button" onClick={() => setShowShare(null)} className="cursor-pointer px-3 py-2 text-sm font-extrabold text-[#4A5588] transition-colors hover:text-[#0B1E6B]">Cancel</button>
       <button type="button" onClick={handleShare} disabled={!shareEmails.trim() || sharing} className={`${pinkPill} inline-flex items-center gap-2`}>
        {sharing ? <>
         <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#0B1E6B]/30 border-t-[#0B1E6B]" />
         Sending...
        </> : 'Send'}
       </button>
      </div>
     </div>
    </div>
   )}
  </div>
  </RecruiterGuard>
 );
}
