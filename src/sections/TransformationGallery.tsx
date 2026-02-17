import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

interface TransformationCard {
  id: number;
  name: string;
  duration: string;
  type: string;
  beforeImage: string;
  afterImage: string;
}

const transformations: TransformationCard[] = [
  {
    id: 1,
    name: 'Abdelrahman',
    duration: '12 weeks',
    type: 'Fat Loss',
    beforeImage: '/assets/transformations/before1.jpg',
    afterImage: '/assets/transformations/After1.jpg',
  },
  {
    id: 2,
    name: 'Hassan',
    duration: '24 weeks',
    type: 'Muscle Gain',
    beforeImage: '/assets/transformations/before2.jpeg',
    afterImage: '/assets/transformations/after2.jpeg',
  },
  {
    id: 3,
    name: 'Mostafa',
    duration: '16 weeks',
    type: 'Body Recomp',
    beforeImage: '/assets/transformations/before3.jpeg',
    afterImage: '/assets/transformations/after3.jpeg',
  },
];

const TransformationGallery = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  return (
    <section
      ref={sectionRef}
      id="transformations"
      className="relative py-20 lg:py-28 bg-dark-primary"
    >
      <div className="section-padding">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-12 lg:mb-16"
        >
          <h2 className="heading-section text-3xl sm:text-4xl lg:text-5xl text-white mb-4">
            REAL <span className="text-gold">RESULTS</span>
          </h2>
          <p className="text-text-secondary text-base lg:text-lg max-w-xl">
            Progress built on consistency, not extremes. Every transformation is a story of dedication.
          </p>
        </motion.div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {transformations.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 40, scale: 0.98 }}
              animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group"
            >
              <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-dark-secondary">
                {/* After Image (Background) */}
                <img
                  src={item.afterImage}
                  alt={`${item.name} after transformation`}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
                
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-dark-primary via-dark-primary/40 to-transparent" />
                
                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2.5 py-1 bg-gold/20 text-gold text-xs font-semibold rounded-full">
                      {item.duration}
                    </span>
                    <span className="px-2.5 py-1 bg-white/10 text-white/80 text-xs rounded-full">
                      {item.type}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white">{item.name}</h3>
                </div>

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-gold/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-12 text-center"
        >
          <a
            href="https://www.instagram.com/amr.salaheldien"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-gold hover:text-white transition-colors duration-300 font-medium"
          >
            View All Transformations
            <ArrowRight className="w-4 h-4" />
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default TransformationGallery;
