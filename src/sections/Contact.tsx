import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Instagram, MessageCircle, Mail, Send, Facebook, Check } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const Contact = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
  const { t, dir } = useLanguage();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    goal: '',
    message: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate form submission
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({ name: '', email: '', goal: '', message: '' });
    }, 3000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const contactInfo = [
    { icon: Instagram, label: t("contact.label.instagram"), value: '@amr.salaheldien', href: 'https://www.instagram.com/amr.salaheldien' },
    { icon: MessageCircle, label: t("contact.label.whatsapp"), value: '+20 100 123 0782', href: 'https://wa.me/201001230782' },
    { icon: Facebook, label: t("contact.label.facebook"), value: 'Amr Salaheldien', href: 'https://www.facebook.com/share/1CCm6XFd52/' },
    { icon: Mail, label: t("contact.label.email"), value: 'Amr.m.97@gmail.com', href: 'Amr.m.97@gmail.com' },
  ];

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative py-20 lg:py-28 bg-dark-primary"
    >
      <div className="section-padding">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
            
            {/* Left: Info */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6 }}
            >
              <h2 className="heading-section text-3xl sm:text-4xl lg:text-5xl text-white mb-4">
                {t("contact.title1")} <span className="text-gold">{t("contact.title2")}</span>.
              </h2>
              
              <p className="text-text-secondary text-base lg:text-lg mb-8 leading-relaxed">
                {t("contact.subtitle")}
              </p>

              {/* Contact Links */}
              <div className="space-y-4 mb-8">
                {contactInfo.map((item, index) => (
                  <motion.a
                    key={index}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, x: -20 }}
                    animate={isInView ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="flex items-center gap-4 p-4 rounded-xl bg-dark-secondary/50 border border-white/5 hover:border-gold/30 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                      <item.icon className="w-5 h-5 text-gold" />
                    </div>
                    <div>
                      <p className="text-xs text-text-secondary uppercase tracking-wider">{item.label}</p>
                      <p className="text-white font-medium">{item.value}</p>
                    </div>
                  </motion.a>
                ))}
              </div>

              {/* Response time badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/30 rounded-full">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-green-400 text-sm font-medium">{t("contact.response_time")}</span>
              </div>
            </motion.div>

            {/* Right: Form */}
            <motion.div
              initial={{ opacity: 0, x: 40, scale: 0.98 }}
              animate={isInView ? { opacity: 1, x: 0, scale: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-dark-secondary rounded-2xl p-6 lg:p-8 border border-white/5"
            >
              {isSubmitted ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-4">
                    <Check className="w-8 h-8 text-green-500" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">{t("contact.sent.title")}</h3>
                  <p className="text-text-secondary">{t("contact.sent.desc")}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label htmlFor="name" className="block text-sm text-text-secondary mb-2">
                      {t("contact.form.name")}
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-dark-primary border border-white/10 rounded-xl text-white placeholder-text-secondary/50 focus:border-gold focus:outline-none transition-colors"
                      placeholder={t("contact.form.name_ph")}
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm text-text-secondary mb-2">
                      {t("contact.form.email")}
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-dark-primary border border-white/10 rounded-xl text-white placeholder-text-secondary/50 focus:border-gold focus:outline-none transition-colors"
                      placeholder={t("contact.form.email_ph")}
                    />
                  </div>

                  <div>
                    <label htmlFor="goal" className="block text-sm text-text-secondary mb-2">
                      {t("contact.form.goal")}
                    </label>
                    <select
                      id="goal"
                      name="goal"
                      value={formData.goal}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-dark-primary border border-white/10 rounded-xl text-white focus:border-gold focus:outline-none transition-colors appearance-none cursor-pointer"
                    >
                      <option value="" className="bg-dark-primary">{t("contact.form.goal_ph")}</option>
                      <option value="fat-loss" className="bg-dark-primary">{t("contact.form.goal.fat_loss")}</option>
                      <option value="muscle-gain" className="bg-dark-primary">{t("contact.form.goal.muscle")}</option>
                      <option value="competition" className="bg-dark-primary">{t("contact.form.goal.comp")}</option>
                      <option value="general" className="bg-dark-primary">{t("contact.form.goal.general")}</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm text-text-secondary mb-2">
                      {t("contact.form.message")}
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      rows={4}
                      className="w-full px-4 py-3 bg-dark-primary border border-white/10 rounded-xl text-white placeholder-text-secondary/50 focus:border-gold focus:outline-none transition-colors resize-none"
                      placeholder={t("contact.form.message_ph")}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full btn-primary flex items-center justify-center gap-2"
                  >
                    <Send className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
                    {t("contact.form.submit")}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </div>

    </section>
  );
};

export default Contact;
