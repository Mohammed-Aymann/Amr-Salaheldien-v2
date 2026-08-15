import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Dumbbell } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import SEO from '@/components/shared/SEO';

export default function NotFound() {
  const { t, dir } = useLanguage();

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center section-padding bg-dark-primary text-center">
      <SEO title="404 Not Found" description="The page you are looking for does not exist." />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center max-w-md"
      >
        <div className="w-20 h-20 bg-dark-secondary rounded-2xl flex items-center justify-center mb-8 border border-white/5 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gold/10 opacity-50 blur-xl" />
          <Dumbbell className="w-10 h-10 text-gold relative z-10" />
        </div>
        
        <h1 className="text-5xl sm:text-7xl font-black text-white mb-4 tracking-tighter">
          404
        </h1>
        
        <h2 className="text-xl sm:text-2xl font-bold text-white mb-4">
          {t('404.title').replace('404 - ', '')}
        </h2>
        
        <p className="text-text-secondary mb-10 leading-relaxed">
          {t('404.desc')}
        </p>

        <Link
          to="/"
          className="btn-primary inline-flex items-center gap-2 group"
        >
          <ArrowLeft className={`w-4 h-4 transition-transform group-hover:-translate-x-1 ${dir === 'rtl' ? 'rotate-180 group-hover:translate-x-1' : ''}`} />
          {t('404.button')}
        </Link>
      </motion.div>
    </div>
  );
}
