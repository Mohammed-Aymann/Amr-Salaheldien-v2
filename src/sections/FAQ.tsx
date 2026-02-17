import { useRef, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: 'What to expect from online coaching?',
    answer: `Well, it differs according to your chosen plan. However, you expect:

✅ A customized workout and/or nutrition plan to achieve your goals.
✅ Weekly follow-up to track your progress.
✅ E-books that guide you through your journey with extra information.
✅ 24/7 support through WhatsApp`,
  },
  {
    question: 'Is online coaching enough to achieve my goals?',
    answer: `+10,000 clients from around the universe achieved their goals by signing up for my plans and following my instructions. If they all did, you can do it too.

In simpler words: Yes, it's enough.`,
  },
  {
    question: 'How can I make sure I work out in the right way?',
    answer: `You will receive guidance e-books and exclusive videos to give you the instructions and techniques you need to exercise without any harm caused and to achieve the most abnormal results in the ultimate natural way.`,
  },
  {
    question: 'How will we track my progress?',
    answer: `Through WhatsApp. You will send me your photos/measurements and weight every 10 days. Accordingly, we will track your progress and adjust your plans to your current body needs.`,
  },
  {
    question: 'How can I start?',
    answer: `✅ Choose your plan
✅ Pay with preferred payment method
✅ Direct Message Me on Instagram with screenshot`,
  },
];

const FAQ = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section ref={sectionRef} className="py-20 bg-[#0a0a0a]">
      <div className="section-padding">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <h2 className="heading-display text-3xl lg:text-4xl text-white mb-4">
              Questions you may have:
            </h2>
          </motion.div>

          {/* FAQ Items */}
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="border border-gray-800 rounded-sm overflow-hidden"
              >
                <button
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-[#141414] transition-colors"
                >
                  <span className="text-white font-medium pr-4">{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#d4a853] flex-shrink-0 transition-transform ${
                      openIndex === index ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {openIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="p-5 pt-0 text-gray-400 text-sm leading-relaxed whitespace-pre-line">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
