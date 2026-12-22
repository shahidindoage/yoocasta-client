import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { getCachedCms, setCachedCms } from '../utils/cmsCache';

const CATEGORIES = [
  'Actors & Extras', 'Cinematographers / Videographers', 'Dancers',
  'Directors', 'Hostesses', 'MC/RJ/VJ/Voice Over', 'Makeup & Hairstylists',
  'Models', 'Photographers', 'Promoters', 'Singers',
];

const FALLBACK_LOCATIONS = [
  'Dubai, United Arab Emirates', 'Sharjah, United Arab Emirates',
  'Abu Dhabi, United Arab Emirates', '`Ajman, United Arab Emirates',
  'Ras al Khaymah, United Arab Emirates', 'Al Fujayrah, United Arab Emirates',
];


const HERO_PORTRAIT = '/home/762f745a88a6b4bcc24d2b9fbc6ae38e.jpg';

export default function Hero() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'talent' | 'jobs'>('talent');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedGender, setSelectedGender] = useState('');
  const [keyword, setKeyword] = useState('');
  const [locations, setLocations] = useState<string[]>(FALLBACK_LOCATIONS);
  const [cms, setCms] = useState<any>(() => getCachedCms('home'));

  useEffect(() => {
    const applyMeta = (d: any) => {
      if (d.metaTitle) document.title = d.metaTitle;
      if (d.metaDescription) {
        let meta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
        if (!meta) {
          meta = document.createElement('meta');
          meta.name = 'description';
          document.head.appendChild(meta);
        }
        meta.content = d.metaDescription;
      }
    };

    const cached = getCachedCms('home');
    if (cached) applyMeta(cached);

    let active = true;
    api.get('/cms/home')
      .then((res) => {
        if (!active || !res.data?.success || !res.data?.data) return;
        const d = res.data.data;
        setCms(d);
        setCachedCms('home', d);
        applyMeta(d);
      })
      .catch(() => { if (!cached) setCms({}); });
    return () => { active = false; };
  }, []);

  // Top locations that actually have jobs (falls back to the preset list).
  useEffect(() => {
    let active = true;
    api.get('/jobs/public/top-cities?limit=6')
      .then((res) => {
        if (!active) return;
        const cities = res.data?.data || [];
        if (Array.isArray(cities) && cities.length) {
          setLocations(cities.map((c: any) => c.country?.name ? `${c.name}, ${c.country.name}` : c.name));
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const subHeading = cms?.subHeading || 'Apply to unlimited jobs';
  const heading = cms?.pageHeading || 'for AED 20 only';
  const description = cms?.pageDescription
    || 'Connecting talent and opportunities across the UAE and the Gulf. Direct bookings, escrow-protected payments and zero agency percentages.';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('search', keyword.trim());
    if (selectedGender) params.set('gender', selectedGender.toLowerCase());
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedLocation) {
      const cityName = selectedLocation.split(',')[0].trim();
      params.set('city', cityName);
    }
    const base = mode === 'jobs' ? '/browse-jobs' : '/browse-talents';
    navigate(`${base}?${params.toString()}`);
  };

  const inputCls =
    'w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-[#4A5588] outline-none';

  return (
    <section id="top" className="relative overflow-hidden bg-[#0B1E6B] font-jakarta text-white">
      <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[140px] sm:-top-[160px] sm:h-[560px] sm:w-[560px]" />
      <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[240px] sm:-left-[180px] sm:h-[520px] sm:w-[520px]" />

      <div className="relative mx-auto flex max-w-[1440px] flex-col items-stretch gap-8 px-5 pb-16 pt-10 sm:px-8 sm:gap-12 lg:flex-row lg:items-center lg:px-20 lg:pb-24 lg:pt-[72px]">
        <div className="min-w-0 w-full flex-1 basis-full lg:basis-[560px]">
          <div className="inline-flex items-center gap-2.5 rounded-full bg-white px-4 py-2.5 text-[12px] font-extrabold text-[#0B1E6B] sm:text-[13px]">
            <span className="inline-block h-2.5 w-2.5 flex-none rounded-full bg-[#FF4FA3]" />
            <span className="text-left">{subHeading} {heading}</span>
          </div>

          <h1 className="mt-6 font-grotesque text-[38px] font-extrabold leading-[0.98] tracking-[-1.5px] text-white sm:mt-7 sm:text-[56px] sm:tracking-[-2px] lg:text-[92px] lg:tracking-[-3px]">
            Your own online <span className="text-[#FF4FA3]">casting agency.</span>
          </h1>

          <p className="mt-5 max-w-[520px] text-base leading-relaxed text-white sm:mt-7 sm:text-[19px]">
            {description}
          </p>

          <div className="mt-7 max-w-[620px] rounded-[22px] bg-white p-3.5 shadow-[0_24px_60px_rgba(8,22,100,0.35)] sm:mt-9 sm:rounded-[28px] sm:p-[18px]">
            <div className="mb-3.5 flex gap-2">
              <button
                type="button"
                onClick={() => setMode('talent')}
                className={`rounded-full px-[22px] py-2.5 text-sm font-extrabold ${
                  mode === 'talent' ? 'bg-[#0B1E6B] text-white' : 'bg-white text-[#0B1E6B] shadow-[inset_0_0_0_2px_#0B1E6B]'
                }`}
              >
                Talent
              </button>
              <button
                type="button"
                onClick={() => setMode('jobs')}
                className={`rounded-full px-[22px] py-2.5 text-sm font-extrabold ${
                  mode === 'jobs' ? 'bg-[#0B1E6B] text-white' : 'bg-white text-[#0B1E6B] shadow-[inset_0_0_0_2px_#0B1E6B]'
                }`}
              >
                Jobs
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-2.5">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className={`${inputCls} basis-full cursor-pointer shadow-[inset_0_0_0_1.5px_#0B1E6B] sm:basis-[150px] sm:flex-1`}
              >
                <option value="">Any specialization</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className={`${inputCls} basis-full cursor-pointer shadow-[inset_0_0_0_1.5px_#0B1E6B] sm:basis-[130px] sm:flex-1`}
              >
                <option value="">All locations</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>

              {mode === 'talent' && (
                <select
                  value={selectedGender}
                  onChange={(e) => setSelectedGender(e.target.value)}
                  className={`${inputCls} basis-full cursor-pointer shadow-[inset_0_0_0_1.5px_#0B1E6B] sm:basis-[110px] sm:flex-1`}
                >
                  <option value="">Any gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              )}

              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={mode === 'jobs' ? 'Search jobs...' : 'Search talents...'}
                className={`${inputCls} basis-full shadow-[inset_0_0_0_1.5px_#0B1E6B] placeholder:text-[#4A5588]/70 sm:basis-[150px] sm:flex-1`}
              />

              <button
                type="submit"
                className="w-full flex-none rounded-2xl bg-[#FF4FA3] px-[30px] py-[15px] text-[15px] font-extrabold text-[#0B1E6B] hover:opacity-90 sm:w-auto"
              >
                Search
              </button>
            </form>
          </div>
        </div>

        <div className="relative flex w-full min-w-0 flex-col items-center gap-4 lg:min-h-[560px] lg:flex-1 lg:basis-[440px] lg:justify-center">
          <div className="relative aspect-square w-full max-w-[400px] overflow-hidden rounded-[22px] border-[5px] border-white bg-[#0B1E6B] sm:rounded-[28px] sm:border-[6px] lg:absolute lg:left-1/2 lg:top-5 lg:w-[400px] lg:-translate-x-1/2 lg:mt-0">
            <img
              src={HERO_PORTRAIT}
              alt="Featured talent"
              className="block h-full w-full object-cover"
              style={{ objectPosition: '50% 15%' }}
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="flex w-full max-w-[400px] flex-wrap justify-between gap-3 lg:hidden">
            <div className="rounded-[16px] bg-white px-4 py-3 shadow-[0_18px_40px_rgba(8,22,100,0.3)]">
              <div className="font-grotesque text-[26px] font-extrabold leading-none text-[#0B1E6B]">240,000+</div>
              <div className="mt-1 text-[11px] font-bold text-[#4A5588]">Verified GCC portfolios</div>
            </div>
            <div className="rotate-[-4deg] rounded-[16px] bg-[#FF4FA3] px-4 py-3 shadow-[0_18px_40px_rgba(8,22,100,0.3)]">
              <div className="font-grotesque text-[22px] font-extrabold leading-none text-[#0B1E6B]">AED 84M+</div>
              <div className="mt-1 text-[11px] font-extrabold text-[#0B1E6B]">Placed with talents</div>
            </div>
          </div>

          <div className="absolute bottom-5 left-0 hidden rounded-[20px] bg-white px-5 py-4 shadow-[0_18px_40px_rgba(8,22,100,0.3)] lg:block">
            <div className="font-grotesque text-[34px] font-extrabold leading-none text-[#0B1E6B]">240,000+</div>
            <div className="mt-1 text-[13px] font-bold text-[#4A5588]">Verified GCC portfolios</div>
          </div>

          <div className="absolute bottom-0 right-2.5 hidden rotate-[-4deg] rounded-[20px] bg-[#FF4FA3] px-5 py-4 shadow-[0_18px_40px_rgba(8,22,100,0.3)] lg:block">
            <div className="font-grotesque text-[30px] font-extrabold leading-none text-[#0B1E6B]">AED 84M+</div>
            <div className="mt-1 text-[13px] font-extrabold text-[#0B1E6B]">Placed with talents</div>
          </div>
        </div>
      </div>
    </section>
  );
}
