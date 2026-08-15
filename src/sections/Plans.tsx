import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X, Smartphone, CreditCard, Crown } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { TranslationKey } from '@/lib/translations';

interface Plan {
  id: number;
  nameKey: TranslationKey;
  price: number;
  monthlyPrice: number;
  featureKeys: TranslationKey[];
  popular?: boolean;
}

const Plans = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const { t } = useLanguage();

  const plans: Plan[] = [
    {
      id: 1,
      nameKey: 'plans.silver',
      price: 750,
      monthlyPrice: 375,
      featureKeys: [
        'plans.feature.nutrition',
        'plans.feature.videos',
        'plans.feature.ebook',
        'plans.feature.checkin_month',
        'plans.feature.followup_month',
      ],
    },
    {
      id: 2,
      nameKey: 'plans.gold',
      price: 1250,
      monthlyPrice: 500,
      featureKeys: [
        'plans.feature.nutrition',
        'plans.feature.videos',
        'plans.feature.ebook',
        'plans.feature.checkin_14',
        'plans.feature.followup_14',
      ],
      popular: true,
    },
    {
      id: 3,
      nameKey: 'plans.premium',
      price: 1750,
      monthlyPrice: 700,
      featureKeys: [
        'plans.feature.nutrition',
        'plans.feature.videos',
        'plans.feature.ebook',
        'plans.feature.checkin_14',
        'plans.feature.followup_daily',
        'plans.feature.video_analysis',
        'plans.feature.vip',
      ],
    },
  ];

  const handlePayment = (method: 'instapay' | 'fawry') => {
    const planInfo = selectedPlan
      ? `Plan: ${t(selectedPlan.nameKey)} - ${selectedPlan.price.toLocaleString()} EGP (${t('plans.duration')})`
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
    <section ref={sectionRef} id="plans" className="py-32 bg-[#050505] relative z-[60] overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute bottom-0 right-0 w-[800px] h-[500px] bg-gradient-to-t from-[#0a0a0a] to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[600px] bg-[radial-gradient(ellipse_at_center,_rgba(212,168,83,0.05)_0%,_transparent_70%)] pointer-events-none" />
      </div>
      
      <div className="section-padding relative z-10">
        <div className="max-w-[1400px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mb-16 text-center"
          >
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-6">
              <Crown className="w-4 h-4 text-gold" />
              <span className="text-white/80 text-xs font-bold tracking-[0.2em] uppercase">
                {t('plans.title')}
              </span>
            </div>
            <h2 className="heading-display text-3xl lg:text-4xl xl:text-5xl text-white mb-4">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold to-gold-light">{t('plans.title')}</span>
            </h2>
            <p className="text-white/50 text-lg max-w-lg mx-auto">{t('plans.subtitle')}</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.7, delay: index * 0.15, ease: [0.16, 1, 0.3, 1] }}
                className={`relative bento-card group ${plan.popular ? 'lg:-mt-4 lg:mb-0' : ''}`}
              >
                <div className={`glass-card-premium rounded-3xl p-8 lg:p-10 flex flex-col h-full relative overflow-hidden ${
                  plan.popular
                    ? 'border-2 border-gold/40 shadow-[0_0_40px_rgba(212,168,83,0.1)]'
                    : ''
                }`}>
                  {/* Popular badge */}
                  {plan.popular && (
                    <div className="absolute -top-0 left-0 right-0">
                      <div className="flex justify-center">
                        <span className="px-6 py-2 bg-gradient-to-r from-gold to-gold-light text-black text-xs font-black tracking-widest uppercase rounded-b-xl shadow-[0_5px_20px_rgba(212,168,83,0.3)]">
                          {t('plans.most_popular')}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Card interior glow */}
                  <div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full blur-[60px] pointer-events-none transition-colors duration-500 ${plan.popular ? 'bg-gold/15' : 'bg-white/5 group-hover:bg-gold/10'}`}></div>

                  <h3 className="text-white font-bold text-2xl mb-3 font-display mt-4">{t(plan.nameKey)}</h3>

                  <div className="mb-1 flex items-baseline gap-2">
                    <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-gold to-gold-light font-display">{plan.price.toLocaleString()}</span>
                    <span className="text-white/40 font-medium">EGP</span>
                  </div>
                  <div className="text-white/30 text-sm mb-1 uppercase tracking-wider font-semibold">/ {t('plans.duration')}</div>
                  <div className="text-gold/60 text-sm mb-8 font-medium">
                    ({plan.monthlyPrice.toLocaleString()} {t('plans.per_month')})
                  </div>

                  <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent mb-8"></div>

                  <ul className="space-y-4 mb-10 flex-grow">
                    {plan.featureKeys.map((featureKey) => (
                      <li key={featureKey} className="flex items-start gap-3">
                        <div className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${plan.popular ? 'bg-gold/20' : 'bg-white/10'}`}>
                          <Check className={`w-3 h-3 ${plan.popular ? 'text-gold' : 'text-white/60'}`} />
                        </div>
                        <span className="text-white/70 text-sm leading-relaxed">{t(featureKey)}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => setSelectedPlan(plan)}
                    className={`w-full py-4 font-bold text-sm uppercase tracking-wider rounded-2xl transition-all duration-300 ${
                      plan.popular
                        ? 'bg-gradient-to-r from-gold to-gold-light text-black shadow-[0_0_25px_rgba(212,168,83,0.2)] hover:shadow-[0_0_35px_rgba(212,168,83,0.4)] hover:scale-[1.02]'
                        : 'bg-white/5 text-gold border border-gold/30 hover:bg-gold hover:text-black hover:border-gold'
                    }`}
                  >
                    {t('plans.get_started')}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card-premium rounded-3xl p-8 max-w-md w-full relative border border-white/10"
          >
            <button
              onClick={() => setSelectedPlan(null)}
              className="absolute top-4 end-4 w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-2xl font-bold text-white mb-2 font-display">{t('plans.modal.title')}</h3>
            <p className="text-white/50 mb-8">
              {t(selectedPlan.nameKey)} - {selectedPlan.price.toLocaleString()} EGP / {t('plans.duration')}
            </p>

            <div className="space-y-4">
              <button
                onClick={() => handlePayment('instapay')}
                className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl hover:border-gold/30 transition-all flex items-center gap-4 group"
              >
                <div className="w-14 h-14 bg-gold/10 rounded-xl flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                  <Smartphone className="w-6 h-6 text-gold" />
                </div>
                <div className="text-start">
                  <p className="font-bold text-white font-display">{t('plans.modal.instapay')}</p>
                  <p className="text-xs text-white/40">{t('plans.modal.instapay_desc')}</p>
                </div>
              </button>

              <button
                onClick={() => handlePayment('fawry')}
                className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl hover:border-gold/30 transition-all flex items-center gap-4 group"
              >
                <div className="w-14 h-14 bg-gold/10 rounded-xl flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                  <CreditCard className="w-6 h-6 text-gold" />
                </div>
                <div className="text-start">
                  <p className="font-bold text-white font-display">{t('plans.modal.fawry')}</p>
                  <p className="text-xs text-white/40">{t('plans.modal.fawry_desc')}</p>
                </div>
              </button>
            </div>

            <p className="text-white/30 text-xs text-center mt-8">
              {t('plans.modal.whatsapp_note')}
            </p>
          </motion.div>
        </div>
      )}
    </section>
  );
};

export default Plans;
