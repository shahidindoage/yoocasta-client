import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { forgotPassword, verifyOtp, resetPassword } from '../../api/auth.api';

const emailSchema = z.object({ email: z.string().email('Valid email required') });
const otpSchema = z.object({ otp: z.string().length(6, 'OTP must be 6 digits') });
const passwordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Must contain uppercase, lowercase and number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const inputClass =
  'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-3 text-[15px] text-[#0B1E6B] outline-none transition placeholder:text-[#0B1E6B]/30 focus:border-[#FF4FA3] focus:ring-2 focus:ring-[#FF4FA3]/30';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const errorText = 'pt-1 text-xs font-medium text-[#C71E7B]';

const COPY = {
  email: {
    badge: 'Account recovery',
    title: 'Reset your password.',
    desc: 'Enter the email linked to your account and we will send a verification code.',
  },
  otp: {
    badge: 'Verification',
    title: 'Check your code.',
    desc: 'Enter the 6-digit code we sent to your inbox to continue.',
  },
  password: {
    badge: 'New password',
    title: 'Set a new password.',
    desc: 'Choose a strong password to secure your account.',
  },
} as const;

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<'email' | 'otp' | 'password'>('email');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const emailForm = useForm<z.infer<typeof emailSchema>>({ resolver: zodResolver(emailSchema) });
  const otpForm = useForm<z.infer<typeof otpSchema>>({ resolver: zodResolver(otpSchema) });
  const passwordForm = useForm<z.infer<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema) });

  const handleEmailSubmit = async (data: z.infer<typeof emailSchema>) => {
    try {
      setLoading(true);
      setError('');
      await forgotPassword(data.email);
      setEmail(data.email);
      setStep('otp');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (data: z.infer<typeof otpSchema>) => {
    try {
      setLoading(true);
      setError('');
      await verifyOtp({ email, otp: data.otp });
      setStep('password');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (data: z.infer<typeof passwordSchema>) => {
    try {
      setLoading(true);
      setError('');
      await resetPassword({ email, otp: otpForm.getValues('otp'), password: data.password });
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const copy = COPY[step];

  return (
    <section className="relative overflow-hidden bg-[#0B1E6B] font-jakarta">
      <div className="pointer-events-none absolute -right-[70px] -top-[70px] h-[160px] w-[160px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[100px] sm:-top-[140px] sm:h-[420px] sm:w-[420px]" />

      <div className="relative mx-auto max-w-[560px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-16">
        <div className="text-center text-white">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">{copy.badge}</div>
          <h1 className="mt-2.5 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] sm:text-[48px]">
            {copy.title}
          </h1>
          <p className="mt-3.5 text-[17px]">{copy.desc}</p>
        </div>

        <div className="mt-8 rounded-[36px] bg-white p-6 sm:p-10">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {(['email', 'otp', 'password'] as const).map((s, i) => {
                const index = ['email', 'otp', 'password'].indexOf(step);
                const reached = i <= index;
                return (
                  <div key={s} className="flex items-center gap-2">
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-extrabold"
                      style={reached ? { background: '#FF4FA3', color: '#0B1E6B' } : { background: '#FFEAF4', color: '#0B1E6B' }}
                    >
                      {i + 1}
                    </span>
                    {i < 2 && (
                      <span
                        className="h-1 w-8 rounded-full"
                        style={{ background: i < index ? '#FF4FA3' : '#FFEAF4' }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <span className="text-[12px] font-bold text-[#4A5588]">
              Step {['email', 'otp', 'password'].indexOf(step) + 1} of 3
            </span>
          </div>

          {error && (
            <div className="mb-[18px] flex items-center gap-2 rounded-[14px] border-2 border-[#FF4FA3]/30 bg-[#FFEAF4] px-4 py-3 text-[13px] font-bold text-[#C71E7B]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C71E7B]" />
              {error}
            </div>
          )}

          {step === 'email' && (
            <form onSubmit={emailForm.handleSubmit(handleEmailSubmit)} className="grid gap-[18px]">
              <label className="block min-w-0">
                <span className={labelClass}>Email</span>
                <input
                  type="email"
                  placeholder="you@example.com"
                  {...emailForm.register('email')}
                  className={inputClass}
                />
                {emailForm.formState.errors.email && (
                  <p className={errorText}>{emailForm.formState.errors.email.message}</p>
                )}
              </label>

              <button
                type="submit"
                disabled={loading}
                className="rounded-full bg-[#FF4FA3] px-4 py-4 text-center text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Sending code...' : 'Send code'}
              </button>

              <div className="text-center text-[14px] text-[#0B1E6B]">
                Remembered it?{' '}
                <Link to="/login" className="font-extrabold text-[#C71E7B] hover:underline">
                  Back to login
                </Link>
              </div>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={otpForm.handleSubmit(handleOtpSubmit)} className="grid gap-[18px]">
              <label className="block min-w-0">
                <span className={labelClass}>Verification code</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="000000"
                  {...otpForm.register('otp')}
                  className={`${inputClass} text-center text-lg font-bold tracking-[0.5em]`}
                />
                {otpForm.formState.errors.otp && (
                  <p className={`${errorText} text-center`}>{otpForm.formState.errors.otp.message}</p>
                )}
              </label>

              <p className="text-center text-[13px] text-[#4A5588]">
                Code sent to <span className="font-bold text-[#0B1E6B]">{email}</span>
              </p>

              <button
                type="submit"
                disabled={loading}
                className="rounded-full bg-[#FF4FA3] px-4 py-4 text-center text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Verifying...' : 'Verify code'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setError('');
                }}
                className="text-center text-[14px] font-bold text-[#C71E7B] hover:underline"
              >
                Change email address
              </button>
            </form>
          )}

          {step === 'password' && (
            <form onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)} className="grid gap-[18px]">
              <label className="block min-w-0">
                <span className={labelClass}>New password</span>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a password"
                    {...passwordForm.register('password')}
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#0B1E6B]/50 transition hover:text-[#0B1E6B]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {passwordForm.formState.errors.password && (
                  <p className={errorText}>{passwordForm.formState.errors.password.message}</p>
                )}
              </label>

              <label className="block min-w-0">
                <span className={labelClass}>Confirm password</span>
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="Repeat password"
                    {...passwordForm.register('confirmPassword')}
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#0B1E6B]/50 transition hover:text-[#0B1E6B]"
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {passwordForm.formState.errors.confirmPassword && (
                  <p className={errorText}>{passwordForm.formState.errors.confirmPassword.message}</p>
                )}
              </label>

              <button
                type="submit"
                disabled={loading}
                className="rounded-full bg-[#FF4FA3] px-4 py-4 text-center text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Resetting...' : 'Reset password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default ForgotPassword;
