import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Film, Music, Play, Plus, X } from 'lucide-react';
import AudioPlayer from './AudioPlayer';
import { getMyProfile, uploadPortfolioMedia } from '../api/profile.api';
import { submitApplication } from '../api/application.api';

interface Props {
  jobId: string;
  role: any;
  isExpired: boolean;
  onClose: () => void;
  onApplied: () => void;
}

const STEPS = ['Contact', 'Images', 'Video Links', 'Acting Video', 'Casting Video', 'Audio'];

const IMAGE_EXT = /\.(jpe?g|jfif|png|webp|gif|avif|bmp)(\?.*)?$/i;
const VIDEO_EXT = /\.(mp4|mov|avi|mkv|webm|wmv|flv|m4v|ogv)(\?.*)?$/i;

// A video lives in `videoLink` (pasted links) or in `url` (uploaded files and pasted links).
const videoSource = (item: any) => String(item?.videoLink || item?.url || '');
const getYoutubeId = (url: string) =>
  url.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\/?\?(?:.*&)?v=|v\/|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)?.[1] ?? null;
const getVimeoId = (url: string) => url.match(/vimeo\.com\/(?:video\/|channels\/[\w]+\/|groups\/[\w]+\/videos\/)?(\d+)/)?.[1] ?? null;
const canPlayInPlace = (item: any) => {
  const src = videoSource(item);
  return !!getYoutubeId(src) || !!getVimeoId(src) || VIDEO_EXT.test(src);
};

const overlayClass = 'fixed inset-0 z-50 flex items-center justify-center bg-[rgba(6,18,74,0.8)] p-5 font-jakarta text-[#0B1E6B]';
const modalClass = 'flex max-h-[92vh] w-full max-w-[720px] flex-col overflow-hidden rounded-[32px] bg-white';
const inputClass =
  'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-[15px] py-3 text-[15px] font-semibold text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588] focus:border-[#C71E7B]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const pinkButton =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#FF4FA3] px-6 py-3 text-[14px] font-extrabold text-[#0B1E6B] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:brightness-100';
const outlineButton =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0B1E6B] bg-white px-[26px] py-[11px] text-[14px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]';

const Spinner = ({ small = false }: { small?: boolean }) => (
  <span
    aria-hidden="true"
    className={`${small ? 'h-3.5 w-3.5 border-2' : 'h-10 w-10 border-4'} animate-spin rounded-full border-[#FFD1E8] border-t-[#FF4FA3]`}
  />
);

