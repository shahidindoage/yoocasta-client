import { useState, useRef, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/authStore';
import { FormOptions } from '../ProfileSetup';

interface Props {
  options: FormOptions;
  onSubmit: (data: any) => void;
  loading: boolean;
  existingProfile: any;
  isFirstTime: boolean;
}

const inputClass =
  'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3] disabled:cursor-not-allowed disabled:text-[#4A5588]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const cardClass = 'min-w-0 rounded-[32px] bg-[#FFEAF4] p-6 sm:px-8 sm:py-[30px]';

const MultiSelect = ({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: { id: string; name: string }[];
  selected: string[];
  onToggle: (id: string) => void;
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const selectedNames = options.filter(o => selected.includes(o.id)).map(o => o.name);
  const filteredOptions = options.filter(o => o.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`${inputClass} flex items-center justify-between gap-3 text-left`}
      >
        <span className={`truncate ${selectedNames.length ? '' : 'text-[#4A5588]/50'}`}>
          {selectedNames.length ? selectedNames.join(', ') : label}
        </span>
        <span className={`flex-none text-xs text-[#0B1E6B]/50 transition-transform ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-full overflow-hidden rounded-2xl border-2 border-[#0B1E6B] bg-white shadow-[0_18px_40px_-18px_rgba(11,30,107,0.45)]">
          <div className="border-b border-[#0B1E6B]/15 p-2">
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${label.toLowerCase()}...`}
              aria-label={`Search ${label}`}
              className="w-full rounded-full border-2 border-[#0B1E6B] px-3 py-1.5 text-[13px] font-semibold text-[#0B1E6B] outline-none placeholder:text-[#4A5588] focus:border-[#FF4FA3]"
            />
          </div>
          <div className="max-h-44 overflow-y-auto p-1.5">
            {options.length === 0 && (
              <p className="px-3 py-2 text-xs font-semibold text-[#4A5588]">No options available</p>
            )}
            {options.length > 0 && filteredOptions.length === 0 && (
              <p className="px-3 py-2 text-xs font-semibold text-[#4A5588]">No options found</p>
            )}
            {filteredOptions.map((opt) => (
            <label
              key={opt.id}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
            >
              <input
                type="checkbox"
                checked={selected.includes(opt.id)}
                onChange={() => onToggle(opt.id)}
                className="h-4 w-4 accent-[#FF4FA3]"
              />
              {opt.name}
            </label>
          ))}
          </div>
        </div>
      )}
    </div>
  );
};

