import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

// Transformations data - ADD YOUR IMAGES HERE
const transformations = [
  {
    id: 1,
    name: 'عبدالرحمن رمضان',
    // ضع صورة before هنا
    beforeImage: '/assets/transformations/before1.jpg',
    // ضع صورة after هنا
    afterImage: '/assets/transformations/After1.jpg',
  },
  {
    id: 2,
    name: 'حسن جمال',
    // ضع صورة before هنا
    beforeImage: '/assets/transformations/before2.jpeg',
    // ضع صورة after هنا
    afterImage: '/assets/transformations/after2.jpeg',
  },
  {
    id: 3,
    name: 'مصطفي عبده',
    // ضع صورة before هنا
    beforeImage: '/assets/transformations/before3.jpeg',
    // ضع صورة after هنا
    afterImage: '/assets/transformations/after3.jpeg',
  },
  {
    id: 4,
    name: 'حسام خالد',
    // ضع صورة before هنا
    beforeImage: '/assets/transformations/before4.jpeg',
    // ضع صورة after هنا
    afterImage: '/assets/transformations/after4.jpeg',
  },
  // أضف تحولات جديدة هنا
  // {
  //   id: 3,
  //   name: 'اسم العميل',
  //   beforeImage: '/assets/transformations/before3.jpg',
  //   afterImage: '/assets/transformations/after3.jpg',
  // },
];

const Transformations = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  return (
    <section ref={sectionRef} id="transformations" className="py-20 bg-[#0a0a0a]">
      <div className="section-padding">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <h2 className="heading-display text-3xl lg:text-4xl text-white mb-4">
              <span className="text-[#d4a853]">Transformations</span>
            </h2>
            <p className="text-gray-400 text-lg">
              All these heroes achieved the most abnormal results in the ultimate normal way
            </p>
          </motion.div>

          {/* Transformations Grid - Before/After */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
            className="grid md:grid-cols-2 gap-8"
          >
            {transformations.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="group"
              >
                <div className="grid grid-cols-2 gap-2">
                  {/* Before Image */}
                  <div className="relative aspect-[3/4] rounded-sm overflow-hidden">
                    <img
  src={item.beforeImage}
  alt={`${item.name} before`}
  className="w-full h-full object-cover object-top"
/>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-3 left-3">
                      <span className="px-2 py-1 bg-gray-800/80 text-gray-300 text-xs rounded-sm">Before</span>
                    </div>
                  </div>
                  
                  {/* After Image */}
                  <div className="relative aspect-[3/4] rounded-sm overflow-hidden">
                    <img
  src={item.afterImage}
  alt={`${item.name} after`}
  className="w-full h-full object-cover object-top"
/>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-3 left-3">
                      <span className="px-2 py-1 bg-[#d4a853] text-black text-xs font-bold rounded-sm">After</span>
                    </div>
                  </div>
                </div>
                
                {/* Client Name */}
                <div className="mt-3 text-center">
                  <p className="text-white font-medium">{item.name}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a
              href="https://wa.me/201001230782"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Start Now
            </a>
            <a
              href="https://www.instagram.com/amr.salaheldien"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-[#d4a853] hover:text-white transition-colors"
            >
              See more transformations
              <ArrowRight className="w-4 h-4" />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Transformations;
