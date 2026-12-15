import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminLogin } from '../../api/admin.api';
import { useAuthStore } from '../../store/authStore';

const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const inputClass =
  'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-[15px] py-3 text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminLogin(email, password);
      const { user, accessToken, refreshToken } = res.data.data;
      setAuth(
        {
          id: user.id,
          email: user.email,
          role: 'ADMIN',
          name: user.name,
          firstName: user.name,
          adminRole: user.adminRole,
          permissions: user.permissions,
        },
        accessToken,
        refreshToken,
      );
      navigate('/admin');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#0B1E6B] font-jakarta text-[#0B1E6B]">
      <div className="pointer-events-none absolute -right-[120px] -top-[160px] h-[520px] w-[520px] rounded-full bg-[#FF4FA3] opacity-90" />
      <div className="pointer-events-none absolute -bottom-[220px] -left-[160px] h-[480px] w-[480px] rounded-full bg-white opacity-10" />

      <form
        onSubmit={handleSubmit}
        className="relative my-[60px] flex w-[min(480px,calc(100%-32px))] flex-col gap-[18px] rounded-[36px] bg-white px-10 py-11"
      >
        <img src="/home/e15be7f44cd4811454b18aa067d22293.png" alt="Yoocasta" className="h-14 w-auto self-start" />

        <div>
          <h1 className="m-0 font-grotesque text-[38px] font-extrabold leading-none tracking-[-1.5px] text-[#0B1E6B]">
            Admin login
          </h1>
          <p className="mt-1.5 text-base text-[#4A5588]">Sign in to manage the platform</p>
        </div>

        {error && (
          <div className="rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-4 py-3 text-sm font-bold text-[#C71E7B]">
            {error}
          </div>
        )}

        <label className={labelClass}>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@yoocasta.com"
            required
            className={`${inputClass} mt-1.5`}
          />
        </label>

        <label className={labelClass}>
          Password
          <span className="mt-1.5 flex items-center rounded-[14px] border-2 border-[#0B1E6B] bg-white pr-3.5 transition-colors focus-within:border-[#FF4FA3]">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              required
              className="w-full min-w-0 flex-1 border-0 bg-transparent px-[15px] py-3 text-[15px] text-[#0B1E6B] outline-none placeholder:text-[#4A5588]/50"
            />
            <button
              type="button"
              onClick={() => setShowPassword(prev => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="shrink-0 cursor-pointer text-[13px] font-extrabold text-[#C71E7B] transition-opacity hover:opacity-70"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full cursor-pointer rounded-full bg-[#FF4FA3] py-4 text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95 disabled:pointer-events-none disabled:opacity-60"
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>

        <p className="m-0 text-center text-[13px] text-[#4A5588]">
          Only authorised admins and sub admins can sign in.
        </p>
      </form>
    </div>
  );
};

export default AdminLogin;
