/**
 * COMPLETE DATACONTEXT - COPY THIS ENTIRE FILE
 * 
 * Instructions:
 * 1. Select all content below (Ctrl+A after opening this file)
 * 2. Copy it
 * 3. Open: src/app/contexts/DataContext.tsx
 * 4. Replace entire content with what you copied
 * 5. Save file
 * 6. Restart dev server: npm run dev
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../../../utils/supabase/info';
import { useAuth } from './AuthContext';

// ============================================================================
// INTERFACES
// ============================================================================

export interface EventItem {
  id: string;
  title: string;
  date: string;
  time?: string;
  location?: string;
  category?: string;
  entry_fee?: string;
  prize_pool?: string;
  max_participants?: number;
  registered_count?: number;
  status?: 'upcoming' | 'ongoing' | 'completed';
  description?: string;
  tournament_link?: string;
  image_url?: string;
  image_path?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Tournament extends EventItem {
  countdown?: { days: number; hours: number; minutes: number };
  participants?: number;
  image?: string;
}

export interface NoticeItem {
  id: string;
  title: string;
  date: string;
  category?: string;
  important?: boolean;
  content?: string;
  file_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  date: string;
  summary?: string;
  content?: string;
  image_url?: string;
  image_path?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  date: string;
  category?: string;
  content?: string;
  status?: 'active' | 'inactive' | 'archived';
  pinned?: boolean;
  image_url?: string;
  image_path?: string;
  created_at?: string;
  updated_at?: string;
}

export interface TournamentResult {
  id: string;
  tournament_name: string;
  tournament_date: string;
  tournament_start_time?: string | null;
  tournament_end_time?: string | null;
  champion?: string;
  runner_up?: string;
  third_place?: string;
  fourth_place?: string;
  fifth_place?: string;
  sixth_place?: string;
  seventh_place?: string;
  eighth_place?: string;
  ninth_place?: string;
  tenth_place?: string;
  champion_photo_url?: string;
  runner_up_photo_url?: string;
  third_place_photo_url?: string;
  fourth_place_photo_url?: string;
  fifth_place_photo_url?: string;
  sixth_place_photo_url?: string;
  seventh_place_photo_url?: string;
  eighth_place_photo_url?: string;
  ninth_place_photo_url?: string;
  tenth_place_photo_url?: string;
  details?: string;
  created_at?: string;
  updated_at?: string;
}

export interface HistoricalMoment {
  id: string;
  year: number;
  title: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface JourneyMoment {
  id: string;
  year: number;
  title: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface HallOfFameEntry {
  id: string;
  name: string;
  title: string;
  year?: number | null;
  description?: string;
  photo_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Registration {
  id: string;
  event_id: string;
  player_name: string;
  email: string;
  phone?: string;
  mobile_number?: string;
  bkash_transaction_id?: string;
  fide_id?: string;
  date_of_birth?: string;
  address?: string;
  rating?: number | string;
  category?: string;
  payment_status?: 'pending' | 'completed' | 'failed';
  status?: 'pending' | 'approved' | 'rejected';
  notes?: string;
  created_at?: string;
  updated_at?: string;

  // Compatibility aliases for older/admin code paths
  tournamentId?: string;
  tournamentTitle?: string;
  playerName?: string;
  registeredAt?: string;
  event_name?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  status?: 'new' | 'in_progress' | 'resolved';
  created_at?: string;
  updated_at?: string;
}

export interface CommitteeMember {
  id: string;
  name: string;
  title: string;
  bio?: string;
  photo_url?: string;
  email?: string;
  phone?: string;
  rating?: number | null;
  social_facebook?: string;
  social_twitter?: string;
  social_instagram?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Player {
  id: string;
  rank: number;
  name: string;
  rating: number;
  category?: string;
  trend?: 'up' | 'down' | 'stable';
  fide_id?: string;
  club?: string;
  photo_url?: string;
  bio?: string;
  created_at?: string;
  updated_at?: string;
}

export interface GalleryItem {
  id: string;
  url: string;
  title?: string;
  caption?: string;
  tag?: string;
  album?: string;
  visible?: boolean;
  storage_path?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Settings {
  id?: string;
  organization_name: string;
  email?: string;
  phone?: string;
  address?: string;
  website?: string;
  social_facebook?: string;
  social_twitter?: string;
  social_instagram?: string;
  social_youtube?: string;
  social_whatsapp?: string;
  sponsor_name?: string;
  sponsor_photo_url?: string;
  live_tournament_link?: string;
  impact_stats?: ImpactStats;
  created_at?: string;
  updated_at?: string;
  contact?: {
    email?: string;
    phone?: string;
    address?: string;
  };
}

export interface ImpactStats {
  heading: string;
  subtitle: string;
  stats: Array<{
    value: number;
    suffix: string;
    label: string;
  }>;
}

export const DEFAULT_IMPACT_STATS: ImpactStats = {
  heading: 'Our Impact in Numbers',
  subtitle: 'Building a stronger chess community in Dinajpur',
  stats: [
    { value: 1250, suffix: '+', label: 'Registered Players' },
    { value: 87, suffix: '+', label: 'Tournaments Organized' },
    { value: 12, suffix: '+', label: 'Years of Service' },
    { value: 342, suffix: '+', label: 'Awards Won' },
  ],
};

export interface PuzzleItem {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  fen?: string;
  answerLink?: string;
  created_at?: string;
  updated_at?: string;
}

interface DataContextType {
  events: EventItem[];
  notices: NoticeItem[];
  news: NewsItem[];
  announcements: AnnouncementItem[];
  tournamentResults: TournamentResult[];
  historicalMoments: HistoricalMoment[];
  journeyMoments: JourneyMoment[];
  hallOfFameEntries: HallOfFameEntry[];
  tournaments: Tournament[];
  registrations: Registration[];
  contactMessages: ContactMessage[];
  committeeMembers: CommitteeMember[];
  players: Player[];
  galleryItems: GalleryItem[];
  settings: Settings;
  puzzles: PuzzleItem[];
  loading: boolean;
  error: string | null;

  fetchEvents: (showLoading?: boolean) => Promise<void>;
  addEvent: (event: Omit<EventItem, 'id' | 'created_at' | 'updated_at'>) => Promise<EventItem | null>;
  updateEvent: (id: string, data: Partial<EventItem>) => Promise<boolean>;
  deleteEvent: (id: string) => Promise<void>;

  fetchNotices: () => Promise<void>;
  addNotice: (notice: Omit<NoticeItem, 'id' | 'created_at' | 'updated_at'>) => Promise<NoticeItem | null>;
  updateNotice: (id: string, data: Partial<NoticeItem>) => Promise<void>;
  deleteNotice: (id: string) => Promise<void>;

  fetchNews: () => Promise<void>;
  addNews: (news: Omit<NewsItem, 'id' | 'created_at' | 'updated_at'>) => Promise<NewsItem | null>;
  updateNews: (id: string, data: Partial<NewsItem>) => Promise<void>;
  deleteNews: (id: string) => Promise<void>;

  fetchAnnouncements: () => Promise<void>;
  addAnnouncement: (announcement: Omit<AnnouncementItem, 'id' | 'created_at' | 'updated_at'>) => Promise<AnnouncementItem | null>;
  updateAnnouncement: (id: string, data: Partial<AnnouncementItem>) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;

  fetchTournamentResults: () => Promise<void>;
  addTournamentResult: (result: Omit<TournamentResult, 'id' | 'created_at' | 'updated_at'>) => Promise<TournamentResult | null>;
  updateTournamentResult: (id: string, data: Partial<TournamentResult>) => Promise<boolean>;
  deleteTournamentResult: (id: string) => Promise<void>;

  fetchHistoricalMoments: () => Promise<void>;
  addHistoricalMoment: (moment: Omit<HistoricalMoment, 'id' | 'created_at' | 'updated_at'>) => Promise<HistoricalMoment | null>;
  updateHistoricalMoment: (id: string, data: Partial<HistoricalMoment>) => Promise<boolean>;
  deleteHistoricalMoment: (id: string) => Promise<void>;

  fetchJourneyMoments: () => Promise<void>;
  addJourneyMoment: (moment: Omit<JourneyMoment, 'id' | 'created_at' | 'updated_at'>) => Promise<JourneyMoment | null>;
  updateJourneyMoment: (id: string, data: Partial<JourneyMoment>) => Promise<boolean>;
  deleteJourneyMoment: (id: string) => Promise<boolean>;

  fetchHallOfFameEntries: () => Promise<void>;
  addHallOfFameEntry: (entry: Omit<HallOfFameEntry, 'id' | 'created_at' | 'updated_at'>) => Promise<HallOfFameEntry | null>;
  updateHallOfFameEntry: (id: string, data: Partial<HallOfFameEntry>) => Promise<boolean>;
  deleteHallOfFameEntry: (id: string) => Promise<void>;

  fetchRegistrations: () => Promise<boolean>;
  addRegistration: (registration: Omit<Registration, 'id' | 'created_at' | 'updated_at'>) => Promise<Registration | null>;
  updateRegistration: (id: string, data: Partial<Registration>) => Promise<boolean>;
  deleteRegistration: (id: string) => Promise<void>;
  addContactMessage: (message: Omit<ContactMessage, 'id' | 'created_at' | 'updated_at' | 'status'>) => Promise<boolean>;
  updateContactMessage: (id: string, data: Partial<ContactMessage>) => Promise<void>;
  fetchContactMessages: () => Promise<void>;

  fetchCommitteeMembers: () => Promise<void>;
  addCommitteeMember: (member: Omit<CommitteeMember, 'id' | 'created_at' | 'updated_at'>) => Promise<CommitteeMember | null>;
  updateCommitteeMember: (id: string, data: Partial<CommitteeMember>) => Promise<boolean>;
  deleteCommitteeMember: (id: string) => Promise<void>;

  fetchPlayers: () => Promise<void>;
  addPlayer: (player: Omit<Player, 'id' | 'created_at' | 'updated_at'>) => Promise<Player | null>;
  updatePlayer: (id: string, data: Partial<Player>) => Promise<void>;
  deletePlayer: (id: string) => Promise<void>;

  fetchGalleryItems: () => Promise<void>;
  addGalleryItem: (item: Omit<GalleryItem, 'id' | 'created_at' | 'updated_at'>) => Promise<GalleryItem | null>;
  updateGalleryItem: (id: string, data: Partial<GalleryItem>) => Promise<void>;
  deleteGalleryItem: (id: string) => Promise<void>;

  fetchSettings: () => Promise<void>;
  updateSettings: (data: Partial<Settings>) => Promise<boolean>;
  uploadFileToBucket: (bucket: string, file: File, path?: string) => Promise<{ publicUrl: string; path: string; bucket: string } | null>;
  deleteFileFromBucket: (bucket: string, path: string) => Promise<boolean>;
  testSupabaseConnection: () => Promise<{ ok: boolean; message: string }>;
  supabaseStatus: 'checking' | 'connected' | 'error';
  supabaseStatusMessage: string;

  getStats: () => {
    totalPlayers: number;
    totalTournaments: number;
    pendingRegistrations: number;
    galleryItems: number;
  };
  approveRegistration: (id: string) => Promise<boolean>;
  rejectRegistration: (id: string) => Promise<boolean>;
  updateTournament: (id: string, data: Partial<Tournament>) => Promise<void>;
  getApprovedCount: (eventId: string) => number;
  getTournamentRegistrations: (eventId: string) => Registration[];

  addPuzzle: (puzzle: Omit<PuzzleItem, 'id' | 'created_at' | 'updated_at'>) => Promise<PuzzleItem | null>;
  deletePuzzle: (id: string) => Promise<void>;
}

// ============================================================================
// DEFAULTS
// ============================================================================

const defaultSettings: Settings = {
  organization_name: 'Association of Chess Players, Dinajpur, Bangladesh',
  contact: {
    email: 'admin@dinajpurchess.org',
    phone: '01718910959',
    address: 'Dinajpur, Bangladesh',
  },
  website: 'https://dinajpurchess.org',
  live_tournament_link: '',
  sponsor_name: 'মোঃ নাদিম',
  sponsor_photo_url: '',
  impact_stats: DEFAULT_IMPACT_STATS,
};

const defaultContextValue: DataContextType = {
  events: [],
  notices: [],
  news: [],
  announcements: [],
  tournamentResults: [],
  historicalMoments: [],
  journeyMoments: [],
  hallOfFameEntries: [],
  tournaments: [],
  registrations: [],
  contactMessages: [],
  committeeMembers: [],
  players: [],
  galleryItems: [],
  settings: defaultSettings,
  puzzles: [],
  loading: false,
  error: null,
  fetchEvents: async () => {},
  addEvent: async () => null,
  updateEvent: async () => false,
  deleteEvent: async () => {},
  fetchNotices: async () => {},
  addNotice: async () => null,
  updateNotice: async () => {},
  deleteNotice: async () => {},
  fetchNews: async () => {},
  addNews: async () => null,
  updateNews: async () => {},
  deleteNews: async () => {},
  fetchAnnouncements: async () => {},
  addAnnouncement: async () => null,
  updateAnnouncement: async () => {},
  deleteAnnouncement: async () => {},
  fetchTournamentResults: async () => {},
  addTournamentResult: async () => null,
  updateTournamentResult: async () => false,
  deleteTournamentResult: async () => {},
  fetchHistoricalMoments: async () => {},
  addHistoricalMoment: async () => null,
  updateHistoricalMoment: async () => false,
  deleteHistoricalMoment: async () => {},
  fetchJourneyMoments: async () => {},
  addJourneyMoment: async () => null,
  updateJourneyMoment: async () => false,
  deleteJourneyMoment: async () => false,
  fetchHallOfFameEntries: async () => {},
  addHallOfFameEntry: async () => null,
  updateHallOfFameEntry: async () => false,
  deleteHallOfFameEntry: async () => {},
  fetchRegistrations: async () => false,
  addRegistration: async () => null,
  updateRegistration: async () => false,
  deleteRegistration: async () => {},
  addContactMessage: async () => false,
  updateContactMessage: async () => {},
  fetchContactMessages: async () => {},
  fetchCommitteeMembers: async () => {},
  addCommitteeMember: async () => null,
  updateCommitteeMember: async () => false,
  deleteCommitteeMember: async () => {},
  fetchPlayers: async () => {},
  addPlayer: async () => null,
  updatePlayer: async () => {},
  deletePlayer: async () => {},
  fetchGalleryItems: async () => {},
  addGalleryItem: async () => null,
  updateGalleryItem: async () => {},
  deleteGalleryItem: async () => {},
  fetchSettings: async () => {},
  updateSettings: async () => false,
  uploadFileToBucket: async () => null,
  deleteFileFromBucket: async () => false,
  testSupabaseConnection: async () => ({ ok: false, message: 'Supabase not initialized' }),
  supabaseStatus: 'checking',
  supabaseStatusMessage: 'Checking Supabase connection...',
  getStats: () => ({ totalPlayers: 0, totalTournaments: 0, pendingRegistrations: 0, galleryItems: 0 }),
  approveRegistration: async () => false,
  rejectRegistration: async () => false,
  updateTournament: async () => {},
  getApprovedCount: () => 0,
  getTournamentRegistrations: () => [],
  addPuzzle: async () => null,
  deletePuzzle: async () => {},
};

const DataContext = createContext<DataContextType>(defaultContextValue);

const REGISTRATION_STORAGE_KEY = 'acp-registration-data-v1';

const DEFAULT_COMMITTEE_MEMBERS: CommitteeMember[] = [
  { id: 'committee-01', name: 'মোঃ আরিফ আখতার', title: 'সভাপতি', bio: 'সভাপতি' },
  { id: 'committee-02', name: 'মোঃ নাদিম', title: 'সহ-সভাপতি (১)', bio: 'সহ-সভাপতি (১)' },
  { id: 'committee-03', name: 'আলী হাসান আহম্মেদ', title: 'সহ-সভাপতি (২)', bio: 'সহ-সভাপতি (২)' },
  { id: 'committee-04', name: 'মোঃ আকমল হোসেন', title: 'সাধারণ সম্পাদক', bio: 'সাধারণ সম্পাদক' },
  { id: 'committee-05', name: 'সাইফুল আলম রেজা', title: 'যুগ্ম-সম্পাদক (১)', bio: 'যুগ্ম-সম্পাদক (১)' },
  { id: 'committee-06', name: 'মোঃ আলী হাসান', title: 'যুগ্ম-সম্পাদক (২)', bio: 'যুগ্ম-সম্পাদক (২)' },
  { id: 'committee-07', name: 'এ্যাডঃ মীর আব্দুর রাজ্জাক', title: 'সাংগঠনিক সম্পাদক', bio: 'সাংগঠনিক সম্পাদক' },
  { id: 'committee-08', name: 'ফেরদৌস আহমেদ', title: 'কোষাধ্যক্ষ', bio: 'কোষাধ্যক্ষ' },
  { id: 'committee-09', name: 'মীর মোক্তার আলী (মুক্তি)', title: 'প্রচার সম্পাদক', bio: 'প্রচার সম্পাদক' },
  { id: 'committee-10', name: 'মোস্তাফিজুর রহমান রাজু', title: 'দপ্তর সম্পাদক', bio: 'দপ্তর সম্পাদক' },
  { id: 'committee-11', name: 'মোঃ শাহ আলম', title: 'সদস্য', bio: 'সদস্য' },
  { id: 'committee-12', name: 'মোঃ লোকমান হোসেন', title: 'সদস্য', bio: 'সদস্য' },
  { id: 'committee-13', name: 'নুরুজ্জামান (শাহিন)', title: 'সদস্য', bio: 'সদস্য' },
  { id: 'committee-14', name: 'মোঃ নুরুল ইসলাম (তৈয়ব)', title: 'সদস্য', bio: 'সদস্য' },
  { id: 'committee-15', name: 'মোঃ লেলিন আজাদ', title: 'সদস্য', bio: 'সদস্য' },
  { id: 'committee-16', name: 'মোল্লা শফিক', title: 'সদস্য', bio: 'সদস্য' },
  { id: 'committee-17', name: 'বেলাল হোসেন বাবু', title: 'সদস্য', bio: 'সদস্য' },
];

const OFFICIAL_COMMITTEE_ORDER = DEFAULT_COMMITTEE_MEMBERS.map(member => member.name);

const readStoredRegistrations = (): Registration[] => {
  try {
    const raw = localStorage.getItem(REGISTRATION_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((item: Partial<Registration>) => ({
      id: item.id || crypto.randomUUID(),
      event_id: item.event_id || item.tournamentId || '',
      player_name: item.player_name || item.playerName || 'Unknown Player',
      email: item.email || '',
      phone: item.phone || '',
      mobile_number: item.mobile_number || item.phone || '',
      fide_id: item.fide_id || '',
      date_of_birth: item.date_of_birth || '',
      address: item.address || '',
      rating: item.rating ?? undefined,
      category: item.category || 'Open',
      payment_status: item.payment_status || 'pending',
      status: item.status || 'pending',
      notes: item.notes || '',
      created_at: item.created_at || item.registeredAt || new Date().toISOString(),
      updated_at: item.updated_at || item.created_at || item.registeredAt || new Date().toISOString(),
      tournamentId: item.tournamentId || item.event_id || '',
      tournamentTitle: item.tournamentTitle || item.event_name || 'General Event',
      playerName: item.playerName || item.player_name || 'Unknown Player',
      registeredAt: item.registeredAt || item.created_at || new Date().toISOString(),
      event_name: item.event_name || item.tournamentTitle || 'General Event',
    })) : [];
  } catch {
    return [];
  }
};

const writeStoredRegistrations = (rows: Registration[]) => {
  try {
    localStorage.setItem(REGISTRATION_STORAGE_KEY, JSON.stringify(rows));
  } catch (error) {
    console.warn('Unable to save registrations locally:', error);
  }
};

// ============================================================================
// PROVIDER
// ============================================================================

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [tournamentResults, setTournamentResults] = useState<TournamentResult[]>([]);
  const [historicalMoments, setHistoricalMoments] = useState<HistoricalMoment[]>([]);
  const [journeyMoments, setJourneyMoments] = useState<JourneyMoment[]>([]);
  const [hallOfFameEntries, setHallOfFameEntries] = useState<HallOfFameEntry[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>(() => readStoredRegistrations());
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [committeeMembers, setCommitteeMembers] = useState<CommitteeMember[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [puzzles, setPuzzles] = useState<PuzzleItem[]>([]);
  const [supabaseStatus, setSupabaseStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [supabaseStatusMessage, setSupabaseStatusMessage] = useState<string>('Checking Supabase connection...');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleError = useCallback((err: any, context: string) => {
    const errorMessage = err?.message || `Error in ${context}`;
    console.error(`[${context}]`, errorMessage);
    setError(errorMessage);
  }, []);

  // EVENTS
  const fetchEvents = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase.from('events').select('*').order('date', { ascending: true });
      if (err) throw err;
      setEvents(data || []);
    } catch (e) { handleError(e, 'fetchEvents'); setEvents([]); }
    finally { if (showLoading) setLoading(false); }
  }, [handleError]);

  const addEvent = useCallback(async (event: Omit<EventItem, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase.from('events').insert([event]).select().single();
      if (err) throw err;
      if (data) setEvents(p => [...p, data]);
      return data || null;
    } catch (e) { handleError(e, 'addEvent'); return null; }
  }, [handleError]);

  const updateEvent = useCallback(async (id: string, data: Partial<EventItem>) => {
    try {
      const { error: err } = await supabase.from('events').update(data).eq('id', id);
      if (err) throw err;
      setEvents(p => p.map(e => e.id === id ? { ...e, ...data } : e));
      return true;
    } catch (e) { handleError(e, 'updateEvent'); return false; }
  }, [handleError]);

  const deleteEvent = useCallback(async (id: string) => {
    try {
      const { error: err } = await supabase.from('events').delete().eq('id', id);
      if (err) throw err;
      setEvents(p => p.filter(e => e.id !== id));
    } catch (e) { handleError(e, 'deleteEvent'); }
  }, [handleError]);

  // NOTICES
  const fetchNotices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase.from('notices').select('*').order('date', { ascending: false });
      if (err) throw err;
      setNotices(data || []);
    } catch (e) { handleError(e, 'fetchNotices'); setNotices([]); }
    finally { setLoading(false); }
  }, [handleError]);

  const addNotice = useCallback(async (notice: Omit<NoticeItem, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase.from('notices').insert([notice]).select().single();
      if (err) throw err;
      if (data) setNotices(p => [data, ...p]);
      return data || null;
    } catch (e) { handleError(e, 'addNotice'); return null; }
  }, [handleError]);

  const updateNotice = useCallback(async (id: string, data: Partial<NoticeItem>) => {
    try {
      const { error: err } = await supabase.from('notices').update(data).eq('id', id);
      if (err) throw err;
      setNotices(p => p.map(n => n.id === id ? { ...n, ...data } : n));
    } catch (e) { handleError(e, 'updateNotice'); }
  }, [handleError]);

  const deleteNotice = useCallback(async (id: string) => {
    try {
      const { error: err } = await supabase.from('notices').delete().eq('id', id);
      if (err) throw err;
      setNotices(p => p.filter(n => n.id !== id));
    } catch (e) { handleError(e, 'deleteNotice'); }
  }, [handleError]);

  // NEWS
  const fetchNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase.from('news').select('*').order('date', { ascending: false });
      if (err) throw err;
      setNews(data || []);
    } catch (e) { handleError(e, 'fetchNews'); setNews([]); }
    finally { setLoading(false); }
  }, [handleError]);

  const addNews = useCallback(async (newsItem: Omit<NewsItem, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase.from('news').insert([newsItem]).select().single();
      if (err) throw err;
      if (data) setNews(p => [data, ...p]);
      return data || null;
    } catch (e) { handleError(e, 'addNews'); return null; }
  }, [handleError]);

  const updateNews = useCallback(async (id: string, data: Partial<NewsItem>) => {
    try {
      const { error: err } = await supabase.from('news').update(data).eq('id', id);
      if (err) throw err;
      setNews(p => p.map(n => n.id === id ? { ...n, ...data } : n));
    } catch (e) { handleError(e, 'updateNews'); }
  }, [handleError]);

  const deleteNews = useCallback(async (id: string) => {
    try {
      const { error: err } = await supabase.from('news').delete().eq('id', id);
      if (err) throw err;
      setNews(p => p.filter(n => n.id !== id));
    } catch (e) { handleError(e, 'deleteNews'); }
  }, [handleError]);

  // ANNOUNCEMENTS
  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase.from('announcements').select('*').eq('status', 'active').order('pinned', { ascending: false }).order('date', { ascending: false });
      if (err) throw err;
      setAnnouncements(data || []);
    } catch (e) { handleError(e, 'fetchAnnouncements'); setAnnouncements([]); }
    finally { setLoading(false); }
  }, [handleError]);

  const addAnnouncement = useCallback(async (announcement: Omit<AnnouncementItem, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase.from('announcements').insert([announcement]).select().single();
      if (err) throw err;
      if (data) setAnnouncements(p => [data, ...p]);
      return data || null;
    } catch (e) { handleError(e, 'addAnnouncement'); return null; }
  }, [handleError]);

  const updateAnnouncement = useCallback(async (id: string, data: Partial<AnnouncementItem>) => {
    try {
      const { error: err } = await supabase.from('announcements').update(data).eq('id', id);
      if (err) throw err;
      setAnnouncements(p => p.map(a => a.id === id ? { ...a, ...data } : a));
    } catch (e) { handleError(e, 'updateAnnouncement'); }
  }, [handleError]);

  const deleteAnnouncement = useCallback(async (id: string) => {
    try {
      const { error: err } = await supabase.from('announcements').delete().eq('id', id);
      if (err) throw err;
      setAnnouncements(p => p.filter(a => a.id !== id));
    } catch (e) { handleError(e, 'deleteAnnouncement'); }
  }, [handleError]);

  const fetchTournamentResults = useCallback(async () => {
    try {
      const { data, error: err } = await supabase.from('tournament_results').select('*').order('tournament_date', { ascending: false });
      if (err) throw err;
      setTournamentResults(data || []);
    } catch (e) { handleError(e, 'fetchTournamentResults'); setTournamentResults([]); }
  }, [handleError]);

  const addTournamentResult = useCallback(async (result: Omit<TournamentResult, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase.from('tournament_results').insert([result]).select().single();
      if (err) throw err;
      if (data) setTournamentResults(current => [data, ...current]);
      return data || null;
    } catch (e) { handleError(e, 'addTournamentResult'); return null; }
  }, [handleError]);

  const updateTournamentResult = useCallback(async (id: string, data: Partial<TournamentResult>) => {
    try {
      const updateData = { ...data, updated_at: new Date().toISOString() };
      const { error: err } = await supabase.from('tournament_results').update(updateData).eq('id', id);
      if (err) throw err;
      setTournamentResults(current => current.map(result => result.id === id ? { ...result, ...updateData } : result));
      return true;
    } catch (e) { handleError(e, 'updateTournamentResult'); return false; }
  }, [handleError]);

  const deleteTournamentResult = useCallback(async (id: string) => {
    try {
      const { error: err } = await supabase.from('tournament_results').delete().eq('id', id);
      if (err) throw err;
      setTournamentResults(current => current.filter(result => result.id !== id));
    } catch (e) { handleError(e, 'deleteTournamentResult'); }
  }, [handleError]);

  const fetchHistoricalMoments = useCallback(async () => {
    try {
      const { data, error: err } = await supabase.from('historical_moments').select('*').order('year', { ascending: false }).order('created_at', { ascending: false });
      if (err) throw err;
      setHistoricalMoments(data || []);
    } catch (e) { handleError(e, 'fetchHistoricalMoments'); setHistoricalMoments([]); }
  }, [handleError]);

  const addHistoricalMoment = useCallback(async (moment: Omit<HistoricalMoment, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase.from('historical_moments').insert([moment]).select().single();
      if (err) throw err;
      if (data) setHistoricalMoments(current => [...current, data].sort((a, b) => b.year - a.year));
      return data || null;
    } catch (e) { handleError(e, 'addHistoricalMoment'); return null; }
  }, [handleError]);

  const updateHistoricalMoment = useCallback(async (id: string, data: Partial<HistoricalMoment>) => {
    try {
      const updateData = { ...data, updated_at: new Date().toISOString() };
      const { error: err } = await supabase.from('historical_moments').update(updateData).eq('id', id);
      if (err) throw err;
      setHistoricalMoments(current => current.map(moment => moment.id === id ? { ...moment, ...updateData } : moment).sort((a, b) => b.year - a.year));
      return true;
    } catch (e) { handleError(e, 'updateHistoricalMoment'); return false; }
  }, [handleError]);

  const deleteHistoricalMoment = useCallback(async (id: string) => {
    try {
      const { error: err } = await supabase.from('historical_moments').delete().eq('id', id);
      if (err) throw err;
      setHistoricalMoments(current => current.filter(moment => moment.id !== id));
    } catch (e) { handleError(e, 'deleteHistoricalMoment'); }
  }, [handleError]);

  const fetchJourneyMoments = useCallback(async () => {
    try {
      const { data, error: err } = await supabase
        .from('journey_moments')
        .select('*')
        .order('year', { ascending: true })
        .order('created_at', { ascending: true });
      if (err) throw err;
      setJourneyMoments(data || []);
    } catch (e) { handleError(e, 'fetchJourneyMoments'); setJourneyMoments([]); }
  }, [handleError]);

  const addJourneyMoment = useCallback(async (moment: Omit<JourneyMoment, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase.from('journey_moments').insert([moment]).select().single();
      if (err) throw err;
      if (data) setJourneyMoments(current => [...current, data].sort((a, b) => a.year - b.year));
      return data || null;
    } catch (e) { handleError(e, 'addJourneyMoment'); return null; }
  }, [handleError]);

  const updateJourneyMoment = useCallback(async (id: string, data: Partial<JourneyMoment>) => {
    try {
      const updateData = { ...data, updated_at: new Date().toISOString() };
      const { data: updated, error: err } = await supabase
        .from('journey_moments')
        .update(updateData)
        .eq('id', id)
        .select('id')
        .maybeSingle();
      if (err) throw err;
      if (!updated) throw new Error('No journey moment was updated. Check admin permissions.');
      setJourneyMoments(current => current.map(moment => moment.id === id ? { ...moment, ...updateData } : moment).sort((a, b) => a.year - b.year));
      return true;
    } catch (e) { handleError(e, 'updateJourneyMoment'); return false; }
  }, [handleError]);

  const deleteJourneyMoment = useCallback(async (id: string) => {
    try {
      const { data: deleted, error: err } = await supabase
        .from('journey_moments')
        .delete()
        .eq('id', id)
        .select('id')
        .maybeSingle();
      if (err) throw err;
      if (!deleted) throw new Error('No journey moment was deleted. Check admin permissions.');
      setJourneyMoments(current => current.filter(moment => moment.id !== id));
      return true;
    } catch (e) { handleError(e, 'deleteJourneyMoment'); return false; }
  }, [handleError]);

  const fetchHallOfFameEntries = useCallback(async () => {
    try {
      const { data, error: err } = await supabase.from('hall_of_fame').select('*').order('year', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false });
      if (err) throw err;
      setHallOfFameEntries(data || []);
    } catch (e) { handleError(e, 'fetchHallOfFameEntries'); setHallOfFameEntries([]); }
  }, [handleError]);

  const addHallOfFameEntry = useCallback(async (entry: Omit<HallOfFameEntry, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase.from('hall_of_fame').insert([entry]).select().single();
      if (err) throw err;
      if (data) setHallOfFameEntries(current => [data, ...current].sort((a, b) => (b.year || 0) - (a.year || 0)));
      return data || null;
    } catch (e) { handleError(e, 'addHallOfFameEntry'); return null; }
  }, [handleError]);

  const updateHallOfFameEntry = useCallback(async (id: string, data: Partial<HallOfFameEntry>) => {
    try {
      const updateData = { ...data, updated_at: new Date().toISOString() };
      const { data: updated, error: err } = await supabase.from('hall_of_fame').update(updateData).eq('id', id).select().maybeSingle();
      if (err) throw err;
      if (!updated) throw new Error('Hall of Fame entry was not updated. Check the Supabase update policy.');
      setHallOfFameEntries(current => current.map(entry => entry.id === id ? updated : entry).sort((a, b) => (b.year || 0) - (a.year || 0)));
      return true;
    } catch (e) { handleError(e, 'updateHallOfFameEntry'); return false; }
  }, [handleError]);

  const deleteHallOfFameEntry = useCallback(async (id: string) => {
    try {
      const { error: err } = await supabase.from('hall_of_fame').delete().eq('id', id);
      if (err) throw err;
      setHallOfFameEntries(current => current.filter(entry => entry.id !== id));
    } catch (e) { handleError(e, 'deleteHallOfFameEntry'); }
  }, [handleError]);

  const normalizeRegistration = useCallback((reg: Partial<Registration> | null | undefined): Registration => {
    if (!reg) {
      return { id: '', event_id: '', player_name: 'Unknown Player', email: '', playerName: 'Unknown Player', registeredAt: new Date().toISOString() } as Registration;
    }

    const resolvedEventId = reg.event_id ?? reg.tournamentId ?? '';
    const eventTitleFromLookup = events.find(event => event.id === resolvedEventId)?.title || 'General Event';
    const safeStatus = reg.status === 'approved' || reg.status === 'rejected' || reg.status === 'pending' ? reg.status : 'pending';
    const resolvedPlayerName = reg.playerName ?? reg.player_name ?? 'Unknown Player';
    const resolvedTournamentTitle = reg.tournamentTitle ?? reg.event_name ?? eventTitleFromLookup ?? 'General Event';

    return {
      id: reg.id ?? crypto.randomUUID(),
      event_id: resolvedEventId,
      player_name: reg.player_name ?? resolvedPlayerName,
      email: reg.email ?? '',
      phone: reg.phone ?? '',
      mobile_number: reg.mobile_number ?? reg.phone ?? '',
      fide_id: reg.fide_id ?? '',
      date_of_birth: reg.date_of_birth ?? '',
      address: reg.address ?? '',
      rating: reg.rating ?? undefined,
      category: reg.category ?? 'Open',
      status: safeStatus,
      created_at: reg.created_at ?? reg.registeredAt ?? new Date().toISOString(),
      updated_at: reg.updated_at ?? reg.created_at ?? reg.registeredAt ?? new Date().toISOString(),
      tournamentId: reg.tournamentId ?? resolvedEventId,
      tournamentTitle: reg.tournamentTitle ?? resolvedTournamentTitle,
      playerName: resolvedPlayerName,
      registeredAt: reg.registeredAt ?? reg.created_at ?? new Date().toISOString(),
      event_name: reg.event_name ?? resolvedTournamentTitle,
    } as Registration;
  }, [events]);

  // REGISTRATIONS
  const fetchRegistrations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase.from('registrations').select('*').order('created_at', { ascending: false });
      if (err) throw err;
      const remote = (data || []).map(normalizeRegistration);
      // Public RLS can hide pending rows, while admin RLS returns all rows. Keep local
      // pending submissions when a public read returns only approved registrations.
      const registrationKey = (registration: Registration) =>
        `${registration.event_id || registration.tournamentId || ''}:${registration.email.trim().toLowerCase()}:${registration.status || 'pending'}`;
      const remoteKeys = new Set(remote.map(registrationKey));
      const localOnly = readStoredRegistrations().filter(registration => !remoteKeys.has(registrationKey(registration)));
      const allRegistrations = [...remote, ...localOnly].sort((a, b) =>
        new Date(b.created_at || b.registeredAt || 0).getTime() - new Date(a.created_at || a.registeredAt || 0).getTime(),
      );
      setRegistrations(allRegistrations);
      writeStoredRegistrations(allRegistrations);
      return true;
    } catch (e) {
      handleError(e, 'fetchRegistrations');
      const local = readStoredRegistrations();
      setRegistrations(local);
      writeStoredRegistrations(local);
      return false;
    }
    finally { setLoading(false); }
  }, [handleError, normalizeRegistration]);

  const addRegistration = useCallback(async (registration: Omit<Registration, 'id' | 'created_at' | 'updated_at'>) => {
    const safePayload = {
      event_id: registration.event_id || registration.tournamentId || null,
      player_name: registration.player_name || registration.playerName || 'Unknown Player',
      email: registration.email || '',
      phone: registration.phone || '',
      mobile_number: registration.mobile_number || registration.phone || null,
      bkash_transaction_id: registration.bkash_transaction_id || null,
      fide_id: registration.fide_id || null,
      date_of_birth: registration.date_of_birth || null,
      address: registration.address || null,
      rating: registration.rating ? Number(registration.rating) : null,
      category: registration.category || 'Open',
      payment_status: registration.payment_status || 'pending',
      status: registration.status || 'pending',
      notes: registration.notes || '',
    };

    try {
      // Public registrations may be inserted but pending rows cannot be selected under RLS.
      const { error: err } = await supabase.from('registrations').insert([safePayload]);
      if (err) throw err;

      const eventId = safePayload.event_id || registration.event_id || registration.tournamentId || '';
      const eventTitle = registration.tournamentTitle || registration.event_name || events.find(e => e.id === eventId)?.title || 'General Event';
      const saved = normalizeRegistration({
        ...safePayload,
        id: `local-${crypto.randomUUID()}`,
        event_id: eventId,
        rating: safePayload.rating ?? undefined,
        tournamentTitle: eventTitle,
        event_name: eventTitle,
        playerName: safePayload.player_name,
        registeredAt: new Date().toISOString(),
      });
      const next = [saved, ...registrations];
      setRegistrations(next);
      writeStoredRegistrations(next);
      return saved;
    } catch (e) {
      handleError(e, 'addRegistration');
      const message = e instanceof Error ? e.message : 'Could not save the registration.';
      throw new Error(message);
    }
  }, [events, handleError, normalizeRegistration, registrations]);

  const updateRegistration = useCallback(async (id: string, data: Partial<Registration>) => {
    const currentRegistration = registrations.find(registration => registration.id === id);
    try {
      const { data: updated, error: err } = await supabase.from('registrations').update(data).eq('id', id).select('id').maybeSingle();
      if (err) throw err;
      if (!updated) throw new Error('Registration was not found in Supabase. Refresh the page and try again.');
      const next = registrations.map(r => r.id === id ? { ...r, ...data } : r);
      setRegistrations(next);
      writeStoredRegistrations(next);
      if (currentRegistration?.event_id) {
        const wasApproved = currentRegistration.status === 'approved';
        const willBeApproved = (data.status ?? currentRegistration.status) === 'approved';
        const countChange = Number(willBeApproved) - Number(wasApproved);
        if (countChange !== 0) {
          setEvents(current => current.map(event => event.id === currentRegistration.event_id
            ? { ...event, registered_count: Math.max(0, (event.registered_count || 0) + countChange) }
            : event));
        }
      }
      return true;
    } catch (e) {
      handleError(e, 'updateRegistration');
      return false;
    }
  }, [handleError, registrations]);

  const deleteRegistration = useCallback(async (id: string) => {
    try {
      const { error: err } = await supabase.from('registrations').delete().eq('id', id);
      if (err) throw err;
      const next = registrations.filter(r => r.id !== id);
      setRegistrations(next);
      writeStoredRegistrations(next);
    } catch (e) {
      handleError(e, 'deleteRegistration');
      const next = registrations.filter(r => r.id !== id);
      setRegistrations(next);
      writeStoredRegistrations(next);
    }
  }, [handleError, registrations]);

  const fetchContactMessages = useCallback(async () => {
    try {
      const { data, error: err } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false });
      if (err) throw err;
      setContactMessages(data || []);
    } catch (e) { handleError(e, 'fetchContactMessages'); setContactMessages([]); }
  }, [handleError]);

  const addContactMessage = useCallback(async (message: Omit<ContactMessage, 'id' | 'created_at' | 'updated_at' | 'status'>) => {
    try {
      // Public users can insert under RLS, but cannot SELECT rows back. Avoid .select() here.
      const { error: err } = await supabase.from('contact_messages').insert([{ ...message, status: 'new' }]);
      if (err) throw err;
      return true;
    } catch (e) { handleError(e, 'addContactMessage'); return false; }
  }, [handleError]);

  const updateContactMessage = useCallback(async (id: string, data: Partial<ContactMessage>) => {
    try {
      const { error: err } = await supabase.from('contact_messages').update(data).eq('id', id);
      if (err) throw err;
      setContactMessages(current => current.map(item => item.id === id ? { ...item, ...data } : item));
    } catch (e) { handleError(e, 'updateContactMessage'); }
  }, [handleError]);

  // COMMITTEE MEMBERS
  const fetchCommitteeMembers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase.from('committee_members').select('*').order('created_at', { ascending: true });
      if (err) throw err;
      const oldSampleNames = new Set(['মাহীন উদ্দিন', 'করিম আহমেদ']);
      const currentMembers = (data || [])
        .filter(member => !oldSampleNames.has(member.name))
        .sort((firstMember, secondMember) => {
          const firstIndex = OFFICIAL_COMMITTEE_ORDER.indexOf(firstMember.name);
          const secondIndex = OFFICIAL_COMMITTEE_ORDER.indexOf(secondMember.name);
          const firstPosition = firstIndex === -1 ? Number.MAX_SAFE_INTEGER : firstIndex;
          const secondPosition = secondIndex === -1 ? Number.MAX_SAFE_INTEGER : secondIndex;

          return firstPosition - secondPosition;
        });
      setCommitteeMembers(currentMembers.length ? currentMembers : DEFAULT_COMMITTEE_MEMBERS);
    } catch (e) { handleError(e, 'fetchCommitteeMembers'); setCommitteeMembers(DEFAULT_COMMITTEE_MEMBERS); }
    finally { setLoading(false); }
  }, [handleError]);

  const addCommitteeMember = useCallback(async (member: Omit<CommitteeMember, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase.from('committee_members').insert([member]).select().single();
      if (err) throw err;
      if (data) setCommitteeMembers(p => [...p, data]);
      return data || null;
    } catch (e) { handleError(e, 'addCommitteeMember'); return null; }
  }, [handleError]);

  const updateCommitteeMember = useCallback(async (id: string, data: Partial<CommitteeMember>) => {
    try {
      if (id.startsWith('committee-')) {
        const { data: inserted, error: insertError } = await supabase
          .from('committee_members')
          .insert([data])
          .select()
          .single();
        if (insertError || !inserted) throw insertError || new Error('Member could not be created in Supabase');
        setCommitteeMembers(p => p.map(m => m.id === id ? inserted : m));
        return true;
      }

      const { data: updated, error: err } = await supabase
        .from('committee_members')
        .update(data)
        .eq('id', id)
        .select()
        .maybeSingle();
      if (err) throw err;
      if (!updated) throw new Error('Member was not found in Supabase');
      setCommitteeMembers(p => p.map(m => m.id === id ? updated : m));
      return true;
    } catch (e) { handleError(e, 'updateCommitteeMember'); return false; }
  }, [handleError]);

  const deleteCommitteeMember = useCallback(async (id: string) => {
    try {
      const { error: err } = await supabase.from('committee_members').delete().eq('id', id);
      if (err) throw err;
      setCommitteeMembers(p => p.filter(m => m.id !== id));
    } catch (e) { handleError(e, 'deleteCommitteeMember'); }
  }, [handleError]);

  // PLAYERS
  const fetchPlayers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase.from('players').select('*').order('rank', { ascending: true });
      if (err) throw err;
      setPlayers(data || []);
    } catch (e) { handleError(e, 'fetchPlayers'); setPlayers([]); }
    finally { setLoading(false); }
  }, [handleError]);

  const addPlayer = useCallback(async (player: Omit<Player, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase.from('players').insert([player]).select().single();
      if (err) throw err;
      if (data) setPlayers(p => [...p, data].sort((a, b) => a.rank - b.rank));
      return data || null;
    } catch (e) { handleError(e, 'addPlayer'); return null; }
  }, [handleError]);

  const updatePlayer = useCallback(async (id: string, data: Partial<Player>) => {
    try {
      const { error: err } = await supabase.from('players').update(data).eq('id', id);
      if (err) throw err;
      setPlayers(p => p.map(pl => pl.id === id ? { ...pl, ...data } : pl).sort((a, b) => a.rank - b.rank));
    } catch (e) { handleError(e, 'updatePlayer'); }
  }, [handleError]);

  const deletePlayer = useCallback(async (id: string) => {
    try {
      const { error: err } = await supabase.from('players').delete().eq('id', id);
      if (err) throw err;
      setPlayers(p => p.filter(pl => pl.id !== id));
    } catch (e) { handleError(e, 'deletePlayer'); }
  }, [handleError]);

  // GALLERY
  const fetchGalleryItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase.from('gallery').select('*').order('created_at', { ascending: false });
      if (err) throw err;
      setGalleryItems(data || []);
    } catch (e) { handleError(e, 'fetchGalleryItems'); }
    finally { setLoading(false); }
  }, [handleError]);

  const addGalleryItem = useCallback(async (item: Omit<GalleryItem, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase.from('gallery').insert([item]).select().single();
      if (err) throw err;
      if (data) setGalleryItems(current => [data, ...current.filter(item => item.id !== data.id)]);
      return data || null;
    } catch (e) { handleError(e, 'addGalleryItem'); return null; }
  }, [handleError]);

  const updateGalleryItem = useCallback(async (id: string, data: Partial<GalleryItem>) => {
    try {
      const { error: err } = await supabase.from('gallery').update(data).eq('id', id);
      if (err) throw err;
      setGalleryItems(p => p.map(gi => gi.id === id ? { ...gi, ...data } : gi));
    } catch (e) { handleError(e, 'updateGalleryItem'); }
  }, [handleError]);

  const uploadFileToBucket = useCallback(async (bucket: string, file: File, path?: string) => {
    if (!file || !file.type.startsWith('image/')) {
      throw new Error('Please select a valid image file.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image must be smaller than 5 MB.');
    }

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      throw new Error('Admin session expired. Please log in again before uploading.');
    }

    const safePath = path || `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
    try {
      const { error: uploadError } = await supabase.storage.from(bucket).upload(safePath, file, {
        upsert: true,
        cacheControl: '3600',
        contentType: file.type,
      });

      if (uploadError) {
        console.error(`Upload failed for ${bucket}:`, uploadError);
        throw new Error(uploadError.message || 'Supabase rejected the image upload.');
      }

      const { data } = supabase.storage.from(bucket).getPublicUrl(safePath);
      return {
        publicUrl: data.publicUrl,
        path: safePath,
        bucket,
      };
    } catch (error) {
      console.error(`Upload failed for ${bucket}:`, error);
      throw error instanceof Error ? error : new Error('Image upload failed.');
    }
  }, []);

  const deleteFileFromBucket = useCallback(async (bucket: string, path: string) => {
    if (!bucket || !path) return false;
    const { error } = await supabase.storage.from(bucket).remove([path]);
    if (error) {
      console.error('Storage delete failed:', error.message);
      return false;
    }
    return true;
  }, []);

  const deleteGalleryItem = useCallback(async (id: string) => {
    try {
      const item = galleryItems.find(gi => gi.id === id);
      if (item?.storage_path) {
        await deleteFileFromBucket('images', item.storage_path);
      }
      const { error: err } = await supabase.from('gallery').delete().eq('id', id);
      if (err) throw err;
      setGalleryItems(p => p.filter(gi => gi.id !== id));
    } catch (e) { handleError(e, 'deleteGalleryItem'); }
  }, [galleryItems, deleteFileFromBucket, handleError]);

  // SETTINGS
  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase.from('settings').select('*').limit(1);
      if (err) throw err;
      if (data && data.length > 0) {
        const s = data[0];
        setSettings({ ...s, contact: { email: s.email, phone: s.phone, address: s.address } });
      } else setSettings(defaultSettings);
    } catch (e) { handleError(e, 'fetchSettings'); setSettings(defaultSettings); }
    finally { setLoading(false); }
  }, [handleError]);

  const updateSettings = useCallback(async (data: Partial<Settings>) => {
    try {
      const { data: existing, error: fetchError } = await supabase.from('settings').select('id').limit(1).maybeSingle();
      if (fetchError) throw fetchError;
      if (!existing?.id) {
        const settingsToInsert = {
          organization_name: defaultSettings.organization_name,
          email: defaultSettings.contact?.email,
          phone: defaultSettings.contact?.phone,
          address: defaultSettings.contact?.address,
          website: defaultSettings.website,
          ...data,
        };
        const { error: insertError } = await supabase.from('settings').insert([settingsToInsert]).select('id').maybeSingle();
        if (insertError) throw insertError;
      } else {
        const { data: updated, error: updateError } = await supabase.from('settings').update(data).eq('id', existing.id).select('id').maybeSingle();
        if (updateError) throw updateError;
        if (!updated) throw new Error('No settings row was updated. Check the authenticated-user update policy in Supabase.');
      }
      setSettings(p => ({ ...p, ...data }));
      return true;
    } catch (e) { handleError(e, 'updateSettings'); return false; }
  }, [handleError]);

  const testSupabaseConnection = useCallback(async () => {
    try {
      const { error } = await supabase.from('events').select('id').limit(1);
      if (error && error.code !== 'PGRST116') {
        throw error;
      }
      setSupabaseStatus('connected');
      setSupabaseStatusMessage('Supabase connected and responding.');
      return { ok: true, message: 'Supabase connected and responding.' };
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Supabase connection failed.';
      setSupabaseStatus('error');
      setSupabaseStatusMessage(message);
      return { ok: false, message };
    }
  }, []);

  const getCountdown = useCallback((eventDate?: string) => {
    if (!eventDate) {
      return { days: 0, hours: 0, minutes: 0 };
    }

    const target = new Date(eventDate).getTime();
    const now = Date.now();
    const diff = Math.max(target - now, 0);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);

    return { days, hours, minutes };
  }, []);

  const getStats = useCallback(() => ({
    totalPlayers: players.length,
    totalTournaments: events.length,
    pendingRegistrations: registrations.filter(r => (r.status ?? 'pending') === 'pending').length,
    galleryItems: galleryItems.length,
  }), [players.length, events.length, registrations, galleryItems.length]);

  const approveRegistration = useCallback(async (id: string) => {
    return updateRegistration(id, { status: 'approved' });
  }, [updateRegistration]);

  const rejectRegistration = useCallback(async (id: string) => {
    return updateRegistration(id, { status: 'rejected' });
  }, [updateRegistration]);

  const updateTournament = useCallback(async (id: string, data: Partial<Tournament>) => {
    await updateEvent(id, data as Partial<EventItem>);
  }, [updateEvent]);

  const getApprovedCount = useCallback((eventId: string) => {
    return registrations.filter(reg => (reg.event_id === eventId || reg.tournamentId === eventId) && reg.status === 'approved').length;
  }, [registrations]);

  const getTournamentRegistrations = useCallback((eventId: string) => {
    return registrations.filter(reg => reg.event_id === eventId || reg.tournamentId === eventId);
  }, [registrations]);

  const addPuzzle = useCallback(async (puzzle: Omit<PuzzleItem, 'id' | 'created_at' | 'updated_at'>) => {
    const item: PuzzleItem = {
      ...puzzle,
      id: crypto.randomUUID(),
      difficulty: puzzle.difficulty || 'medium',
    };
    setPuzzles(current => [item, ...current]);
    return item;
  }, []);

  const deletePuzzle = useCallback(async (id: string) => {
    setPuzzles(current => current.filter(p => p.id !== id));
  }, []);

  // INIT
  useEffect(() => {
    const init = async () => {
      await Promise.all([fetchEvents(), fetchNotices(), fetchNews(), fetchAnnouncements(), fetchTournamentResults(), fetchHistoricalMoments(), fetchJourneyMoments(), fetchHallOfFameEntries(), fetchRegistrations(), fetchCommitteeMembers(), fetchPlayers(), fetchGalleryItems(), fetchSettings()]);
    };
    init();
  }, [fetchEvents, fetchNotices, fetchNews, fetchAnnouncements, fetchTournamentResults, fetchHistoricalMoments, fetchJourneyMoments, fetchHallOfFameEntries, fetchRegistrations, fetchCommitteeMembers, fetchPlayers, fetchGalleryItems, fetchSettings]);

  useEffect(() => {
    const refreshTable = (table: string) => {
      if (table === 'events') return fetchEvents(false);
      if (table === 'notices') return fetchNotices();
      if (table === 'news') return fetchNews();
      if (table === 'announcements') return fetchAnnouncements();
      if (table === 'tournament_results') return fetchTournamentResults();
      if (table === 'historical_moments') return fetchHistoricalMoments();
      if (table === 'journey_moments') return fetchJourneyMoments();
      if (table === 'hall_of_fame') return fetchHallOfFameEntries();
      if (table === 'registrations') return Promise.all([fetchRegistrations(), fetchEvents(false)]).then(() => undefined);
      if (table === 'contact_messages') return isAuthenticated ? fetchContactMessages() : Promise.resolve();
      if (table === 'committee_members') return fetchCommitteeMembers();
      if (table === 'players') return fetchPlayers();
      if (table === 'gallery') return fetchGalleryItems();
      if (table === 'settings') return fetchSettings();
      return Promise.resolve();
    };

    const channel = supabase
      .channel('public-site-updates')
      .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
        void refreshTable(payload.table);
      })
      .subscribe();

    let lastFocusRefreshAt = Date.now();
    const refreshOnFocus = () => {
      const now = Date.now();
      if (now - lastFocusRefreshAt < 60_000) return;
      lastFocusRefreshAt = now;
      void Promise.all([fetchEvents(false), fetchAnnouncements(), fetchTournamentResults(), fetchHistoricalMoments(), fetchJourneyMoments(), fetchHallOfFameEntries(), fetchRegistrations(), fetchCommitteeMembers(), fetchPlayers(), fetchGalleryItems(), fetchSettings()]);
    };
    window.addEventListener('focus', refreshOnFocus);

    return () => {
      window.removeEventListener('focus', refreshOnFocus);
      void supabase.removeChannel(channel);
    };
  }, [fetchEvents, fetchNotices, fetchNews, fetchAnnouncements, fetchTournamentResults, fetchHistoricalMoments, fetchJourneyMoments, fetchHallOfFameEntries, fetchRegistrations, fetchContactMessages, fetchCommitteeMembers, fetchPlayers, fetchGalleryItems, fetchSettings, isAuthenticated]);

  useEffect(() => {
    writeStoredRegistrations(registrations);
  }, [registrations]);

  const value: DataContextType = {
    events: events || [], notices: notices || [], news: news || [], announcements: announcements || [], tournamentResults: tournamentResults || [], historicalMoments: historicalMoments || [], journeyMoments: journeyMoments || [], hallOfFameEntries: hallOfFameEntries || [], contactMessages: contactMessages || [], tournaments: (events || []).map(e => ({
      ...e,
      image: e.image_url,
      participants: e.registered_count || 0,
      countdown: getCountdown(e.date),
      category: e.category || 'Rapid',
    })) as Tournament[], registrations: (registrations || []).map(normalizeRegistration), committeeMembers: committeeMembers || [], players: players || [], galleryItems: galleryItems || [], settings: settings || defaultSettings, puzzles: puzzles || [], loading, error, supabaseStatus, supabaseStatusMessage, uploadFileToBucket, deleteFileFromBucket, testSupabaseConnection,
    fetchEvents, addEvent, updateEvent, deleteEvent, fetchNotices, addNotice, updateNotice, deleteNotice, fetchNews, addNews, updateNews, deleteNews, fetchTournamentResults, addTournamentResult, updateTournamentResult, deleteTournamentResult, fetchHistoricalMoments, addHistoricalMoment, updateHistoricalMoment, deleteHistoricalMoment, fetchJourneyMoments, addJourneyMoment, updateJourneyMoment, deleteJourneyMoment, fetchHallOfFameEntries, addHallOfFameEntry, updateHallOfFameEntry, deleteHallOfFameEntry, fetchRegistrations, addRegistration, updateRegistration, deleteRegistration, fetchContactMessages, addContactMessage, updateContactMessage, fetchCommitteeMembers, addCommitteeMember, updateCommitteeMember, deleteCommitteeMember, fetchPlayers, addPlayer, updatePlayer, deletePlayer, fetchGalleryItems, addGalleryItem, updateGalleryItem, deleteGalleryItem, fetchSettings, updateSettings, getStats, approveRegistration, rejectRegistration, updateTournament, getApprovedCount, getTournamentRegistrations, addPuzzle, deletePuzzle,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (!context) {
    console.warn('useData must be used within a DataProvider');
    return defaultContextValue;
  }
  return context;
};
