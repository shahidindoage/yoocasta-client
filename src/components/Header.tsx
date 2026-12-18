import React, { useState } from 'react';
import { Menu, X, User } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const NAV = [
  { label: 'Find Talent', to: '/browse-talents' },
  { label: 'Find Jobs', to: '/browse-jobs' },
  { label: 'Our Work', to: '/blogs' },
  { label: 'Membership', to: '/subscription-plans' },
  { label: 'FAQ', to: '/faq' },
];

const LOGO = 'https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/images/logo-black.png';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const { isAuthenticated, user, clearAuth } = useAuthStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const handleLogout = () => {
    clearAuth();
    setIsProfileDropdownOpen(false);
    setIsMenuOpen(false);
    navigate('/');
  };

  return (
    <header
      className="sticky top-0 z-40 w-full bg-white font-jakarta text-[#0B1E6B]"
      style={{ borderBottom: '1px solid #0B1E6B' }}
    >
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8 lg:px-20">
        <Link to="/" className="flex items-center" aria-label="Yoocasta home">
          <img
            src="/logonew.png"
            alt="Yoocasta, stars in the making"
            className="block h-12 w-auto sm:h-14"
            referrerPolicy="no-referrer"
            onError={(e) => {
              const el = e.currentTarget;
              if (el.src !== LOGO) el.src = LOGO;
              else el.style.display = 'none';
            }}
          />
        </Link>

        <nav className="hidden items-center gap-[34px] text-[15px] font-semibold md:flex">
          {NAV.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="transition-opacity hover:opacity-70"
                style={active ? { color: '#C71E7B' } : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="px-[18px] py-3 text-[15px] font-bold">
                Log in
              </Link>
              <Link
                to="/signup/talent"
                className="rounded-full px-6 py-[13px] text-[15px] font-extrabold text-[#0B1E6B]"
                style={{ background: '#FF4FA3' }}
              >
                Register
              </Link>
            </>
          ) : (
            <div className="relative">
              <button
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full text-[#0B1E6B]"
                style={{ border: '1px solid #0B1E6B' }}
              >
                {user?.image ? (
                  <img
                    src={
                      user.image.startsWith('http')
                        ? user.image
                        : `https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/profile/${user.image}`
                    }
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-5 w-5" />
                )}
              </button>

              {isProfileDropdownOpen && (
                <div
                  className="absolute right-0 z-50 mt-2 w-48 rounded-xl bg-white py-2 font-jakarta shadow-xl"
                  style={{ border: '1px solid #0B1E6B' }}
                >
                  {user?.role === 'TALENT' && (
                    <>
                      <Link to="/dashboard/talent" onClick={() => setIsProfileDropdownOpen(false)} className="block px-4 py-2 text-sm font-semibold text-[#4A5588] hover:bg-[#FFEAF4] hover:text-[#0B1E6B]">
                        Dashboard
                      </Link>
                      <Link to="/dashboard/talent/profile" onClick={() => setIsProfileDropdownOpen(false)} className="block px-4 py-2 text-sm font-semibold text-[#4A5588] hover:bg-[#FFEAF4] hover:text-[#0B1E6B]">
                        Profile
                      </Link>
                      <Link to="/forgot-password" onClick={() => setIsProfileDropdownOpen(false)} className="block px-4 py-2 text-sm font-semibold text-[#4A5588] hover:bg-[#FFEAF4] hover:text-[#0B1E6B]">
                        Reset Password
                      </Link>
                    </>
                  )}
                  {user?.role === 'RECRUITER' && (
                    <>
                      <Link to="/dashboard/recruiter" onClick={() => setIsProfileDropdownOpen(false)} className="block px-4 py-2 text-sm font-semibold text-[#4A5588] hover:bg-[#FFEAF4] hover:text-[#0B1E6B]">
                        Dashboard
                      </Link>
                      <Link to="/dashboard/recruiter/jobs" onClick={() => setIsProfileDropdownOpen(false)} className="block px-4 py-2 text-sm font-semibold text-[#4A5588] hover:bg-[#FFEAF4] hover:text-[#0B1E6B]">
                        Manage Jobs
                      </Link>
                      <Link to="/dashboard/recruiter/post-job" onClick={() => setIsProfileDropdownOpen(false)} className="block px-4 py-2 text-sm font-semibold text-[#4A5588] hover:bg-[#FFEAF4] hover:text-[#0B1E6B]">
                        Post New Job
                      </Link>
                      <Link to="/forgot-password" onClick={() => setIsProfileDropdownOpen(false)} className="block px-4 py-2 text-sm font-semibold text-[#4A5588] hover:bg-[#FFEAF4] hover:text-[#0B1E6B]">
                        Reset Password
                      </Link>
                    </>
                  )}
                  <button onClick={handleLogout} className="block w-full px-4 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50">
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center md:hidden">
          <button
            onClick={toggleMenu}
            aria-label="Toggle Menu"
            className="relative rounded-lg p-2 text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4] focus:outline-none"
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <div
        className={`fixed inset-0 z-40 flex h-screen w-screen flex-col justify-between bg-[#0B1E6B] p-8 pt-32 font-jakarta text-white transition-all duration-300 ease-out md:hidden ${
          isMenuOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-4 opacity-0'
        }`}
      >
        <button
          onClick={() => setIsMenuOpen(false)}
          aria-label="Close menu"
          className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:bg-white/10"
        >
          <X className="h-6 w-6" />
        </button>

        <nav className="flex flex-col gap-5 text-lg font-extrabold uppercase tracking-[0.15em]">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={toggleMenu}
              className="flex items-center justify-between border-b border-white/15 pb-4 hover:text-[#FF4FA3]"
            >
              <span>{item.label}</span>
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF4FA3]" />
            </Link>
          ))}
        </nav>

        <div className="mb-8 flex flex-col gap-4">
          {!isAuthenticated ? (
            <>
              <Link
                to="/signup/talent"
                onClick={toggleMenu}
                className="w-full rounded-full bg-[#FF4FA3] py-4 text-center text-sm font-extrabold text-[#0B1E6B]"
              >
                Register
              </Link>
              <Link
                to="/login"
                onClick={toggleMenu}
                className="w-full rounded-full border-2 border-white/40 py-4 text-center text-sm font-extrabold text-white"
              >
                Log in
              </Link>
            </>
          ) : (
            <>
              {user?.role === 'TALENT' && (
                <>
                  <Link to="/dashboard/talent" onClick={toggleMenu} className="w-full rounded-full bg-white py-4 text-center text-sm font-extrabold text-[#0B1E6B]">
                    Dashboard
                  </Link>
                  <Link to="/dashboard/talent/profile" onClick={toggleMenu} className="w-full rounded-full border-2 border-white/40 py-4 text-center text-sm font-extrabold">
                    Profile
                  </Link>
                </>
              )}
              {user?.role === 'RECRUITER' && (
                <>
                  <Link to="/dashboard/recruiter" onClick={toggleMenu} className="w-full rounded-full bg-white py-4 text-center text-sm font-extrabold text-[#0B1E6B]">
                    Dashboard
                  </Link>
                  <Link to="/dashboard/recruiter/jobs" onClick={toggleMenu} className="w-full rounded-full border-2 border-white/40 py-4 text-center text-sm font-extrabold">
                    Manage Jobs
                  </Link>
                  <Link to="/dashboard/recruiter/post-job" onClick={toggleMenu} className="w-full rounded-full border-2 border-white/40 py-4 text-center text-sm font-extrabold">
                    Post New Job
                  </Link>
                </>
              )}
              <button onClick={handleLogout} className="w-full rounded-full border-2 border-[#FF4FA3]/60 py-4 text-sm font-extrabold text-[#FF4FA3]">
                LOGOUT
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
