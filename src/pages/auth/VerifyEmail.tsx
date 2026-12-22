import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { verifyEmail } from '../../api/auth.api';
import { useAuthStore } from '../../store/authStore';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const { user, updateUser } = useAuthStore();

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setStatus('error');
      setMessage('Invalid verification link');
      return;
    }

    verifyEmail(token)
      .then(() => {
        setStatus('success');
        setMessage('Email verified successfully!');
        updateUser({ isEmailVerified: true });
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed');
      });
  }, []);

  const heading =
    status === 'loading' ? 'Verifying your email.' : status === 'success' ? "You're verified." : 'Verification failed.';
  const description =
    status === 'loading'
      ? 'Hang tight while we confirm your email address.'
      : status === 'success'
        ? 'Your email has been confirmed. Complete your profile to start connecting.'
        : 'We could not verify this link. It may be expired or already used.';

  return (
    <section className="relative overflow-hidden bg-[#0B1E6B] font-jakarta">
      <div className="pointer-events-none absolute -bottom-[70px] -left-[70px] h-[160px] w-[160px] rounded-full bg-[#FF4FA3] opacity-90 sm:-bottom-[160px] sm:-left-[120px] sm:h-[420px] sm:w-[420px]" />

      <div className="relative mx-auto max-w-[560px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-16">
        <div className="text-center text-white">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Email verification</div>
          <h1 className="mt-2.5 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] sm:text-[48px]">
            {heading}
          </h1>
          <p className="mt-3.5 text-[17px]">{description}</p>
        </div>

        <div className="mt-8 rounded-[36px] bg-white p-8 text-center sm:p-10">
          {status === 'loading' && (
            <div className="flex flex-col items-center gap-4 py-4">
              <Loader2 className="h-12 w-12 animate-spin text-[#FF4FA3]" />
              <p className="text-[15px] font-bold text-[#0B1E6B]">This will only take a moment...</p>
            </div>
          )}

          {status === 'success' && (
            <div className="flex flex-col items-center gap-4">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFEAF4]">
                <CheckCircle2 className="h-9 w-9 text-[#C71E7B]" />
              </span>
              <p className="text-[15px] font-bold text-[#0B1E6B]">{message}</p>
              <button
                type="button"
                onClick={() =>
                  navigate(
                    user?.role === 'TALENT'
                      ? '/dashboard/talent/profile-setup'
                      : '/dashboard/recruiter/profile-setup'
                  )
                }
                className="mt-2 w-full rounded-full bg-[#FF4FA3] px-4 py-4 text-center text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95 active:scale-[0.99]"
              >
                Complete your profile
              </button>
              <Link to="/" className="text-[14px] font-extrabold text-[#C71E7B] hover:underline">
                Go to homepage
              </Link>
            </div>
          )}

          {status === 'error' && (
            <div className="flex flex-col items-center gap-4">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFEAF4]">
                <XCircle className="h-9 w-9 text-[#C71E7B]" />
              </span>
              <p className="text-[15px] font-bold text-[#0B1E6B]">{message}</p>
              <Link
                to="/login"
                className="mt-2 w-full rounded-full bg-[#FF4FA3] px-4 py-4 text-center text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95 active:scale-[0.99]"
              >
                Back to login
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default VerifyEmail;
