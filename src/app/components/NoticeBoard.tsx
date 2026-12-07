import { ArrowLeft, CalendarDays, Clock3, Crown, Trophy } from 'lucide-react';
import { useData, TournamentResult } from '../contexts/DataContext';
import Header from './Header';

const clubLogo = 'https://ulnkglouncjdlmegiusd.supabase.co/storage/v1/object/public/images/logo.png';
const placements: { key: keyof TournamentResult; photoKey: keyof TournamentResult; label: string }[] = [
  { key: 'champion', photoKey: 'champion_photo_url', label: 'Champion' },
  { key: 'runner_up', photoKey: 'runner_up_photo_url', label: 'Runner-up' },
  { key: 'third_place', photoKey: 'third_place_photo_url', label: '3rd Place' },
  { key: 'fourth_place', photoKey: 'fourth_place_photo_url', label: '4th Place' },
  { key: 'fifth_place', photoKey: 'fifth_place_photo_url', label: '5th Place' },
  { key: 'sixth_place', photoKey: 'sixth_place_photo_url', label: '6th Place' },
  { key: 'seventh_place', photoKey: 'seventh_place_photo_url', label: '7th Place' },
  { key: 'eighth_place', photoKey: 'eighth_place_photo_url', label: '8th Place' },
  { key: 'ninth_place', photoKey: 'ninth_place_photo_url', label: '9th Place' },
  { key: 'tenth_place', photoKey: 'tenth_place_photo_url', label: '10th Place' },
];

function DateTile({ date }: { date: string }) {
  const parsed = new Date(`${date}T12:00:00`);
  return (
    <div className="w-[86px] shrink-0 overflow-hidden rounded-2xl border border-white/25 bg-white text-center shadow-lg sm:w-[100px]">
      <div className="bg-gradient-to-r from-violet-600 to-blue-600 px-2 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white">{parsed.toLocaleDateString('en', { month: 'short' })}</div>
      <div className="px-2 pb-2 pt-1 text-slate-900">
        <div className="text-3xl font-bold leading-tight sm:text-4xl">{parsed.toLocaleDateString('en', { day: '2-digit' })}</div>
        <div className="mt-1 text-[11px] font-medium text-slate-500">{parsed.toLocaleDateString('en', { weekday: 'short' })}</div>
        <div className="text-[11px] text-slate-400">{parsed.getFullYear()}</div>
      </div>
    </div>
  );
}

function PlayerAvatar({ name, photo, large = false }: { name: string; photo?: string; large?: boolean }) {
  const size = large ? 'h-20 w-20 sm:h-24 sm:w-24' : 'h-12 w-12';
  return photo
    ? <img src={photo} alt={`${name} portrait`} className={`${size} shrink-0 rounded-full border-2 border-white object-cover shadow-md`} />
    : <span aria-hidden="true" className={`${size} grid shrink-0 place-items-center rounded-full border-2 border-white bg-gradient-to-br from-violet-200 to-blue-200 font-bold text-violet-800 shadow-md`}>{name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()}</span>;
}

