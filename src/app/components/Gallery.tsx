import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useData } from '../contexts/DataContext';

const slideVariants = {
  enter: ({ direction, mode }: { direction: number; mode: number }) => {
    if (mode === 1) return { opacity: 0, x: 0, y: 0, scale: 0.88 };
    if (mode === 2) return { opacity: 0, x: 0, y: direction * 70, scale: 1.02 };
    return { opacity: 0, x: direction * 70, y: 0, scale: 1.025 };
  },
  center: { opacity: 1, x: 0, y: 0, scale: 1 },
  exit: ({ direction, mode }: { direction: number; mode: number }) => {
    if (mode === 1) return { opacity: 0, x: 0, y: 0, scale: 1.12 };
    if (mode === 2) return { opacity: 0, x: 0, y: direction * -55, scale: 0.99 };
    return { opacity: 0, x: direction * -55, y: 0, scale: 0.99 };
  },
};

const bundledGalleryFiles = import.meta.glob('../../assets/gallery/*.jpg', {
  eager: true,
  import: 'default',
  query: '?url',
}) as Record<string, string>;

export default function Gallery() {
  const { historicalMoments } = useData();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [slideDirection, setSlideDirection] = useState(1);
  const preloadedUrls = useRef(new Set<string>());

  const galleryImages = Object.entries(bundledGalleryFiles)
    .sort(([firstPath], [secondPath]) => firstPath.localeCompare(secondPath))
    .slice(0, 6)
    .map(([, url], index) => ({
      url,
      title: `Chess memories ${index + 1}`,
      caption: '',
    }));

  const activeImage = galleryImages[activeIndex];
  const galleryImageUrls = galleryImages.map(({ url }) => url);
  const galleryImageSignature = galleryImageUrls.join('|');

  useEffect(() => {
    if (galleryImages.length < 2 || isPaused) return;
    const timer = window.setTimeout(() => {
      if (document.hidden) return;
      setSlideDirection(1);
      setActiveIndex(index => (index + 1) % galleryImages.length);
    }, 1700);
    return () => window.clearTimeout(timer);
  }, [activeIndex, galleryImages.length, isPaused]);

  useEffect(() => {
    galleryImageUrls.forEach((url) => {
      if (preloadedUrls.current.has(url)) return;
      preloadedUrls.current.add(url);
      const image = new window.Image();
      image.src = url;
    });
  }, [galleryImageSignature]);

  useEffect(() => {
    setActiveIndex(index => Math.min(index, Math.max(galleryImages.length - 1, 0)));
  }, [galleryImages.length]);

  const showPrevious = () => {
    setSlideDirection(-1);
    setActiveIndex(index => (index - 1 + galleryImages.length) % galleryImages.length);
  };

  const showNext = () => {
    setSlideDirection(1);
    setActiveIndex(index => (index + 1) % galleryImages.length);
  };

  return (
    <section id="gallery" className="py-20 bg-white dark:bg-gray-900 relative overflow-hidden">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl text-gray-900 dark:text-white mb-4">
            Moments & <span className="bg-gradient-to-r from-purple-600 via-blue-600 to-amber-500 bg-clip-text text-transparent">Memories</span>
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Capturing the passion and excellence of our chess community
          </p>
        </motion.div>

        <div
          className="mb-20"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsPaused(false);
          }}
        >
          {activeImage ? (
            <>
              <div className="relative isolate h-[280px] overflow-hidden rounded-2xl bg-gray-950 sm:h-[420px] lg:h-[560px]">
                <AnimatePresence initial={false} custom={{ direction: slideDirection, mode: activeIndex % 3 }}>
                  <motion.img
                    key={`${activeIndex}-${activeImage.url}`}
                    src={activeImage.url}
                    alt={activeImage.title}
                    custom={{ direction: slideDirection, mode: activeIndex % 3 }}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      x: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
                      y: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
                      opacity: { duration: 0.75, ease: 'easeInOut' },
                      scale: { duration: 0.75, ease: 'easeOut' },
                    }}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </AnimatePresence>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white sm:p-8">
                  <div className="min-w-0">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/75">
                      {String(activeIndex + 1).padStart(2, '0')} / {String(galleryImages.length).padStart(2, '0')}
                    </p>
                    <h3 className="text-xl font-semibold sm:text-3xl">{activeImage.title}</h3>
                    {activeImage.caption && <p className="mt-1 max-w-2xl text-sm text-white/80 sm:text-base">{activeImage.caption}</p>}
                  </div>
                  {galleryImages.length > 1 && (
                    <div className="flex shrink-0 gap-2">
                      <button type="button" onClick={showPrevious} aria-label="Previous gallery photo" title="Previous photo" className="grid h-11 w-11 place-items-center rounded-full border border-white/45 bg-black/35 text-white transition-colors hover:bg-white hover:text-gray-900">
                        <ArrowLeft className="h-5 w-5" />
                      </button>
                      <button type="button" onClick={showNext} aria-label="Next gallery photo" title="Next photo" className="grid h-11 w-11 place-items-center rounded-full border border-white/45 bg-black/35 text-white transition-colors hover:bg-white hover:text-gray-900">
                        <ArrowRight className="h-5 w-5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
              {galleryImages.length > 1 && (
                <div className="mt-4 flex gap-3 overflow-x-auto pb-2" aria-label="Choose a gallery photo">
                  {galleryImages.map((image, index) => (
                    <button
                      key={`${image.url}-${index}`}
                      type="button"
                      onClick={() => {
                        setSlideDirection(index >= activeIndex ? 1 : -1);
                        setActiveIndex(index);
                      }}
                      aria-label={`Show photo ${index + 1}: ${image.title}`}
                      aria-current={index === activeIndex ? 'true' : undefined}
                      className={`h-16 w-24 shrink-0 overflow-hidden rounded-md border-2 transition-opacity sm:h-20 sm:w-32 ${index === activeIndex ? 'border-purple-600 opacity-100' : 'border-transparent opacity-60 hover:opacity-100'}`}
                    >
                      <img src={image.url} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="grid min-h-64 place-items-center rounded-2xl border border-gray-200 bg-gray-50 text-center text-gray-500 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-400">
              <p>Gallery photos will appear here.</p>
            </div>
          )}
        </div>

        {/* Historical Moments Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto"
        >
          <h3 className="text-3xl text-center text-gray-900 dark:text-white mb-12">
            Historical <span className="bg-gradient-to-r from-purple-600 to-amber-500 bg-clip-text text-transparent">Moments</span>
          </h3>

          <div className="space-y-6">
            {historicalMoments.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-6 items-start group"
              >
                <div className="flex-shrink-0">
                  <motion.div
                    whileHover={{ scale: 1.2, rotate: 360 }}
                    transition={{ duration: 0.5 }}
                    className="w-16 h-16 bg-gradient-to-br from-purple-600 via-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white shadow-lg royal-glow elastic-bounce"
                  >
                    {item.year}
                  </motion.div>
                </div>
                
                <motion.div
                  whileHover={{ x: 10 }}
                  className="flex-1 glass-royal rounded-xl p-6 shadow-lg group-hover:border-purple-500 dark:group-hover:border-purple-400 gel-transition"
                >
                  <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{item.title}</h4>
                  {item.description && <p className="mt-1 text-gray-600 dark:text-gray-300">{item.description}</p>}
                </motion.div>
              </motion.div>
            ))}
            {historicalMoments.length === 0 && <p className="text-center text-gray-500 dark:text-gray-400">Historical moments will appear here.</p>}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

