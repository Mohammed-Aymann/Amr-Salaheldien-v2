import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const steps = [
  {
    number: '01',
    title: 'Choose your plan',
    description: 'Choose the right plan for you, sign up, and you\'ve already taken the first step to transform your life.',
  },
  {
    number: '02',
    title: 'Fill out the form',
    description: 'I\'ll send you a form to fill out to know more about your history, favorite food, lifestyle, goals, and expectations. Recording your measurements or photos with body weight will take place in this stage as well.',
  },
  {
    number: '03',
    title: 'Get your customized plan',
    description: 'Based on your form, weight, and goals I customize your nutrition and workout plan to suit your lifestyle and to achieve your goals in a way that suits only you.',
  },
  {
    number: '04',
    title: 'Follow up',
    description: 'The follow-up stage is what makes all the difference. Every 14 days, I will modify your plans according to your results to complement your progress and ensure that you are on the right track to achieving your goals.',
  },
];

const HowItWorks = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  return (
    <section ref={sectionRef} className="py-20 bg-[#0a0a0a]">
      <div className="section-padding">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="mb-16"
          >
            <h2 className="heading-display text-3xl lg:text-4xl text-white">
              How It <span className="text-[#d4a853]">Works</span>
            </h2>
          </motion.div>

          {/* Steps */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative"
              >
                {/* Step number */}
                <div className="text-5xl font-black text-[#d4a853]/20 mb-4">
                  {step.number}
                </div>
                
                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-[2px] bg-gradient-to-r from-[#d4a853]/30 to-transparent" />
                )}
                
                <h3 className="text-white font-bold text-lg mb-3">{step.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
