import { motion } from 'framer-motion';
import { Instagram, MessageCircle, Facebook } from 'lucide-react';

const Hero = () => {
  const socialLinks = [
    { icon: Instagram, href: 'https://www.instagram.com/amr.salaheldien', label: 'Instagram' },
    { icon: MessageCircle, href: 'https://wa.me/201001230782', label: 'WhatsApp' },
    { icon: Facebook, href: 'https://www.facebook.com/share/1CCm6XFd52/', label: 'Facebook' },
  ];

  return (
    <section id="home" className="relative min-h-screen bg-[#0a0a0a] overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0a] via-[#0f0f0f] to-[#0a0a0a]" />
      
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 opacity-[0.02]">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(rgba(212,168,83,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(212,168,83,0.3) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }} />
      </div>

      <div className="relative z-10 min-h-screen flex items-center">
        <div className="w-full section-padding py-32 lg:py-0">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              
              {/* Left Content */}
              <div className="order-2 lg:order-1">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="mb-6"
                >
                  <span className="text-[#d4a853] text-sm font-medium tracking-wider uppercase">
                    1:1 coaching by champion maker
                  </span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className="heading-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl text-white mb-4"
                >
                  Transform your
                  <br />
                  <span className="text-[#d4a853]">body</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="text-gray-400 text-lg mb-2"
                >
                  Avoid all the
                </motion.p>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  className="text-gray-400 text-lg mb-8"
                >
                  pitfalls
                </motion.p>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="text-white text-xl font-medium mb-10"
                >
                  Respect the <span className="text-[#d4a853]">Journey</span> — Join the Respectors
                  <br />
                  And get in ultimate shape
                </motion.p>

                {/* Stats - Updated */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.35 }}
                  className="flex gap-8 mb-10"
                >
                  <div className="text-center">
                    <div className="text-4xl lg:text-5xl font-black text-[#d4a853]">50+</div>
                    <div className="text-gray-500 text-sm uppercase tracking-wider mt-1">Clients</div>
                  </div>
                  <div className="text-center">
                    <div className="text-4xl lg:text-5xl font-black text-[#d4a853]">5</div>
                    <div className="text-gray-500 text-sm uppercase tracking-wider mt-1">Years Exp</div>
                  </div>
                </motion.div>

                {/* Social Links */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="flex items-center gap-4 mb-8"
                >
                  <span className="text-gray-500 text-sm">Follow:</span>
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-sm border border-gray-700 flex items-center justify-center text-gray-400 hover:text-[#d4a853] hover:border-[#d4a853] transition-all"
                    >
                      <social.icon className="w-4 h-4" />
                    </a>
                  ))}
                </motion.div>

                {/* CTA */}
                <motion.a
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.45 }}
                  href="https://wa.me/201001230782"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-block"
                >
                  Start Now
                </motion.a>
              </div>

              {/* Right Content - Hero Image */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="order-1 lg:order-2 relative"
              >
                <div className="relative aspect-[3/4] w-64 sm:w-80 md:w-96 lg:w-[400px] mx-auto">
  <img
    src="/public/assets/images/coach-3.jpeg"
    alt="Amr Salaheldien"
    className="w-full h-full object-cover object-top rounded-sm"
  />
  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
</div>


                {/* Decorative elements */}
                <div className="absolute -top-4 -right-4 w-24 h-24 border border-[#d4a853]/30 -z-10" />
                <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-[#d4a853]/5 -z-10" />
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
