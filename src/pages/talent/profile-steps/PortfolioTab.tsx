import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Upload, Plus, X, Play } from 'lucide-react';
import AudioPlayer from '../../../components/AudioPlayer';
import {
  uploadPortfolioMedia,
  deletePortfolioMedia,
  getPortfolioMedia,
  addPortfolioLink,
} from '../../../api/profile.api';

interface Props {
  existingProfile: any;
  showSummary?: boolean;
  showLibrary?: boolean;
  onCountsChange?: (counts: MediaCounts) => void;
}

export type MediaCounts = { photos: number; videos: number; casting: number; audios: number };

const MEDIA_TABS = ['All', 'Images', 'Videos', 'Audio'];
const MEDIA_TYPES = ['VIDEO', 'VIDEO_LINK', 'CASTING_VIDEO', 'ACTING_VIDEO'];

const cardClass = 'rounded-[32px] border-2 border-[#0B1E6B] bg-white p-6 sm:p-[30px]';
const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';

const SpecRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between gap-2.5 border-b border-[#0B1E6B]/15 py-2.5 text-sm">
    <span className="font-bold text-[#4A5588]">{label}</span>
    <span className="text-right font-extrabold text-[#0B1E6B]">{value}</span>
  </div>
);

const UploadPanel = ({
  title,
  hint,
  action,
  onChoose,
  disabled,
}: {
  title: string;
  hint: string;
  action: string;
  onChoose: () => void;
  disabled?: boolean;
}) => (
  <button
    type="button"
    onClick={onChoose}
    disabled={disabled}
    className="flex w-full flex-col items-center gap-2.5 rounded-[28px] border-[3px] border-dashed border-[#0B1E6B] bg-[#FFEAF4] px-5 py-7 text-center transition-colors hover:border-[#FF4FA3] disabled:cursor-not-allowed disabled:opacity-50"
  >
    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FF4FA3] text-[#0B1E6B]">
      <Upload className="h-6 w-6" />
    </span>
    <span className="font-grotesque text-[21px] font-extrabold text-[#0B1E6B]">{title}</span>
    <span className="text-sm text-[#4A5588]">{hint}</span>
    <span className="mt-1 rounded-full bg-[#0B1E6B] px-[26px] py-3 text-sm font-extrabold text-white">{action}</span>
  </button>
);

