import { useState } from 'react';
import { Instagram, MessageCircle, Facebook, Send } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const Footer = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const message = `Hi Amr, I'm interested in your coaching program.\n\nName: ${formData.name}\nEmail: ${formData.email}\n\nMessage: ${formData.message}`;
    
    window.open(
      `https://wa.me/201001230782?text=${encodeURIComponent(message)}`,
      '_blank'
    );
    
    // Reset form
    setFormData({ name: '', email: '', message: '' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const quickLinks = [
    { label: t('footer.link.coach'), href: '#about' },
    { label: t('footer.link.plans'), href: '#plans' },
    { label: t('footer.link.transforms'), href: '#transformations' },
    
    { label: t('footer.link.refund'), href: '#' },
    { label: t('footer.link.terms'), href: '#' },
  ];

  return (
    <footer id="contact" className="py-20 bg-[#0a0a0a] border-t border-gray-800">
      <div className="section-padding">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-12 mb-16">
            {/* Brand */}
            <div>
              <h3 className="text-2xl font-bold text-white mb-4">
                Amr <span className="text-[#d4a853]">Salaheldien</span>
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed mb-6">
                {t('footer.brand_desc')}
                <br />
                {t('footer.brand_desc2')}
              </p>
              <div className="flex gap-3">
                <a
                  href="https://www.instagram.com/amr.salaheldien"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-sm bg-[#141414] border border-gray-800 flex items-center justify-center text-gray-400 hover:text-[#d4a853] hover:border-[#d4a853]/50 transition-all"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="https://www.tiktok.com/@amr_salaheldien"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-sm bg-[#141414] border border-gray-800 flex items-center justify-center text-gray-400 hover:text-[#d4a853] hover:border-[#d4a853]/50 transition-all"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"/>
                  </svg>
                </a>
                <a
                  href="https://wa.me/201001230782"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-sm bg-[#141414] border border-gray-800 flex items-center justify-center text-gray-400 hover:text-[#d4a853] hover:border-[#d4a853]/50 transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
                <a
                  href="https://www.facebook.com/share/1CCm6XFd52/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-sm bg-[#141414] border border-gray-800 flex items-center justify-center text-gray-400 hover:text-[#d4a853] hover:border-[#d4a853]/50 transition-all"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-white font-bold mb-4">{t('footer.quick_links')}</h4>
              <ul className="space-y-3">
                {quickLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-gray-400 text-sm hover:text-[#d4a853] transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Form */}
            <div>
              <h4 className="text-white font-bold mb-4">{t('footer.contact_us')}</h4>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={t('footer.your_name')}
                  required
                  className="w-full px-4 py-3 bg-[#141414] border border-gray-800 rounded-sm text-white text-sm placeholder-gray-500 focus:border-[#d4a853]/50 focus:outline-none transition-colors"
                />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t('footer.your_email')}
                  required
                  className="w-full px-4 py-3 bg-[#141414] border border-gray-800 rounded-sm text-white text-sm placeholder-gray-500 focus:border-[#d4a853]/50 focus:outline-none transition-colors"
                />
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={t('footer.your_message')}
                  rows={3}
                  required
                  className="w-full px-4 py-3 bg-[#141414] border border-gray-800 rounded-sm text-white text-sm placeholder-gray-500 focus:border-[#d4a853]/50 focus:outline-none transition-colors resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-3 bg-[#d4a853] text-black font-bold text-sm rounded-sm hover:bg-[#e8c87a] transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {t('footer.send_whatsapp')}
                </button>
              </form>
            </div>
          </div>

          {/* Copyright */}
          <div className="pt-8 border-t border-gray-800 text-center">
            <p className="text-gray-500 text-sm">
              {t('footer.copyright')} © {new Date().getFullYear()}. {t('footer.rights')}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