export default function ApplicationPopup({ role, onClose, onApplied }: Props) {
  const [profile, setProfile] = useState<any>(null);
  const [media, setMedia] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');

  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [selectedVideoLinks, setSelectedVideoLinks] = useState<string[]>([]);
  const [actingVideoId, setActingVideoId] = useState<string | null>(null);
  const [castingVideoId, setCastingVideoId] = useState<string | null>(null);
  const [audioId, setAudioId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const plan = profile?.subscription?.plan;
  const limits = {
    maxPhotos: plan?.maxPhotos ?? 8,
    maxVideos: plan?.maxVideos ?? 3,
    maxAudios: plan?.maxAudios ?? 1,
    maxCasting: 1,
  };

  const currentImages = media.filter(m => m.type === 'IMAGE').length;
  const currentVideos = media.filter(m => m.type === 'ACTING_VIDEO' || m.type === 'VIDEO').length;
  const currentCasting = media.filter(m => m.type === 'CASTING_VIDEO').length;
  const currentAudios = media.filter(m => m.type === 'AUDIO').length;

  const getUploadStatus = (type: string) => {
    if (type === 'IMAGE') return { current: currentImages, max: limits.maxPhotos };
    if (type === 'ACTING_VIDEO') return { current: currentVideos, max: limits.maxVideos };
    if (type === 'CASTING_VIDEO') return { current: currentCasting, max: limits.maxCasting };
    if (type === 'AUDIO') return { current: currentAudios, max: limits.maxAudios };
    return { current: 0, max: Infinity };
  };

  useEffect(() => {
    getMyProfile()
      .then(res => {
        const u = res.data.data;
        setProfile(u);
        setPhone(u.phone || u.talentProfile?.contactNumber || '');
        setWhatsapp(u.whatsappNo || u.talentProfile?.whatsappNo || '');
        const allMedia: any[] = u.talentProfile?.media || [];
        setMedia(allMedia);
      })
      .catch(() => setError('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  // Keep the page still behind the form, close on Escape, and start each step at the top.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [step]);

  const handleFileUpload = async (accept: string, type: string, callback: (id: string) => void) => {
    const { current, max } = getUploadStatus(type);
    if (current >= max) {
      setError(`Upload limit reached. Your plan allows up to ${max} ${type === 'IMAGE' ? 'images' : type === 'AUDIO' ? 'audio files' : 'videos'}.`);
      return;
    }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      setUploading(true);
      setError('');
      try {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('type', type);
        const res = await uploadPortfolioMedia(fd);
        const newMedia = res.data.data;
        setMedia(prev => [newMedia, ...prev]);
        callback(newMedia.id);
      } catch { setError('Upload failed'); }
      finally { setUploading(false); }
    };
    input.click();
  };

  const handleFinish = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError('');

    const formData = {
      phoneNumber: phone,
      whatsappNumber: whatsapp,
      selectedImageIds: selectedImages,
      selectedVideoLinkIds: selectedVideoLinks,
      actingVideoMediaId: actingVideoId,
      castingVideoMediaId: castingVideoId,
      audioMediaId: audioId,
    };

    try {
      await submitApplication(role.id, formData);
      onApplied();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const isRequired = (field: string) => field === 'actingVideoId' ? !!role.requiredProfileVideo : field === 'castingVideoId' ? !!role.requiredCastingVideo : false;

  const canProceed = () => {
    if (step === 0) return phone.trim().length > 0 && whatsapp.trim().length > 0;
    if (step === 3 && isRequired('actingVideoId')) return !!actingVideoId;
    if (step === 4 && isRequired('castingVideoId')) return !!castingVideoId;
    return true;
  };

  if (loading) {
    return (
      <div className={overlayClass}>
        <div className={`${modalClass} items-center px-8 py-10`} role="status" aria-label="Loading application form">
          <Spinner />
        </div>
      </div>
    );
  }

  return (
    <div className={overlayClass} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-role-title"
        className={modalClass}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 px-6 pt-6 sm:px-[30px] sm:pt-[30px]">
          <div className="min-w-0">
            <div className="text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">Apply for role</div>
            <h2 id="apply-role-title" className="m-0 mt-1 font-grotesque text-[26px] font-extrabold leading-[1.15] text-[#0B1E6B] [overflow-wrap:anywhere]">
              {role.title || 'Untitled role'}
            </h2>
            <p className="m-0 mt-1 text-[14px] font-semibold text-[#4A5588]">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Steps */}
        <ol aria-label="Application steps" className="mx-6 mt-5 flex shrink-0 items-start sm:mx-[30px]">
          {STEPS.map((label, i) => {
            const done = i < step;
            const current = i === step;
            return (
              <li
                key={label}
                aria-current={current ? 'step' : undefined}
                className={`flex items-start ${i < STEPS.length - 1 ? 'flex-1' : ''}`}
              >
                <div className="flex flex-col items-center gap-1.5">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold ${
                      done
                        ? 'bg-[#0B1E6B] text-white'
                        : current
                        ? 'bg-[#FF4FA3] text-[#0B1E6B] ring-2 ring-[#0B1E6B] ring-offset-2'
                        : 'border-2 border-[#0B1E6B]/25 text-[#4A5588]'
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                  </span>
                  <span className={`hidden text-center text-[11px] font-bold leading-tight sm:block ${current ? 'text-[#0B1E6B]' : 'text-[#4A5588]'}`}>
                    {label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <span aria-hidden="true" className={`mx-2 mt-[15px] h-0.5 min-w-3 flex-1 rounded-full ${done ? 'bg-[#0B1E6B]' : 'bg-[#0B1E6B]/15'}`} />
                )}
              </li>
            );
          })}
        </ol>

        {/* Step content */}
        <div ref={contentRef} className="mt-5 min-h-0 flex-1 overflow-y-auto px-6 pb-6 sm:px-[30px]">
          {error && (
            <p role="alert" className="m-0 mb-4 rounded-2xl border-2 border-[#C71E7B] bg-[#FFEAF4] px-4 py-3 text-[14px] font-bold text-[#C71E7B]">
              {error}
            </p>
          )}

          {step === 0 && (
            <div>
              <p className="m-0 text-[14px] leading-[1.6] text-[#4A5588]">Confirm the numbers the casting team can reach you on for this application.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className={labelClass}>Phone number <span className="text-[#C71E7B]">*</span></span>
                  <input type="tel" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+1234567890" className={inputClass} />
                </label>
                <label className="block">
                  <span className={labelClass}>WhatsApp number <span className="text-[#C71E7B]">*</span></span>
                  <input type="tel" value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="+1234567890" className={inputClass} />
                </label>
              </div>
            </div>
          )}

          {step === 1 && (
            <MediaSelector
              kind="image"
              title="Select images"
              items={media.filter(m => m.type === 'IMAGE')}
              selected={selectedImages}
              onToggle={(id) => setSelectedImages(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])}
              multiple
              onUpload={() => handleFileUpload('image/*', 'IMAGE', (id) => setSelectedImages(prev => [...prev, id]))}
              uploading={uploading}
              currentCount={currentImages}
              maxCount={limits.maxPhotos}
              uploadLabel="Images"
            />
          )}

          {step === 2 && (
            <MediaSelector
              kind="video"
              title="Select video links"
              items={media.filter(m => m.type === 'VIDEO_LINK')}
              selected={selectedVideoLinks}
              onToggle={(id) => setSelectedVideoLinks(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])}
              multiple
              uploading={false}
            />
          )}

          {step === 3 && (
            <MediaSelector
              kind="video"
              title="Select acting video"
              subtitle={isRequired('actingVideoId') ? 'Required for this role' : 'Optional'}
              items={media.filter(m => m.type === 'ACTING_VIDEO' || m.type === 'VIDEO')}
              selected={actingVideoId ? [actingVideoId] : []}
              onToggle={(id) => setActingVideoId(prev => prev === id ? null : id)}
              multiple={false}
              onUpload={() => handleFileUpload('video/*,image/*', 'ACTING_VIDEO', (id) => setActingVideoId(id))}
              uploading={uploading}
              required={isRequired('actingVideoId')}
              currentCount={currentVideos}
              maxCount={limits.maxVideos}
              uploadLabel="Acting Videos"
            />
          )}

          {step === 4 && (
            <MediaSelector
              kind="video"
              title="Select casting video"
              subtitle={isRequired('castingVideoId') ? 'Required for this role' : 'Optional'}
              items={media.filter(m => m.type === 'CASTING_VIDEO' || m.type === 'VIDEO')}
              selected={castingVideoId ? [castingVideoId] : []}
              onToggle={(id) => setCastingVideoId(prev => prev === id ? null : id)}
              multiple={false}
              onUpload={() => handleFileUpload('video/*,image/*', 'CASTING_VIDEO', (id) => setCastingVideoId(id))}
              uploading={uploading}
              required={isRequired('castingVideoId')}
              currentCount={currentCasting}
              maxCount={limits.maxCasting}
              uploadLabel="Casting Videos"
            />
          )}

          {step === 5 && (
            <MediaSelector
              kind="audio"
              title="Select audio"
              subtitle="Optional"
              items={media.filter(m => m.type === 'AUDIO')}
              selected={audioId ? [audioId] : []}
              onToggle={(id) => setAudioId(prev => prev === id ? null : id)}
              multiple={false}
              onUpload={() => handleFileUpload('audio/*', 'AUDIO', (id) => setAudioId(id))}
              uploading={uploading}
              required={false}
              currentCount={currentAudios}
              maxCount={limits.maxAudios}
              uploadLabel="Audio Files"
            />
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t-2 border-[#0B1E6B]/15 px-6 py-4 sm:px-[30px]">
          <button
            type="button"
            onClick={() => step === 0 ? onClose() : setStep(s => s - 1)}
            className={outlineButton}
          >
            {step === 0 ? 'Cancel' : (
              <>
                <ChevronLeft className="h-4 w-4" strokeWidth={2.6} />
                Back
              </>
            )}
          </button>

          <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
            {!canProceed() && (
              <span className="text-[13px] font-bold text-[#C71E7B]">Complete this step to continue</span>
            )}
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep(s => s + 1)}
                disabled={!canProceed()}
                className={pinkButton}
              >
                Next
                <ChevronRight className="h-4 w-4" strokeWidth={2.6} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={!canProceed() || submitting}
                className={pinkButton}
              >
                {submitting ? (
                  <>
                    <Spinner small />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" strokeWidth={2.8} />
                    Finish &amp; apply
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Media selector (images, video links, videos, audio) ──────────
// Shows the still preview of a media item. Videos are played by InPlacePlayer.
function MediaPreview({ item, kind }: { item: any; kind: 'image' | 'video' | 'audio' }) {
  const source = videoSource(item);
  const ytId = getYoutubeId(source);

  if (kind === 'audio') {
    return (
      <span className="flex h-full w-full items-center justify-center bg-[#FFEAF4] text-[#C71E7B]">
        <Music className="h-7 w-7" />
      </span>
    );
  }
  if (ytId) return <img src={`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" />;
  if (kind === 'video' && item.url && VIDEO_EXT.test(item.url)) {
    // First frame of an uploaded video instead of an empty tile.
    return <video src={item.url} preload="metadata" muted playsInline tabIndex={-1} className="pointer-events-none h-full w-full object-cover" />;
  }
  if (item.url && (kind === 'image' || IMAGE_EXT.test(item.url))) {
    return <img src={item.url} alt="" loading="lazy" className="h-full w-full object-cover" />;
  }
  if (kind === 'video' && source) {
    return (
      <span className="flex h-full w-full items-center justify-center bg-[#0B1E6B] text-[#FF4FA3]">
        <Film className="h-8 w-8" />
      </span>
    );
  }
  if (item.url) return <img src={item.url} alt="" loading="lazy" className="h-full w-full object-cover" />;
  return (
    <span className="flex h-full w-full items-center justify-center bg-[#FFEAF4] px-2 text-center text-[12px] font-bold text-[#4A5588]">
      No preview
    </span>
  );
}

// Plays a video inside its card: YouTube and Vimeo in an embedded player, uploads in a video element.
function InPlacePlayer({ item }: { item: any }) {
  const source = videoSource(item);
  const name = item.title || 'Video';
  const ytId = getYoutubeId(source);
  const vimeoId = getVimeoId(source);
  const frameClass = 'h-full w-full border-0';
  if (ytId) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0`}
        title={name}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        className={frameClass}
      />
    );
  }
  if (vimeoId) {
    return (
      <iframe
        src={`https://player.vimeo.com/video/${vimeoId}?autoplay=1`}
        title={name}
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        className={frameClass}
      />
    );
  }
  return <video src={source} controls autoPlay playsInline preload="metadata" className="h-full w-full bg-black object-contain" />;
}

function MediaSelector({
  kind, title, subtitle, items, selected, onToggle, multiple, onUpload, uploading, required,
  currentCount, maxCount, uploadLabel,
}: {
  kind: 'image' | 'video' | 'audio'; title: string; subtitle?: string; items: any[]; selected: string[]; onToggle: (id: string) => void;
  multiple: boolean; onUpload?: () => void; uploading?: boolean; required?: boolean;
  currentCount?: number; maxCount?: number; uploadLabel?: string;
}) {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const atLimit = maxCount !== undefined && currentCount !== undefined && currentCount >= maxCount;

  const uploadButton = onUpload && (
    <button
      type="button"
      onClick={onUpload}
      disabled={uploading || atLimit}
      title={atLimit ? `Limit reached: max ${maxCount} ${uploadLabel || ''}` : undefined}
      className={`${pinkButton} shrink-0 px-4 py-2 text-[13px]`}
    >
      {uploading ? (
        <>
          <Spinner small />
          Uploading...
        </>
      ) : atLimit ? (
        `Limit of ${maxCount} reached`
      ) : (
        <>
          <Plus className="h-4 w-4" strokeWidth={2.6} />
          Upload ({currentCount}/{maxCount})
        </>
      )}
    </button>
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="m-0 text-[16px] font-extrabold text-[#0B1E6B]">{title}</p>
          {subtitle && (
            <p className={`m-0 mt-0.5 text-[13px] font-semibold ${required ? 'text-[#C71E7B]' : 'text-[#4A5588]'}`}>{subtitle}</p>
          )}
        </div>
        {items.length > 0 && uploadButton}
      </div>

      {items.length === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl bg-[#FFEAF4] px-4 py-8 text-center">
          <p className="m-0 text-[14px] font-semibold text-[#4A5588]">
            {onUpload ? 'Nothing uploaded here yet. Add one to include it with your application.' : 'Nothing to choose from yet. Add video links to your profile to show them here.'}
          </p>
          {uploadButton}
        </div>
      ) : kind === 'audio' ? (
        // Same audio rows as the talent profile, each with a round select box.
        <div className="mt-4 flex flex-col gap-3">
          {items.map((item) => {
            const isSelected = selected.includes(item.id);
            const name = item.title || 'Audio';
            return (
              <div
                key={item.id}
                className={`flex items-center gap-3 rounded-[24px] border-2 transition-colors ${isSelected ? 'border-[#FF4FA3]' : 'border-transparent'}`}
              >
                <div className="min-w-0 flex-1">
                  <AudioPlayer src={item.url || ''} title={name} />
                </div>
                <button
                  type="button"
                  onClick={() => onToggle(item.id)}
                  aria-pressed={isSelected}
                  aria-label={`${isSelected ? 'Remove' : 'Select'} ${name}`}
                  className={`mr-3 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#0B1E6B] transition-colors ${
                    isSelected ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'bg-white text-transparent hover:bg-[#FFEAF4]'
                  }`}
                >
                  <Check className="h-4 w-4" strokeWidth={3.2} />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-4 grid max-h-[340px] grid-cols-2 gap-3 overflow-y-auto p-1 sm:grid-cols-4">
          {items.map((item) => {
            const isSelected = selected.includes(item.id);
            const name = item.title || 'Untitled media';
            const isPlaying = playingId === item.id;
            return (
              <div
                key={item.id}
                onClick={() => onToggle(item.id)}
                className={`relative aspect-square cursor-pointer overflow-hidden rounded-2xl border-2 bg-[#FFEAF4] transition-shadow ${
                  isSelected ? 'border-[#FF4FA3] ring-2 ring-[#FF4FA3] ring-offset-2' : 'border-[#0B1E6B]/15 hover:border-[#0B1E6B]'
                }`}
              >
                {isPlaying ? (
                  // Clicks on the player must not change the selection.
                  <div className="h-full w-full cursor-default" onClick={(e) => e.stopPropagation()}>
                    <InPlacePlayer item={item} />
                  </div>
                ) : (
                  <MediaPreview item={item} kind={kind} />
                )}

                {kind === 'video' && !isPlaying && canPlayInPlace(item) && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setPlayingId(item.id); }}
                    aria-label={`Play ${name}`}
                    className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-[#FF4FA3] text-[#0B1E6B] shadow-[0_4px_14px_rgba(6,18,74,0.35)] transition-transform hover:scale-105"
                  >
                    <Play className="ml-0.5 h-5 w-5" fill="currentColor" />
                  </button>
                )}

                {item.title && !isPlaying && (
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 block truncate bg-gradient-to-t from-[rgba(6,18,74,0.9)] to-transparent px-2 pb-1.5 pt-5 text-left text-[11px] font-bold text-white">
                    {item.title}
                  </span>
                )}

                {/* Select box, top-right corner of every card */}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onToggle(item.id); }}
                  aria-pressed={isSelected}
                  aria-label={`${isSelected ? 'Remove' : 'Select'} ${name}`}
                  className={`absolute right-1.5 top-1.5 flex h-7 w-7 cursor-pointer items-center justify-center border-2 border-[#0B1E6B] shadow-[0_1px_5px_rgba(6,18,74,0.45)] transition-colors ${
                    multiple ? 'rounded-md' : 'rounded-full'
                  } ${isSelected ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'bg-white text-transparent hover:bg-[#FFEAF4]'}`}
                >
                  <Check className="h-4 w-4" strokeWidth={3.2} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-semibold text-[#4A5588]">
        <span className="text-[#0B1E6B]">{selected.length} selected</span>
        {required && !selected.length && <span className="text-[#C71E7B]">Required</span>}
        {maxCount !== undefined && currentCount !== undefined && (
          <span className={atLimit ? 'text-[#C71E7B]' : ''}>
            {currentCount}/{maxCount} {uploadLabel || ''} on your profile
          </span>
        )}
      </div>
    </div>
  );
}
