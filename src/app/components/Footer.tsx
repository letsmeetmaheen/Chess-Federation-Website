import { motion } from 'motion/react';
import { Facebook, Youtube, Mail, Phone, MapPin, ArrowUp, Linkedin } from 'lucide-react';
import { useData } from '../contexts/DataContext';

export default function Footer() {
  const { settings } = useData();
  const phoneNumber = settings?.contact?.phone || '01718910959';
  const whatsappUrl = 'https://wa.me/8801718910959?text=' + encodeURIComponent('Hello Association of Chess Players, Dinajpur, Bangladesh');
  const facebookUrl = 'https://www.facebook.com/profile.php?id=61596403155740';

  const scrollToSection = (targetId: string) => {
    const section = document.getElementById(targetId.replace('#', ''));
    if (!section) return;

    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    section.classList.remove('scroll-animate-in');
    void section.offsetWidth;
    section.classList.add('scroll-animate-in');
    window.setTimeout(() => section.classList.remove('scroll-animate-in'), 700);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const footerLinks = {
    'Quick Links': [
      { label: 'Home', href: '#home' },
      { label: 'About Us', href: '#about' },
      { label: 'Events', href: '#events' },
      { label: 'Rankings', href: '#rankings' },
    ],
    'Resources': [
      { label: 'Practice Zone', href: '#practice' },
      { label: 'Gallery', href: '#gallery' },
      { label: 'Contact', href: whatsappUrl },
      { label: 'Join Us', href: '#contact' },
    ],
    'Legal': [
      { label: 'Privacy Policy', href: '#home' },
      { label: 'Terms of Service', href: '#about' },
      { label: 'Rules & Regulations', href: '#events' },
    ],
  };

  return (
    <footer className="relative bg-gradient-to-b from-gray-900 to-black text-white overflow-hidden">
      {/* Chessboard Pattern Background */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `repeating-linear-gradient(
              0deg,
              #fff 0px,
              #fff 1px,
              transparent 1px,
              transparent 40px
            ),
            repeating-linear-gradient(
              90deg,
              #fff 0px,
              #fff 1px,
              transparent 1px,
              transparent 40px
            )`,
          }}
        />
      </div>

      {/* Light Shimmer Effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-500/10 to-transparent"
        animate={{ x: ['-100%', '200%'] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
      />

      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Federation Info */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-2"
          >
            <div className="flex items-center gap-3 mb-6">
              <motion.div
                whileHover={{ rotate: 360, scale: 1.2 }}
                transition={{ duration: 0.5 }}
                className="royal-glow"
              >
                <img
                  src="https://ulnkglouncjdlmegiusd.supabase.co/storage/v1/object/public/images/logo.png"
                  alt="Association of Chess Players logo"
                  className="h-11 w-11 rounded-full object-contain shadow-lg shadow-purple-500/20"
                />
              </motion.div>
              <div>
                <h3 className="text-2xl">Association of Chess Players, Dinajpur, Bangladesh</h3>
              </div>
            </div>
            
            <p className="text-gray-400 mb-6 max-w-md italic text-lg">
              "Where Strategy Meets Passion"
            </p>
            
            <p className="text-gray-400 mb-6">
              Association of Chess Players, Dinajpur, Bangladesh
            </p>

            {/* Contact Info */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-gray-400">
                <MapPin className="w-5 h-5 text-purple-500 dark:text-purple-400" />
                <span>{settings?.contact?.address || 'Dinajpur, Bangladesh'}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-400">
                <Mail className="w-5 h-5 text-blue-500 dark:text-blue-400" />
                <span>{settings?.contact?.email || 'admin@dinajpurchess.org'}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-400">
                <Phone className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                <a href="tel:01718910959" className="hover:text-amber-400 transition-colors">
                  01718910959
                </a>
              </div>
            </div>
          </motion.div>

          {/* Footer Links */}
          {Object.entries(footerLinks).map(([title, links], index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <h4 className="text-xl mb-6 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">{title}</h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <motion.a
                      href={link.href}
                      target={link.external ? '_blank' : undefined}
                      rel={link.external ? 'noreferrer' : undefined}
                      onClick={(event) => {
                        if (!link.external && link.href.startsWith('#')) {
                          event.preventDefault();
                          scrollToSection(link.href);
                        }
                      }}
                      className="text-gray-400 hover:text-purple-400 gel-transition inline-block"
                      whileHover={{ x: 5 }}
                    >
                      {link.label}
                    </motion.a>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12 flex flex-col gap-5 rounded-2xl border border-gray-800 bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <div>
            <h4 className="text-xl font-semibold text-white">Get our app</h4>
            <p className="mt-1 text-sm text-gray-400">Find us on your favorite app store.</p>
          </div>
          <div className="w-full max-w-[34rem] pr-20">
            <img
              src="/app-store-badges.png"
              alt="Download on the App Store and Get it on Google Play"
              className="h-auto w-full object-contain"
            />
          </div>
        </motion.div>

        {/* Social Media & Copyright */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="border-t border-gray-800 pt-8"
        >
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            {/* Social Links */}
            <div className="flex items-center gap-4">
              <span className="text-gray-400">Follow Us:</span>
              {[
                { icon: <Facebook className="w-5 h-5" />, href: facebookUrl, label: 'Facebook', external: true, color: 'hover:bg-blue-600' },
                { icon: <Youtube className="w-5 h-5" />, href: '#', label: 'YouTube', color: 'hover:bg-red-600' },
                { icon: <Mail className="w-5 h-5" />, href: '#', label: 'Email', color: 'hover:bg-green-600' },
              ].map((social, index) => (
                <motion.a
                  key={index}
                  href={social.href}
                  target={social.external ? '_blank' : undefined}
                  rel={social.external ? 'noopener noreferrer' : undefined}
                  aria-label={social.label}
                  whileHover={{ scale: 1.2, rotate: 360 }}
                  whileTap={{ scale: 0.9 }}
                  className={`p-3 bg-gray-800 rounded-full ${social.color} hover:text-white transition-all`}
                >
                  {social.icon}
                </motion.a>
              ))}
            </div>

            {/* Copyright */}
            <div className="text-center md:text-right">
              <p className="text-gray-400">
                © {new Date().getFullYear()} Association of Chess Players, Dinajpur, Bangladesh
              </p>
              <p className="text-gray-500 text-sm mt-1">
                All rights reserved | Powered by Chess Excellence
              </p>
            </div>
          </div>

          <div className="mt-8 flex justify-center border-t border-gray-800/70 pt-6">
            <motion.a
              href="https://www.linkedin.com/in/sami360"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit Adnan Sami Maheen's LinkedIn profile"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              whileHover={{ y: -4, scale: 1.025 }}
              whileTap={{ scale: 0.98 }}
              className="group relative flex items-center gap-4 overflow-hidden rounded-full border border-gray-800 bg-gray-900/80 py-3 pl-3 pr-6 shadow-lg shadow-black/20 transition-colors hover:border-blue-500/50 hover:shadow-blue-950/40"
            >
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-purple-500/10 via-blue-400/10 to-amber-400/10"
                animate={{ opacity: [0.25, 0.65, 0.25] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.img
                src="/adnan-sami-maheen.jpeg"
                alt="Adnan Sami Maheen"
                loading="lazy"
                whileHover={{ rotate: 5, scale: 1.08 }}
                transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                className="relative z-10 h-16 w-16 rounded-full border border-blue-400/50 object-cover shadow-md shadow-blue-500/20"
              />
              <span className="relative z-10 text-left">
                <span className="block text-sm text-gray-400">This website was made by</span>
                <span className="block text-lg font-semibold text-white transition-colors group-hover:text-blue-300">
                  Adnan Sami Maheen
                </span>
              </span>
              <motion.span
                className="relative z-10 ml-1 text-blue-400"
                whileHover={{ rotate: -8, scale: 1.15 }}
                transition={{ type: 'spring', stiffness: 300, damping: 12 }}
              >
                <Linkedin className="h-6 w-6" />
              </motion.span>
            </motion.a>
          </div>
        </motion.div>
      </div>

      {/* Back to Top Button */}
      <motion.button
        onClick={scrollToTop}
        initial={{ opacity: 0, scale: 0 }}
        whileInView={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.2, rotate: 360 }}
        whileTap={{ scale: 0.9 }}
        viewport={{ once: true }}
        className="fixed bottom-8 right-8 w-14 h-14 bg-gradient-to-br from-purple-600 via-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-2xl z-50 cursor-pointer group royal-glow elastic-bounce"
      >
        <ArrowUp className="w-6 h-6 text-white group-hover:animate-bounce" />
        {/* Rook Tower Shape */}
        <motion.div
          className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-3 bg-purple-700 rounded-t"
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
        >
          <div className="absolute top-0 left-0 w-2 h-1 bg-purple-800" />
          <div className="absolute top-0 right-0 w-2 h-1 bg-purple-800" />
        </motion.div>
      </motion.button>

      {/* Small corner emblem */}
      <motion.div
        className="absolute bottom-3 left-3 opacity-80 pointer-events-none select-none"
        animate={{ y: [0, -2, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <img
          src="https://ulnkglouncjdlmegiusd.supabase.co/storage/v1/object/public/images/logo.png"
          alt="Association of Chess Players logo"
          className="h-10 w-10 rounded-full object-contain border border-amber-300/60 shadow-[0_0_12px_rgba(245,158,11,0.18)]"
        />
      </motion.div>
    </footer>
  );
}
