import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus } from 'lucide-react';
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
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
      {toast && (
        <div className="fixed right-6 top-6 z-[70] flex max-w-sm items-start gap-3 rounded-[18px] border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3.5 shadow-[0_18px_40px_rgba(11,30,107,0.25)]">
          <p className="m-0 flex-1 text-sm font-bold text-[#C71E7B]">{toast}</p>
          <button type="button" aria-label="Dismiss" onClick={() => setToast('')} className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-xs font-extrabold text-[#0B1E6B]">×</button>
        </div>
      )}

      <p className="m-0 max-w-[680px] text-[17px] leading-[1.6] text-[#4A5588]">
        Add your best photos, videos and audio. Videos can be uploaded or linked from YouTube or Vimeo.
      </p>

      <PortfolioSummary existingProfile={existingProfile} counts={mediaCounts} hasPhoto={Boolean(preview)} />

      <div className="border-t border-[#0B1E6B]/12 pb-1.5 pt-[30px]">
        <h2 className="font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">Profile photo</h2>
        <div className="mt-1.5 text-sm text-[#4A5588]">Required. A clear headshot with simple background.</div>

        <div className="mt-5 flex flex-wrap gap-7">
          <div className="min-w-0 flex-[1_1_320px]">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`flex w-full flex-col items-center rounded-[16px] border-2 border-dashed px-[26px] py-[26px] text-center transition-colors ${
                dragging ? 'border-[#FF4FA3] bg-[#FFEAF4]' : 'border-[#0B1E6B]/20 bg-[#F6F7FC] hover:border-[#FF4FA3]'
              }`}
            >
              <span className="text-[16px] font-extrabold text-[#0B1E6B]">Drop a file here</span>
              <span className="mt-1.5 text-[13px] text-[#4A5588]">JPEG, PNG or WebP · 5 MB · at least 400 × 400 px</span>
              <span className="mt-3.5 inline-block rounded-[12px] bg-[#0B1E6B] px-[22px] py-[11px] text-sm font-extrabold text-white">Choose file</span>
            </button>

            <div className="mt-4 flex flex-col">
              <div className="flex justify-between gap-2.5 border-b border-[#0B1E6B]/10 py-2.5 text-sm">
                <span className="font-bold text-[#4A5588]">Formats</span>
                <span className="text-right font-extrabold text-[#0B1E6B]">JPEG, PNG, WebP</span>
              </div>
              <div className="flex justify-between gap-2.5 border-b border-[#0B1E6B]/10 py-2.5 text-sm">
                <span className="font-bold text-[#4A5588]">Max size</span>
                <span className="text-right font-extrabold text-[#0B1E6B]">5 MB</span>
              </div>
              <div className="flex justify-between gap-2.5 border-b border-[#0B1E6B]/10 py-2.5 text-sm">
                <span className="font-bold text-[#4A5588]">Min size</span>
                <span className="text-right font-extrabold text-[#0B1E6B]">400 × 400 px</span>
              </div>
            </div>

            {error && (
              <p className="mt-3 rounded-[12px] bg-[#FFEAF4] px-4 py-2.5 text-sm font-bold text-[#C71E7B]">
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
              <div className="aspect-square w-full max-w-[220px] flex-none overflow-hidden rounded-[16px] border-[5px] border-[#FF4FA3] bg-[#0B1E6B] sm:w-[220px]">
                {preview ? (
                  <img src={preview} alt="Profile photo preview" className="h-full w-full object-cover object-[50%_15%]" />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#F6F7FC] text-center">
                    <ImagePlus className="h-8 w-8 text-[#0B1E6B]/40" />
                    <span className="text-xs font-extrabold text-[#4A5588]">No photo yet</span>
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-1 basis-[220px] flex-col gap-3">
                <div className="rounded-[14px] bg-[#F6F7FC] px-[18px] py-3.5">
                  <div className="text-[13px] font-extrabold text-[#0B1E6B]">Composition</div>
                  <div className="mt-1 text-sm leading-normal text-[#4A5588]">Clear headshot, good lighting, minimal editing.</div>
                </div>
                <div className="rounded-[14px] bg-[#F6F7FC] px-[18px] py-3.5">
                  <div className="text-[13px] font-extrabold text-[#0B1E6B]">Background</div>
                  <div className="mt-1 text-sm leading-normal text-[#4A5588]">Clean or simple backdrop. Keep it professional.</div>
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

      <div className=" pt-[30px]">
        <PortfolioTab existingProfile={existingProfile} showSummary={false} showLibrary={false} onCountsChange={setMediaCounts} />
      </div>

      <div className=" pt-[30px]">
        <CareerCourseTab existingProfile={existingProfile} />
      </div>

      {existingProfile?.image && !file && (
        <div className="text-right">
          <button
            type="button"
            onClick={handleSkip}
            className="text-sm font-extrabold text-[#C71E7B] hover:underline"
          >
            {isFirstTime ? 'Skip for now' : 'Keep current photo'}
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="rounded-[14px] bg-[#E8EBF8] px-[26px] py-[14px] text-sm font-extrabold text-[#0B1E6B] transition-colors hover:brightness-95"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => file && onSubmit(file)}
          disabled={loading || !file}
          className="rounded-[14px] bg-[#FF4FA3] px-8 py-[15px] text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Saving...' : isFirstTime ? 'Save and finish' : 'Save changes'}
        </button>
      </div>
    </div>
  );
};

export default Step5Photo;
