import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, ImagePlus } from 'lucide-react';
import PortfolioTab, { PortfolioSummary, type MediaCounts } from './PortfolioTab';
import CareerCourseTab from './CareerCourseTab';

interface Props {
  onSubmit: (file: File) => void;
  onBack: () => void;
  loading: boolean;
  existingProfile: any;
  isFirstTime: boolean;
}

const Step5Photo = ({ onSubmit, onBack, loading, existingProfile, isFirstTime }: Props) => {
  const [preview, setPreview] = useState<string | null>(existingProfile?.image || null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 4500);
    return () => clearTimeout(t);
  }, [toast]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const initialMedia = existingProfile?.talentProfile?.media || [];
  const [mediaCounts, setMediaCounts] = useState<MediaCounts>({
    photos: initialMedia.filter((m: any) => m.type === 'IMAGE').length,
    videos: initialMedia.filter((m: any) => m.type === 'ACTING_VIDEO' || m.type === 'VIDEO').length,
    casting: initialMedia.filter((m: any) => m.type === 'CASTING_VIDEO').length,
    audios: initialMedia.filter((m: any) => m.type === 'AUDIO').length,
  });

  const processFile = (selected?: File) => {
    if (!selected) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(selected.type)) {
      setError('Only JPEG, PNG, and WebP files are allowed.');
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      const sizeMb = (selected.size / (1024 * 1024)).toFixed(1);
      setFile(null);
      setToast(`Image is too large (${sizeMb} MB). Please upload an image under 5 MB.`);
      return;
    }

    setError('');
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFile(e.target.files?.[0]);
  };

  const handleDrop = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setDragging(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  const handleSkip = () => {
    navigate(isFirstTime ? '/dashboard/talent' : '/dashboard/talent/profile');
  };

  return (
    <div>
      {toast && (
        <div className="fixed right-6 top-6 z-[70] flex max-w-sm items-start gap-3 rounded-[18px] border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3.5 shadow-[0_18px_40px_rgba(11,30,107,0.25)]">
          <p className="m-0 flex-1 text-sm font-bold text-[#C71E7B]">{toast}</p>
          <button type="button" aria-label="Dismiss" onClick={() => setToast('')} className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-xs font-extrabold text-[#0B1E6B]">×</button>
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">
          {error}
        </div>
      )}

      <div className="mb-6">
        <PortfolioSummary existingProfile={existingProfile} counts={mediaCounts} hasPhoto={Boolean(preview)} />
      </div>

      <div className="rounded-[32px] border-2 border-[#0B1E6B] bg-white p-6 sm:p-[30px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-grotesque text-[28px] font-extrabold leading-tight text-[#0B1E6B]">Profile photo</h2>
          <span className="flex items-center gap-2">
            <span className="rounded-full bg-[#FF4FA3] px-3.5 py-[7px] text-xs font-extrabold text-[#0B1E6B]">Required</span>
            <span className="rounded-full bg-[#FFEAF4] px-4 py-[7px] text-xs font-extrabold text-[#C71E7B]">1 of 1</span>
          </span>
        </div>

        <div className="mt-[22px] flex flex-wrap gap-7">
          <div className="min-w-0 flex-[1_1_320px]">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`flex w-full flex-col items-center gap-2.5 rounded-[28px] border-[3px] border-dashed px-5 py-7 text-center transition-colors ${
                dragging ? 'border-[#FF4FA3] bg-[#FFEAF4]' : 'border-[#0B1E6B] bg-[#FFEAF4] hover:border-[#FF4FA3]'
              }`}
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FF4FA3] text-[#0B1E6B]">
                <Upload className="h-6 w-6" />
              </span>
              <span className="font-grotesque text-[21px] font-extrabold text-[#0B1E6B]">Upload profile photo</span>
              <span className="text-sm text-[#4A5588]">Click to select a file or drag it here</span>
              <span className="mt-1 rounded-full bg-[#0B1E6B] px-[26px] py-3 text-sm font-extrabold text-white">Choose photo</span>
            </button>

            <div className="mt-4 flex flex-col">
              <div className="flex justify-between gap-2.5 border-b border-[#0B1E6B]/15 py-2.5 text-sm">
                <span className="font-bold text-[#4A5588]">Formats</span>
                <span className="text-right font-extrabold text-[#0B1E6B]">JPEG, PNG, WebP</span>
              </div>
              <div className="flex justify-between gap-2.5 border-b border-[#0B1E6B]/15 py-2.5 text-sm">
                <span className="font-bold text-[#4A5588]">Max size</span>
                <span className="text-right font-extrabold text-[#0B1E6B]">5 MB</span>
              </div>
              <div className="flex justify-between gap-2.5 border-b border-[#0B1E6B]/15 py-2.5 text-sm">
                <span className="font-bold text-[#4A5588]">Min size</span>
                <span className="text-right font-extrabold text-[#0B1E6B]">400 × 400 px</span>
              </div>
            </div>

            {error && (
              <p className="mt-3 rounded-[14px] border-2 border-[#FF4FA3] bg-[#FFEAF4] px-4 py-2.5 text-sm font-bold text-[#C71E7B]">
                {error}
              </p>
            )}

            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <div className="min-w-0 flex-[2_1_460px]">
            <div className="flex flex-wrap items-start gap-5">
              <div className="aspect-square w-full max-w-[220px] flex-none overflow-hidden rounded-3xl border-[6px] border-[#FF4FA3] bg-[#0B1E6B] sm:w-[220px]">
                {preview ? (
                  <img src={preview} alt="Profile photo preview" className="h-full w-full object-cover object-[50%_15%]" />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#FFEAF4] text-center">
                    <ImagePlus className="h-8 w-8 text-[#0B1E6B]/40" />
                    <span className="text-xs font-extrabold text-[#4A5588]">No photo yet</span>
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-1 basis-[220px] flex-col gap-3">
                <div className="rounded-[18px] bg-[#FFEAF4] px-[18px] py-3.5">
                  <div className="text-xs font-extrabold text-[#C71E7B]">Composition</div>
                  <div className="mt-1 text-sm leading-normal text-[#0B1E6B]">Clear headshot, good lighting, minimal editing.</div>
                </div>
                <div className="rounded-[18px] bg-[#FFEAF4] px-[18px] py-3.5">
                  <div className="text-xs font-extrabold text-[#C71E7B]">Background</div>
                  <div className="mt-1 text-sm leading-normal text-[#0B1E6B]">Clean or simple backdrop. Keep it professional.</div>
                </div>
              </div>
            </div>

            {preview && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => { setPreview(null); setFile(null); }}
                  className="text-xs font-extrabold text-[#C71E7B] hover:underline"
                >
                  Remove photo
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <PortfolioTab existingProfile={existingProfile} showSummary={false} showLibrary={false} onCountsChange={setMediaCounts} />
      </div>

      <div className="mt-8">
        <CareerCourseTab existingProfile={existingProfile} />
      </div>

      {existingProfile?.image && !file && (
        <div className="mt-5 text-right">
          <button
            type="button"
            onClick={handleSkip}
            className="text-sm font-extrabold text-[#C71E7B] hover:underline"
          >
            {isFirstTime ? 'Skip for now' : 'Keep current photo'}
          </button>
        </div>
      )}

      <div className="mt-9 flex flex-wrap items-center justify-between gap-3 rounded-[28px] bg-[#0B1E6B] py-3 pl-6 pr-3 text-white sm:rounded-full sm:pl-[30px]">
        <span className="text-sm font-semibold text-white/80">Your details are private and secure</span>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="rounded-full border-2 border-white px-[26px] py-3 text-sm font-extrabold text-white transition-colors hover:bg-white hover:text-[#0B1E6B]"
          >
            ← Back
          </button>
          <button
            type="button"
            onClick={() => file && onSubmit(file)}
            disabled={loading || !file}
            className="rounded-full bg-[#FF4FA3] px-[30px] py-3.5 text-sm font-extrabold text-[#0B1E6B] transition-transform active:scale-95 hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-60"
          >
            {loading ? 'Saving...' : isFirstTime ? 'Save & finish →' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Step5Photo;
