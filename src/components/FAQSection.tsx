import React, { useState, useEffect } from 'react';
import { FAQS } from '../data';
import api from '../api/axios';
import { getCachedCms, setCachedCms } from '../utils/cmsCache';

export default function FAQSection() {
  const [items, setItems] = useState<any[]>(FAQS);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useEffect(() => {
    let active = true;
    api.get('/cms/home')
      .then((res) => {
        if (!active || !res.data?.success || !res.data?.data) return;
        const cms = res.data.data;
        setCachedCms('home', cms);
        const section = cms?.faqSection;
        if (Array.isArray(section) && section.length > 0) {
          setItems(section);
          setOpenIndex(0);
        }
      })
      .catch(() => {
        const cached = getCachedCms('home');
        const section = cached?.faqSection;
        if (active && Array.isArray(section) && section.length > 0) {
          setItems(section);
          setOpenIndex(0);
        }
      });
    return () => { active = false; };
  }, []);

  const toggle = (idx: number) => setOpenIndex(openIndex === idx ? null : idx);

  return (
    <section id="faq" className="bg-white font-jakarta">
      <div className="mx-auto max-w-[1100px] px-5 py-20 sm:px-8 lg:px-20 lg:py-[104px]">
        <div className="text-center">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">FAQ</div>
          <h2 className="mt-3 font-grotesque text-[32px] font-extrabold leading-none tracking-[-1.5px] text-[#0B1E6B] sm:text-[46px] lg:text-[56px]">
            Got questions? We have answers.
          </h2>
        </div>

        <div className="mt-12 flex flex-col gap-3.5">
          {items.map((faq, idx) => {
            const isOpen = openIndex === idx;
            const q = faq.question || faq.q || '';
            const a = faq.answer || faq.a || '';
            return (
              <div
                key={idx}
                className=""
                style={
                  isOpen
                    ? { border: '2px solid #0B1E6B', background: '#0B1E6B', padding: '26px 30px' }
                    : { borderTop: "1px solid rgba(11, 30, 107, 0.15)", padding: '24px 30px' }
                }
              >
                <button
                  onClick={() => toggle(idx)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className={`text-base font-extrabold sm:text-[18px] ${isOpen ? 'text-white' : 'text-[#0B1E6B]'}`}>
                    {q}
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-full bg-[#FF4FA3] text-xl font-extrabold text-[#0B1E6B]"
                  >
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <p className="mt-3.5 whitespace-pre-line text-[15px] leading-relaxed text-white">
                    {a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
