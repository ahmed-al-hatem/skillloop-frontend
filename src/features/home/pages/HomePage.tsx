import { CtaSection } from '../components/CtaSection';
import { FaqSection } from '../components/FaqSection';
import { FeaturedProvidersSection } from '../components/FeaturedProvidersSection';
import { HeroSection } from '../components/HeroSection';
import { HowItWorksSection } from '../components/HowItWorksSection';
import { PopularSkillsSection } from '../components/PopularSkillsSection';
import { ReviewsSection } from '../components/ReviewsSection';
import { WelcomePointsHost } from '../components/WelcomePointsHost';
import { WhySection } from '../components/WhySection';
import { Reveal } from '@/shared/components/Reveal';
import { useScrollToHash } from '../hooks/useScrollToHash';

/** Every section below the hero fades in once as it scrolls into view. Figma order. */
const REVEALED_SECTIONS = [
  PopularSkillsSection,
  HowItWorksSection,
  WhySection,
  FeaturedProvidersSection,
  ReviewsSection,
  FaqSection,
  CtaSection,
];

/** Public landing page. Header and footer come from `MainLayout`. Sections follow the Figma order. */
export function HomePage() {
  useScrollToHash();

  return (
    <div className="-mb-[67px] flex flex-col gap-8">
      <title>SkillLoop · تبادل المهارات بالنقاط</title>
      {/* The hero is already on screen at load, so it never waits on a reveal. */}
      <HeroSection />
      {REVEALED_SECTIONS.map((Section, i) => (
        // A fixed list, so the index is a stable key (function names don't survive minifying).
        <Reveal key={i}>
          <Section />
        </Reveal>
      ))}
      <WelcomePointsHost />
    </div>
  );
}
