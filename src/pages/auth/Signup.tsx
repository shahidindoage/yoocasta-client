import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { registerTalent, registerRecruiter } from '../../api/auth.api';
import { useAuthStore } from '../../store/authStore';
import { countryCodes } from '../../constants/countryCodes';

type Mode = 'talent' | 'business';

const INK = '#0B1E6B';
const BRAND = '#FF4FA3';

const inputClass =
  'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-3 text-[15px] text-[#0B1E6B] outline-none transition placeholder:text-[#0B1E6B]/30 focus:border-[#FF4FA3] focus:ring-2 focus:ring-[#FF4FA3]/30';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Must contain a capital letter, lowercase and number');

const phoneSchema = z
  .string()
  .min(7, 'Phone number is too short')
  .max(15, 'Phone number is too long')
  .regex(/^[\d\s\-().+]+$/, 'Phone number contains invalid characters');

const acceptTermsSchema = z
  .boolean()
  .refine((value) => value === true, { message: 'Please accept the Terms of Service and Privacy Policy' });

const talentSchema = z
  .object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.string().email('Valid email required'),
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    acceptTerms: acceptTermsSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const businessSchema = z
  .object({
    companyName: z.string().min(1, 'Company name is required'),
    contactPerson: z.string().min(1, 'Contact person is required'),
    email: z.string().email('Valid email required'),
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    acceptTerms: acceptTermsSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type TalentData = z.infer<typeof talentSchema>;
type BusinessData = z.infer<typeof businessSchema>;

function readServerError(err: any): string {
  const data = err?.response?.data;
  if (data?.errors && Array.isArray(data.errors)) {
    const specific = data.errors.map((e: any) => e.msg).join(' | ');
    return `${data.message}: ${specific}`;
  }
  return data?.message || 'Registration failed';
}

function ErrorCallout({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="mb-[18px] flex items-center gap-2 rounded-[14px] border-2 border-[#FF4FA3]/30 bg-[#FFEAF4] px-4 py-3 text-[13px] font-bold text-[#C71E7B]">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C71E7B]" />
      {message}
    </div>
  );
}

function PasswordField({
  label,
  placeholder,
  error,
  registration,
}: {
  label: string;
  placeholder: string;
  error?: string;
  registration: ReturnType<ReturnType<typeof useForm>['register']>;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="block min-w-0">
      <span className={labelClass}>{label}</span>
      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          {...registration}
          className={`${inputClass} pr-11`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#0B1E6B]/50 transition hover:text-[#0B1E6B]"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && <p className="pt-1 text-xs font-medium text-[#C71E7B]">{error}</p>}
    </label>
  );
}

function PhoneField({
  registration,
  error,
  onCodeChange,
}: {
  registration: ReturnType<ReturnType<typeof useForm>['register']>;
  error?: string;
  onCodeChange: (code: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(
    countryCodes.find((c) => c.code === '+971') || countryCodes[0]
  );
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const filtered = countryCodes.filter(
    (c) => !search.trim() || `${c.code} ${c.name}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <label className="block min-w-0">
      <span className={labelClass}>Phone number</span>
      <div className="flex gap-2.5">
        <div className="relative w-[132px] shrink-0">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-full w-full items-center justify-between gap-1 rounded-[14px] border-2 border-[#0B1E6B] bg-white px-3 py-3 text-[15px] font-semibold text-[#0B1E6B] outline-none transition focus:border-[#FF4FA3]"
          >
            <span className="truncate">
              {selected.flag} {selected.code}
            </span>
            <span className="text-xs text-[#0B1E6B]/40">▾</span>
          </button>
          {open && (
            <div
              ref={dropdownRef}
              className="absolute left-0 top-full z-50 mt-1 w-72 overflow-hidden rounded-[14px] border-2 border-[#0B1E6B] bg-white shadow-xl"
            >
              <div className="border-b border-[#0B1E6B]/10 p-2">
                <input
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search country or code..."
                  className="w-full rounded-lg border border-[#0B1E6B]/20 bg-[#FFEAF4]/40 px-3 py-2 text-xs text-[#0B1E6B] outline-none focus:border-[#0B1E6B]"
                />
              </div>
              <div className="max-h-56 overflow-y-auto">
                {filtered.map((c) => (
                  <button
                    key={c.code + c.name}
                    type="button"
                    onClick={() => {
                      setSelected(c);
                      onCodeChange(c.code);
                      setOpen(false);
                      setSearch('');
                    }}
                    className={`flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-[#0B1E6B] transition hover:bg-[#FFEAF4] ${
                      c.code === selected.code ? 'bg-[#FFEAF4] font-bold' : ''
                    }`}
                  >
                    <span>{c.flag}</span>
                    <span>{c.code}</span>
                    <span className="truncate text-[#0B1E6B]/60">{c.name}</span>
                  </button>
                ))}
                {filtered.length === 0 && (
                  <p className="px-3 py-4 text-center text-xs text-[#0B1E6B]/40">No matching country</p>
                )}
              </div>
            </div>
          )}
        </div>
        <input
          type="tel"
          placeholder="50 000 0000"
          {...registration}
          className={`${inputClass} flex-1`}
        />
      </div>
      {error && <p className="pt-1 text-xs font-medium text-[#C71E7B]">{error}</p>}
    </label>
  );
}

function TermsField({
  registration,
  error,
}: {
  registration: ReturnType<ReturnType<typeof useForm>['register']>;
  error?: string;
}) {
  return (
    <div className="sm:col-span-2">
      <label className="flex items-start gap-2.5 text-[14px] text-[#0B1E6B]">
        <input
          type="checkbox"
          {...registration}
          className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded accent-[#0B1E6B]"
        />
        <span>
          I agree to the{' '}
          <Link to="/terms" className="font-bold text-[#C71E7B] underline underline-offset-2">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link to="/privacy" className="font-bold text-[#C71E7B] underline underline-offset-2">
            Privacy Policy
          </Link>
        </span>
      </label>
      {error && <p className="pt-1 text-xs font-medium text-[#C71E7B]">{error}</p>}
    </div>
  );
}

function SubmitRow({ loading, label }: { loading: boolean; label: string }) {
  return (
    <>
      <button
        type="submit"
        disabled={loading}
        className="col-span-full mt-1 rounded-full bg-[#FF4FA3] px-4 py-4 text-center text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Creating account...' : label}
      </button>
      <div className="col-span-full text-center text-[14px] text-[#0B1E6B]">
        Already registered?{' '}
        <Link to="/login" className="font-extrabold text-[#C71E7B] hover:underline">
          Sign in
        </Link>
      </div>
    </>
  );
}

function TalentForm() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [phoneCode, setPhoneCode] = useState('+971');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TalentData>({
    resolver: zodResolver(talentSchema),
    defaultValues: { acceptTerms: false },
  });

  const onSubmit = async (data: TalentData) => {
    try {
      setLoading(true);
      setError('');
      const { confirmPassword, acceptTerms, ...payload } = data;
      void confirmPassword;
      void acceptTerms;
      if (payload.phone) payload.phone = `${phoneCode} ${payload.phone}`;
      const res = await registerTalent(payload);
      const { user, accessToken, refreshToken } = res.data.data;
      setAuth(user, accessToken, refreshToken);
      navigate('/verify-email-otp');
    } catch (err: any) {
      setError(readServerError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ErrorCallout message={error} />
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-[18px] sm:grid-cols-2">
        <label className="block min-w-0">
          <span className={labelClass}>First name</span>
          <input type="text" placeholder="First name" {...register('firstName')} className={inputClass} />
          {errors.firstName && <p className="pt-1 text-xs font-medium text-[#C71E7B]">{errors.firstName.message}</p>}
        </label>

        <label className="block min-w-0">
          <span className={labelClass}>Last name</span>
          <input type="text" placeholder="Last name" {...register('lastName')} className={inputClass} />
          {errors.lastName && <p className="pt-1 text-xs font-medium text-[#C71E7B]">{errors.lastName.message}</p>}
        </label>

        <label className="block min-w-0 sm:col-span-2">
          <span className={labelClass}>Email</span>
          <input type="email" placeholder="you@example.com" {...register('email')} className={inputClass} />
          {errors.email && <p className="pt-1 text-xs font-medium text-[#C71E7B]">{errors.email.message}</p>}
        </label>

        <div className="sm:col-span-2">
          <PhoneField
            registration={register('phone')}
            error={errors.phone?.message}
            onCodeChange={setPhoneCode}
          />
        </div>

        <PasswordField
          label="Password"
          placeholder="Create a password"
          error={errors.password?.message}
          registration={register('password')}
        />
        <PasswordField
          label="Confirm password"
          placeholder="Repeat password"
          error={errors.confirmPassword?.message}
          registration={register('confirmPassword')}
        />

        <TermsField registration={register('acceptTerms')} error={errors.acceptTerms?.message} />

        <SubmitRow loading={loading} label="Create account" />
      </form>
    </>
  );
}

function BusinessForm() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [phoneCode, setPhoneCode] = useState('+971');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BusinessData>({
    resolver: zodResolver(businessSchema),
    defaultValues: { acceptTerms: false },
  });

  const onSubmit = async (data: BusinessData) => {
    try {
      setLoading(true);
      setError('');
      const { confirmPassword, acceptTerms, ...payload } = data;
      void confirmPassword;
      void acceptTerms;
      if (payload.phone) payload.phone = `${phoneCode} ${payload.phone}`;
      const res = await registerRecruiter(payload);
      const { user, accessToken, refreshToken } = res.data.data;
      setAuth(user, accessToken, refreshToken);
      navigate('/verify-email-otp');
    } catch (err: any) {
      setError(readServerError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ErrorCallout message={error} />
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-[18px] sm:grid-cols-2">
        <label className="block min-w-0">
          <span className={labelClass}>Company name</span>
          <input type="text" placeholder="Company name" {...register('companyName')} className={inputClass} />
          {errors.companyName && (
            <p className="pt-1 text-xs font-medium text-[#C71E7B]">{errors.companyName.message}</p>
          )}
        </label>

        <label className="block min-w-0">
          <span className={labelClass}>Contact person</span>
          <input type="text" placeholder="Contact person" {...register('contactPerson')} className={inputClass} />
          {errors.contactPerson && (
            <p className="pt-1 text-xs font-medium text-[#C71E7B]">{errors.contactPerson.message}</p>
          )}
        </label>

        <label className="block min-w-0 sm:col-span-2">
          <span className={labelClass}>Email</span>
          <input type="email" placeholder="you@example.com" {...register('email')} className={inputClass} />
          {errors.email && <p className="pt-1 text-xs font-medium text-[#C71E7B]">{errors.email.message}</p>}
        </label>
        <div className="sm:col-span-2">
          <PhoneField
            registration={register('phone')}
            error={errors.phone?.message}
            onCodeChange={setPhoneCode}
          />
        </div>

        <PasswordField
          label="Password"
          placeholder="Create a password"
          error={errors.password?.message}
          registration={register('password')}
        />
        <PasswordField
          label="Confirm password"
          placeholder="Repeat password"
          error={errors.confirmPassword?.message}
          registration={register('confirmPassword')}
        />

        <TermsField registration={register('acceptTerms')} error={errors.acceptTerms?.message} />

        <SubmitRow loading={loading} label="Create account" />
      </form>
    </>
  );
}

export default function Signup() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const mode: Mode = pathname.includes('recruiter') ? 'business' : 'talent';

  const switchTab = (next: Mode) => {
    navigate(next === 'business' ? '/signup/recruiter' : '/signup/talent');
  };

  const tabs: { id: Mode; label: string }[] = [
    { id: 'talent', label: 'Talent' },
    { id: 'business', label: 'Business' },
  ];

  return (
    <section className="relative overflow-hidden bg-[#0B1E6B] font-jakarta">
      <div className="pointer-events-none absolute -bottom-[70px] -left-[70px] h-[160px] w-[160px] rounded-full bg-[#FF4FA3] opacity-90 sm:-bottom-40 sm:-left-[120px] sm:h-[440px] sm:w-[440px]" />

      <div className="relative mx-auto max-w-[760px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-16">
        <div className="text-center text-white">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">
            {mode === 'talent' ? 'Talent portal' : 'Business portal'}
          </div>
          <h1 className="mt-2.5 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] sm:text-[56px]">
            {mode === 'talent' ? 'Join as a talent.' : 'Join as a business.'}
          </h1>
          <p className="mt-3.5 text-[17px]">
            {mode === 'talent'
              ? 'Create your profile and connect with top recruiters.'
              : 'Create your company profile and connect with top talent.'}
          </p>
        </div>

        <div className="mt-8 rounded-[36px] bg-white p-6 sm:p-10">
          <div role="tablist" aria-label="Account type" className="mb-6 flex gap-2">
            {tabs.map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  className="rounded-full px-[18px] py-[9px] text-[14px] font-bold text-[#0B1E6B] transition"
                  style={
                    active
                      ? { background: BRAND, border: `2px solid ${BRAND}` }
                      : { background: 'transparent', border: `2px solid ${INK}` }
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {mode === 'talent' ? <TalentForm /> : <BusinessForm />}
        </div>
      </div>
    </section>
  );
}
