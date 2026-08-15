import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Menu, X, Dumbbell } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageSwitcher from '@/components/shared/LanguageSwitcher';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const { t } = useLanguage();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? 'bg-[#050505]/95 backdrop-blur-md py-3 border-b border-white/5' : 'bg-transparent py-5'
        }`}
      >
        <div className="section-padding flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 z-50">
            <Dumbbell className="w-8 h-8 text-[#d4a853]" />
            <span className="text-xl font-black tracking-tight text-white uppercase italic">
              {t("app.title")}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-sm font-medium text-gray-300 hover:text-white transition-colors uppercase tracking-wider">
              {t("nav.home")}
            </Link>
            <a href="/#features" className="text-sm font-medium text-gray-300 hover:text-white transition-colors uppercase tracking-wider">
              {t("nav.features")}
            </a>
            <a href="/#plans" className="text-sm font-medium text-gray-300 hover:text-white transition-colors uppercase tracking-wider">
              {t("nav.plans")}
            </a>
            <a href="/#transformations" className="text-sm font-medium text-gray-300 hover:text-white transition-colors uppercase tracking-wider">
              {t("nav.testimonials")}
            </a>
            <a href="/#about" className="text-sm font-medium text-gray-300 hover:text-white transition-colors uppercase tracking-wider">
              {t("nav.about")}
            </a>
            <Link to="/contact" className="text-sm font-medium text-gray-300 hover:text-white transition-colors uppercase tracking-wider">
              {t("nav.contact")}
            </Link>
            
            <div className="w-px h-6 bg-white/10 mx-2" />

            <LanguageSwitcher />

            {user ? (
              <Link
                to="/dashboard"
                className="group relative inline-flex items-center justify-center px-6 py-2.5 text-sm font-bold text-black uppercase tracking-wider overflow-hidden rounded-full transition-transform hover:scale-105 active:scale-95"
              >
                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#d4a853] via-[#e8c87a] to-[#d4a853] bg-[length:200%_auto] animate-gradient" />
                <span className="relative">{t("nav.dashboard")}</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="group relative inline-flex items-center justify-center px-6 py-2.5 text-sm font-bold text-black uppercase tracking-wider overflow-hidden rounded-full transition-transform hover:scale-105 active:scale-95"
              >
                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#d4a853] via-[#e8c87a] to-[#d4a853] bg-[length:200%_auto] animate-gradient" />
                <span className="relative">{t("nav.login")}</span>
              </Link>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden w-10 h-10 flex items-center justify-center text-white z-50"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className={`fixed inset-0 bg-black/95 backdrop-blur-xl z-40 transition-all duration-300 ease-in-out md:hidden flex flex-col items-center justify-center space-y-8 ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
            <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="text-2xl font-black text-white uppercase tracking-widest hover:text-[#d4a853] transition-colors">{t("nav.home")}</Link>
            <a href="/#features" onClick={() => setIsMobileMenuOpen(false)} className="text-2xl font-black text-white uppercase tracking-widest hover:text-[#d4a853] transition-colors">{t("nav.features")}</a>
            <a href="/#plans" onClick={() => setIsMobileMenuOpen(false)} className="text-2xl font-black text-white uppercase tracking-widest hover:text-[#d4a853] transition-colors">{t("nav.plans")}</a>
            <a href="/#transformations" onClick={() => setIsMobileMenuOpen(false)} className="text-2xl font-black text-white uppercase tracking-widest hover:text-[#d4a853] transition-colors">{t("nav.testimonials")}</a>
            <a href="/#about" onClick={() => setIsMobileMenuOpen(false)} className="text-2xl font-black text-white uppercase tracking-widest hover:text-[#d4a853] transition-colors">{t("nav.about")}</a>
            <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)} className="text-2xl font-black text-white uppercase tracking-widest hover:text-[#d4a853] transition-colors">{t("nav.contact")}</Link>
            
            <div className="mt-8">
              <LanguageSwitcher />
            </div>

            {user ? (
              <Link
                to="/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className="mt-8 relative inline-flex items-center justify-center px-8 py-4 text-lg font-black text-black uppercase tracking-widest overflow-hidden rounded-full"
              >
                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#d4a853] via-[#e8c87a] to-[#d4a853] bg-[length:200%_auto] animate-gradient" />
                <span className="relative">{t("nav.dashboard")}</span>
              </Link>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="mt-8 relative inline-flex items-center justify-center px-8 py-4 text-lg font-black text-black uppercase tracking-widest overflow-hidden rounded-full"
              >
                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#d4a853] via-[#e8c87a] to-[#d4a853] bg-[length:200%_auto] animate-gradient" />
                <span className="relative">{t("nav.login")}</span>
              </Link>
            )}
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
