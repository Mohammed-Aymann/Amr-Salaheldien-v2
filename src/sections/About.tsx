import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const About = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  return (
    <section ref={sectionRef} id="about" className="py-20 bg-[#0a0a0a]">
      <div className="section-padding">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Quote */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6 }}
            >
              <div className="text-6xl text-[#d4a853] font-serif mb-4">"</div>
              <h2 className="heading-display text-3xl lg:text-4xl text-white mb-8 leading-tight">
                At
                <br />
                the
                <br />
                beginning
                <br />
                of my journey,
                <br />
                everything
                <br />
                was <span className="text-[#d4a853]">different!</span>
              </h2>
            </motion.div>

            {/* Story */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <p className="text-gray-400 leading-relaxed mb-6">
                I shifted from building homes to building human bodies. However, it wasn't a straightforward journey. 
                10 years ago, there was no guru to follow nor enough scientific resources.
              </p>
              <p className="text-gray-400 leading-relaxed mb-6">
                So I decided to merge all the scientific resources I could put my hands on with the old way of trial and error. 
                This is how you learn anything at heart.
              </p>
              <p className="text-gray-400 leading-relaxed mb-6">
                I started by training myself. Self-learning was my best friend throughout the journey, and it was a great one.
              </p>
              <p className="text-gray-400 leading-relaxed mb-6">
                For the first years, I tried every technique possible, observing what works and what doesn't.
              </p>
              <p className="text-gray-400 leading-relaxed mb-8">
                I ended up developing my own techniques that helped{' '}
                <span className="text-[#d4a853] font-bold">+50 clients</span>{' '}
                transform their bodies and lives.
              </p>
              <a
                href="https://wa.me/201001230782"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#d4a853] hover:text-white transition-colors font-medium"
              >
                Know More
                <ArrowRight className="w-4 h-4" />
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
