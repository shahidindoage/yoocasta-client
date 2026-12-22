import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { resendVerification } from '../../api/auth.api';
import api from '../../api/axios';

const inputClass =
  'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-3 text-[15px] text-[#0B1E6B] outline-none transition placeholder:text-[#0B1E6B]/30 focus:border-[#FF4FA3] focus:ring-2 focus:ring-[#FF4FA3]/30';

const VerifyEmailOtp = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuthStore();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resent, setResent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    try {
      setLoading(true);
      setError('');
      await api.post('/auth/verify-email-otp', { email: user.email, otp });
      updateUser({ isEmailVerified: true });
      navigate(user.role === 'TALENT' ? '/dashboard/talent/profile-setup' : '/dashboard/recruiter');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!user?.email) return;
    try {
      setError('');
      await resendVerification(user.email);
      setResent(true);
      setTimeout(() => setResent(false), 5000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to resend OTP');
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#0B1E6B] font-jakarta">
      <div className="pointer-events-none absolute -right-[70px] -top-[70px] h-[160px] w-[160px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[100px] sm:-top-[140px] sm:h-[420px] sm:w-[420px]" />

      <div className="relative mx-auto max-w-[560px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-16">
        <div className="text-center text-white">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Verify email</div>
          <h1 className="mt-2.5 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] sm:text-[48px]">
            Check your inbox.
          </h1>
          <p className="mt-3.5 text-[17px]">
            Enter the 6-digit code sent to{' '}
            <span className="font-extrabold">{user?.email || 'your email'}</span>
          </p>
        </div>

        <div className="mt-8 rounded-[36px] bg-white p-6 sm:p-10">
          <div className="mb-6 flex justify-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FFEAF4]">
              <MailCheck className="h-7 w-7 text-[#C71E7B]" />
            </span>
          </div>

          {error && (
            <div className="mb-[18px] flex items-center gap-2 rounded-[14px] border-2 border-[#FF4FA3]/30 bg-[#FFEAF4] px-4 py-3 text-[13px] font-bold text-[#C71E7B]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C71E7B]" />
              {error}
            </div>
          )}

          {resent && (
            <div className="mb-[18px] flex items-center gap-2 rounded-[14px] border-2 border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-emerald-500" />
              A new code has been sent to your email.
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-[18px]">
            <label className="block min-w-0">
              <span className="mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]">Verification code</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className={`${inputClass} text-center text-lg font-bold tracking-[0.5em]`}
              />
            </label>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="rounded-full bg-[#FF4FA3] px-4 py-4 text-center text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Verifying...' : 'Verify'}
            </button>

            <div className="text-center text-[14px] text-[#0B1E6B]">
              Didn&apos;t receive the code?{' '}
              <button
                type="button"
                onClick={handleResend}
                className="font-extrabold text-[#C71E7B] hover:underline"
              >
                Resend code
              </button>
            </div>

            <div className="text-center text-[14px] text-[#0B1E6B]">
              Wrong account?{' '}
              <Link to="/login" className="font-extrabold text-[#C71E7B] hover:underline">
                Back to login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default VerifyEmailOtp;
