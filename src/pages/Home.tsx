import React, { useState, useEffect } from 'react';
import Hero from '../components/Hero';
import LogoMarquee from '../components/LogoMarquee';
import TalentAndCastingSection from '../components/Talentandcastingsection';
import FeaturedTalent from '../components/FeaturedTalent';
import TestimonialsSection from '../components/TestimonialsSection';
import MilestonesSection from '../components/MilestonesSection';
import FAQSection from '../components/FAQSection';
import CreativeCTA from '../components/CreativeCTA';
import BackToTopButton from '../components/BackToTopButton';

// Kept for later use — design reference does not include these on the homepage
// import VideoSection from '../components/VideoSection';
// import BlogsSection from '../components/BlogsSection';
// import TalentDetailsModal from '../components/TalentDetailsModal';

import { INITIAL_TALENTS } from '../data';
import { Talent } from '../types';
import { getFeaturedTalents } from '../api/talent.api';
import { getCachedFeaturedTalents, setCachedFeaturedTalents, clearCachedFeaturedTalents } from '../utils/featuredCache';

const isPageReload = (() => {
  try {
    const nav = performance.getEntriesByType?.('navigation')?.[0] as any;
    if (nav?.type) return nav.type === 'reload';
    return (performance as any).navigation?.type === 1;
  } catch {
    return false;
  }
})();
if (isPageReload) clearCachedFeaturedTalents();

export default function Home() {
  const [talents, setTalents] = useState<Talent[]>(getCachedFeaturedTalents() ?? []);
  const [featuredLoading, setFeaturedLoading] = useState(() => !getCachedFeaturedTalents());
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    if (getCachedFeaturedTalents()) return;
    getFeaturedTalents()
      .then(res => {
        if (res.data?.success && Array.isArray(res.data?.data) && res.data.data.length) {
          setTalents(res.data.data);
          setCachedFeaturedTalents(res.data.data);
        } else {
          setTalents(INITIAL_TALENTS);
        }
      })
      .catch(() => setTalents(INITIAL_TALENTS))
      .finally(() => setFeaturedLoading(false));
  }, []);

  return (
    <div id="app-root" className="min-h-screen bg-white font-jakarta text-[#0B1E6B] selection:bg-[#FF4FA3] selection:text-[#0B1E6B]">
      <Hero />

      <LogoMarquee />

      <TalentAndCastingSection
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <FeaturedTalent
        talents={talents}
        loading={featuredLoading}
        selectedCategory={selectedCategory}
        onTalentClick={() => {}}
      />

      <TestimonialsSection />

      <MilestonesSection />

      <FAQSection />

      <CreativeCTA />

      {/* Design reference has no video showroom / blog grid on the homepage — kept but disabled */}
      {/* <VideoSection />
      <BlogsSection /> */}

      <BackToTopButton />
    </div>
  );
}
