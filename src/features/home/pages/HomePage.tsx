import { CtaSection } from '../components/CtaSection';
import { FaqSection } from '../components/FaqSection';
import { FeaturedProvidersSection } from '../components/FeaturedProvidersSection';
import { HeroSection } from '../components/HeroSection';
import { HowItWorksSection } from '../components/HowItWorksSection';
import { PopularSkillsSection } from '../components/PopularSkillsSection';
import { ReviewsSection } from '../components/ReviewsSection';
import { WhySection } from '../components/WhySection';
import { useScrollToHash } from '../hooks/useScrollToHash';

/** Public landing page. Header and footer come from `MainLayout`. Sections follow the Figma order. */
export function HomePage() {
  useScrollToHash();

  return (
    <div className="flex flex-col gap-8">
      <HeroSection />
      <PopularSkillsSection />
      <HowItWorksSection />
      <WhySection />
      <FeaturedProvidersSection />
      <ReviewsSection />
      <FaqSection />
      <CtaSection />
    </div>
  );
}
