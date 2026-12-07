import { useEffect, useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import { Toaster } from './components/ui/sonner';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';

// Public Website Components
import Header from './components/Header';
import Hero from './components/Hero';
import StatsCounter from './components/StatsCounter';
import About from './components/About';
import Committee from './components/Committee';
import Events from './components/Events';
import Rankings from './components/Rankings';
import Gallery from './components/Gallery';
import Practice from './components/Practice';
import Contact from './components/Contact';
import NoticeBoard from './components/NoticeBoard';
import ChessBackground from './components/ChessBackground';
import ChessRules from './components/ChessRules';
import InternationalChessUpdate from './components/InternationalChessUpdate';
import Footer from './components/Footer';

// Admin Components
import Login from './admin/Login';
import AdminLayout from './admin/AdminLayout';
import Dashboard from './admin/Dashboard';
import MembersPage from './admin/MembersPage';
import MembershipApplicationsPage from './admin/MembershipApplicationsPage';
import SponsorProfilePage from './admin/SponsorProfilePage';
import EventsPage from './admin/EventsPage';
import EventDetailPage from './admin/EventDetailPage';
import RegistrationsPage from './admin/RegistrationsPage';
import PlayersPage from './admin/PlayersPage';
import GalleryPage from './admin/GalleryPage';
import AnnouncementsPage from './admin/AnnouncementsPage';
import PuzzlesPage from './admin/PuzzlesPage';
import SettingsPage from './admin/SettingsPage';
import MessagesPage from './admin/MessagesPage';
import TournamentResultsPage from './admin/TournamentResultsPage';
import HistoricalMomentsPage from './admin/HistoricalMomentsPage';
import OurJourneyPage from './admin/OurJourneyPage';
import HallOfFamePage from './admin/HallOfFamePage';
import HallOfFame from './components/HallOfFame';

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [currentPage, setCurrentPage] = useState<string>(() => {
    const requestedPage = new URLSearchParams(window.location.search).get('page');
    if (requestedPage === 'notice-board' || requestedPage === 'chess-background' || requestedPage === 'chess-rules' || requestedPage === 'international-chess-update') return requestedPage;
    return 'home';
  });
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const isMobilePreview = new URLSearchParams(window.location.search).get('mobile-preview') === '1';

  const whatsappUrl = 'https://wa.me/8801718910959?text=' + encodeURIComponent('Hello Association of Chess Players, Dinajpur, Bangladesh');
  const bkashAppUrl = 'https://bka.sh/dlwb';

  useEffect(() => {
    if (!showMobilePreview) return;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowMobilePreview(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showMobilePreview]);

  // List of admin pages
  const adminPages = ['admin', 'dashboard', 'members', 'membership-applications', 'sponsor-profile', 'events', 'registrations', 'players', 'gallery', 'our-journey', 'historical-moments', 'hall-of-fame', 'announcements', 'tournament-results', 'messages', 'puzzles', 'settings'];

  if (currentPage === 'notice-board') return <NoticeBoard />;
  if (currentPage === 'chess-background') return <ChessBackground />;
  if (currentPage === 'chess-rules') return <ChessRules />;
  if (currentPage === 'international-chess-update') return <InternationalChessUpdate />;

  // Render public website
  if (currentPage === 'home' || !adminPages.includes(currentPage)) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900">
        <Header />
        <main>
          <Hero />
          <StatsCounter />
          <About />
          <Committee />
          <Events />
          <Rankings />
          <HallOfFame />
          <Gallery />
          <Practice />
          <Contact />
        </main>
        <Footer />

        {!isMobilePreview && (
          <>
            <button
              type="button"
              onClick={() => setShowMobilePreview(true)}
              aria-label="Preview website on a mobile screen"
              title="Mobile preview"
              className="fixed right-5 top-24 z-50 grid h-12 w-12 place-items-center rounded-full border border-purple-200 bg-white text-purple-700 shadow-xl transition hover:scale-110 hover:bg-purple-50 dark:border-purple-700 dark:bg-gray-900 dark:text-purple-300 dark:hover:bg-gray-800"
            >
              <Smartphone className="h-6 w-6" />
            </button>

            {showMobilePreview && (
              <div
                className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) setShowMobilePreview(false);
                }}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Mobile website preview"
                  className="flex max-h-[calc(100vh-1.5rem)] w-full max-w-[440px] flex-col overflow-hidden rounded-[2rem] border border-white/20 bg-gray-950 p-3 shadow-2xl sm:max-h-[calc(100vh-3rem)]"
                >
                  <div className="flex items-center justify-between px-2 pb-3 pt-1 text-white">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Smartphone className="h-4 w-4 text-purple-300" />
                      Mobile preview
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMobilePreview(false)}
                      aria-label="Close mobile preview"
                      className="rounded-full p-2 text-gray-300 transition hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  <iframe
                    title="Website in mobile view"
                    src={`${window.location.origin}${window.location.pathname}?mobile-preview=1`}
                    className="mx-auto block h-[min(82vh,844px)] w-full max-w-[390px] flex-1 rounded-[1.4rem] bg-white"
                  />
                </div>
              </div>
            )}
          </>
        )}

        <a
          href={bkashAppUrl}
          aria-label="Open or download the bKash app"
          title="Open bKash to send the registration fee"
          className="fixed bottom-44 right-5 z-50 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-[#e2136e] shadow-2xl transition-transform hover:scale-110"
        >
          <img
            src="https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/e6/d1/97/e6d19721-3bcb-d5ef-537b-1910a1b288dd/APPICON_PRODUCTION-0-0-1x_U007emarketing-0-11-0-85-220.png/512x512bb.webp"
            alt="bKash app icon"
            className="h-full w-full object-cover"
          />
        </a>

        <a
          href={whatsappUrl}
          aria-label="Chat on WhatsApp"
          className="fixed bottom-24 right-5 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-green-500 text-white shadow-2xl transition-transform hover:scale-110 hover:bg-green-600"
        >
          <svg viewBox="0 0 24 24" className="h-8 w-8 fill-current" aria-hidden="true">
            <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.48 0 .14 5.33.14 11.9c0 2.1.55 4.14 1.6 5.94L0 24l6.33-1.66a11.9 11.9 0 0 0 5.73 1.74h.01c6.58 0 11.92-5.33 11.92-11.9 0-3.17-1.23-6.16-3.47-8.7ZM12.06 21.8h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.21-3.76.99 1-3.66-.23-.38A9.83 9.83 0 0 1 2.18 11.9a9.9 9.9 0 0 1 9.88-9.89c2.64 0 5.13 1.03 7 2.9a9.86 9.86 0 0 1 2.9 7c0 2.64-1.03 5.15-2.9 7.01a9.89 9.89 0 0 1-7.01 2.9Zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.46-.15-.66.15-.2.3-.76.97-.94 1.17-.17.2-.35.22-.65.08-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.67-2.06-.17-.3-.02-.46.13-.61l.18-.21c.13-.15.15-.26.22-.43.08-.17.04-.32-.02-.45-.06-.13-.66-1.58-.9-2.16-.24-.58-.48-.5-.66-.5h-.56c-.2 0-.52.07-.79.34-.27.28-1.03 1.01-1.03 2.45s1.06 2.84 1.2 3.04c.15.2 2.08 3.18 5.05 4.47.7.3 1.25.48 1.67.62.7.22 1.34.19 1.84.11.56-.08 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.08-.12-.27-.2-.57-.35Z" />
          </svg>
        </a>
        
        {/* Admin Access Button */}
        <button
          onClick={() => setCurrentPage('admin')}
          className="fixed bottom-4 left-4 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg shadow-lg hover:from-purple-700 hover:to-blue-700 transition-all z-50 text-sm"
        >
          Admin Login
        </button>
      </div>
    );
  }

  // Render admin panel - redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Login onLogin={() => setCurrentPage('dashboard')} />;
  }

  // Render admin dashboard
  const renderAdminPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentPage} />;
      case 'members':
        return <MembersPage />;
      case 'membership-applications':
        return <MembershipApplicationsPage />;
      case 'sponsor-profile':
        return <SponsorProfilePage />;
      case 'events':
        return <EventsPage />;
      case 'registrations':
        return <RegistrationsPage />;
      case 'players':
        return <PlayersPage />;
      case 'gallery':
        return <GalleryPage />;
      case 'historical-moments':
        return <HistoricalMomentsPage />;
      case 'our-journey':
        return <OurJourneyPage />;
      case 'hall-of-fame':
        return <HallOfFamePage />;
      case 'announcements':
        return <AnnouncementsPage />;
      case 'tournament-results':
        return <TournamentResultsPage />;
      case 'messages':
        return <MessagesPage />;
      case 'puzzles':
        return <PuzzlesPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <Dashboard onNavigate={setCurrentPage} />;
    }
  };

  return (
    <AdminLayout currentPage={currentPage} onNavigate={setCurrentPage}>
      {renderAdminPage()}
    </AdminLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <AppContent />
        <Toaster />
      </DataProvider>
    </AuthProvider>
  );
}