const Step1BasicInfo = ({ options, onSubmit, loading, existingProfile, isFirstTime }: Props) => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const tp = existingProfile?.talentProfile;

  const { register, handleSubmit, watch, setValue, control, formState: { errors } } = useForm({
    defaultValues: {
      middleName: existingProfile?.middleName || '',
      whatsappNo: existingProfile?.whatsappNo || '',
      dob: tp?.dob ? new Date(tp.dob).toISOString().split('T')[0] : '',
      age: tp?.age?.toString() || '',
      gender: tp?.gender || '',
      nationalityId: existingProfile?.nationalityId || '',
      ethnicityId: tp?.ethnicityId || '',
      languageIds: tp?.languages?.map((l: any) => l.languageId) || [],
      dialectIds: tp?.dialects?.map((d: any) => d.dialectId) || [],
      cityId: tp?.cityId || '',
      countryId: tp?.city?.country?.id || '',
      address: tp?.address || '',
    }
  });

  const dob = watch('dob');
  const countryId = watch('countryId');

  const calculateAge = (dobValue: string) => {
    if (!dobValue) return '';
    const birthDate = new Date(dobValue);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age.toString();
  };

  const filteredCities = countryId
    ? options.cities.filter((c: any) => c.country?.id === countryId)
    : options.cities;

  const handleToggle = (id: string, current: string[], fieldName: 'languageIds' | 'dialectIds') => {
    const updated = current.includes(id) ? current.filter(item => item !== id) : [...current, id];
    setValue(fieldName, updated);
  };

  const handleBack = () => {
    navigate(isFirstTime ? '/dashboard/talent' : '/dashboard/talent/profile');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className={cardClass}>
          <h2 className="font-grotesque text-2xl font-extrabold text-[#0B1E6B]">Basic info</h2>
          <div className="mt-[18px] grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block min-w-0">
              <span className={labelClass}>First name</span>
              <input value={user?.firstName || ''} disabled placeholder="Talent" className={inputClass} />
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Middle name</span>
              <input type="text" {...register('middleName')} placeholder="Optional" className={inputClass} />
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Last name</span>
              <input value={user?.lastName || ''} disabled placeholder="Surname" className={inputClass} />
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Email</span>
              <input value={user?.email || ''} disabled placeholder="talent@example.com" className={inputClass} />
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Phone</span>
              <input value={user?.phone || ''} disabled placeholder="+971 50 000 0000" className={inputClass} />
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>WhatsApp</span>
              <input type="text" {...register('whatsappNo')} placeholder="+971 00 000 0000" className={inputClass} />
            </label>
          </div>
        </div>

        <div className={cardClass}>
          <h2 className="font-grotesque text-2xl font-extrabold text-[#0B1E6B]">Personal</h2>
          <div className="mt-[18px] grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block min-w-0">
              <span className={labelClass}>Date of birth</span>
              <input
                type="date"
                {...register('dob')}
                onChange={(e) => {
                  setValue('dob', e.target.value);
                  setValue('age', calculateAge(e.target.value));
                }}
                className={inputClass}
              />
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Age</span>
              <input
                value={dob ? calculateAge(dob) : ''}
                disabled
                placeholder="Calculated from date of birth"
                className={inputClass}
              />
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Gender</span>
              <select {...register('gender', { required: 'Gender is required' })} className={inputClass}>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {errors.gender && <p className="mt-1 text-xs font-semibold text-[#C71E7B]">{errors.gender.message as string}</p>}
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Ethnicity</span>
              <select {...register('ethnicityId')} className={inputClass}>
                <option value="">Select</option>
                {options.ethnicities.map((e: any) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className={cardClass}>
          <h2 className="font-grotesque text-2xl font-extrabold text-[#0B1E6B]">Languages</h2>
          <div className="mt-[18px] grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <span className={labelClass}>Languages</span>
              <Controller
                name="languageIds"
                control={control}
                render={({ field }) => (
                  <MultiSelect
                    label="Select languages"
                    options={options.languages}
                    selected={field.value || []}
                    onToggle={(id) => handleToggle(id, field.value || [], 'languageIds')}
                  />
                )}
              />
            </div>

            <div className="min-w-0">
              <span className={labelClass}>Dialects</span>
              <Controller
                name="dialectIds"
                control={control}
                render={({ field }) => (
                  <MultiSelect
                    label="Select dialects"
                    options={options.dialects}
                    selected={field.value || []}
                    onToggle={(id) => handleToggle(id, field.value || [], 'dialectIds')}
                  />
                )}
              />
            </div>
          </div>
        </div>

        <div className={cardClass}>
          <h2 className="font-grotesque text-2xl font-extrabold text-[#0B1E6B]">Location</h2>
          <div className="mt-[18px] grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block min-w-0">
              <span className={labelClass}>Nationality</span>
              <select {...register('nationalityId')} className={inputClass}>
                <option value="">Select nationality</option>
                {options.nationalities.map((n: any) => (
                  <option key={n.id} value={n.id}>{n.name}</option>
                ))}
              </select>
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Country</span>
              <select
                {...register('countryId')}
                onChange={(e) => {
                  setValue('countryId', e.target.value);
                  setValue('cityId', '');
                }}
                className={inputClass}
              >
                <option value="">Select country</option>
                {options.countries.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>City</span>
              <select {...register('cityId')} className={inputClass}>
                <option value="">Select city</option>
                {filteredCities.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Address</span>
              <input type="text" {...register('address')} placeholder="Street, building, suite" className={inputClass} />
            </label>
          </div>
        </div>
      </div>

      <div className="mt-9 flex flex-wrap items-center justify-between gap-3 rounded-[28px] bg-[#0B1E6B] py-3 pl-6 pr-3 text-white sm:rounded-full sm:pl-[30px]">
        <span className="text-sm font-semibold text-white/80">Your details are private and secure</span>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleBack}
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

export default Step1BasicInfo;
