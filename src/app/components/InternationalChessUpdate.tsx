import { ArrowLeft, ExternalLink, Newspaper, Radio } from 'lucide-react';
import Header from './Header';

const updates = [
  {
    title: 'International Chess News',
    description: 'Read the latest international chess headlines, tournament coverage and player stories.',
    href: 'https://www.chess.com/news',
    icon: Newspaper,
    accent: 'from-violet-600 to-indigo-600',
    iconBg: 'bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-200',
  },
  {
    title: 'Live Chess',
    description: 'Follow live chess events and watch games as they happen around the world.',
    href: 'https://www.chess.com/events',
    icon: Radio,
    accent: 'from-blue-600 to-cyan-600',
    iconBg: 'bg-blue-100 text-blue-700 dark:bg-blue-400/15 dark:text-blue-200',
  },
];

export default function InternationalChessUpdate() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50 to-blue-50 dark:from-gray-950 dark:via-violet-950/30 dark:to-slate-950">
      <Header />
      <main className="container mx-auto min-h-screen px-4 pb-20 pt-32 sm:px-6">
        <a href="/" className="mb-8 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-violet-700 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"><ArrowLeft className="h-4 w-4" />Back to website</a>

        <section className="mx-auto max-w-5xl">
          <header className="mb-10 text-center">
            <img
              src="https://ulnkglouncjdlmegiusd.supabase.co/storage/v1/object/public/images/logo.png"
              alt="Association of Chess Players, Dinajpur, Bangladesh logo"
              className="mx-auto mb-5 h-16 w-16 rounded-full object-cover shadow-lg ring-4 ring-white dark:ring-white/10"
            />
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-700 dark:text-violet-300">Association of Chess Players, Dinajpur, Bangladesh</p>
            <h1 className="text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl">International Chess Update</h1>
            <p className="mx-auto mt-3 max-w-2xl text-slate-600 dark:text-slate-300 sm:text-lg">Stay connected with international chess news and live tournament coverage.</p>
          </header>

          <div className="grid gap-5 md:grid-cols-2">
            {updates.map(({ title, description, href, icon: Icon, accent, iconBg }) => (
              <a
                key={title}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative overflow-hidden rounded-3xl border border-white bg-white/90 p-6 shadow-[0_20px_60px_-35px_rgba(47,35,92,0.45)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_70px_-35px_rgba(47,35,92,0.55)] dark:border-white/10 dark:bg-slate-900/80 sm:p-8"
              >
                <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${accent}`} />
                <div className="flex items-start gap-5">
                  <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${iconBg}`}><Icon className="h-7 w-7" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-xl font-bold text-slate-950 group-hover:text-violet-700 dark:text-white dark:group-hover:text-violet-200 sm:text-2xl">{title}</h2>
                      <ExternalLink className="mt-1 h-5 w-5 shrink-0 text-slate-400 transition group-hover:text-violet-600 dark:text-slate-500 dark:group-hover:text-violet-300" />
                    </div>
                    <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">{description}</p>
                    <span className="mt-5 inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 group-hover:bg-violet-100 group-hover:text-violet-800 dark:bg-white/5 dark:text-slate-300 dark:group-hover:bg-violet-400/15 dark:group-hover:text-violet-100">Opens Chess.com in a new tab</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
