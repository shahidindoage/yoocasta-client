import React from 'react';
import { Link } from 'react-router-dom';

export default function CreativeCTA() {
  return (
    <section className="bg-white font-jakarta">
      <div className="mx-auto max-w-[1440px] px-5 pb-20 sm:px-8 lg:px-20 lg:pb-[104px]">
        <div className="relative flex flex-wrap items-center justify-between gap-7 overflow-hidden rounded-[32px] bg-[#FF4FA3] px-6 py-12 sm:px-10 lg:rounded-[44px] lg:px-16 lg:py-14">
          <div className="pointer-events-none absolute -bottom-[80px] -right-[50px] h-[200px] w-[200px] rounded-full bg-[#0B1E6B] opacity-90 sm:-bottom-[110px] sm:-right-[70px] sm:h-[320px] sm:w-[320px]" />
          <h2 className="relative font-grotesque text-[36px] font-extrabold leading-none tracking-[-2px] text-[#0B1E6B] sm:text-[48px] lg:text-[60px]">
            Shape the GCC runway.
          </h2>
          <div className="relative flex flex-wrap gap-3.5">
            <Link
              to="/signup/talent"
              className="rounded-full bg-[#0B1E6B] px-[30px] py-4 text-[15px] font-extrabold text-white"
            >
              Join as talent
            </Link>
            <Link
              to="/signup/recruiter"
              className="rounded-full bg-white px-[30px] py-4 text-[15px] font-extrabold text-[#0B1E6B]"
            >
              Join as recruiter
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
