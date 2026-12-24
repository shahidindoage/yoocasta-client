import { useState } from 'react';
import { Lock, Plus, X } from 'lucide-react';

interface Props {
  onSubmit: (data: any) => void;
  onBack: () => void;
  loading: boolean;
  existingProfile: any;
  isFirstTime: boolean;
}

type PlatformKey = 'linkedin' | 'twitter' | 'facebook';

const PLATFORMS: { key: PlatformKey; label: string; placeholder: string }[] = [
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/yourprofile' },
  { key: 'twitter', label: 'X', placeholder: 'https://x.com/yourhandle' },
  { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/yourprofile' },
];

const inputClass =
  'w-full rounded-[12px] border-[1.5px] border-transparent bg-[#F1F3FA] px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';

const Step4Bio = ({ onSubmit, onBack, loading, existingProfile, isFirstTime }: Props) => {
  const tp = existingProfile?.talentProfile;

  const [bioDescription, setBioDescription] = useState(tp?.bioDescription || '');
  const [skillDescription, setSkillDescription] = useState(tp?.skillDescription || '');
  const [rows, setRows] = useState<{ platform: PlatformKey; url: string }[]>(() => {
    const existing = PLATFORMS
      .filter(p => (tp?.[p.key] || '').trim())
      .map(p => ({ platform: p.key, url: tp[p.key] as string }));
    return existing.length ? existing : [{ platform: 'linkedin', url: '' }];
  });
  const [error, setError] = useState('');

  const usedPlatforms = rows.map(r => r.platform);
  const availableToAdd = PLATFORMS.filter(p => !usedPlatforms.includes(p.key));

  const addRow = () => {
    if (availableToAdd.length === 0) return;
    setRows(prev => [...prev, { platform: availableToAdd[0].key, url: '' }]);
  };

  const removeRow = (idx: number) => {
    setRows(prev => prev.filter((_, i) => i !== idx));
  };

  const updateRow = (idx: number, patch: Partial<{ platform: PlatformKey; url: string }>) => {
    setRows(prev => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (bioDescription.trim().length < 50) {
      setError('Bio must be at least 50 characters');
      return;
    }
    const links: Record<PlatformKey, string> = { linkedin: '', twitter: '', facebook: '' };
    for (const row of rows) {
      const url = row.url.trim();
      if (!url) continue;
      try {
        const parsed = new URL(url);
        if (!/^https?:$/.test(parsed.protocol)) throw new Error('bad');
      } catch {
        setError(`Please enter a valid URL for ${PLATFORMS.find(p => p.key === row.platform)?.label}.`);
        return;
      }
      links[row.platform] = url;
    }
    onSubmit({
      bioDescription,
      skillDescription,
      facebook: links.facebook,
      twitter: links.twitter,
      linkedin: links.linkedin,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
      <p className="m-0 max-w-[680px] text-[17px] leading-[1.6] text-[#4A5588]">
        A short bio helps casting directors choose you. Social links are optional.
      </p>

      {error && (
        <div className="rounded-[14px] bg-[#FFEAF4] px-4 py-3 text-sm font-bold text-[#C71E7B]">{error}</div>
      )}

      <div className="border-t border-[#0B1E6B]/12 pb-1.5 pt-[30px]">
        <h2 className="font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">About you</h2>
        <div className="mt-[20px]">
          <label className="block">
            <span className={labelClass}>Bio (required)</span>
            <textarea
              rows={5}
              value={bioDescription}
              onChange={(e) => setBioDescription(e.target.value)}
              placeholder="Tell casting directors who you are, your look and what you love to do."
              className={`${inputClass} resize-y leading-relaxed`}
            />
          </label>
          <div className="mt-4">
            <label className="block min-w-0">
              <span className={labelClass}>Skills</span>
              <input
                type="text"
                value={skillDescription}
                onChange={(e) => setSkillDescription(e.target.value)}
                placeholder="Acting, dancing, voice over"
                className={inputClass}
              />
            </label>
          </div>
        </div>
      </div>

      <div className="border-t border-[#0B1E6B]/12 pb-1.5 pt-[30px]">
        <h2 className="font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">Social links</h2>
        <div className="mt-1.5 text-sm text-[#4A5588]">Optional. Add as many as you like.</div>

        <div className="mt-[20px] flex flex-col gap-3">
          {rows.map((row, idx) => {
            const meta = PLATFORMS.find(p => p.key === row.platform) || PLATFORMS[0];
            return (
              <div key={idx} className="flex flex-wrap items-start gap-3">
                <label className="block w-full shrink-0 sm:w-[200px] sm:flex-none">
                  <span className="sr-only">Platform</span>
                  <select
                    value={row.platform}
                    onChange={(e) => updateRow(idx, { platform: e.target.value as PlatformKey })}
                    className={`${inputClass} cursor-pointer`}
                  >
                    {PLATFORMS.map(p => (
                      <option key={p.key} value={p.key} disabled={p.key !== row.platform && usedPlatforms.includes(p.key)}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block min-w-0 flex-[1_1_280px]">
                  <span className="sr-only">Link</span>
                  <input
                    type="text"
                    value={row.url}
                    onChange={(e) => updateRow(idx, { url: e.target.value })}
                    placeholder={meta.placeholder}
                    className={inputClass}
                  />
                </label>
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRow(idx)}
                    aria-label="Remove link"
                    className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#E8EBF8] text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                  >
                    <X className="h-4 w-4" strokeWidth={2.4} />
                  </button>
                )}
              </div>
            );
          })}

          {availableToAdd.length > 0 && (
            <button
              type="button"
              onClick={addRow}
              className="flex items-center gap-1.5 self-start rounded-[12px] bg-[#E8EBF8] px-[18px] py-[11px] text-sm font-extrabold text-[#0B1E6B] transition-colors hover:brightness-95"
            >
              <Plus className="h-4 w-4" strokeWidth={2.6} /> Add another link
            </button>
          )}
        </div>

        <div className="mt-[18px] flex items-start gap-3 rounded-[14px] bg-[#FFEAF4] px-[18px] py-4">
          <Lock className="mt-0.5 h-5 w-5 flex-none text-[#0B1E6B]" strokeWidth={2} />
          <span className="text-sm leading-[1.55] text-[#0B1E6B]">
            On your public profile visitors only see the social icons, and they are not clickable. Clickable links are visible to Yoocasta admins and the casting team.
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="rounded-[14px] bg-[#E8EBF8] px-[26px] py-[14px] text-sm font-extrabold text-[#0B1E6B] transition-colors hover:brightness-95"
        >
          Back
        </button>
        <button
          type="submit"
          disabled={loading}
          className="rounded-[14px] bg-[#FF4FA3] px-8 py-[15px] text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Saving...' : isFirstTime ? 'Save and next' : 'Save changes'}
        </button>
      </div>
    </form>
  );
};

export default Step4Bio;