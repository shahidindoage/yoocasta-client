import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Talent } from '../types';
import { downloadZCard } from '../api/recruiter.api';

const SPOT_POS = ['50% 15%', '50% 20%', '50% 25%', '50% 15%', '50% 20%'];

interface FeaturedTalentProps {
  talents: Talent[];
  loading?: boolean;
  onTalentClick?: (talent: Talent) => void;
  selectedCategory?: string;
  selectedGender?: string;
  selectedLocation?: string;
  onGenderChange?: (gender: string) => void;
  onLocationChange?: (location: string) => void;
  onCategoryChange?: (category: string) => void;
}

const shortId = (id?: string) => (id ? `YC${id.replace(/-/g, '').slice(0, 8).toUpperCase()}` : 'YC00000000');

export default function FeaturedTalent({ talents, loading = false, selectedCategory = 'all' }: FeaturedTalentProps) {
  const navigate = useNavigate();
  const [spot, setSpot] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const filtered = talents.filter(t => {
    if (!selectedCategory || selectedCategory === 'all') return true;
    return t.categories.some(c => c.toLowerCase() === selectedCategory.toLowerCase());
  });
  const list = filtered.length ? filtered : talents;

  useEffect(() => {
    setSpot(0);
  }, [selectedCategory]);

  useEffect(() => {
    if (hovered || list.length <= 1) return;
    const timer = setInterval(() => {
      setSpot(prev => (prev + 1) % list.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [hovered, list.length]);

  if (loading) {
    return (
      <section id="featured" className="bg-white font-jakarta">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-20 lg:py-[88px]">
          <div className="animate-pulse rounded-[44px] p-7" style={{ border: '2px solid #0B1E6B' }}>
            <div className="flex flex-wrap items-center gap-11">
              <div className="aspect-square w-full basis-[460px] rounded-[34px] bg-[#FFEAF4]" />
              <div className="flex-1 space-y-4">
                <div className="h-16 w-64 rounded-xl bg-[#FFEAF4]" />
                <div className="h-20 w-full rounded-xl bg-[#FFEAF4]" />
                <div className="h-6 w-40 rounded-xl bg-[#FFEAF4]" />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!list.length) return null;

  const current = list[Math.min(spot, list.length - 1)];
  const age = (current as any).age;
  const country = (current as any).country || current.location?.split(',').pop()?.trim() || 'United Arab Emirates';

  const handleZCard = async () => {
    try {
      setDownloading(true);
      const res = await downloadZCard([current.id]);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `zcard-${current.name.replace(/\s+/g, '-').toLowerCase()}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Unable to generate ZedCard right now. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const goProfile = () => {
    if (current.username) navigate(`/talent/${current.username}`);
  };

  return (
    <section id="featured" className="bg-white font-jakarta">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-20 lg:py-[88px]">
        <div className="text-center">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">Featured talent</div>
          <h2 className="mt-3 font-grotesque text-[36px] font-extrabold leading-none tracking-[-1.5px] text-[#0B1E6B] sm:text-[46px] lg:text-[56px]">
            Meet this week's faces
          </h2>
          <p className="mx-auto mt-3.5 max-w-[560px] text-[17px] leading-relaxed text-[#4A5588]">
            Light. Camera. Action. Pick a face to see who they are.
          </p>
        </div>

        <div
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="mt-12 flex flex-wrap items-center gap-8  p-5 sm:gap-11 sm:p-7 border-t-1 border-[#0B1E6B]/15"
          style={{ boxShadow: 'rgba(11, 30, 107, 0.12) 0px 20px 50px' }}
        >
          <div className="relative min-w-[240px] flex-[0_1_460px]">
            <div className="overflow-hidden rounded-xl bg-[#0B1E6B] lg:rounded-[34px]" style={{ aspectRatio: '1 / 1', border: '6px solid #FF4FA3' }}>
              <img
                key={current.id}
                src={current.profileImage}
                alt={current.name}
                className="block h-full w-full object-cover"
                style={{ objectPosition: SPOT_POS[spot % SPOT_POS.length] }}
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="absolute left-[18px] top-[18px] rounded-full bg-[#FF4FA3] px-4 py-2 text-xs font-extrabold text-[#0B1E6B]">
              Featured this week
            </span>
          </div>

          <div className="min-w-0 flex-1 basis-[380px]">
            <h3 className="font-grotesque text-[44px] font-extrabold leading-none tracking-[-2px] text-[#0B1E6B] sm:text-[56px] lg:text-[68px]">
              {current.name}
            </h3>

            <div className="mt-5 flex flex-wrap gap-3">
              <div className="flex-[1_1_140px] rounded-[20px] px-4 py-3"   style={{ boxShadow: 'rgba(11, 30, 107, 0.09) 0px 10px 34px' }}>
                <div className="text-[11px] font-extrabold tracking-[1px] text-[#4A5588]">ID</div>
                <div className="mt-0.5 font-extrabold text-[#0B1E6B]">{shortId(current.id)}</div>
              </div>
              <div className="flex-[0_1_100px] rounded-[20px] px-4 py-3"   style={{ boxShadow: 'rgba(11, 30, 107, 0.09) 0px 10px 34px' }}>
                <div className="text-[11px] font-extrabold tracking-[1px] text-[#4A5588]">AGE</div>
                <div className="mt-0.5 font-extrabold text-[#0B1E6B]">{age ?? '—'}</div>
              </div>
              <div className="flex-[1_1_180px] rounded-[20px] px-4 py-3"   style={{ boxShadow: 'rgba(11, 30, 107, 0.09) 0px 10px 34px' }}>
                <div className="text-[11px] font-extrabold tracking-[1px] text-[#4A5588]">COUNTRY</div>
                <div className="mt-0.5 font-extrabold text-[#0B1E6B]">{country}</div>
              </div>
            </div>

            <p
              className="mt-5 text-[17px] leading-relaxed text-[#4A5588]"
              style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
            >
              {current.bio}
            </p>

            <button onClick={goProfile} className="mt-1.5 inline-block font-extrabold text-[#C71E7B]">
              Read more
            </button>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={goProfile}
                className="rounded-xl bg-[#FF4FA3] px-[30px] py-4 text-[15px] font-extrabold text-[#0B1E6B]"
              >
                View full profile
              </button>
              <button
                onClick={handleZCard}
                disabled={downloading}
                className="inline-flex bg-[#eef0fa] items-center gap-2.5 rounded-xl px-[26px] py-3.5 text-[15px] font-extrabold text-[#0B1E6B] disabled:opacity-60"
                
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0B1E6B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
                </svg>
                {downloading ? 'Preparing…' : 'Download ZedCard'}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-9 flex flex-wrap justify-center gap-4 sm:gap-[18px]">
          {list.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSpot(i)}
              aria-label={`Show ${t.name}`}
              className={`flex flex-col items-center gap-2 text-[#0B1E6B] transition-transform ${
                i === spot ? '-translate-y-2.5' : 'hover:-translate-y-1'
              }`}
            >
              <span
                className="block h-[72px] w-[72px] overflow-hidden rounded-[18px] bg-[#0B1E6B] sm:h-24 sm:w-24 sm:rounded-[22px]"
                style={
                  i === spot
                    ? { border: '3px solid #FF4FA3', boxShadow: '0 0 0 4px #FF4FA355' }
                    : { border: '3px solid rgba(11,30,107,0.13)' }
                }
              >
                <img
                  src={t.profileImage}
                  alt=""
                  className="block h-full w-full object-cover"
                  style={{ objectPosition: SPOT_POS[i % SPOT_POS.length] }}
                  referrerPolicy="no-referrer"
                />
              </span>
              <span className={`text-sm ${i === spot ? 'font-extrabold text-[#0B1E6B]' : 'font-bold text-[#4A5588]'}`}>
                {t.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