const AddTile = ({
  onClick,
  className = 'aspect-square',
}: {
  onClick?: () => void;
  className?: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex items-center justify-center rounded-[18px] border-[3px] border-dashed border-[#0B1E6B] bg-[#FFEAF4] transition-colors hover:border-[#FF4FA3] ${className}`}
  >
    <Plus className="h-6 w-6 text-[#0B1E6B]" />
  </button>
);

const PortfolioTab = ({ existingProfile, showSummary = true, showLibrary = true, onCountsChange }: Props) => {
  const [media, setMedia] = useState<any[]>(existingProfile?.talentProfile?.media || []);
  const [activeFilter, setActiveFilter] = useState('All');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const imageRef = useRef<HTMLInputElement>(null);
  const actingVideoRef = useRef<HTMLInputElement>(null);
  const castingVideoRef = useRef<HTMLInputElement>(null);

  const [showLinkForm, setShowLinkForm] = useState(false);
  const [pendingLinks, setPendingLinks] = useState<{ url: string; title: string; type: string }[]>([]);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkTitle, setLinkTitle] = useState('');
  const [linkType, setLinkType] = useState('VIDEO_LINK');

  const [showAudioForm, setShowAudioForm] = useState(false);
  const [pendingAudios, setPendingAudios] = useState<{ file: File; title: string }[]>([]);
  const [audioTitle, setAudioTitle] = useState('');

  useEffect(() => {
    getPortfolioMedia()
      .then(res => setMedia(res.data?.data || res.data || []))
      .catch(console.error);
  }, []);

  const plan = existingProfile?.subscription?.plan;

  const limits = {
    maxPhotos: plan?.maxPhotos ?? 8,
    maxVideos: plan?.maxVideos ?? 3,
    maxAudios: plan?.maxAudios ?? 1,
    maxCasting: 1,
  };

  const currentImages = media.filter(m => m.type === 'IMAGE').length;
  const currentVideos = media.filter(m => m.type === 'ACTING_VIDEO' || m.type === 'VIDEO').length;
  const currentAudios = media.filter(m => m.type === 'AUDIO').length;
  const currentCasting = media.filter(m => m.type === 'CASTING_VIDEO').length;

  const images = media.filter(m => m.type === 'IMAGE');
  const videos = media.filter(m => m.type === 'ACTING_VIDEO' || m.type === 'VIDEO');
  const castingVideos = media.filter(m => m.type === 'CASTING_VIDEO');
  const audios = media.filter(m => m.type === 'AUDIO');

  useEffect(() => {
    onCountsChange?.({ photos: currentImages, videos: currentVideos, casting: currentCasting, audios: currentAudios });
  }, [currentImages, currentVideos, currentCasting, currentAudios, onCountsChange]);

  const filteredMedia = media.filter(m => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Images') return m.type === 'IMAGE';
    if (activeFilter === 'Videos') return MEDIA_TYPES.includes(m.type);
    if (activeFilter === 'Audio') return m.type === 'AUDIO';
    return true;
  });

  const getFilterCount = (tab: string) => {
    if (tab === 'All') return media.length;
    if (tab === 'Images') return currentImages;
    if (tab === 'Videos') return media.filter(m => MEDIA_TYPES.includes(m.type)).length;
    if (tab === 'Audio') return currentAudios;
    return 0;
  };

  const handleMultipleFileUpload = async (files: FileList | null, type: 'IMAGE' | 'VIDEO' | 'AUDIO' | 'ACTING_VIDEO' | 'CASTING_VIDEO') => {
    if (!files || files.length === 0) return;

    let currentCount = 0;
    let maxLimit = 0;
    let typeName = '';

    if (type === 'IMAGE') {
      currentCount = currentImages; maxLimit = limits.maxPhotos; typeName = 'images';
    } else if (type === 'ACTING_VIDEO' || type === 'VIDEO') {
      currentCount = currentVideos; maxLimit = limits.maxVideos; typeName = 'acting videos';
    } else if (type === 'AUDIO') {
      currentCount = currentAudios; maxLimit = limits.maxAudios; typeName = 'audios';
    } else if (type === 'CASTING_VIDEO') {
      currentCount = currentCasting; maxLimit = limits.maxCasting; typeName = 'casting videos';
    }

    const availableSlots = maxLimit - currentCount;

    if (availableSlots <= 0) {
      setToast(`Max limit reached. You can upload up to ${maxLimit} ${typeName}.`);
      return;
    }

    if (files.length > availableSlots) {
      setToast(`You can only add ${availableSlots} more ${typeName}. You selected ${files.length}.`);
      return;
    }

    if (type === 'IMAGE') {
      const oversized = Array.from(files).find(f => f.size > 5 * 1024 * 1024);
      if (oversized) {
        const sizeMb = (oversized.size / (1024 * 1024)).toFixed(1);
        setToast(`"${oversized.name}" is too large (${sizeMb} MB). Photos must be under 5 MB each — nothing was uploaded.`);
        setSuccess('');
        return;
      }
    }

    if (type === 'ACTING_VIDEO' || type === 'VIDEO' || type === 'CASTING_VIDEO') {
      const oversized = Array.from(files).find(f => f.size > 200 * 1024 * 1024);
      if (oversized) {
        const sizeMb = (oversized.size / (1024 * 1024)).toFixed(1);
        setToast(`"${oversized.name}" is too large (${sizeMb} MB). Videos must be under 200 MB each — nothing was uploaded.`);
        setSuccess('');
        return;
      }
    }

    try {
      setUploading(true); setError(''); setSuccess('');

      for (let i = 0; i < files.length; i++) {
        setUploadProgress(`Uploading ${i + 1} of ${files.length}...`);
        const formData = new FormData();
        formData.append('file', files[i]);
        formData.append('type', type);
        const res = await uploadPortfolioMedia(formData);
        setMedia(prev => [...prev, res.data?.data || res.data]);
      }

      setUploadProgress('');
      setSuccess(`${files.length} file(s) uploaded successfully.`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Upload failed.');
      setUploadProgress('');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (mediaId: string) => {
    if (!confirm('Delete this file?')) return;
    try {
      await deletePortfolioMedia(mediaId);
      setMedia(prev => prev.filter(m => m.id !== mediaId));
      setSuccess('Deleted.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError('Error deleting file.');
    }
  };

  const addLinkToList = () => {
    setError('');
    if (!linkUrl.trim()) return setError('Link address is required.');
    setPendingLinks(prev => [...prev, { url: linkUrl, title: linkTitle, type: linkType }]);
    setLinkUrl(''); setLinkTitle('');
  };

  const removeLinkFromList = (index: number) => {
    setPendingLinks(prev => prev.filter((_, i) => i !== index));
  };

  const handleUploadAllLinks = async () => {
    if (pendingLinks.length === 0) return;
    const actingLinks = pendingLinks.filter(l => l.type !== 'CASTING_VIDEO').length;
    const castingLinks = pendingLinks.filter(l => l.type === 'CASTING_VIDEO').length;
    if (currentVideos + actingLinks > limits.maxVideos) {
      setToast(`Video limit reached. You can upload up to ${limits.maxVideos} acting videos — nothing was uploaded.`);
      return;
    }
    if (currentCasting + castingLinks > limits.maxCasting) {
      setToast(`Casting video limit reached. You can upload up to ${limits.maxCasting} casting video — nothing was uploaded.`);
      return;
    }
    try {
      setUploading(true); setError('');
      setUploadProgress(`Uploading ${pendingLinks.length} link(s)...`);
      for (const link of pendingLinks) {
        const res = await addPortfolioLink({ videoLink: link.url, title: link.title, type: link.type });
        setMedia(prev => [...prev, res.data?.data || res.data]);
      }
      setUploadProgress('');
      setSuccess(`${pendingLinks.length} link(s) added.`);
      setPendingLinks([]);
      setShowLinkForm(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || '';
      setUploadProgress('');
      if (msg.includes('Missing URL')) {
        setError('A valid URL is required.');
      } else {
        setError(msg || 'Failed to add link.');
      }
    } finally { setUploading(false); }
  };

  const handleAddAudioToList = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const availableSlots = limits.maxAudios - currentAudios - pendingAudios.length;
    if (availableSlots <= 0) {
      setError(`Audio limit reached. Max ${limits.maxAudios} audio files allowed.`);
      return;
    }

    setPendingAudios(prev => [...prev, { file, title: audioTitle || file.name }]);
    setAudioTitle('');
    e.target.value = '';
  };

  const removeAudioFromList = (index: number) => {
    setPendingAudios(prev => prev.filter((_, i) => i !== index));
  };

  const handleUploadAllAudios = async () => {
    if (pendingAudios.length === 0) return;
    try {
      setUploading(true); setError('');
      for (let i = 0; i < pendingAudios.length; i++) {
        setUploadProgress(`Uploading audio ${i + 1} of ${pendingAudios.length}...`);
        const item = pendingAudios[i];
        const formData = new FormData();
        formData.append('file', item.file);
        formData.append('type', 'AUDIO');
        formData.append('title', item.title);
        const res = await uploadPortfolioMedia(formData);
        setMedia(prev => [...prev, res.data?.data || res.data]);
      }
      setUploadProgress('');
      setSuccess(`${pendingAudios.length} audio file(s) uploaded.`);
      setPendingAudios([]);
      setShowAudioForm(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setUploadProgress('');
      setError(err.response?.data?.message || 'Upload failed.');
    } finally { setUploading(false); }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed right-6 top-6 z-[70] flex max-w-sm items-start gap-3 rounded-[18px] border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3.5 shadow-[0_18px_40px_rgba(11,30,107,0.25)]">
          <p className="m-0 flex-1 text-sm font-bold text-[#C71E7B]">{toast}</p>
          <button type="button" aria-label="Dismiss" onClick={() => setToast('')} className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-xs font-extrabold text-[#0B1E6B]">×</button>
        </div>
      )}
      {(error || success) && (
        <div className="space-y-2">
          {error && (
            <div className="rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">{error}</div>
          )}
          {success && (
            <div className="rounded-2xl border-2 border-[#0B1E6B] bg-white px-5 py-3 text-sm font-bold text-[#0B1E6B]">{success}</div>
          )}
        </div>
      )}

      {uploading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E6B]/50 backdrop-blur-sm">
          <div className="flex min-w-[240px] flex-col items-center gap-4 rounded-[28px] border-2 border-[#0B1E6B] bg-white px-10 py-8">
            <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
            <p className="text-sm font-extrabold text-[#0B1E6B]">{uploadProgress || 'Uploading...'}</p>
            <p className="text-xs font-medium text-[#4A5588]">Please wait, do not close this tab</p>
          </div>
        </div>
      )}

      {showSummary && (
        <PortfolioSummary
          existingProfile={existingProfile}
          counts={{ photos: currentImages, videos: currentVideos, casting: currentCasting, audios: currentAudios }}
        />
      )}

      <input type="file" ref={imageRef} accept="image/*" multiple className="hidden" onChange={(e) => handleMultipleFileUpload(e.target.files, 'IMAGE')} />
      <input type="file" ref={actingVideoRef} accept="video/*" multiple className="hidden" onChange={(e) => handleMultipleFileUpload(e.target.files, 'ACTING_VIDEO')} />
      <input type="file" ref={castingVideoRef} accept="video/*" multiple className="hidden" onChange={(e) => handleMultipleFileUpload(e.target.files, 'CASTING_VIDEO')} />

      {/* Photos */}
      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-grotesque text-[28px] font-extrabold text-[#0B1E6B]">Photos</h2>
          <span className="rounded-full bg-[#FFEAF4] px-4 py-[7px] text-xs font-extrabold text-[#C71E7B]">{currentImages} of {limits.maxPhotos} photos</span>
        </div>
        <div className="mt-[22px] flex flex-wrap gap-7">
          <div className="min-w-0 flex-[1_1_320px]">
            <UploadPanel
              title="Upload photos"
              hint="Select several files at once"
              action="Choose photos"
              onChoose={() => imageRef.current?.click()}
              disabled={uploading || currentImages >= limits.maxPhotos}
            />
            <div className="mt-4 flex flex-col">
              <SpecRow label="Formats" value="JPEG, PNG, WebP" />
              <SpecRow label="Max size" value="5 MB each" />
              <SpecRow label="Min size" value="400 × 400 px" />
              <SpecRow label="Basic plan" value={`up to ${limits.maxPhotos}`} />
              <SpecRow label="Premium" value="up to 30" />
            </div>
          </div>
          <div className="min-w-0 flex-[2_1_460px]">
            <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3.5">
              {images.map((item, idx) => (
                <div
                  key={item.id}
                  className={`relative aspect-square overflow-hidden rounded-[18px] bg-[#0B1E6B] ${idx === 0 ? 'border-4 border-[#FF4FA3]' : 'border-4 border-[#0B1E6B]'}`}
                >
                  <img src={item.url} alt={item.caption || `Photo ${idx + 1}`} className="h-full w-full object-cover object-[50%_25%]" />
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-[#0B1E6B]"
                    aria-label="Delete photo"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  {idx === 0 && (
                    <span className="absolute bottom-2 left-2 rounded-full bg-[#FF4FA3] px-2.5 py-1 text-[11px] font-extrabold text-[#0B1E6B]">Main</span>
                  )}
                </div>
              ))}
              {currentImages < limits.maxPhotos && (
                <AddTile onClick={() => imageRef.current?.click()} />
              )}
            </div>
            <p className="mt-4 text-[13px] text-[#4A5588]">No sunglasses, hats or selfies. The first photo is used as your main photo.</p>
          </div>
        </div>
      </div>

      {/* Videos */}
      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-grotesque text-[28px] font-extrabold text-[#0B1E6B]">Videos</h2>
          <span className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => { setShowLinkForm(!showLinkForm); setShowAudioForm(false); }}
              className={`rounded-full border-2 px-[18px] py-[7px] text-xs font-extrabold transition-colors ${showLinkForm ? 'border-[#0B1E6B] bg-[#0B1E6B] text-white' : 'border-[#0B1E6B] text-[#0B1E6B] hover:bg-[#FFEAF4]'}`}
            >
              Add link
            </button>
            <span className="rounded-full bg-[#FFEAF4] px-4 py-[7px] text-xs font-extrabold text-[#C71E7B]">{currentVideos} of {limits.maxVideos} videos</span>
          </span>
        </div>

        {showLinkForm && (
          <div className="mt-5 space-y-4 rounded-[24px] bg-[#FFEAF4] p-5">
            <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-12">
              <div className="space-y-1.5 md:col-span-5">
                <label className={labelClass}>Video URL</label>
                <input
                  type="text"
                  placeholder="https://youtube.com/..."
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addLinkToList(); } }}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5 md:col-span-3">
                <label className={labelClass}>Title</label>
                <input type="text" placeholder="Link title" value={linkTitle} onChange={(e) => setLinkTitle(e.target.value)} className={fieldClass} />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <label className={labelClass}>Type</label>
                <select value={linkType} onChange={(e) => setLinkType(e.target.value)} className={fieldClass}>
                  <option value="VIDEO_LINK">Generic</option>
                  <option value="ACTING_VIDEO">Acting</option>
                  <option value="CASTING_VIDEO">Casting</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <button type="button" onClick={addLinkToList} className="w-full rounded-full bg-[#0B1E6B] px-5 py-3.5 text-sm font-extrabold text-white">
                  + Add
                </button>
              </div>
            </div>

            {pendingLinks.length > 0 && (
              <div className="space-y-2 border-t border-[#0B1E6B]/15 pt-4">
                {pendingLinks.map((l, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 rounded-xl border-2 border-[#0B1E6B]/10 bg-white px-4 py-2.5 text-xs">
                    <span className="truncate font-medium text-[#4A5588]">
                      <strong className="mr-2 rounded border border-[#0B1E6B]/10 px-1.5 py-0.5 font-mono text-[9px] text-[#0B1E6B]/50">{l.type}</strong>
                      {l.title || l.url}
                    </span>
                    <button type="button" onClick={() => removeLinkFromList(i)} className="flex-none text-[10px] font-bold text-[#C71E7B] hover:underline">Remove</button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={handleUploadAllLinks}
                  disabled={uploading}
                  className="rounded-full bg-[#0B1E6B] px-6 py-3 text-sm font-extrabold text-white disabled:opacity-60"
                >
                  Upload all links ({pendingLinks.length})
                </button>
              </div>
            )}

            <button type="button" onClick={() => setShowLinkForm(false)} className="text-xs font-extrabold text-[#C71E7B] hover:underline">Close</button>
          </div>
        )}

        <div className="mt-[22px] flex flex-wrap gap-7">
          <div className="min-w-0 flex-[1_1_320px]">
            <UploadPanel
              title="Upload videos"
              hint="Showreels, runway clips, scenes"
              action="Choose videos"
              onChoose={() => actingVideoRef.current?.click()}
              disabled={uploading || currentVideos >= limits.maxVideos}
            />
            <div className="mt-4 flex flex-col">
              <SpecRow label="Formats" value="MP4, MOV" />
              <SpecRow label="Max size" value="200 MB each" />
              <SpecRow label="Max length" value="2 min" />
              <SpecRow label="Basic plan" value={`up to ${limits.maxVideos}`} />
              <SpecRow label="Premium" value="up to 30" />
            </div>
          </div>
          <div className="min-w-0 flex-[2_1_460px]">
            <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
              {videos.map((item) => (
                <div key={item.id} className="min-w-0">
                  <div className="relative aspect-video overflow-hidden rounded-[18px] border-4 border-[#0B1E6B] bg-[#0B1E6B]">
                    <video src={item.url} className="h-full w-full object-cover" />
                    <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF4FA3] text-[#0B1E6B]">
                      <Play className="h-5 w-5 fill-current" />
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-[#0B1E6B]"
                      aria-label="Delete video"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-2 truncate text-sm font-extrabold text-[#0B1E6B]">{item.caption || item.title || 'Acting clip'}</div>
                </div>
              ))}
              {currentVideos < limits.maxVideos && (
                <AddTile onClick={() => actingVideoRef.current?.click()} className="aspect-video" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Casting video */}
      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-grotesque text-[28px] font-extrabold text-[#0B1E6B]">Casting video</h2>
          <span className="rounded-full bg-[#FFEAF4] px-4 py-[7px] text-xs font-extrabold text-[#C71E7B]">{currentCasting} of {limits.maxCasting}</span>
        </div>
        <div className="mt-[22px] flex flex-wrap gap-7">
          <div className="min-w-0 flex-[1_1_320px]">
            <UploadPanel
              title="Upload casting video"
              hint="Your self-tape for casting directors"
              action="Choose video"
              onChoose={() => castingVideoRef.current?.click()}
              disabled={uploading || currentCasting >= limits.maxCasting}
            />
            <div className="mt-4 flex flex-col">
              <SpecRow label="Formats" value="MP4, MOV" />
              <SpecRow label="Max size" value="200 MB" />
              <SpecRow label="Max length" value="2 min" />
              <SpecRow label="Limit" value="1 video" />
            </div>
          </div>
          <div className="min-w-0 flex-[2_1_460px]">
            <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
              {castingVideos.map((item) => (
                <div key={item.id} className="relative aspect-video overflow-hidden rounded-[18px] border-4 border-[#0B1E6B] bg-[#0B1E6B]">
                  <video src={item.url} controls className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-[#0B1E6B]"
                    aria-label="Delete casting video"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {currentCasting < limits.maxCasting && (
                <AddTile onClick={() => castingVideoRef.current?.click()} className="aspect-video" />
              )}
            </div>
            <div className="mt-4 rounded-[18px] bg-[#FFEAF4] px-[18px] py-3.5 text-sm leading-relaxed text-[#0B1E6B]">
              <b>What to include</b>
              <br />Say your name, height and location, add a short intro, then one scene or line from the casting brief.
            </div>
          </div>
        </div>
      </div>

      {/* Audios */}
      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-grotesque text-[28px] font-extrabold text-[#0B1E6B]">Audios</h2>
          <span className="rounded-full bg-[#FFEAF4] px-4 py-[7px] text-xs font-extrabold text-[#C71E7B]">{currentAudios} of {limits.maxAudios} audio</span>
        </div>
        <div className="mt-[22px] flex flex-wrap gap-7">
          <div className="min-w-0 flex-[1_1_320px]">
            <UploadPanel
              title="Upload audio"
              hint="Voice reels and singing samples"
              action="Choose audio"
              onChoose={() => setShowAudioForm(!showAudioForm)}
              disabled={uploading || currentAudios >= limits.maxAudios}
            />
            <div className="mt-4 flex flex-col">
              <SpecRow label="Formats" value="MP3, WAV" />
              <SpecRow label="Max size" value="20 MB" />
              <SpecRow label="Max length" value="3 min" />
              <SpecRow label="Basic plan" value={`up to ${limits.maxAudios}`} />
              <SpecRow label="Premium" value="up to 30" />
            </div>

            {showAudioForm && (
              <div className="mt-4 space-y-4 rounded-[24px] bg-[#FFEAF4] p-5">
                <div className="space-y-1.5">
                  <label className={labelClass}>Audio title</label>
                  <input type="text" placeholder="Audio title" value={audioTitle} onChange={(e) => setAudioTitle(e.target.value)} className={fieldClass} />
                </div>
                <label className="block w-full cursor-pointer rounded-full bg-[#0B1E6B] px-5 py-3.5 text-center text-sm font-extrabold text-white">
                  Select audio file
                  <input type="file" accept="audio/*" className="hidden" onChange={handleAddAudioToList} />
                </label>

                {pendingAudios.length > 0 && (
                  <div className="space-y-2 border-t border-[#0B1E6B]/15 pt-3">
                    {pendingAudios.map((a, i) => (
                      <div key={i} className="flex items-center justify-between gap-3 rounded-xl border-2 border-[#0B1E6B]/10 bg-white px-4 py-2.5 text-xs">
                        <span className="truncate font-medium text-[#4A5588]">{a.title}</span>
                        <button type="button" onClick={() => removeAudioFromList(i)} className="flex-none text-[10px] font-bold text-[#C71E7B] hover:underline">Remove</button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={handleUploadAllAudios}
                      disabled={uploading}
                      className="rounded-full bg-[#0B1E6B] px-6 py-3 text-sm font-extrabold text-white disabled:opacity-60"
                    >
                      Upload audio ({pendingAudios.length})
                    </button>
                  </div>
                )}

                <button type="button" onClick={() => setShowAudioForm(false)} className="text-xs font-extrabold text-[#C71E7B] hover:underline">Close</button>
              </div>
            )}
          </div>
          <div className="min-w-0 flex-[2_1_460px]">
            <div className="space-y-3">
              {audios.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <AudioPlayer src={item.url} title={item.title || item.caption || 'Audio'} />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="flex h-[30px] w-[30px] flex-none items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-[#0B1E6B]"
                    aria-label="Delete audio"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {currentAudios < limits.maxAudios && (
                <AddTile onClick={() => setShowAudioForm(true)} className="aspect-[5/1] w-full" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Media library filter */}
      {showLibrary && media.length > 0 && (
        <div className={cardClass}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-grotesque text-[28px] font-extrabold text-[#0B1E6B]">Media library</h2>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {MEDIA_TABS.map(tab => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveFilter(tab)}
                className={`rounded-full border-2 px-[18px] py-[7px] text-xs font-extrabold transition-colors ${
                  activeFilter === tab
                    ? 'border-[#FF4FA3] bg-[#FF4FA3] text-[#0B1E6B]'
                    : 'border-[#0B1E6B] text-[#0B1E6B] hover:bg-[#FFEAF4]'
                }`}
              >
                {tab} ({getFilterCount(tab)})
              </button>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredMedia.map((item: any) => (
              <div key={item.id} className="overflow-hidden rounded-[22px] border-2 border-[#0B1E6B] bg-white">
                <div className="relative aspect-[4/3] bg-[#0B1E6B]">
                  {item.type === 'IMAGE' && (
                    <img src={item.url} alt={item.caption || ''} className="h-full w-full object-cover" />
                  )}
                  {(item.type === 'VIDEO' || item.type === 'ACTING_VIDEO' || item.type === 'CASTING_VIDEO') && (
                    <video src={item.url} className="h-full w-full object-cover" controls />
                  )}
                  {item.type === 'VIDEO_LINK' && (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#FFEAF4] p-5 text-center">
                      <p className="line-clamp-2 text-xs font-semibold text-[#4A5588]">{item.caption || 'Video link'}</p>
                      <a href={item.videoLink} target="_blank" rel="noreferrer" className="text-xs font-extrabold text-[#C71E7B] hover:underline">Open link ↗</a>
                    </div>
                  )}
                  {item.type === 'AUDIO' && (
                    <div className="flex h-full w-full items-center bg-[#FFEAF4] p-3">
                      <AudioPlayer src={item.url} title={item.title || item.caption || 'Audio'} />
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <span className="truncate text-xs font-extrabold text-[#0B1E6B]">{item.caption || item.title || item.type}</span>
                  <button type="button" onClick={() => handleDelete(item.id)} className="flex-none text-[10px] font-extrabold text-[#C71E7B] hover:underline">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const PortfolioSummary = ({ existingProfile, counts, hasPhoto }: { existingProfile: any; counts: MediaCounts; hasPhoto?: boolean }) => {
  const plan = existingProfile?.subscription?.plan;
  const photoSet = hasPhoto ?? Boolean(existingProfile?.image);
  const maxPhotos = plan?.maxPhotos ?? 8;
  const maxVideos = plan?.maxVideos ?? 3;
  const maxAudios = plan?.maxAudios ?? 1;
  const maxCasting = 1;

  return (
    <div className="space-y-4">
      {(plan?.name || 'Basic').toLowerCase() === 'basic' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] bg-[#0B1E6B] py-3.5 pl-[30px] pr-4 text-white sm:rounded-full">
          <span className="font-bold">Basic plan: {maxPhotos} photos · {maxVideos} videos · 1 casting video · {maxAudios} audio</span>
          <Link
            to="/subscription-plans"
            className="rounded-full bg-[#FF4FA3] px-6 py-[11px] text-sm font-extrabold text-[#0B1E6B] transition-transform active:scale-95 hover:-translate-y-0.5"
          >
            Upgrade to Premium →
          </Link>
        </div>
      )}

      <div className="flex flex-wrap gap-2.5 text-[13px] font-extrabold">
        <span className={`rounded-full px-[18px] py-[9px] ${photoSet ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'border-2 border-[#0B1E6B] text-[#0B1E6B]'}`}>
          Profile photo {photoSet ? '✓' : ''}
        </span>
        <span className={`rounded-full px-[18px] py-[9px] ${counts.photos >= maxPhotos ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'border-2 border-[#0B1E6B] text-[#0B1E6B]'}`}>Photos {counts.photos}/{maxPhotos}</span>
        <span className={`rounded-full px-[18px] py-[9px] ${counts.videos >= maxVideos ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'border-2 border-[#0B1E6B] text-[#0B1E6B]'}`}>Videos {counts.videos}/{maxVideos}</span>
        <span className={`rounded-full px-[18px] py-[9px] ${counts.casting >= maxCasting ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'border-2 border-[#0B1E6B] text-[#0B1E6B]'}`}>Casting {counts.casting}/{maxCasting}</span>
        <span className={`rounded-full px-[18px] py-[9px] ${counts.audios >= maxAudios ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'border-2 border-[#0B1E6B] text-[#0B1E6B]'}`}>
          Audios {counts.audios}/{maxAudios}
        </span>
      </div>
    </div>
  );
};

export default PortfolioTab;
