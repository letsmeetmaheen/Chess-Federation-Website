import { useState } from 'react';
import { motion } from 'motion/react';
import { Trophy, Crown, Medal, TrendingUp } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useData } from '../contexts/DataContext';

export default function Rankings() {
  const { players: allPlayers, committeeMembers } = useData();
  const [sortBy, setSortBy] = useState<'rating' | 'name'>('rating');
  const hallOfFameNames = ['মোঃ আরিফ আখতার', 'মোঃ নাদিম', 'মোঃ আকমল হোসেন'];
  const hallOfFameMembers = hallOfFameNames.map(name =>
    committeeMembers.find(member => member.name === name),
  );

  // Temporary placeholder ratings for leadership; replace these with official ratings later.
  const leadershipRatings = [1864, 1792, 1831, 1748, 1815, 1776, 1882, 1729, 1803, 1757, 1694, 1788, 1712, 1841, 1679, 1763, 1736];
  const leadershipPlayers = committeeMembers.map((member, index) => ({
      id: `leadership-${member.id}`,
      rank: allPlayers.length + index + 1,
      name: member.name,
      rating: member.rating ?? leadershipRatings[index] ?? 1000,
      category: member.title,
      trend: 'stable' as const,
      photo_url: member.photo_url,
    }));

  const players = [...allPlayers, ...leadershipPlayers].sort((a, b) =>
    sortBy === 'name'
      ? a.name.localeCompare(b.name, 'bn')
      : b.rating - a.rating || a.rank - b.rank,
  );

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-8 h-8 text-amber-500" />;
      case 2:
        return <Medal className="w-8 h-8 text-gray-400" />;
      case 3:
        return <Medal className="w-8 h-8 text-amber-700" />;
      default:
        return <span className="text-2xl text-gray-600 dark:text-gray-400">{rank}</span>;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-5 h-5 text-green-500" />;
      case 'down':
        return <TrendingUp className="w-5 h-5 text-red-500 rotate-180" />;
      default:
        return <div className="w-5 h-1 bg-gray-400 rounded" />;
    }
  };

  return (
    <section id="rankings" className="py-20 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-5">
        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(circle, #000 2px, transparent 2px)',
            backgroundSize: '40px 40px',
          }}
          animate={{ x: [0, 40], y: [0, 40] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl text-gray-900 dark:text-white mb-4">
            Player <span className="bg-gradient-to-r from-purple-600 via-blue-600 to-amber-500 bg-clip-text text-transparent">Rankings</span>
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Top performers in Dinajpur district
          </p>
        </motion.div>

        {/* Sort Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex justify-center gap-4 mb-8"
        >
          <button
            onClick={() => setSortBy('rating')}
            className={`px-6 py-2 rounded-full gel-transition ${
              sortBy === 'rating'
                ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white royal-glow'
                : 'glass-purple text-gray-700 dark:text-gray-300'
            }`}
          >
            By Rating
          </button>
          <button
            onClick={() => setSortBy('name')}
            className={`px-6 py-2 rounded-full gel-transition ${
              sortBy === 'name'
                ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white royal-glow'
                : 'glass-purple text-gray-700 dark:text-gray-300'
            }`}
          >
            By Name
          </button>
        </motion.div>

        <p className="mb-8 text-center text-sm text-gray-500 dark:text-gray-400">
          Ratings can be updated from Admin Panel → Committee Members.
        </p>

        {/* Rankings Table */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto"
        >
          <div className="glass-royal rounded-2xl shadow-2xl overflow-hidden royal-glow">
            {players.map((player, index) => (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ backgroundColor: 'rgba(139, 92, 246, 0.1)' }}
                className={`flex items-center gap-6 p-6 border-b border-purple-200 dark:border-purple-700 last:border-b-0 gel-transition ${
                  index < 3 ? 'bg-gradient-to-r from-purple-50/50 via-blue-50/30 to-transparent dark:from-purple-900/10 dark:via-blue-900/10' : ''
                }`}
              >
                {/* Rank with Icon */}
                <motion.div
                  className="flex items-center justify-center w-16 h-16"
                  whileHover={{ scale: 1.2, rotate: index < 3 ? 360 : 0 }}
                  transition={{ duration: 0.5 }}
                >
                  {getRankIcon(index + 1)}
                </motion.div>

                {/* Player Photo */}
                <div className="relative w-16 h-16 rounded-full overflow-hidden border-4 border-purple-500 shadow-lg royal-glow">
                  {player.photo_url ? (
                    <img
                      src={player.photo_url}
                      alt={player.name}
                      className={`w-full h-full ${player.id.startsWith('leadership-') ? 'object-contain' : 'object-cover'}`}
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                        event.currentTarget.nextElementSibling?.classList.remove('hidden');
                        event.currentTarget.nextElementSibling?.classList.add('flex');
                      }}
                    />
                  ) : null}
                  <div className={`${player.photo_url ? 'hidden' : 'flex'} w-full h-full items-center justify-center bg-purple-100 text-lg font-semibold text-purple-800`}>
                    {player.name.slice(0, 2).toUpperCase()}
                  </div>
                  {index === 0 && (
                    <motion.div
                      className="absolute inset-0 bg-purple-500/20"
                      animate={{ opacity: [0, 0.5, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}
                </div>

                {/* Player Info */}
                <div className="flex-1">
                  <h4 className="text-xl text-gray-900 dark:text-white">
                    {player.name}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {player.category}
                  </p>
                </div>

                {/* Rating */}
                <div className="text-center">
                  <div className="text-2xl bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                    {player.rating}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">Rating</div>
                </div>

                {/* Trend */}
                <div className="flex items-center justify-center w-12">
                  {getTrendIcon(player.trend)}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Hall of Fame Carousel */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20"
        >
          <h3 className="text-3xl text-center text-gray-900 dark:text-white mb-12">
            <Trophy className="w-10 h-10 inline-block text-purple-600 dark:text-purple-400 mr-3" />
            Hall of <span className="bg-gradient-to-r from-purple-600 to-amber-500 bg-clip-text text-transparent">Fame</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {hallOfFameMembers.map((member, index) => (
              <motion.div
                key={member?.id ?? hallOfFameNames[index]}
                whileHover={{ y: -10, scale: 1.05 }}
                className="glass-royal rounded-2xl p-6 shadow-xl royal-glow"
              >
                <div className="relative w-32 h-32 mx-auto mb-4 rounded-full overflow-hidden border-4 border-purple-500 royal-glow">
                  {member?.photo_url ? (
                    <ImageWithFallback src={member.photo_url} alt={hallOfFameNames[index]} className="h-full w-full object-contain" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-purple-100 text-3xl font-semibold text-purple-800">
                      {hallOfFameNames[index].slice(0, 2)}
                    </div>
                  )}
                </div>
                <h4 className="text-xl text-center text-gray-900 dark:text-white mb-2">
                  {hallOfFameNames[index]}
                </h4>
                <div className="my-3 flex justify-center">
                  <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/80 bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 px-4 py-1.5 font-semibold text-amber-950 shadow-md shadow-amber-500/25">
                    <Trophy className="h-5 w-5 text-amber-700" aria-hidden="true" />
                    Champion {2024 - index}
                  </span>
                </div>
                <p className="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">
                  {member?.title ?? 'Committee Member'}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
