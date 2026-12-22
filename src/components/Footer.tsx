import React from 'react';
import { Link } from 'react-router-dom';

const LOGO = 'https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/images/logo-black.png';

export default function Footer() {
  return (
    <footer className="w-full bg-[#0B1E6B] font-jakarta text-white">
      <div className="mx-auto max-w-[1440px] px-5 pb-9 pt-16 sm:px-8 lg:px-20">
        <div className="flex flex-wrap justify-between gap-12">
          <div className="max-w-[400px] flex-1 basis-[320px]">
            <div className="inline-block rounded-2xl bg-white px-4 py-2.5">
              <img
                src="/logonew.png"
                alt="Yoocasta"
                className="block h-12 w-auto"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const el = e.currentTarget;
                  if (el.src !== LOGO) el.src = LOGO;
                  else el.style.display = 'none';
                }}
              />
            </div>
            <p className="mt-5 text-[15px] leading-relaxed">
              Your own online casting agency. Connecting talent and opportunities across the UAE and the Gulf.
            </p>
          </div>

          <div className="flex flex-wrap gap-16 text-[15px]">
            <div className="flex flex-col gap-3">
              <div className="font-extrabold text-[#FF4FA3]">Platform</div>
              <Link to="/browse-talents" className="hover:text-[#FF4FA3]">Find Talent</Link>
              <Link to="/browse-jobs" className="hover:text-[#FF4FA3]">Find Jobs</Link>
              <Link to="/work" className="hover:text-[#FF4FA3]">Our Work</Link>
              <Link to="/blogs" className="hover:text-[#FF4FA3]">Our Blogs</Link>
            </div>
            <div className="flex flex-col gap-3">
              <div className="font-extrabold text-[#FF4FA3]">Company</div>
              <Link to="/about" className="hover:text-[#FF4FA3]">About us</Link>
              <Link to="/faq" className="hover:text-[#FF4FA3]">FAQ</Link>
              <Link to="/subscription-plans" className="hover:text-[#FF4FA3]">Membership plans</Link>
              <Link to="/contact" className="hover:text-[#FF4FA3]">Contact</Link>
            </div>
            <div className="flex flex-col gap-3">
              <div className="font-extrabold text-[#FF4FA3]">Legal</div>
              <Link to="/terms" className="hover:text-[#FF4FA3]">Terms</Link>
              <Link to="/privacy" className="hover:text-[#FF4FA3]">Privacy</Link>
            </div>
          </div>
        </div>

        <div className="mt-11 border-t border-white/20 pt-6 text-sm">
          © 2026 Yoocasta. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
