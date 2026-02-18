import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const transformations = [
  { id: 1, name: 'Hassan gamal', image: '/assets/transformations/after2.jpeg' },
  { id: 2, name: 'Abdelrahman Ramadan', image: '/assets/transformations/After1.jpg' },
  { id: 3, name: 'Mostafa Abdo', image: '/assets/transformations/after3.jpeg' },
  { id: 4, name: 'Hossam khaled', image: '/assets/transformations/after4.jpeg' },
];

const TopTransformations = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  return (
    <section ref={sectionRef} className="py-20 bg-[#0a0a0a]">
      <div className="section-padding">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h2 className="heading-display text-3xl lg:text-4xl text-white">
            Top <span className="text-[#d4a853]">Transformations</span>
          </h2>
        </motion.div>

        {/* Scrolling transformations */}
        <div className="relative overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide"
          >
            {transformations.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="flex-shrink-0 w-48 lg:w-56"
              >
                <div className="relative aspect-[3/4] rounded-sm overflow-hidden group">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-white font-medium text-sm">{item.name}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TopTransformations;
