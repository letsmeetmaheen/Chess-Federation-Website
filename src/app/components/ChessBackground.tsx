import type { ReactNode } from 'react';
import { ArrowLeft, BookOpen, Crown, ExternalLink, Flag, Globe2, Landmark, Lightbulb, ScrollText, Trophy } from 'lucide-react';
import Header from './Header';

const sources = [
  { label: 'FIDE — About the International Chess Federation', href: 'https://www.fide.com/about-fide/' },
  { label: 'FIDE Handbook — Laws of Chess', href: 'https://handbook.fide.com/chapter/e012023' },
  { label: 'FIDE Open Chess Museum — History and champions', href: 'https://museum.fide.com/' },
  { label: 'FIDE Open Chess Museum — FIDE history', href: 'https://museum.fide.com/fide-history' },
  { label: 'Bangladesh Chess Federation — National champions', href: 'https://www.chessfederationbd.com/national-champions' },
  { label: 'Bangladesh Chess Federation — Bangladesh chess records', href: 'https://www.chessfederationbd.com/bangladesh-chess-history' },
  { label: 'Bangladesh Chess Federation — World chess history', href: 'https://www.chessfederationbd.com/world-chess-history' },
  { label: 'Bangladesh Chess Federation — Past presidents', href: 'https://www.chessfederationbd.com/past-presidents' },
  { label: 'Bangladesh Chess Federation — Chess leagues', href: 'https://www.chessfederationbd.com/chess-league' },
  { label: 'FIDE — Ziaur Rahman (1974–2024)', href: 'https://www.fide.com/ziaur-rahman-1974-2024/' },
  { label: 'FIDE — 2008 title awards', href: 'https://old.fide.com/component/content/article/1-fide-news/2984-list-of-titles-approved-by-the-3rd-quarter-presidential-board-31-may-1-june-2008-athens-greece.html' },
  { label: 'bdnews24.com — Abdullah Al Rakib earns GM title', href: 'https://bdnews24.com/sport/rakib-gets-fide-approval-of-gm-title' },
  { label: 'World Chess Hall of Fame', href: 'https://worldchesshof.org/halls-of-fame/world-chess-hall-of-fame/' },
];

const contents = [
  { id: 'what-is-chess', label: '1. What is Chess?' },
  { id: 'evolution', label: '2. Historical Evolution' },
  { id: 'fide', label: '3. World Chess Federation' },
  { id: 'famous-players', label: '4. Famous Players' },
  { id: 'bangladesh-history', label: '5. Chess in Bangladesh' },
  { id: 'bcf', label: '6. Bangladesh Chess Federation' },
  { id: 'bangladesh-gms', label: '7. Bangladesh Grandmasters' },
  { id: 'acp-dinajpur', label: '8. Association of Chess Players, Dinajpur, Bangladesh' },
];

