import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Instagram, MessageCircle, Mail, Send, Facebook, Check } from 'lucide-react';

const Contact = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
  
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
    { icon: Instagram, label: 'Instagram', value: '@amr.salaheldien', href: 'https://www.instagram.com/amr.salaheldien' },
    { icon: MessageCircle, label: 'WhatsApp', value: '+20 100 123 0782', href: 'https://wa.me/201001230782' },
    { icon: Facebook, label: 'Facebook', value: 'Amr Salaheldien', href: 'https://www.facebook.com/share/1CCm6XFd52/' },
    { icon: Mail, label: 'Email', value: 'Amr.m.97@gmail.com', href: 'Amr.m.97@gmail.com' },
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
                LET'S BUILD YOUR <span className="text-gold">PLAN</span>.
              </h2>
              
              <p className="text-text-secondary text-base lg:text-lg mb-8 leading-relaxed">
                Tell me your goals, your schedule, and what's held you back. 
                I'll reply within 24 hours with a personalized roadmap.
              </p>

              {/* Contact Links */}
              <div className="space-y-4 mb-8">
                {contactInfo.map((item, index) => (
                  <motion.a
                    key={item.label}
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
                <span className="text-green-400 text-sm font-medium">Average response time: 2 hours</span>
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
                  <h3 className="text-2xl font-bold text-white mb-2">Message Sent!</h3>
                  <p className="text-text-secondary">I'll get back to you within 24 hours.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label htmlFor="name" className="block text-sm text-text-secondary mb-2">
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-dark-primary border border-white/10 rounded-xl text-white placeholder-text-secondary/50 focus:border-gold focus:outline-none transition-colors"
                      placeholder="John Doe"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm text-text-secondary mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-dark-primary border border-white/10 rounded-xl text-white placeholder-text-secondary/50 focus:border-gold focus:outline-none transition-colors"
                      placeholder="john@example.com"
                    />
                  </div>

                  <div>
                    <label htmlFor="goal" className="block text-sm text-text-secondary mb-2">
                      Primary Goal
                    </label>
                    <select
                      id="goal"
                      name="goal"
                      value={formData.goal}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-dark-primary border border-white/10 rounded-xl text-white focus:border-gold focus:outline-none transition-colors appearance-none cursor-pointer"
                    >
                      <option value="" className="bg-dark-primary">Select your goal</option>
                      <option value="fat-loss" className="bg-dark-primary">Fat Loss</option>
                      <option value="muscle-gain" className="bg-dark-primary">Muscle Gain</option>
                      <option value="competition" className="bg-dark-primary">Competition Prep</option>
                      <option value="general" className="bg-dark-primary">General Fitness</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm text-text-secondary mb-2">
                      Your Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      rows={4}
                      className="w-full px-4 py-3 bg-dark-primary border border-white/10 rounded-xl text-white placeholder-text-secondary/50 focus:border-gold focus:outline-none transition-colors resize-none"
                      placeholder="Tell me about your goals, current routine, and what's holding you back..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full btn-primary flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Request My Plan
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-20 pt-8 border-t border-white/5">
        <div className="section-padding">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <p className="text-white font-bold text-lg">
                AMR <span className="text-gold">SALAHELDIEN</span>
              </p>
              <p className="text-text-secondary text-sm">Transform your body. Keep your lifestyle.</p>
            </div>

            <div className="flex items-center gap-4">
              <a
                href="https://www.instagram.com/amr.salaheldien"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white/70 hover:text-gold hover:border-gold transition-all"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://www.tiktok.com/@amr_salaheldien"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white/70 hover:text-gold hover:border-gold transition-all"
                aria-label="TikTok"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"/>
                </svg>
              </a>
              <a
                href="https://wa.me/201001230782"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white/70 hover:text-gold hover:border-gold transition-all"
                aria-label="WhatsApp"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href="https://www.facebook.com/share/1CCm6XFd52/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white/70 hover:text-gold hover:border-gold transition-all"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>

              
            </div>

            <p className="text-text-secondary text-sm">
              © {new Date().getFullYear()} Amr Salaheldien. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </section>
  );
};

export default Contact;
