import React from 'react';

export default function MilestonesSection() {
  return (
    <section className="bg-[#0B1E6B] text-white font-jakarta">
      <div className="mx-auto grid max-w-[1440px] grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-8 px-5 py-14 text-center sm:px-8 lg:px-20">
        <div>
          <div className="font-grotesque text-[40px] font-extrabold leading-none lg:text-[56px]">240,000+</div>
          <div className="mt-2 text-[15px] font-semibold text-white">Verified GCC portfolios</div>
        </div>
        <div>
          <div className="font-grotesque text-[40px] font-extrabold leading-none text-[#FF4FA3] lg:text-[56px]">1,850+</div>
          <div className="mt-2 text-[15px] font-semibold text-white">Corporate accounts</div>
        </div>
        <div>
          <div className="font-grotesque text-[40px] font-extrabold leading-none lg:text-[56px]">8,200+</div>
          <div className="mt-2 text-[15px] font-semibold text-white">Campaigns completed</div>
        </div>
        <div>
          <div className="font-grotesque text-[40px] font-extrabold leading-none text-[#FF4FA3] lg:text-[56px]">AED 84M+</div>
          <div className="mt-2 text-[15px] font-semibold text-white">Placed with talents</div>
        </div>
      </div>
    </section>
  );
}
