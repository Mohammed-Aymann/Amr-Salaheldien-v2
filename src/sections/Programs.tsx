import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Check, ArrowRight, Flame, Dumbbell, Trophy, X } from 'lucide-react';

interface Program {
  id: number;
  name: string;
  description: string;
  price: number;
  duration: string;
  icon: React.ElementType;
  features: string[];
  image: string;
  popular?: boolean;
}

const programs: Program[] = [
  {
    id: 1,
    name: 'Fat Loss',
    description: 'Sustainable deficit. Strength preserved. Energy restored.',
    price: 1500,
    duration: '4 weeks',
    icon: Flame,
    features: [
      'Customized diet plan',
      'Home/Gym workout videos',
      'Weekly check-ins',
      '24/7 WhatsApp support',
      'Progress tracking',
    ],
    image: '/assets/images/program-fatloss.jpg',
  },
  {
    id: 2,
    name: 'Muscle Building',
    description: 'Progressive overload. Recovery-first. Size that lasts.',
    price: 2500,
    duration: '8 weeks',
    icon: Dumbbell,
    features: [
      'All Fat Loss features',
      'Advanced training protocols',
      'Supplement guidance',
      'Form video reviews',
      'Monthly video calls',
    ],
    image: '/assets/images/program-muscle.jpg',
    popular: true,
  },
  {
    id: 3,
    name: 'Competition Prep',
    description: 'Stage-ready conditioning with health intact.',
    price: 5000,
    duration: '12 weeks',
    icon: Trophy,
    features: [
      'All Muscle Building features',
      'Posing practice sessions',
      'Peak week strategies',
      'Daily adjustments',
      'Priority support',
    ],
    image: '/assets/images/program-comp.jpg',
  },
];

const Programs = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);

  return (
    <section
      ref={sectionRef}
      id="programs"
      className="relative py-20 lg:py-28 bg-dark-secondary"
    >
      <div className="section-padding">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 lg:mb-16"
        >
          <h2 className="heading-section text-3xl sm:text-4xl lg:text-5xl text-white mb-4">
            CHOOSE YOUR <span className="text-gold">PATH</span>
          </h2>
          <p className="text-text-secondary text-base lg:text-lg max-w-xl mx-auto">
            12-week systems designed for real life. Pick the program that matches your goals.
          </p>
        </motion.div>

        {/* Program Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
          {programs.map((program, index) => (
            <motion.div
              key={program.id}
              initial={{ opacity: 0, y: 50, scale: 0.98 }}
              animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`relative rounded-xl overflow-hidden bg-dark-primary border ${
                program.popular ? 'border-gold' : 'border-white/10'
              } card-hover`}
            >
              {/* Popular badge */}
              {program.popular && (
                <div className="absolute top-4 right-4 z-10">
                  <span className="px-3 py-1 bg-gold text-dark-primary text-xs font-bold rounded-full">
                    MOST POPULAR
                  </span>
                </div>
              )}

              {/* Image */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={program.image}
                  alt={program.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-primary to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <div className="w-10 h-10 rounded-lg bg-gold/20 flex items-center justify-center">
                    <program.icon className="w-5 h-5 text-gold" />
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2">{program.name}</h3>
                <p className="text-text-secondary text-sm mb-4">{program.description}</p>

                {/* Price */}
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-bold text-gold">{program.price.toLocaleString()}</span>
                  <span className="text-text-secondary text-sm">EGP / {program.duration}</span>
                </div>

                {/* Features */}
                <ul className="space-y-2 mb-6">
                  {program.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-text-secondary">
                      <Check className="w-4 h-4 text-gold flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <button
                  onClick={() => setSelectedProgram(program)}
                  className={`w-full py-3 rounded-full font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
                    program.popular
                      ? 'bg-gold text-dark-primary hover:bg-gold/90'
                      : 'border border-white/20 text-white hover:border-gold hover:text-gold'
                  }`}
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Secondary CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-12 text-center"
        >
          <p className="text-text-secondary text-sm mb-4">Not sure which program is right for you?</p>
          <a
            href="https://wa.me/201001230782"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-gold hover:text-white transition-colors duration-300 font-medium"
          >
            Book a quick call
            <ArrowRight className="w-4 h-4" />
          </a>
        </motion.div>
      </div>

      {/* Payment Modal */}
      {selectedProgram && (
        <PaymentModal
          program={selectedProgram}
          onClose={() => setSelectedProgram(null)}
        />
      )}
    </section>
  );
};

interface PaymentModalProps {
  program: Program;
  onClose: () => void;
}

const PaymentModal = ({ program, onClose }: PaymentModalProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handlePayment = async (method: 'card' | 'whatsapp') => {
    
    if (method === 'whatsapp') {
      window.open(
        `https://wa.me/201001230782?text=Hi Amr, I'm interested in the ${program.name} program (${program.price.toLocaleString()} EGP). Please help me get started.`,
        '_blank'
      );
      onClose();
      return;
    }

    // Simulate card payment processing
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsProcessing(false);
    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-primary/95 backdrop-blur-lg">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-dark-secondary rounded-2xl p-8 max-w-md w-full text-center"
        >
          <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">Payment Successful!</h3>
          <p className="text-text-secondary mb-6">
            Thank you for choosing the {program.name} program. You will receive a confirmation email shortly.
          </p>
          <button
            onClick={onClose}
            className="btn-primary w-full"
          >
            Close
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-primary/95 backdrop-blur-lg">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-dark-secondary rounded-2xl p-6 lg:p-8 max-w-md w-full relative"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-2xl font-bold text-white mb-2">Complete Your Purchase</h3>
        <p className="text-text-secondary mb-6">
          {program.name} Program - {program.price.toLocaleString()} EGP
        </p>

        <div className="space-y-3">
          <button
            onClick={() => handlePayment('card')}
            disabled={isProcessing}
            className="w-full p-4 rounded-xl bg-dark-primary border border-white/10 hover:border-gold transition-colors flex items-center gap-4"
          >
            <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <div className="text-left">
              <p className="font-semibold text-white">Visa / Mastercard</p>
              <p className="text-xs text-text-secondary">Secure card payment</p>
            </div>
          </button>

          <button
            onClick={() => handlePayment('whatsapp')}
            disabled={isProcessing}
            className="w-full p-4 rounded-xl bg-dark-primary border border-white/10 hover:border-green-500 transition-colors flex items-center gap-4"
          >
            <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </div>
            <div className="text-left">
              <p className="font-semibold text-white">Pay via WhatsApp</p>
              <p className="text-xs text-text-secondary">Contact for payment details</p>
            </div>
          </button>
        </div>

        {isProcessing && (
          <div className="mt-4 text-center">
            <div className="inline-block w-6 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin" />
            <p className="text-text-secondary text-sm mt-2">Processing payment...</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Programs;
