import React, { useState, useEffect } from 'react';
import { INITIAL_TESTIMONIALS } from '../data';
import api from '../api/axios';
import { getCachedCms, setCachedCms } from '../utils/cmsCache';

const SLIDE_POS = ['50% 25%', '50% 15%', '50% 15%', '50% 20%', '50% 20%'];

export default function TestimonialsSection() {
  const [items, setItems] = useState<any[]>(INITIAL_TESTIMONIALS);
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    let active = true;
    api.get('/cms/home')
      .then((res) => {
        if (!active || !res.data?.success || !res.data?.data) return;
        const cms = res.data.data;
        setCachedCms('home', cms);
        if (active) {
          const section = cms?.testimonialsSection;
          if (section && Array.isArray(section) && section.length > 0) {
            setItems(section);
            setIndex(0);
          }
        }
      })
      .catch(() => {
        const cached = getCachedCms('home');
        if (active && cached?.testimonialsSection && Array.isArray(cached.testimonialsSection) && cached.testimonialsSection.length > 0) {
          setItems(cached.testimonialsSection);
          setIndex(0);
        }
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (hovered || items.length <= 1) return;
    const timer = setInterval(() => setIndex(prev => (prev + 1) % items.length), 7500);
    return () => clearInterval(timer);
  }, [hovered, items.length]);

  if (!items.length) return null;

  const slide = items[Math.min(index, items.length - 1)];
  const isVideo = Boolean(slide.videoUrl) || slide.type === 'video';
  const pos = SLIDE_POS[index % SLIDE_POS.length];
  const sub = slide.sub || slide.role || slide.project || '';

  return (
    <section className="bg-[#FFEAF4] font-jakarta">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-stretch gap-10 px-5 py-16 sm:px-8 lg:px-20 lg:py-24">
        <div
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="mx-auto flex min-w-0 max-w-[1100px] flex-1 basis-[600px] flex-col gap-[18px]"
        >
          <div className="relative flex h-[420px] flex-col justify-center overflow-hidden rounded-[32px] bg-[#0B1E6B] px-6 py-8 text-white lg:h-[440px] lg:rounded-[40px] lg:px-11 lg:py-11">
            <div className="pointer-events-none absolute -right-[60px] -top-[60px] h-[220px] w-[220px] rounded-full bg-[#FF4FA3]" />

            {!isVideo ? (
              <div className="relative">
                <div className="font-grotesque text-[72px] font-extrabold leading-[0.6] text-[#FF4FA3] lg:text-[96px]">“</div>
                <p className="mt-5 font-grotesque text-[22px] font-semibold leading-snug lg:text-[32px] lg:leading-[1.3]">
                  {slide.quote}
                </p>
                <div className="mt-7 flex items-center gap-4">
                  {slide.image && (
                    <img
                      src={slide.image}
                      alt=""
                      className="block h-[60px] w-[60px] rounded-full object-cover"
                      style={{ objectPosition: pos, border: '3px solid #ffffff' }}
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <div>
                    <div className="text-base font-extrabold">{slide.name}</div>
                    {sub && <div className="text-sm opacity-85">{sub}</div>}
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative flex flex-wrap items-center gap-8">
                <div
                  className="relative min-w-[240px] flex-[0_0_46%] overflow-hidden rounded-3xl bg-[#06124a]"
                  style={{ aspectRatio: '16 / 9', border: '4px solid #ffffff', boxSizing: 'border-box' }}
                >
                  {slide.image && (
                    <img
                      src={slide.image}
                      alt="Video testimonial"
                      className="block h-full w-full object-cover"
                      style={{ objectPosition: pos }}
                      referrerPolicy="no-referrer"
                    />
                  )}
                  {slide.videoUrl ? (
                    <a
                      href={slide.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF4FA3]"
                    >
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="#0B1E6B" aria-hidden="true">
                        <path d="M8 5l11 7-11 7z" />
                      </svg>
                    </a>
                  ) : (
                    <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF4FA3]">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="#0B1E6B" aria-hidden="true">
                        <path d="M8 5l11 7-11 7z" />
                      </svg>
                    </span>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-[#FF4FA3] px-3 py-1.5 text-[11px] font-extrabold text-[#0B1E6B]">
                    Video testimonial
                  </span>
                </div>

                <div className="min-w-0 flex-1 basis-[300px]">
                  <div className="font-grotesque text-[48px] font-extrabold leading-[0.6] text-[#FF4FA3] lg:text-[64px]">“</div>
                  <p className="mt-4 font-grotesque text-[20px] font-semibold leading-snug lg:text-[28px] lg:leading-[1.3]">
                    {slide.quote}
                  </p>
                  <div className="mt-5 font-extrabold">
                    {slide.name} {sub && <span className="font-semibold opacity-85">· {sub}</span>}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5 pl-2">
            {items.map((item, i) => (
              <button
                key={item.id || i}
                type="button"
                onClick={() => setIndex(i)}
                aria-label="Show testimonial"
                className="h-3 rounded-full transition-all"
                style={
                  i === index
                    ? { width: '34px', background: '#FF4FA3', border: '2px solid #FF4FA3' }
                    : { width: '12px', background: 'transparent', border: '2px solid #0B1E6B' }
                }
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
