import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { login } from '../../api/auth.api';
import { adminLogin } from '../../api/admin.api';
import { useAuthStore } from '../../store/authStore';

const schema = z.object({
  email: z.string().email('Valid email required'),
  password: z.string().min(1, 'Password is required'),
});

type FormData = z.infer<typeof schema>;

const inputClass =
  'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-3 text-[15px] text-[#0B1E6B] outline-none transition placeholder:text-[#0B1E6B]/30 focus:border-[#FF4FA3] focus:ring-2 focus:ring-[#FF4FA3]/30';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';

const Login = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      setLoading(true);
      setError('');
      let user: any;
      try {
        // Talent / company accounts take priority (also when the email is shared with an admin).
        const res = await login(data);
        const payload = res.data.data;
        user = payload.user;
        setAuth(user, payload.accessToken, payload.refreshToken);
      } catch (firstErr: any) {
        // Fallback: only the main admin (SUPER_ADMIN) can sign in here. Sub-admins must use /admin/login.
        let adminRes: any;
        try {
          adminRes = await adminLogin(data.email, data.password);
        } catch {
          throw firstErr;
        }
        const { user: adminUser, accessToken, refreshToken } = adminRes.data.data;
        if (adminUser.adminRole !== 'SUPER_ADMIN') {
          throw { response: { data: { message: 'Sub-admin accounts must sign in via /admin/login.' } } };
        }
        user = {
          id: adminUser.id,
          email: adminUser.email,
          role: 'ADMIN',
          name: adminUser.name,
          firstName: adminUser.name,
          adminRole: adminUser.adminRole,
          permissions: adminUser.permissions,
          isEmailVerified: true,
        };
        setAuth(user, accessToken, refreshToken);
      }

      if (user.role === 'ADMIN' || user.adminRole) navigate('/admin');
      else if (user.role === 'TALENT') navigate('/dashboard/talent');
      else if (user.role === 'RECRUITER') navigate('/dashboard/recruiter');
      else navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#0B1E6B] font-jakarta">
      <div className="pointer-events-none absolute -right-[70px] -top-[70px] h-[160px] w-[160px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[100px] sm:-top-[140px] sm:h-[420px] sm:w-[420px]" />

      <div className="relative mx-auto flex max-w-[1440px] flex-wrap justify-center px-[clamp(20px,5.5vw,80px)] pb-24 pt-[72px]">
        {/* Welcome panel */}
        <div className="flex w-full max-w-[520px] flex-1 basis-[380px] flex-col justify-between gap-[30px] rounded-t-[36px] rounded-b-none bg-[#FFEAF4] p-6 text-[#0B1E6B] sm:p-8 lg:rounded-[36px] lg:rounded-r-none lg:p-12">
          <div>
            <div className="font-grotesque text-[40px] font-extrabold leading-[1.02] tracking-[-1.5px] sm:text-[48px]">
              Welcome back to the spotlight.
            </div>
            <p className="mt-4 text-[16px] leading-[1.6] text-[#4A5588]">
              Log in to apply to casting calls, track your applications and manage your portfolio.
            </p>
          </div>
          <div className="h-[220px] overflow-hidden rounded-[24px]">
            <img
              src="/login-side.jpg"
              alt="Performers on stage under the spotlight"
              className="block h-full w-full object-cover"
              style={{ objectPosition: '40% 40%' }}
            />
          </div>
        </div>

        {/* Login form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex w-full max-w-[520px] flex-1 basis-[380px] flex-col gap-[18px] rounded-t-none rounded-b-[36px] bg-white p-6 sm:p-8 lg:rounded-[36px] lg:rounded-l-none lg:p-12"
        >
          <div className="font-grotesque text-[32px] font-extrabold text-[#0B1E6B]">Log in</div>

          {error && (
            <div className="flex items-center gap-2 rounded-[14px] border-2 border-[#FF4FA3]/30 bg-[#FFEAF4] px-4 py-3 text-[13px] font-bold text-[#C71E7B]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C71E7B]" />
              {error}
            </div>
          )}

          <label className="block min-w-0">
            <span className={labelClass}>Email</span>
            <input type="email" placeholder="you@example.com" {...register('email')} className={inputClass} />
            {errors.email && <p className="pt-1 text-xs font-medium text-[#C71E7B]">{errors.email.message}</p>}
          </label>

          <label className="block min-w-0">
            <span className={labelClass}>Password</span>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Your password"
                {...register('password')}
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
            {errors.password && <p className="pt-1 text-xs font-medium text-[#C71E7B]">{errors.password.message}</p>}
          </label>

          <div className="flex justify-between text-[14px] font-bold text-[#0B1E6B]">
            <span>Remember me</span>
            <Link to="/forgot-password" className="text-[#C71E7B] hover:underline">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-[#FF4FA3] px-4 py-4 text-center text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Logging in...' : 'Log in'}
          </button>

          <div className="text-center text-[14px] text-[#0B1E6B]">
            New here?{' '}
            <Link to="/signup/talent" className="font-extrabold text-[#C71E7B] hover:underline">
              Create an account
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
};

export default Login;
