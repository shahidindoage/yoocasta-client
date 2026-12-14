import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPublicCastBag, castBagFeedbackLogin, castBagFeedbackStatus, submitCastBagFeedback } from '../api/castBag.api';
import { Check, Link2, MessageSquareText, Star, X } from 'lucide-react';

type FeedbackStep = 'login' | 'loading' | 'form' | 'taken' | 'done';

const inputClass =
  'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const fieldLabel = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const stepLabel = 'text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]';
const submitPill =
  'w-full cursor-pointer rounded-full bg-[#FF4FA3] px-6 py-4 text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95 disabled:pointer-events-none disabled:opacity-60';
const errorBox =
  'rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]';

const shortId = (id?: string) => (id ? `YC${id.replace(/-/g, '').slice(0, 8).toUpperCase()}` : 'YC00000000');

export default function PublicCastBag() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [zcardLoading, setZcardLoading] = useState(false);

  const [feedbackTalent, setFeedbackTalent] = useState<any>(null);
  const [fbStep, setFbStep] = useState<FeedbackStep>('login');
  const [fbEmail, setFbEmail] = useState('');
  const [fbPassword, setFbPassword] = useState('');
  const [fbGuestToken, setFbGuestToken] = useState('');
  const [fbRating, setFbRating] = useState(0);
  const [fbComment, setFbComment] = useState('');
  const [fbDecision, setFbDecision] = useState('');
  const [fbLoading, setFbLoading] = useState(false);
  const [fbError, setFbError] = useState('');

  useEffect(() => {
    if (!token) return;
    getPublicCastBag(token)
      .then(res => setData(res.data.data))
      .catch(err => setError(err?.response?.data?.message || 'Cast bag not found'))
      .finally(() => setLoading(false));
  }, [token]);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const generateZCard = async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0 && data?.talents) {
      // if nothing selected, default to all
      ids.push(...data.talents.map((t: any) => t.id));
    }
    if (ids.length === 0) return;
    setZcardLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${import.meta.env.VITE_API_URL}/recruiter/z-card`, {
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
      alert('Z Card failed: ' + (err?.message || 'Unknown error'));
    } finally {
      setZcardLoading(false);
    }
  };

  const openFeedback = (talent: any) => {
    setFeedbackTalent(talent);
    setFbEmail('');
    setFbPassword('');
    setFbRating(0);
    setFbComment('');
    setFbDecision('');
    setFbError('');
    const stored = token ? localStorage.getItem(`castbag-guest:${token}`) : null;
    if (stored) {
      setFbGuestToken(stored);
      setFbStep('loading');
      castBagFeedbackStatus(token, stored, talent.id)
        .then(res => {
          const d = res.data.data || {};
          if (!d.valid) {
            localStorage.removeItem(`castbag-guest:${token}`);
            setFbGuestToken('');
            setFbStep('login');
            return;
          }
          if (d.alreadySubmitted) setFbStep('taken');
          else setFbStep('form');
        })
        .catch(() => setFbStep('login'));
    } else {
      setFbGuestToken('');
      setFbStep('login');
    }
  };

  const closeFeedback = () => {
    setFeedbackTalent(null);
    setFbLoading(false);
  };

  const handleFeedbackLogin = async () => {
    if (!fbEmail.trim() || !fbPassword) {
      setFbError('Please enter your email and password.');
      return;
    }
    setFbLoading(true);
    setFbError('');
    try {
      const res = await castBagFeedbackLogin(token!, fbEmail.trim(), fbPassword, feedbackTalent.id);
      const d = res.data.data;
      setFbGuestToken(d.guestToken);
      setFbEmail(d.email);
      if (token) localStorage.setItem(`castbag-guest:${token}`, d.guestToken);
      setFbStep(d.alreadySubmitted ? 'taken' : 'form');
    } catch (err: any) {
      setFbError(err?.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setFbLoading(false);
    }
  };

  const handleFeedbackSubmit = async () => {
    if (!fbRating) {
      setFbError('Please select a rating.');
      return;
    }
    if (!fbDecision) {
      setFbError('Please mark the talent as Preferred, Reserve or Pass.');
      return;
    }
    setFbLoading(true);
    setFbError('');
    try {
      await submitCastBagFeedback(token!, {
        guestToken: fbGuestToken,
        talentUserId: feedbackTalent.id,
        rating: fbRating,
        comment: fbComment,
        decision: fbDecision,
      });
      setFbStep('done');
    } catch (err: any) {
      if (err?.response?.status === 401) {
        if (token) localStorage.removeItem(`castbag-guest:${token}`);
        setFbGuestToken('');
        setFbStep('login');
        setFbError('Your feedback session has expired. Please enter your credentials again.');
      } else if (err?.response?.status === 409) setFbStep('taken');
      else setFbError(err?.response?.data?.message || 'Failed to submit feedback. Please try again.');
    } finally {
      setFbLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white font-jakarta">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading cast bag</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white px-5 font-jakarta">
        <div className="w-full max-w-md rounded-[28px] border-2 border-[#0B1E6B] bg-[#FFEAF4] p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FF4FA3]">
            <Link2 className="h-6 w-6 text-[#0B1E6B]" strokeWidth={2.2} />
          </span>
          <p className="mt-4 text-[15px] font-bold leading-[1.6] text-[#0B1E6B]">{error}</p>
          <Link
            to="/"
            className="mt-5 inline-block rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1E6B] text-white">
        <div className="pointer-events-none absolute -right-[120px] -top-[170px] h-[460px] w-[460px] rounded-full bg-[#FF4FA3] opacity-90" />
        <div className="pointer-events-none absolute -bottom-[250px] -left-[160px] h-[440px] w-[440px] rounded-full bg-white opacity-10" />
        <div className="relative mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-[70px] pt-16">
          <div className="flex flex-wrap items-start justify-between gap-8">
            <div className="min-w-0 flex-1 basis-[420px]">
              <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Cast bag</div>
              <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white [overflow-wrap:anywhere] sm:text-[56px] lg:text-[72px]">
                {data.name}
              </h1>
              <p className="mt-4 text-[17px] font-bold leading-[1.6] text-[#FFD1E8]">
                {data.talentCount} Talent{data.talentCount !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {selectedIds.size > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedIds(new Set())}
                  className="rounded-full border-2 border-white/40 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-white/10"
                >
                  Deselect ({selectedIds.size})
                </button>
              )}
              {data.talents.length > 0 && (
                <button
                  type="button"
                  onClick={generateZCard}
                  disabled={zcardLoading}
                  className="rounded-full bg-[#FF4FA3] px-6 py-3.5 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95 disabled:pointer-events-none disabled:opacity-60"
                >
                  {zcardLoading ? 'Generating...' : 'Zcard Export'}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-12">
          {/* Talent Grid */}
          {data.talents.length === 0 ? (
            <div className="rounded-[28px] bg-[#FFEAF4] px-7 py-12 text-center">
              <p className="m-0 font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">No talents in this cast bag</p>
            </div>
          ) : (
            <div
              className="grid gap-[30px]"
              style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(310px, 100%), 1fr))' }}
            >
              {data.talents.map((talent: any) => {
                const isPremium = talent.plan === 'premium' || talent.plan === 'PREMIUM';
                const borderColor = isPremium ? '#FF4FA3' : '#0B1E6B';
                const isSelected = selectedIds.has(talent.id);
                return (
                  <div key={talent.id} className="tc group relative min-w-0 cursor-pointer">
                    <div
                      className="ph relative block overflow-hidden"
                      style={{ aspectRatio: '4 / 5', borderRadius: '26px', background: '#0B1E6B', border: `5px solid ${borderColor}`, boxSizing: 'border-box' }}
                    >
                      <img
                        src={talent.image || 'https://via.placeholder.com/400x600?text=No+Photo'}
                        alt={talent.firstName}
                        className="absolute inset-0 block h-full w-full object-cover"
                        style={{ objectPosition: '50% 20%' }}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                      />
                      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(11,30,107,0) 40%, rgba(11,30,107,0.97) 100%)' }} />

                      {/* Select toggle */}
                      <button
                        type="button"
                        aria-label={isSelected ? `Deselect ${talent.firstName}` : `Select ${talent.firstName}`}
                        aria-pressed={isSelected}
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleSelect(talent.id); }}
                        className="absolute left-3 top-3 z-40 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors"
                        style={isSelected
                          ? { background: '#FF4FA3', border: '2px solid #0B1E6B', color: '#0B1E6B' }
                          : { background: '#ffffff', border: '2px solid #0B1E6B', color: 'transparent' }}
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </button>

                      {/* Feedback badge (top-right corner) */}
                      <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); openFeedback(talent); }}
                        className="absolute right-3 top-3 z-40 inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12px] font-extrabold text-[#0B1E6B] transition hover:brightness-95"
                        style={{ background: '#FF4FA3', border: '2px solid #0B1E6B', transform: 'rotate(-4deg)', boxShadow: '-4px 4px 0 #0B1E6B' }}
                      >
                        <MessageSquareText className="h-3.5 w-3.5 text-[#0B1E6B]" strokeWidth={2.4} />
                        Feedback
                      </button>

                      {/* Bottom info */}
                      <div className="absolute inset-x-3.5 bottom-3.5 z-20 text-white">
                        <Link to={`/talent/${talent.username}`} onClick={(e) => e.stopPropagation()} className="block">
                          <span className="block font-grotesque text-[28px] font-extrabold leading-none text-white">{talent.firstName}</span>
                        </Link>
                        <span className="mt-2 block h-1 w-[34px] rounded-full bg-[#FF4FA3]" />
                        <span className="mt-2 flex items-center gap-2">
                          <span className="text-xs font-bold text-[#FFD1E8]">ID {shortId(talent.id)}</span>
                          {isPremium && (
                            <span
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-[3px] text-[10px] font-extrabold leading-none text-[#0B1E6B]"
                              style={{ background: '#FF4FA3', border: '2px solid #0B1E6B', boxShadow: '-3px 3px 0 #0B1E6B' }}
                            >
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="#0B1E6B" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                              Premium
                            </span>
                          )}
                        </span>
                        <span className="mt-2 flex gap-2">
                          <span className="min-w-0 flex-1 rounded-xl bg-white/15 px-2.5 py-1.5">
                            <span className="block text-[9px] font-extrabold tracking-[1px] text-[#FFD1E8]">AGE</span>
                            <span className="mt-0.5 block truncate text-[13px] font-extrabold text-white">{talent.age ?? '—'}</span>
                          </span>
                          <span className="min-w-0 flex-1 rounded-xl bg-white/15 px-2.5 py-1.5">
                            <span className="block text-[9px] font-extrabold tracking-[1px] text-[#FFD1E8]">COUNTRY</span>
                            <span className="mt-0.5 block truncate text-[13px] font-extrabold text-white">{talent.country || '—'}</span>
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Feedback modal */}
      {feedbackTalent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(6,18,74,0.8)] p-5"
          onClick={closeFeedback}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Feedback for ${feedbackTalent.firstName} ${feedbackTalent.lastName || ''}`}
            className="max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-[32px] border-2 border-[#0B1E6B] bg-white p-6 shadow-2xl sm:p-[30px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className={stepLabel}>Feedback</div>
                <div className="mt-1 font-grotesque text-[26px] font-extrabold leading-[1.15] text-[#0B1E6B] [overflow-wrap:anywhere]">
                  {feedbackTalent.firstName} {feedbackTalent.lastName || ''}
                </div>
              </div>
              <button
                type="button"
                onClick={closeFeedback}
                aria-label="Close"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6">
              {fbStep === 'login' && (
                <div className="space-y-5">
                  <p className="m-0 text-[15px] leading-[1.6] text-[#4A5588]">
                    Enter the credentials you received via email to submit feedback for this cast bag.
                  </p>
                  <div>
                    <label htmlFor="fb-email" className={fieldLabel}>Email</label>
                    <input
                      id="fb-email"
                      type="email"
                      value={fbEmail}
                      onChange={(e) => setFbEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="fb-password" className={fieldLabel}>Password</label>
                    <input
                      id="fb-password"
                      type="password"
                      value={fbPassword}
                      onChange={(e) => setFbPassword(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleFeedbackLogin()}
                      placeholder="••••••••"
                      className={inputClass}
                    />
                  </div>
                  {fbError && <p className={errorBox}>{fbError}</p>}
                  <button
                    type="button"
                    onClick={handleFeedbackLogin}
                    disabled={fbLoading}
                    className={submitPill}
                  >
                    {fbLoading ? 'Verifying...' : 'Validate Credentials'}
                  </button>
                </div>
              )}

              {fbStep === 'loading' && (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
                  <p className="m-0 mt-4 text-sm font-semibold text-[#4A5588]">Checking your feedback status...</p>
                </div>
              )}

              {fbStep === 'form' && (
                <div className="space-y-6">
                  <div>
                    <p className={`${stepLabel} mb-2`}>Rating</p>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map(n => (
                        <button
                          key={n}
                          type="button"
                          aria-label={`Rate ${n} star${n > 1 ? 's' : ''}`}
                          onClick={() => setFbRating(n)}
                          className="cursor-pointer p-1 transition-transform hover:scale-110"
                        >
                          <Star className={`h-7 w-7 ${n <= fbRating ? 'fill-[#FF4FA3] text-[#FF4FA3]' : 'text-[#0B1E6B]/25'}`} />
                        </button>
                      ))}
                      {fbRating > 0 && <span className="ml-2 text-sm font-extrabold text-[#0B1E6B]">{fbRating}/5</span>}
                    </div>
                  </div>

                  <div>
                    <p className={`${stepLabel} mb-2`}>Decision</p>
                    <div className="grid grid-cols-3 gap-2">
                      {['Preferred', 'Reserve', 'Pass'].map(d => (
                        <button
                          key={d}
                          type="button"
                          aria-pressed={fbDecision === d}
                          onClick={() => setFbDecision(d)}
                          className="cursor-pointer rounded-full border-2 py-2.5 text-[12px] font-extrabold uppercase tracking-[0.5px] transition-colors"
                          style={
                            fbDecision === d
                              ? d === 'Preferred'
                                ? { borderColor: '#FF4FA3', background: '#FF4FA3', color: '#0B1E6B' }
                                : d === 'Reserve'
                                ? { borderColor: '#0B1E6B', background: '#0B1E6B', color: '#ffffff' }
                                : { borderColor: '#5B6285', background: '#E7E8EF', color: '#5B6285' }
                              : { borderColor: '#0B1E6B', background: '#ffffff', color: '#4A5588' }
                          }
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="fb-comment" className={fieldLabel}>Comment</label>
                    <textarea
                      id="fb-comment"
                      value={fbComment}
                      onChange={(e) => setFbComment(e.target.value)}
                      rows={3}
                      placeholder="Add your comments about this talent..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  {fbError && <p className={errorBox}>{fbError}</p>}
                  <button
                    type="button"
                    onClick={handleFeedbackSubmit}
                    disabled={fbLoading}
                    className={submitPill}
                  >
                    {fbLoading ? 'Submitting...' : 'Submit Feedback'}
                  </button>
                </div>
              )}

              {fbStep === 'taken' && (
                <div className="flex flex-col items-center px-4 py-6 text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FF4FA3]">
                    <Check className="h-7 w-7 text-[#0B1E6B]" strokeWidth={2.6} />
                  </span>
                  <h3 className="m-0 mt-5 font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">Feedback Already Taken</h3>
                  <p className="m-0 mt-2 max-w-[380px] text-[15px] leading-[1.6] text-[#4A5588]">
                    Your feedback for this cast bag has already been submitted. Only one feedback per guest is allowed.
                  </p>
                  <button type="button" onClick={closeFeedback} className={`${submitPill} mt-6 w-auto px-8`}>
                    Close
                  </button>
                </div>
              )}

              {fbStep === 'done' && (
                <div className="flex flex-col items-center px-4 py-6 text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FF4FA3]">
                    <Star className="h-7 w-7 fill-[#0B1E6B] text-[#0B1E6B]" />
                  </span>
                  <h3 className="m-0 mt-5 font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">Feedback Submitted</h3>
                  <p className="m-0 mt-2 max-w-[380px] text-[15px] leading-[1.6] text-[#4A5588]">
                    Thank you! Your feedback for <strong className="text-[#0B1E6B]">{feedbackTalent.firstName}</strong> has been recorded.
                  </p>
                  <button type="button" onClick={closeFeedback} className={`${submitPill} mt-6 w-auto px-8`}>
                    Close
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
