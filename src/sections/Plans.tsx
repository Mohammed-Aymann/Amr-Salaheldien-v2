import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Check, X, Smartphone, CreditCard } from 'lucide-react';

interface Plan {
  id: number;
  name: string;
  price: number;
  duration: string;
  monthlyPrice: number;
  features: string[];
  popular?: boolean;
}

const plans: Plan[] = [
  {
    id: 1,
    name: 'Silver Plan',
    price: 750,
    duration: '12 Weeks',
    monthlyPrice: 375,
    features: [
      'Custom Nutrition Plan',
      'Workout by Videos',
      'Cooking E-book Explained',
      'Check-ins & Plan Change Every 1 Month',
      'Monthly Follow-up',
    ],
  },
  {
    id: 2,
    name: 'Gold Plan',
    price: 1250,
    duration: '12 Weeks',
    monthlyPrice: 500,
    features: [
      'Custom Nutrition Plan',
      'Workout by Videos',
      'Cooking E-book Explained',
      'Check-ins & Plan Change Every 14 Days',
      'One-on-One Follow-up Every 14 Days',
    ],
    popular: true,
  },
  {
    id: 3,
    name: 'Premium Plan',
    price: 1750,
    duration: '12 Weeks',
    monthlyPrice: 700,
    features: [
      'Custom Nutrition Plan',
      'Workout by Videos',
      'Cooking E-book Explained',
      'Check-ins & Plan Change Every 14 Days',
      'One-on-One Daily Follow-up',
      'Video Technique Analysis & Feedback',
      'VIP Response Priority',
    ],
  },
];

const Plans = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

  const handlePayment = (method: 'instapay' | 'fawry') => {
    const planInfo = selectedPlan 
      ? `Plan: ${selectedPlan.name} - ${selectedPlan.price.toLocaleString()} EGP (${selectedPlan.duration})`
      : '';
    
    const paymentType = method === 'instapay' ? 'InstaPay' : 'Fawry';
    const message = `Hi Amr, I want to subscribe to your coaching program.\n\n${planInfo}\n\nI want to pay via ${paymentType}. Please send me the payment details.`;
    
    window.open(
      `https://wa.me/201001230782?text=${encodeURIComponent(message)}`,
      '_blank'
    );
    
    setTimeout(() => {
      setSelectedPlan(null);
    }, 500);
  };

  return (
    <section ref={sectionRef} id="plans" className="py-20 bg-[#0a0a0a]">
      <div className="section-padding">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="mb-12 text-center"
          >
            <h2 className="heading-display text-3xl lg:text-4xl text-white mb-4">
              <span className="text-[#d4a853]">Plans</span>
            </h2>
            <p className="text-gray-400 text-lg">
              Achieve the most abnormal in the ultimate normal way.
            </p>
          </motion.div>

          {/* Plans Grid */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="grid md:grid-cols-3 gap-6"
          >
            {plans.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.4, delay: 0.2 + index * 0.1 }}
                className={`relative bg-[#141414] border rounded-sm p-6 ${
                  plan.popular ? 'border-[#d4a853]' : 'border-gray-800'
                }`}
              >
                {/* Popular Badge */}
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-1 bg-[#d4a853] text-black text-xs font-bold rounded-sm">
                      MOST POPULAR
                    </span>
                  </div>
                )}

                {/* Plan Name */}
                <h3 className="text-white font-bold text-xl mb-4">{plan.name}</h3>

                {/* Price */}
                <div className="mb-2">
                  <span className="text-4xl font-black text-[#d4a853]">{plan.price.toLocaleString()}</span>
                  <span className="text-gray-500 ml-2">EGP</span>
                </div>
                <div className="text-gray-500 text-sm mb-1">/ {plan.duration}</div>
                <div className="text-[#d4a853] text-sm mb-6">({plan.monthlyPrice.toLocaleString()} EGP / Month)</div>

                {/* Features */}
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-[#d4a853] flex-shrink-0 mt-0.5" />
                      <span className="text-gray-400 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <button
                  onClick={() => setSelectedPlan(plan)}
                  className={`w-full py-3 font-bold text-sm rounded-sm transition-colors ${
                    plan.popular
                      ? 'bg-[#d4a853] text-black hover:bg-[#e8c87a]'
                      : 'border border-[#d4a853] text-[#d4a853] hover:bg-[#d4a853] hover:text-black'
                  }`}
                >
                  Get Started
                </button>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Payment Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#141414] border border-gray-800 rounded-sm p-8 max-w-md w-full relative"
          >
            <button
              onClick={() => setSelectedPlan(null)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-gray-500 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-2xl font-bold text-white mb-2">Complete Your Purchase</h3>
            <p className="text-gray-400 mb-6">
              {selectedPlan.name} - {selectedPlan.price.toLocaleString()} EGP / {selectedPlan.duration}
            </p>

            <div className="space-y-3">
              <button
                onClick={() => handlePayment('instapay')}
                className="w-full p-4 bg-[#0a0a0a] border border-gray-800 rounded-sm hover:border-[#d4a853]/50 transition-colors flex items-center gap-4"
              >
                <div className="w-12 h-12 bg-[#d4a853]/10 rounded-sm flex items-center justify-center">
                  <Smartphone className="w-6 h-6 text-[#d4a853]" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-white">Pay with InstaPay</p>
                  <p className="text-xs text-gray-500">Fast and secure mobile payment</p>
                </div>
              </button>

              <button
                onClick={() => handlePayment('fawry')}
                className="w-full p-4 bg-[#0a0a0a] border border-gray-800 rounded-sm hover:border-[#d4a853]/50 transition-colors flex items-center gap-4"
              >
                <div className="w-12 h-12 bg-[#d4a853]/10 rounded-sm flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-[#d4a853]" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-white">Pay with Fawry</p>
                  <p className="text-xs text-gray-500">Pay at any Fawry outlet</p>
                </div>
              </button>
            </div>

            <p className="text-gray-500 text-xs text-center mt-6">
              You will be redirected to WhatsApp to complete the payment
            </p>
          </motion.div>
        </div>
      )}
    </section>
  );
};

export default Plans;