const worldPlayers = [
  { name: 'Paul Morphy', years: '1837–1884', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/PaulCharlesMorphy.jpg/330px-PaulCharlesMorphy.jpg', source: 'https://en.wikipedia.org/wiki/Paul_Morphy', text: 'The American master became the leading player of his era after his celebrated 1858 European tour. Morphy is remembered for rapid development, clear tactical play and the way he made sound principles look effortless. He competed before a universally administered world title existed, so he is best described as a 19th-century chess phenomenon rather than a formal world champion.' },
  { name: 'Wilhelm Steinitz', years: '1836–1900', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Steinitz%2C_William-4_-_DPLA_-_9eeab9ac335135c24b69ab7e36fc5354_%28cropped%29.jpg/330px-Steinitz%2C_William-4_-_DPLA_-_9eeab9ac335135c24b69ab7e36fc5354_%28cropped%29.jpg', source: 'https://en.wikipedia.org/wiki/Wilhelm_Steinitz', text: 'Steinitz defeated Johannes Zukertort in 1886 in the first match generally recognised as an official World Championship. He also helped explain positional chess: build a sound position, identify small advantages and attack when the position supports it.' },
  { name: 'Emanuel Lasker', years: '1868–1941', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Bundesarchiv_Bild_102-00457%2C_Emanuel_Lasker.jpg/330px-Bundesarchiv_Bild_102-00457%2C_Emanuel_Lasker.jpg', source: 'https://en.wikipedia.org/wiki/Emanuel_Lasker', text: 'A German mathematician and philosopher as well as a chess player, Lasker held the world title from 1894 to 1921—about 27 years, the longest reign in the classical championship record. His practical and psychological approach helped him adapt to many different opponents.' },
  { name: 'José Raúl Capablanca', years: '1888–1942', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Jos%C3%A9_Ra%C3%BAl_Capablanca_1931.jpg/330px-Jos%C3%A9_Ra%C3%BAl_Capablanca_1931.jpg', source: 'https://en.wikipedia.org/wiki/Jos%C3%A9_Ra%C3%BAl_Capablanca', text: 'The Cuban grandmaster became World Champion in 1921 after defeating Lasker. Capablanca was celebrated for his natural feel for the position, precise endgames and unusually clear explanations of chess. He lost the title to Alexander Alekhine in 1927.' },
  { name: 'Bobby Fischer', years: '1943–2008', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/34/Bobby_Fischer_1972.jpg/330px-Bobby_Fischer_1972.jpg', source: 'https://en.wikipedia.org/wiki/Bobby_Fischer', text: 'Fischer became World Champion in 1972 by defeating Boris Spassky in Reykjavík. The match drew worldwide attention during the Cold War and ended decades of Soviet dominance of the title. Fischer was also known for his deep opening preparation and uncompromising standards.' },
  { name: 'Judit Polgár', years: '1976–', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Judit_Polg%C3%A1r_2013.jpg/330px-Judit_Polg%C3%A1r_2013.jpg', source: 'https://en.wikipedia.org/wiki/Judit_Polg%C3%A1r', text: 'The Hungarian grandmaster became the strongest woman in chess history by competing at the very highest open level, including against world champions. She reached the world top ten and showed generations of players that elite chess strength is built through opportunity, preparation and competition.' },
  { name: 'Viswanathan Anand', years: '1969–', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Viswanathan_Anand_%282016%29_%28cropped%29.jpeg/330px-Viswanathan_Anand_%282016%29_%28cropped%29.jpeg', source: 'https://en.wikipedia.org/wiki/Viswanathan_Anand', text: 'India’s first world champion became a global ambassador for chess. Anand won the classical world title in 2000 and again in 2007, then defended it in match play. His speed of calculation earned him the nickname “the Lightning Kid” early in his career.' },
  { name: 'Garry Kasparov', years: '1963–', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Garri_Kasparow_%2818776605665%29_%28cropped%29_2.jpg/330px-Garri_Kasparow_%2818776605665%29_%28cropped%29_2.jpg', source: 'https://en.wikipedia.org/wiki/Garry_Kasparov', text: 'Kasparov became World Champion in 1985 at age 22 and held the classical title until 2000. His long rivalry with Anatoly Karpov produced several landmark championship matches, while his energetic style and preparation shaped modern professional chess.' },
];

const bangladeshPlayers = [
  { name: 'GM Niaz Murshed', title: 'The pioneer', image: 'https://media.prothomalo.com/prothomalo-bangla/2021-04/72781b52-d0ba-4932-bbdd-eb49cd8cf2c9/Niaz_Murshed.png?auto=format%2Ccompress&fit=max&h=675&w=1200', source: 'https://www.prothomalo.com/sports/other-sports/nl62j8dw4v', text: 'In 1987, Niaz Murshed became Bangladesh’s first Grandmaster and the first from South Asia. His achievement gave Bangladeshi chess a new international milestone. He has also won the Bangladesh National Open Championship multiple times and remains a leading figure in the chess community.' },
  { name: 'GM Ziaur Rahman (1974–2024)', title: 'A national record-holder', image: 'https://www.thedailystar.net/sites/default/files/styles/big_1/public/feature/images/grand-master-ziaur-rahman.jpg', source: 'https://www.thedailystar.net/sports/chess/news/zia-hails-efforts-wants-classic-events-1966533', text: 'Ziaur Rahman earned the GM title in 2002 and became one of Bangladesh’s most decorated players, winning the national championship 15 times according to FIDE. In 2022, he represented Bangladesh at the Chess Olympiad alongside his son, Tahsin Tajwar Zia—the first father–son pair on the country’s team.' },
  { name: 'GM Reefat Bin-Sattar', title: 'A leading competitor', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Reefat_Bin-Sattar_%281%29.jpg/330px-Reefat_Bin-Sattar_%281%29.jpg', source: 'https://commons.wikimedia.org/wiki/File:Reefat_Bin-Sattar_(1).jpg', text: 'Reefat became Bangladesh’s third Grandmaster in 2006 and repeatedly won the national open title. His long international career included representing Bangladesh at multiple Chess Olympiads.' },
  { name: 'GM Abdullah Al-Rakib', title: 'A fourth-generation breakthrough', image: 'https://cdn.dhakapost.com/media/imgAll/BG/2021May/rakib-abdullah-20210615125121.jpg', source: 'https://www.dhakapost.com/sports/38984', text: 'Al-Rakib became Bangladesh’s fourth Grandmaster in 2007. Before and after earning the title, he was a frequent national champion and represented the country in international competition.' },
  { name: 'GM Enamul Hossain', title: 'The fifth Grandmaster', image: 'https://today.thefinancialexpress.com.bd/uploads/1649779469.jpg', source: 'https://today.thefinancialexpress.com.bd/sports/razib-emerges-unbeaten-champion-1649779469', text: 'Enamul Hossain received the GM title in 2008. He has been a regular member of Bangladesh teams and a multiple national champion, extending the country’s top-level chess tradition.' },
  { name: 'WIM Rani Hamid', title: 'A trailblazer in women’s chess', image: 'https://media.prothomalo.com/prothomalo-english/2024-09-28/m1xedco7/prothomalo-bangla2024-09-270elsallsWhatsApp-Image-2024-09-27-at-17.04.33dabac5e2.webp', source: 'https://en.prothomalo.com/sports/b4fl8jazle', text: 'Rani Hamid became one of Bangladesh’s first internationally titled women players and has an extraordinary record in the national women’s championship. The Federation’s published roll lists her as champion in 19 editions between 1979 and 2019.' },
];

function SourceLinks({ labels }: { labels: string[] }) {
  return <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-purple-100 pt-3 text-xs dark:border-white/10">{labels.map(label => {
    const source = sources.find(item => item.label === label);
    return source ? <a key={label} href={source.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-purple-700 hover:underline dark:text-purple-300">Source: {label}<ExternalLink className="h-3 w-3" /></a> : null;
  })}</p>;
}

function ArticleSection({ id, number, title, icon: Icon, children }: { id: string; number: string; title: string; icon: typeof BookOpen; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 rounded-2xl border border-purple-100 bg-white/90 p-6 shadow-sm dark:border-purple-500/20 dark:bg-slate-900/75 sm:p-8">
      <div className="mb-5 flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 text-white"><Icon className="h-6 w-6" /></span>
        <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-purple-600 dark:text-purple-300">Chapter {number}</p><h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{title}</h2></div>
      </div>
      <div className="space-y-4 leading-7 text-slate-700 dark:text-gray-300">{children}</div>
    </section>
  );
}

export default function ChessBackground() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50 dark:from-gray-950 dark:via-purple-950 dark:to-slate-950">
      <Header />
      <main className="container mx-auto px-4 pb-20 pt-32">
        <a href="/" className="mb-6 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-purple-800 transition hover:bg-purple-100 dark:text-purple-200 dark:hover:bg-white/10"><ArrowLeft className="h-4 w-4" />Back to Home</a>
        <header className="relative mb-10 overflow-hidden rounded-3xl bg-gradient-to-br from-purple-950 via-blue-950 to-slate-950 px-6 py-12 text-white shadow-2xl sm:px-10 sm:py-16">
          <div className="absolute -right-8 -top-16 text-[18rem] leading-none text-white/[0.04]" aria-hidden="true">♞</div>
          <div className="relative max-w-4xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-amber-300">A journey across centuries and continents</p>
            <h1 className="text-4xl font-bold leading-tight sm:text-6xl">Historical Background <span className="text-amber-300">of Chess</span></h1>
            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-purple-100">From early strategy games in South Asia to a worldwide sport—and from the global chess community to the players and clubs of Bangladesh and Dinajpur.</p>
          </div>
        </header>

        <nav aria-label="Page contents" className="mb-10 rounded-2xl border border-purple-200 bg-white/80 p-5 shadow-sm dark:border-purple-500/20 dark:bg-white/5">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-900 dark:text-white"><ScrollText className="h-5 w-5 text-purple-600 dark:text-purple-300" />Explore the chapters</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{contents.map(item => <a key={item.id} href={`#${item.id}`} className="rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-purple-100 hover:text-purple-800 dark:text-gray-200 dark:hover:bg-purple-500/20 dark:hover:text-white">{item.label}</a>)}</div>
        </nav>

        <div className="mx-auto max-w-5xl space-y-6">
          <ArticleSection id="what-is-chess" number="01" title="What is Chess?" icon={Lightbulb}>
            <p>Chess is a two-player board game in which each player commands an army of pieces and tries to checkmate the opponent’s king. It is played on a square board of 64 squares arranged in an 8-by-8 grid. White moves first, and the players then take turns making one move at a time.</p>
            <p>At the start, each player has 16 pieces: one king, one queen, two rooks, two bishops, two knights and eight pawns. Every piece follows its own movement rules. The king moves one square in any direction; the queen combines rook and bishop movement; rooks move along ranks and files; bishops move diagonally; knights jump in an L-shape; and pawns advance forward while capturing diagonally. Special rules include castling, en passant and pawn promotion.</p>
            <p>“Check” means the king is under attack. A player may never leave their own king in check. If the king is attacked and no legal move can remove the threat, the game ends in checkmate. Chess can also end in a draw—for example, by stalemate, agreement, repetition or a position in which neither side can possibly checkmate.</p>
            <p>Chess is both a game and an organised mind sport. It rewards calculation, planning, pattern recognition and sound decision-making under pressure. Competitive games use a chess clock; time controls create formats such as classical, rapid and blitz chess.</p>
            <SourceLinks labels={['FIDE Handbook — Laws of Chess']} />
          </ArticleSection>

          <ArticleSection id="evolution" number="02" title="Chess: Historical Evolution" icon={BookOpen}>
            <p><strong>Early India, around the 6th century:</strong> The earliest clearly documented ancestor of chess is <em>chaturanga</em>. Its name refers to the four divisions of an army—infantry, cavalry, elephants and chariots. The precise invention date and the details of its earliest rules are not certain, so historians describe this as the earliest known form rather than a fully documented modern game.</p>
            <p><strong>Persia and the Arabic-speaking world:</strong> The game travelled west and developed into Persian <em>chatrang</em>, later known in Arabic as <em>shatranj</em>. Persian and Arabic chess literature helped carry the game, its vocabulary and its strategic traditions across a wide area.</p>
            <p><strong>Europe and the modern rules:</strong> Chess reached Europe through cultural contact with the Islamic world and spread across the continent during the Middle Ages. Around the late 15th century, major rule changes—especially the greatly strengthened queen and bishop—made the game faster and closer to modern chess. Printed chess books and coffee-house clubs helped create a public chess culture.</p>
            <p><strong>Organised competition:</strong> London hosted a landmark international tournament in 1851. In 1886, Wilhelm Steinitz and Johannes Zukertort played the match now recognised as the first official World Championship. FIDE was founded in Paris in 1924; after the death of champion Alexander Alekhine, FIDE organised the 1948 championship tournament and has administered the world-title cycle since then. The Women’s World Championship began in 1927.</p>
            <p><strong>Chess today:</strong> Radio, television, computers and the internet each changed how players prepare, compete and follow the game. Databases and chess engines transformed analysis, while online platforms made lessons, rated games and major broadcasts available across borders.</p>
            <SourceLinks labels={['Bangladesh Chess Federation — World chess history', 'FIDE Open Chess Museum — History and champions', 'FIDE Open Chess Museum — FIDE history']} />
          </ArticleSection>

          <ArticleSection id="fide" number="03" title="The World Chess Federation (FIDE)" icon={Globe2}>
            <p>The Fédération Internationale des Échecs—known by the French acronym <strong>FIDE</strong>—is the international governing body for chess. It was founded in Paris on 20 July 1924 under the motto <em>Gens una Sumus</em>, “We are one family.” FIDE is headquartered in Lausanne, Switzerland, and its official site reports 204 national member federations.</p>
            <p>FIDE’s work includes coordinating international competition, maintaining the Laws of Chess used in rated over-the-board play, awarding international titles, publishing ratings, appointing and training arbiters, and supporting chess development. Its championship calendar includes the World Championship cycle, women’s and youth championships, and the Chess Olympiad, the team competition for national federations.</p>
            <p>FIDE was recognised by the International Olympic Committee as an international sports federation in 1999. It is a federation of national chess bodies: Bangladesh Chess Federation represents Bangladesh in this international structure. FIDE also works through continental and zonal bodies and specialist commissions covering areas such as rules, events, arbiters, trainers, development and fair play.</p>
            <p>FIDE’s history is not the history of chess itself: the game is many centuries older. The federation’s role is to provide shared standards and organise modern international chess.</p>
            <SourceLinks labels={['FIDE — About the International Chess Federation', 'FIDE Handbook — Laws of Chess', 'FIDE Open Chess Museum — FIDE history']} />
          </ArticleSection>

          <ArticleSection id="famous-players" number="04" title="Renowned and Famous Chess Players" icon={Crown}>
            <p>Chess history has been shaped by champions, challengers and players whose ideas changed how the game is studied. These short biographies highlight a selection; they are not a ranking.</p>
            <div className="grid gap-4 md:grid-cols-2">{worldPlayers.map(player => <article key={player.name} className="rounded-xl border border-purple-100 bg-purple-50/70 p-5 dark:border-white/10 dark:bg-white/5"><div className="flex items-center gap-4"><img src={player.image} alt={`${player.name} portrait`} loading="lazy" referrerPolicy="no-referrer" className="h-16 w-16 shrink-0 rounded-full border-2 border-purple-200 object-cover shadow-sm dark:border-purple-400/40" /><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-300">{player.years} · Chess history</p><h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{player.name}</h3><a href={player.source} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-purple-700 hover:underline dark:text-purple-300">Photo source <ExternalLink className="h-3 w-3" /></a></div></div><p className="mt-3 text-sm leading-6 text-slate-700 dark:text-gray-300">{player.text}</p></article>)}</div>
            <SourceLinks labels={['FIDE Open Chess Museum — History and champions', 'World Chess Hall of Fame']} />
          </ArticleSection>

          <ArticleSection id="bangladesh-history" number="05" title="The Background of Chess in Bangladesh" icon={Flag}>
            <p>Bangladesh has a long, active chess community built around national championships, club leagues, women’s events, junior competitions and international representation. The Bangladesh Chess Federation’s official records begin with the National Open Championship in 1974, won by Miah Abdus Salek. The national women’s championship record begins in 1979, with Rani Hamid as its first listed champion.</p>
            <p>The federation’s historical record shows chess developing through more than individual titles. First-division league play is recorded from 1977, with clubs such as Mohammedan Sporting Club, Bangladesh Biman and Brothers Union among the early champions. The Premier Division began in 2011, creating a modern top-tier club competition.</p>
            <p>Bangladeshi players have represented the country in FIDE events and Olympiads, while national championships have provided a route for new players to test themselves against established masters. Women’s and junior championship records also document the growth of participation across generations.</p>
            <p>These official records give a useful timeline, though they do not capture every local club, school tournament or informal chess community. Chess culture in Bangladesh continues to grow through federation events, clubs, schools and regional initiatives.</p>
            <SourceLinks labels={['Bangladesh Chess Federation — Bangladesh chess records', 'Bangladesh Chess Federation — Chess leagues', 'Bangladesh Chess Federation — National champions']} />
          </ArticleSection>

          <ArticleSection id="bcf" number="06" title="Bangladesh Chess Federation (BCF)" icon={Landmark}>
            <p>The Bangladesh Chess Federation is the national organisation for chess in Bangladesh and the country’s federation within FIDE. The BCF’s official past-presidents and past-secretaries records begin in 1974. Its published contact page lists its office at the National Sports Council building in Purana Paltan, Dhaka.</p>
            <p>The federation’s work is visible in its official competition calendar and records: National Open and Women’s Championships, under-20 and under-16 events, chess leagues, district leagues, arbiters and trainers. It also publishes results, notices and chess laws, and coordinates Bangladesh’s participation in international events.</p>
            <p>For players, the national federation is the main bridge between local chess and international competition: it provides recognised tournaments, supports the rating and title pathway, and brings clubs, schools, organisers and players into a shared national structure. The BCF’s official championship archive is especially valuable for tracing champions and the changing breadth of competitive chess.</p>
            <div className="rounded-xl border border-purple-200 bg-purple-50 p-4 text-sm dark:border-purple-500/30 dark:bg-purple-500/10"><strong className="text-slate-900 dark:text-white">Official contact:</strong><span className="ml-2">Krira Kaksha, 2nd Floor, National Sports Council Old Building, 62/3 Purana Paltan, Dhaka-1000.</span><a href="https://www.chessfederationbd.com/contact" target="_blank" rel="noreferrer" className="ml-2 inline-flex items-center gap-1 font-medium text-purple-700 hover:underline dark:text-purple-300">BCF contact page <ExternalLink className="h-3 w-3" /></a></div>
            <SourceLinks labels={['Bangladesh Chess Federation — Past presidents', 'Bangladesh Chess Federation — Bangladesh chess records']} />
          </ArticleSection>

          <ArticleSection id="bangladesh-gms" number="07" title="Famous Grandmasters of Bangladesh" icon={Trophy}>
            <p>Bangladesh’s Grandmasters have built a small but important chapter in South Asian chess. Niaz Murshed’s breakthrough came first; later generations added more national champions and Olympiad regulars. The BCF’s official records list five Bangladeshi Grandmasters.</p>
            <div className="space-y-4">{bangladeshPlayers.map(player => <article key={player.name} className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/5"><div className="flex items-center gap-4"><img src={player.image} alt={`${player.name} portrait`} loading="lazy" referrerPolicy="no-referrer" className="h-16 w-16 shrink-0 rounded-full border-2 border-purple-200 object-cover shadow-sm dark:border-purple-400/40" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="text-lg font-bold text-slate-900 dark:text-white">{player.name}</h3><span className="text-sm font-medium text-purple-700 dark:text-purple-300">{player.title}</span></div><a href={player.source} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-purple-700 hover:underline dark:text-purple-300">Photo source <ExternalLink className="h-3 w-3" /></a></div></div><p className="mt-3 text-sm leading-6 text-slate-700 dark:text-gray-300">{player.text}</p></article>)}</div>
            <p className="text-sm">The title years for the five open Grandmasters are Niaz Murshed (1987), Ziaur Rahman (2002), Reefat Bin-Sattar (2006), Abdullah Al-Rakib (2007) and Enamul Hossain (2008). These dates refer to FIDE title awards, not the year of a national championship win.</p>
            <SourceLinks labels={['Bangladesh Chess Federation — National champions', 'FIDE — Ziaur Rahman (1974–2024)', 'FIDE — 2008 title awards', 'bdnews24.com — Abdullah Al Rakib earns GM title', 'Bangladesh Chess Federation — Bangladesh chess records']} />
          </ArticleSection>

          <ArticleSection id="acp-dinajpur" number="08" title="Association of Chess Players, Dinajpur, Bangladesh" icon={Flag}>
            <div className="mb-5 flex items-center gap-4 rounded-2xl border border-purple-200 bg-white p-4 dark:border-purple-500/20 dark:bg-white/5">
              <img src="https://ulnkglouncjdlmegiusd.supabase.co/storage/v1/object/public/images/logo.png" alt="Association of Chess Players, Dinajpur, Bangladesh logo" className="h-16 w-16 rounded-full object-cover shadow-md" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Association of Chess Players, Dinajpur, Bangladesh</h3>
            </div>
            <p>The Association of Chess Players, Dinajpur, Bangladesh is a local chess community based in Dinajpur. Its purpose is to give players a place to learn, practise, compete and stay connected with chess activity in the district.</p>
            <p>The Association of Chess Players, Dinajpur, Bangladesh website brings together the parts of that community: tournament and event information, player rankings, a gallery of chess moments, a practice area and updates for members and visitors. Those tools help beginners find ways to start, give active players information about competitions, and preserve the people and milestones that make up the local chess story.</p>
            <p>At the heart of a local association is participation. Regular practice, fair competition, junior opportunities and collaboration with clubs and schools can help more people discover chess and give talented players a pathway toward district, national and international events.</p>
            <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm dark:border-amber-500/30 dark:bg-amber-500/10"><strong className="text-slate-900 dark:text-white">A note on local history:</strong> This introduction describes the association and services shown on this website. Add verified founding dates, office-bearer names and local milestones through the Admin panel as the association confirms them.</p>
          </ArticleSection>

          <section className="rounded-2xl border border-purple-200 bg-white/80 p-6 dark:border-purple-500/20 dark:bg-white/5 sm:p-8">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white"><BookOpen className="h-5 w-5 text-purple-600 dark:text-purple-300" />Sources and further reading</h2>
            <p className="mb-4 text-sm text-slate-600 dark:text-gray-300">This overview uses official chess rules, federation archives and museum biographies. Historical summaries are paraphrased; follow the links for detailed records.</p>
            <ul className="grid gap-2 sm:grid-cols-2">{sources.map(source => <li key={source.href}><a href={source.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-purple-700 hover:underline dark:text-purple-300"><ExternalLink className="h-3.5 w-3.5 shrink-0" />{source.label}</a></li>)}</ul>
          </section>
        </div>
        <div className="mt-10 text-center"><a href="/" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-5 py-3 font-semibold text-white shadow-lg transition hover:-translate-y-0.5"><ArrowLeft className="h-4 w-4" />Return to Home</a></div>
      </main>
    </div>
  );
}
