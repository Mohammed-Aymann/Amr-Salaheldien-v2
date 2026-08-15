import Hero from '../sections/Hero';
import TopTransformations from '../sections/TopTransformations';
import Features from '../sections/Features';
import Transformations from '../sections/Transformations';
import HowItWorks from '../sections/HowItWorks';
import Plans from '../sections/Plans';
import About from '../sections/About';
import FAQ from '../sections/FAQ';
import SEO from '@/components/shared/SEO';
import { useLanguage } from '@/contexts/LanguageContext';

const Home = () => {
  const { t } = useLanguage();
  return (
    <>
      <SEO
        title="Elite Fitness Coaching"
        description={t("hero.subtitle") || "Transform your life with personalized fitness and nutrition plans."}
      />
      <Hero />
      <TopTransformations />
      <Features />
      <Transformations />
      <HowItWorks />
      <Plans />
      <About />
      <FAQ />
    </>
  );
};

export default Home;
