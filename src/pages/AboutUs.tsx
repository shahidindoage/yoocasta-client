import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import api from '../api/axios';

interface CmsContent {
  metaTitle?: string;
  metaDescription?: string;
  pageHeading?: string;
  subHeading?: string;
  pageDescription?: string;
  body?: string;
}

const DEFAULT_HEADING = 'Your own online casting agency.';
const DEFAULT_CARD_TITLE = 'A modern style talent agency.';
const DEFAULT_BODY = `
  <p>Yoocasta, your own online casting agency, is a modern style talent agency. It is a talent platform that connects you, the talented, beautiful, inspiring and aspiring individuals that you are, with casting directors, producers, directors, photographers and other industry professionals.</p>
  <p>Yoocasta aims to help media professionals get what they deserve in every aspect. We provide the best castings and job opportunities to all our talents, with the monetary reward they deserve.</p>
  <p>With an ever-increasing database of talents and job opportunities in the region, we place experienced talent and freshers in commercial work in India, the UAE and MENA every year, and make it easy to enter acting, modelling, events and other entertainment work.</p>
  <p>Yoocasta is your own online platform and gives you all the control. You decide what goes on your profile, which opportunities to pursue and which to decline, and you get paid on the next working day.</p>
`;

const FEATURES = [
  {
    title: 'You are in control',
    desc: 'Decide what goes on your profile and which opportunities to take.',
  },
  {
    title: 'Paid on time',
    desc: 'Next working day payment on Premium Plus projects.',
  },
  {
    title: 'Built for the Gulf',
    desc: 'Placing talent in commercial work across the UAE, India and MENA.',
  },
];

const STATS = [
  { value: '240,000+', label: 'Verified GCC portfolios' },
  { value: '1,850+', label: 'Corporate accounts' },
  { value: '8,200+', label: 'Campaigns completed' },
  { value: 'AED 84M+', label: 'Placed with talents' },
];

export default function AboutUs() {
  const [cms, setCms] = useState<CmsContent>({});

  useEffect(() => {
    let active = true;
    api.get('/cms/about')
      .then((res) => {
        if (!active || !res.data?.success || !res.data?.data) return;
        const d = res.data.data;
        setCms(d);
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
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const heading = cms.pageHeading || DEFAULT_HEADING;
  const cardTitle = cms.subHeading || DEFAULT_CARD_TITLE;
  const body = cms.body || DEFAULT_BODY;

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1E6B]">
        <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-[70px] pt-16">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">About us</div>
          <h1 className="mt-3 max-w-[1200px] font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
            {heading}
          </h1>
        </div>
      </section>

      {/* Intro */}
      <section>
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-start gap-12 px-[clamp(20px,5.5vw,80px)] pt-[72px]">
          <div className="flex-1 basis-[360px] rounded-[36px] bg-[#FF4FA3] p-11 lg:sticky lg:top-28 lg:self-start">
            <div className="font-grotesque text-[36px] font-extrabold leading-[1.05] tracking-[-1px] text-[#0B1E6B] sm:text-[44px]">
              {cardTitle}
            </div>
          </div>
          <div
            className="min-w-0 flex-[2_1_520px] text-[16px] leading-[1.75] text-[#0B1E6B] [&_p]:mb-[18px] [&_p]:text-[17px] [&_p:last-child]:mb-0 [&_strong]:font-bold"
            dangerouslySetInnerHTML={{ __html: body }}
          />
        </div>
      </section>

      {/* Feature cards */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-[22px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-14">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-[28px] border-2 border-[#0B1E6B] bg-white p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#FF4FA3]">
              <Check className="h-6 w-6 text-[#0B1E6B]" strokeWidth={2.5} />
            </div>
            <div className="mt-[18px] font-grotesque text-[24px] font-extrabold text-[#0B1E6B]">{f.title}</div>
            <p className="mt-2 text-[15px] leading-[1.6] text-[#4A5588]">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Stats */}
      <section className="bg-[#FFEAF4]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-7 px-[clamp(20px,5.5vw,80px)] py-14 text-center">
          {STATS.map((s) => (
            <div key={s.label}>
              <div className="font-grotesque text-[36px] font-extrabold text-[#0B1E6B] sm:text-[48px]">{s.value}</div>
              <div className="mt-1.5 font-semibold text-[#0B1E6B]">{s.label}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
