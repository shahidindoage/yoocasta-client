import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const schema = z.object({
  bioDescription: z.string().min(50, 'Bio must be at least 50 characters'),
  skillDescription: z.string().optional(),
  facebook: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  twitter: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  linkedin: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

interface Props {
  onSubmit: (data: any) => void;
  onBack: () => void;
  loading: boolean;
  existingProfile: any;
  isFirstTime: boolean;
}

const cardClass = 'flex flex-col gap-[18px] rounded-[32px] bg-[#FFEAF4] p-6 sm:px-8 sm:py-[30px]';
const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';

const Step4Bio = ({ onSubmit, onBack, loading, existingProfile, isFirstTime }: Props) => {
  const tp = existingProfile?.talentProfile;

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      bioDescription: tp?.bioDescription || '',
      skillDescription: tp?.skillDescription || '',
      facebook: tp?.facebook || '',
      twitter: tp?.twitter || '',
      linkedin: tp?.linkedin || '',
    }
  });

  const bioValue = watch('bioDescription', '');
  const isBioValid = bioValue.length >= 50;

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={cardClass}>
          <h2 className="font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">Bio</h2>

          <div>
            <div className="flex items-baseline justify-between gap-3">
              <label className={`${labelClass} mb-0`}>About you (required)</label>
              <span className={`text-xs font-bold ${isBioValid ? 'text-[#4A5588]' : 'text-[#C71E7B]'}`}>
                {bioValue?.length || 0} / 50 min
              </span>
            </div>
            <textarea
              {...register('bioDescription')}
              rows={5}
              placeholder="Tell us about yourself, your experience and what makes you unique"
              className={`${fieldClass} mt-1.5 resize-y leading-relaxed`}
            />
            {errors.bioDescription && (
              <p className="mt-1.5 text-xs font-bold text-[#C71E7B]">{errors.bioDescription.message as string}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Skills</label>
            <textarea
              {...register('skillDescription')}
              rows={5}
              placeholder="List your key skills"
              className={`${fieldClass} resize-y leading-relaxed`}
            />
          </div>
        </div>

        <div className={cardClass}>
          <h2 className="font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">
            Social links <span className="text-sm font-semibold text-[#4A5588]">optional</span>
          </h2>

          <div>
            <label className={labelClass}>LinkedIn</label>
            <input type="text" {...register('linkedin')} placeholder="https://linkedin.com/in/yourprofile" className={fieldClass} />
            {errors.linkedin && <p className="mt-1.5 text-xs font-bold text-[#C71E7B]">{errors.linkedin.message as string}</p>}
          </div>

          <div>
            <label className={labelClass}>Twitter / X</label>
            <input type="text" {...register('twitter')} placeholder="https://twitter.com/yourhandle" className={fieldClass} />
            {errors.twitter && <p className="mt-1.5 text-xs font-bold text-[#C71E7B]">{errors.twitter.message as string}</p>}
          </div>

          <div>
            <label className={labelClass}>Facebook</label>
            <input type="text" {...register('facebook')} placeholder="https://facebook.com/yourprofile" className={fieldClass} />
            {errors.facebook && <p className="mt-1.5 text-xs font-bold text-[#C71E7B]">{errors.facebook.message as string}</p>}
          </div>
        </div>
      </div>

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
            type="submit"
            disabled={loading}
            className="rounded-full bg-[#FF4FA3] px-[30px] py-3.5 text-sm font-extrabold text-[#0B1E6B] transition-transform active:scale-95 hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-60"
          >
            {loading ? 'Saving...' : isFirstTime ? 'Save & next →' : 'Save changes'}
          </button>
        </div>
      </div>
    </form>
  );
};

export default Step4Bio;
