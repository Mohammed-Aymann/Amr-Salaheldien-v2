import { useEffect } from 'react';
import Header from './sections/Header';
import Hero from './sections/Hero';
import TopTransformations from './sections/TopTransformations';
import Features from './sections/Features';
import Transformations from './sections/Transformations';
import HowItWorks from './sections/HowItWorks';
import Plans from './sections/Plans';
import About from './sections/About';
import FAQ from './sections/FAQ';
import Footer from './sections/Footer';

function App() {
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0a0a0a]">
      {/* Grain overlay */}
      <div className="grain-overlay" />
      
      <Header />
      
      <main className="relative">
        <Hero />
        <TopTransformations />
        <Features />
        <Transformations />
        <HowItWorks />
        <Plans />
        <About />
        <FAQ />
        <Footer />
      </main>
    </div>
  );
}

export default App;
