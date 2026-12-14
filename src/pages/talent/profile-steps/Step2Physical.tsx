import { useForm } from 'react-hook-form';

interface Props {
  onSubmit: (data: any) => void;
  onBack: () => void;
  loading: boolean;
  existingProfile: any;
  isFirstTime: boolean;
}

const inputClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3] disabled:cursor-not-allowed disabled:text-[#4A5588]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const cardClass = 'min-w-0 rounded-[32px] bg-[#FFEAF4] p-6 sm:px-8 sm:py-[30px]';

const Step2Physical = ({ onSubmit, onBack, loading, existingProfile, isFirstTime }: Props) => {
  const tp = existingProfile?.talentProfile;

  const { register, handleSubmit } = useForm({
    defaultValues: {
      height: tp?.height || '',
      weight: tp?.weight || '',
      hairColor: tp?.hairColor || '',
      hairType: tp?.hairType || '',
      hairLength: tp?.hairLength || '',
      eyeColor: tp?.eyeColor || '',
      chest: tp?.chest || '',
      waist: tp?.waist || '',
      shoeSize: tp?.shoeSize || '',
      bodyStructure: tp?.bodyStructure || '',
      tattoo: tp?.tattoo || '',
    }
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={cardClass}>
          <h2 className="font-grotesque text-2xl font-extrabold text-[#0B1E6B]">Body</h2>
          <div className="mt-[18px] grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block min-w-0">
              <span className={labelClass}>Height (cm)</span>
              <input type="number" {...register('height')} placeholder="e.g. 175" className={inputClass} />
            </label>

            <label className="block min-w-0">
              <span className={labelClass}>Weight (kg)</span>
              <input type="number" {...register('weight')} placeholder="e.g. 70" className={inputClass} />
            </label>

            <label className="block min-w-0">
              <span className={labelClass}>Body structure</span>
              <select {...register('bodyStructure')} className={inputClass}>
                <option value="">Select</option>
                {['Slim', 'Athletic', 'Average', 'Heavy', 'Muscular'].map(b => (
                  <option key={b} value={b.toLowerCase()}>{b}</option>
                ))}
              </select>
            </label>

            <label className="block min-w-0">
              <span className={labelClass}>Chest (cm)</span>
              <input type="number" {...register('chest')} placeholder="e.g. 90" className={inputClass} />
            </label>

            <label className="block min-w-0">
              <span className={labelClass}>Waist (cm)</span>
              <input type="number" {...register('waist')} placeholder="e.g. 75" className={inputClass} />
            </label>

            <label className="block min-w-0">
              <span className={labelClass}>Shoe size (EU)</span>
              <input type="number" {...register('shoeSize')} placeholder="e.g. 42" className={inputClass} />
            </label>

            <label className="block min-w-0">
              <span className={labelClass}>Tattoo</span>
              <select {...register('tattoo')} className={inputClass}>
                <option value="">Select</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </label>
          </div>
        </div>

        <div className={cardClass}>
          <h2 className="font-grotesque text-2xl font-extrabold text-[#0B1E6B]">Hair and eyes</h2>
          <div className="mt-[18px] grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block min-w-0">
              <span className={labelClass}>Hair color</span>
              <select {...register('hairColor')} className={inputClass}>
                <option value="">Select</option>
                {['Black', 'Brown', 'Blonde', 'Red', 'Grey', 'White', 'Other'].map(c => (
                  <option key={c} value={c.toLowerCase()}>{c}</option>
                ))}
              </select>
            </label>

            <label className="block min-w-0">
              <span className={labelClass}>Hair type</span>
              <select {...register('hairType')} className={inputClass}>
                <option value="">Select</option>
                {['Straight', 'Wavy', 'Curly', 'Coily', 'Bald'].map(t => (
                  <option key={t} value={t.toLowerCase()}>{t}</option>
                ))}
              </select>
            </label>

            <label className="block min-w-0">
              <span className={labelClass}>Hair length</span>
              <select {...register('hairLength')} className={inputClass}>
                <option value="">Select</option>
                {['Short', 'Medium', 'Long', 'Very Long', 'Bald'].map(l => (
                  <option key={l} value={l.toLowerCase()}>{l}</option>
                ))}
              </select>
            </label>

            <label className="block min-w-0">
              <span className={labelClass}>Eye color</span>
              <select {...register('eyeColor')} className={inputClass}>
                <option value="">Select</option>
                {['Brown', 'Black', 'Blue', 'Green', 'Grey', 'Hazel', 'Other'].map(c => (
                  <option key={c} value={c.toLowerCase()}>{c}</option>
                ))}
              </select>
            </label>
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

export default Step2Physical;
