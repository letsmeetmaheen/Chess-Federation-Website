import { Award, Crown } from 'lucide-react';
import { motion } from 'motion/react';
import { useData } from '../contexts/DataContext';

export default function HallOfFame() {
  const { hallOfFameEntries } = useData();
  if (!hallOfFameEntries.length) return null;

  return (
    <section id="hall-of-fame" className="scroll-mt-24 bg-gradient-to-b from-amber-50/70 via-white to-white py-20 dark:from-amber-950/20 dark:via-gray-900 dark:to-gray-900">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mx-auto mb-12 max-w-3xl text-center">
          <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 text-white shadow-lg"><Crown className="h-7 w-7" /></span>
          <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-300">Honouring chess excellence</p>
          <h2 className="text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl">Hall of Fame</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">Celebrating the players and personalities who have shaped our chess community.</p>
        </motion.div>

        <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {hallOfFameEntries.map((entry, index) => (
            <motion.article
              key={entry.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ delay: Math.min(index * 0.07, 0.28) }}
              className="group relative overflow-hidden rounded-3xl border border-amber-200/80 bg-white p-6 shadow-[0_18px_50px_-32px_rgba(120,75,10,0.45)] transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-amber-400/20 dark:bg-white/[0.04]"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-yellow-500 to-orange-500" />
              <div className="flex items-center gap-4">
                {entry.photo_url
                  ? <img src={entry.photo_url} alt={`${entry.name} portrait`} className="h-20 w-20 shrink-0 rounded-2xl border-2 border-amber-200 object-cover shadow-md dark:border-amber-400/30" />
                  : <span className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-400/10 dark:text-amber-200"><Award className="h-9 w-9" /></span>}
                <div className="min-w-0">
                  {entry.year && <span className="mb-1 inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 dark:bg-amber-400/10 dark:text-amber-200">{entry.year}</span>}
                  <h3 className="break-words text-xl font-bold text-slate-950 dark:text-white">{entry.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-amber-700 dark:text-amber-300">{entry.title}</p>
                </div>
              </div>
              {entry.description && <p className="mt-5 whitespace-pre-wrap leading-relaxed text-slate-600 dark:text-slate-300">{entry.description}</p>}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
