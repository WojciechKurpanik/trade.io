import StarField from '../components/landing/StarField';
import HeroSection from '../components/landing/HeroSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import StatsSection from '../components/landing/StatsSection';
import MentorsSection from '../components/landing/MentorsSection';
import PricingSection from '../components/landing/PricingSection';
import FinalCTA from '../components/landing/FinalCTA';
import DisclaimerBanner from '../components/layout/DisclaimerBanner';
import PublicNav from '../components/layout/PublicNav';
import Footer from '../components/layout/Footer';
import { useScrollReveal } from '../hooks/useScrollReveal';

export default function Landing() {
  useScrollReveal();
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <StarField />
      <DisclaimerBanner />
      <PublicNav />
      <main>
        <HeroSection />
        <FeaturesSection />
        <StatsSection />
        <MentorsSection />
        <PricingSection />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
