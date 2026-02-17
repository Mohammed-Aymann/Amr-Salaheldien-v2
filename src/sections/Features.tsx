import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Clock, UserCheck, Utensils } from 'lucide-react';

const features = [
  {
    icon: Clock,
    title: '24/7 support',
    description: 'Always there for you, to answer your questions, Support you, and celebrate your progress.',
  },
  {
    icon: UserCheck,
    title: 'A personalized journey that suits only you',
    description: 'A nutrition and workout plan that suits only you, your goals, lifestyle, body type, dreams, taste, and more.',
  },
  {
    icon: Utensils,
    title: 'Customized nutrition',
    description: 'Meal plans designed around your preferences while hitting your macros and staying on track.',
  },
];

const Features = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  return (
    <section ref={sectionRef} className="py-20 bg-[#0a0a0a]">
      <div className="section-padding">
        <div className="max-w-6xl mx-auto">
          {/* Main heading */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="mb-16"
          >
            <h2 className="heading-display text-4xl lg:text-5xl xl:text-6xl text-white leading-tight">
              <span className="text-[#d4a853]">Committed</span>
              <br />
              to
              <br />
              guide
              <br />
              you
              <br />
              through
              <br />
              your
              <br />
              <span className="text-[#d4a853]">journey</span>
            </h2>
          </motion.div>

          {/* Features grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group"
              >
                <div className="w-14 h-14 rounded-sm bg-[#141414] border border-gray-800 flex items-center justify-center mb-6 group-hover:border-[#d4a853]/50 transition-colors">
                  <feature.icon className="w-6 h-6 text-[#d4a853]" />
                </div>
                <h3 className="text-white font-bold text-lg mb-3">{feature.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;
