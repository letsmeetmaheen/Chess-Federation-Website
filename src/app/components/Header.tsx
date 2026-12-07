import { useState, useEffect } from 'react';
import { Menu, X, Moon, Sun, Palette, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => window.localStorage.getItem('acp-dark-mode') === 'true');
  const [siteTheme, setSiteTheme] = useState(() => window.localStorage.getItem('acp-site-theme') || 'royal');
  const isStandalonePage = new URLSearchParams(window.location.search).has('page');
  const themes = [
    { id: 'royal', name: 'Royal Purple', color: 'bg-violet-600' },
    { id: 'ocean', name: 'Ocean Blue', color: 'bg-cyan-500' },
    { id: 'forest', name: 'Forest Green', color: 'bg-emerald-600' },
    { id: 'sunset', name: 'Sunset Gold', color: 'bg-orange-500' },
    { id: 'rose', name: 'Rose Quartz', color: 'bg-pink-500' },
    { id: 'ruby', name: 'Ruby Red', color: 'bg-red-600' },
    { id: 'arctic', name: 'Arctic Ice', color: 'bg-cyan-400' },
    { id: 'jade', name: 'Jade Garden', color: 'bg-lime-600' },
    { id: 'copper', name: 'Copper Bronze', color: 'bg-amber-700' },
    { id: 'graphite', name: 'Graphite Silver', color: 'bg-slate-500' },
    { id: 'monochrome', name: 'Classic Black & White', color: 'bg-black' },
    { id: 'ivory', name: 'Ink & Ivory', color: 'bg-stone-800' },
    { id: 'steel', name: 'Steel Monochrome', color: 'bg-slate-400' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'acp-site-theme' && event.newValue) setSiteTheme(event.newValue);
      if (event.key === 'acp-dark-mode') setDarkMode(event.newValue === 'true');
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.siteTheme = siteTheme;
    root.classList.toggle('dark', darkMode);
    root.style.colorScheme = darkMode ? 'dark' : 'light';
  }, [siteTheme, darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(current => {
      const next = !current;
      window.localStorage.setItem('acp-dark-mode', String(next));
      return next;
    });
  };

  const chooseTheme = (theme: string) => {
    setSiteTheme(theme);
    window.localStorage.setItem('acp-site-theme', theme);
    setThemeMenuOpen(false);
  };

  const menuItems: { label: string; href: string; title?: string }[] = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Chess History', href: '/?page=chess-background', title: 'Historical Background of Chess' },
    { label: 'Events', href: '#events' },
    { label: 'Notice Board', href: '/?page=notice-board' },
    { label: 'Gallery', href: '#gallery' },
    { label: 'Practice', href: '#practice' },
    { label: 'International Chess Update', href: '/?page=international-chess-update' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 glass-slide ${
        scrolled
          ? 'glass-royal shadow-2xl shadow-purple-500/20'
          : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <motion.div
            className="flex items-center gap-3 group cursor-pointer"
            whileHover={{ scale: 1.02 }}
          >
            <img
              src="https://ulnkglouncjdlmegiusd.supabase.co/storage/v1/object/public/images/logo.png"
              alt="Association of Chess Players logo"
              className="h-11 w-11 rounded-full object-contain"
            />
            <div className="min-w-0 leading-tight">
              <h1 className="text-gray-900 dark:text-white tracking-tight">Association of Chess Players,</h1>
              <span className="mt-0.5 block text-sm text-gray-700 dark:text-gray-300">Dinajpur, Bangladesh</span>
            </div>
          </motion.div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {menuItems.map((item, index) => (
              <motion.a
                key={item.label}
                href={isStandalonePage && item.href.startsWith('#') ? `/${item.href}` : item.href}
                target={item.label === 'Notice Board' || item.label === 'Chess History' || item.label === 'International Chess Update' ? '_blank' : undefined}
                rel={item.label === 'Notice Board' || item.label === 'Chess History' || item.label === 'International Chess Update' ? 'noreferrer' : undefined}
                title={item.title}
                className="relative text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 gel-transition"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -2 }}
              >
                {item.label}
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-600 via-blue-600 to-amber-500"
                  initial={{ scaleX: 0 }}
                  whileHover={{ scaleX: 1 }}
                  transition={{ duration: 0.3 }}
                />
              </motion.a>
            ))}
          </nav>

          {/* Theme Controls & Mobile Menu */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => setThemeMenuOpen(open => !open)}
                aria-label="Choose website color theme"
                aria-expanded={themeMenuOpen}
                title="Choose color theme"
                className="rounded-full p-2 text-purple-700 transition hover:bg-purple-100 dark:text-purple-200 dark:hover:bg-white/10"
              >
                <Palette className="h-5 w-5" />
              </motion.button>
              <AnimatePresence>
                {themeMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    className="absolute right-0 top-full z-[60] mt-3 max-h-[70vh] w-56 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-white/10 dark:bg-slate-900"
                    role="menu"
                    aria-label="Website color themes"
                  >
                    <p className="px-3 pb-2 pt-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Color theme</p>
                    {themes.map(theme => (
                      <button
                        key={theme.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={siteTheme === theme.id}
                        onClick={() => chooseTheme(theme.id)}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                      >
                        <span className={`h-3.5 w-3.5 rounded-full ${theme.color}`} />
                        <span className="flex-1">{theme.name}</span>
                        {siteTheme === theme.id && <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-300" />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <motion.button
              whileHover={{ scale: 1.1, rotate: 180 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-full glass-purple royal-glow"
            >
              {darkMode ? (
                <Sun className="w-5 h-5 text-amber-400" />
              ) : (
                <Moon className="w-5 h-5 text-purple-600" />
              )}
            </motion.button>

            <button
              className="lg:hidden p-2 text-gray-700 dark:text-gray-300"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden mt-4 py-4 border-t border-gray-200 dark:border-gray-700"
            >
              {menuItems.map((item, index) => (
                <motion.a
                  key={item.label}
                  href={isStandalonePage && item.href.startsWith('#') ? `/${item.href}` : item.href}
                  target={item.label === 'Notice Board' || item.label === 'Chess History' || item.label === 'International Chess Update' ? '_blank' : undefined}
                  rel={item.label === 'Notice Board' || item.label === 'Chess History' || item.label === 'International Chess Update' ? 'noreferrer' : undefined}
                  title={item.title}
                  className="block py-2 text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 gel-transition"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </motion.a>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
}