export default function NoticeBoard() {
  const { tournamentResults, supabaseStatus } = useData();

  return (
    <div className="min-h-screen bg-[#f6f5fb] dark:bg-[#0d1020]">
      <Header />
      <main className="container mx-auto min-h-screen px-4 pb-20 pt-32 sm:px-6">
        <a href="/" className="mb-7 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-violet-700 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"><ArrowLeft className="h-4 w-4" />Back to website</a>
        <div className="mx-auto max-w-6xl">
          <header className="mb-10 flex flex-col items-center text-center">
            <div className="mb-5 flex items-center gap-3 rounded-full border border-violet-100 bg-white/80 px-4 py-2 shadow-sm dark:border-white/10 dark:bg-white/5">
              <img src={clubLogo} alt="Association of Chess Players logo" className="h-8 w-8 rounded-full object-cover" />
              <span className="text-xs font-bold tracking-wide text-violet-700 dark:text-violet-200 sm:text-sm">Association of Chess Players, Dinajpur, Bangladesh · Tournament Calendar</span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl">Tournament Notice Board</h1>
            <p className="mt-3 max-w-2xl text-base text-slate-600 dark:text-slate-300 sm:text-lg">Tournament dates, schedules and final standings from our chess community.</p>
          </header>

          {supabaseStatus === 'error' && <p role="status" className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900">The Notice Board could not connect to the database. Please try again later.</p>}
          {tournamentResults.length === 0 ? (
            <div className="rounded-3xl border border-violet-100 bg-white p-12 text-center shadow-sm dark:border-white/10 dark:bg-white/5">
              <CalendarDays className="mx-auto mb-4 h-11 w-11 text-violet-500" />
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">No tournament updates yet</h2>
              <p className="mt-2 text-slate-600 dark:text-slate-300">New tournament notices and results will appear here.</p>
            </div>
          ) : (
            <div className="space-y-7">
              {tournamentResults.map(result => {
                const standings = placements.filter(place => result[place.key]);
                const champion = standings.find(place => place.key === 'champion');
                const remaining = standings.filter(place => place.key !== 'champion');
                const date = new Date(`${result.tournament_date}T12:00:00`);
                const startTime = result.tournament_start_time?.slice(0, 5);
                const endTime = result.tournament_end_time?.slice(0, 5);
                return (
                  <article key={result.id} className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_18px_55px_-32px_rgba(35,25,80,0.35)] dark:border-white/10 dark:bg-slate-900">
                    <div className="bg-gradient-to-br from-[#26144c] via-[#4423a4] to-[#2455d9] p-5 text-white sm:p-7 lg:p-8">
                      <div className="flex items-start gap-4 sm:gap-6">
                        <DateTile date={result.tournament_date} />
                        <div className="min-w-0 flex-1 pt-1">
                          <div className="mb-3 flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-violet-50"><CalendarDays className="h-3.5 w-3.5" />Tournament record</span>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/20 bg-emerald-300/10 px-3 py-1 text-xs font-semibold text-emerald-100"><Trophy className="h-3.5 w-3.5" />Final results</span>
                          </div>
                          <h2 className="text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">{result.tournament_name}</h2>
                          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-violet-100 sm:text-base">
                            <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-violet-200" />{date.toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span>
                            {startTime && <span className="inline-flex items-center gap-2"><Clock3 className="h-4 w-4 text-violet-200" />{startTime}{endTime ? ` – ${endTime}` : ''}<span className="text-violet-200">· Bangladesh time</span></span>}
                          </div>
                        </div>
                        <img src={clubLogo} alt="" className="hidden h-14 w-14 rounded-full border-2 border-white/30 object-cover shadow-lg sm:block lg:h-16 lg:w-16" />
                      </div>
                    </div>

                    <div className="p-5 sm:p-7 lg:p-8">
                      <div className="mb-5 flex items-center gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-400/10 dark:text-amber-300"><Trophy className="h-5 w-5" /></span>
                        <div><h3 className="font-bold text-slate-900 dark:text-white">Final standings</h3><p className="text-sm text-slate-500 dark:text-slate-400">Celebrating the players who made their mark</p></div>
                      </div>

                      {champion ? (
                        <section aria-label="Tournament champion" className="relative mb-5 overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 p-5 dark:border-amber-400/20 dark:from-amber-400/10 dark:via-yellow-400/5 dark:to-orange-400/10 sm:p-6">
                          <div className="pointer-events-none absolute -right-3 -top-6 text-amber-200/50 dark:text-amber-200/10"><Crown className="h-36 w-36" /></div>
                          <div className="relative flex items-center gap-4 sm:gap-5">
                            <PlayerAvatar name={String(result[champion.key])} photo={String(result[champion.photoKey] || '')} large />
                            <div className="min-w-0">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-950"><Crown className="h-3.5 w-3.5" />Champion</span>
                              <h4 className="mt-2 break-words text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">{String(result[champion.key])}</h4>
                              <p className="mt-1 text-sm text-amber-900/70 dark:text-amber-100/70">Tournament winner</p>
                            </div>
                          </div>
                        </section>
                      ) : null}

                      {remaining.length > 0 ? (
                        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {remaining.map((place, index) => (
                            <li key={place.key} className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 transition hover:border-violet-200 hover:bg-violet-50/60 dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.07]">
                              <span className={`grid h-10 min-w-10 shrink-0 place-items-center rounded-xl px-2 text-xs font-bold whitespace-nowrap ${place.key === 'runner_up' ? 'bg-violet-100 text-violet-800 dark:bg-violet-400/15 dark:text-violet-200' : 'bg-slate-200/70 text-slate-600 dark:bg-white/10 dark:text-slate-200'}`}>{place.key === 'runner_up' ? '2nd' : place.label.replace(' Place', '')}</span>
                              <PlayerAvatar name={String(result[place.key])} photo={String(result[place.photoKey] || '')} />
                              <span className="min-w-0"><span className="block truncate font-semibold text-slate-900 dark:text-slate-100">{String(result[place.key])}</span><span className="text-xs text-slate-500 dark:text-slate-400">{place.label}</span></span>
                              {index === 0 && place.key === 'runner_up' && <Trophy className="ml-auto h-4 w-4 shrink-0 text-violet-400" />}
                            </li>
                          ))}
                        </ol>
                      ) : !champion ? <p className="rounded-xl bg-slate-50 p-4 text-slate-500 dark:bg-white/5 dark:text-slate-400">Standings have not been added yet.</p> : null}
                      {result.details && <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 dark:border-white/10 dark:bg-white/[0.03]"><h3 className="mb-2 font-semibold text-slate-900 dark:text-white">Tournament details</h3><p className="whitespace-pre-wrap leading-relaxed text-slate-600 dark:text-slate-300">{result.details}</p></div>}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
