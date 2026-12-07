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
  image_url?: string;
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
  created_at?: string;
  updated_at?: string;
}

export interface Registration {
  id: string;
  event_id: string;
  player_name: string;
  email: string;
  phone?: string;
  fide_id?: string;
  rating?: number;
  category?: string;
  payment_status?: 'pending' | 'completed' | 'failed';
  status?: 'pending' | 'approved' | 'rejected';
  notes?: string;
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
  created_at?: string;
  updated_at?: string;
  contact?: {
    email?: string;
    phone?: string;
    address?: string;
  };
}

interface DataContextType {
  events: EventItem[];
  notices: NoticeItem[];
  news: NewsItem[];
  announcements: AnnouncementItem[];
  tournaments: Tournament[];
  registrations: Registration[];
  committeeMembers: CommitteeMember[];
  players: Player[];
  galleryItems: GalleryItem[];
  settings: Settings;
  loading: boolean;
  error: string | null;

  fetchEvents: () => Promise<void>;
  addEvent: (event: Omit<EventItem, 'id' | 'created_at' | 'updated_at'>) => Promise<EventItem | null>;
  updateEvent: (id: string, data: Partial<EventItem>) => Promise<void>;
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

  fetchRegistrations: () => Promise<void>;
  addRegistration: (registration: Omit<Registration, 'id' | 'created_at' | 'updated_at'>) => Promise<Registration | null>;
  updateRegistration: (id: string, data: Partial<Registration>) => Promise<void>;
  deleteRegistration: (id: string) => Promise<void>;

  fetchCommitteeMembers: () => Promise<void>;
  addCommitteeMember: (member: Omit<CommitteeMember, 'id' | 'created_at' | 'updated_at'>) => Promise<CommitteeMember | null>;
  updateCommitteeMember: (id: string, data: Partial<CommitteeMember>) => Promise<void>;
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
  updateSettings: (data: Partial<Settings>) => Promise<void>;
}

// ============================================================================
// DEFAULTS
// ============================================================================

const defaultSettings: Settings = {
  organization_name: 'Association of Chess Player Bangladesh - Dinajpur Branch',
  contact: {
    email: 'admin@dinajpurchess.org',
    phone: '+880 1XXX XXXXXX',
    address: 'Dinajpur, Bangladesh',
  },
  website: 'https://dinajpurchess.org',
};

const defaultContextValue: DataContextType = {
  events: [],
  notices: [],
  news: [],
  announcements: [],
  tournaments: [],
  registrations: [],
  committeeMembers: [],
  players: [],
  galleryItems: [],
  settings: defaultSettings,
  loading: false,
  error: null,
  fetchEvents: async () => {},
  addEvent: async () => null,
  updateEvent: async () => {},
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
  fetchRegistrations: async () => {},
  addRegistration: async () => null,
  updateRegistration: async () => {},
  deleteRegistration: async () => {},
  fetchCommitteeMembers: async () => {},
  addCommitteeMember: async () => null,
  updateCommitteeMember: async () => {},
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
  updateSettings: async () => {},
};

const DataContext = createContext<DataContextType>(defaultContextValue);

// ============================================================================
// PROVIDER
// ============================================================================

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [committeeMembers, setCommitteeMembers] = useState<CommitteeMember[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleError = useCallback((err: any, context: string) => {
    const errorMessage = err?.message || `Error in ${context}`;
    console.error(`[${context}]`, errorMessage);
    setError(errorMessage);
  }, []);

  // EVENTS
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase.from('events').select('*').order('date', { ascending: true });
      if (err) throw err;
      setEvents(data || []);
    } catch (e) { handleError(e, 'fetchEvents'); setEvents([]); }
    finally { setLoading(false); }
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
    } catch (e) { handleError(e, 'updateEvent'); }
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

  // REGISTRATIONS
  const fetchRegistrations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase.from('registrations').select('*').order('created_at', { ascending: false });
      if (err) throw err;
      setRegistrations(data || []);
    } catch (e) { handleError(e, 'fetchRegistrations'); setRegistrations([]); }
    finally { setLoading(false); }
  }, [handleError]);

  const addRegistration = useCallback(async (registration: Omit<Registration, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase.from('registrations').insert([registration]).select().single();
      if (err) throw err;
      if (data) setRegistrations(p => [...p, data]);
      return data || null;
    } catch (e) { handleError(e, 'addRegistration'); return null; }
  }, [handleError]);

  const updateRegistration = useCallback(async (id: string, data: Partial<Registration>) => {
    try {
      const { error: err } = await supabase.from('registrations').update(data).eq('id', id);
      if (err) throw err;
      setRegistrations(p => p.map(r => r.id === id ? { ...r, ...data } : r));
    } catch (e) { handleError(e, 'updateRegistration'); }
  }, [handleError]);

  const deleteRegistration = useCallback(async (id: string) => {
    try {
      const { error: err } = await supabase.from('registrations').delete().eq('id', id);
      if (err) throw err;
      setRegistrations(p => p.filter(r => r.id !== id));
    } catch (e) { handleError(e, 'deleteRegistration'); }
  }, [handleError]);

  // COMMITTEE MEMBERS
  const fetchCommitteeMembers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase.from('committee_members').select('*').order('created_at', { ascending: true });
      if (err) throw err;
      setCommitteeMembers(data || []);
    } catch (e) { handleError(e, 'fetchCommitteeMembers'); setCommitteeMembers([]); }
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
      const { error: err } = await supabase.from('committee_members').update(data).eq('id', id);
      if (err) throw err;
      setCommitteeMembers(p => p.map(m => m.id === id ? { ...m, ...data } : m));
    } catch (e) { handleError(e, 'updateCommitteeMember'); }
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
      const { data, error: err } = await supabase.from('gallery').select('*').eq('visible', true).order('created_at', { ascending: false });
      if (err) throw err;
      setGalleryItems(data || []);
    } catch (e) { handleError(e, 'fetchGalleryItems'); setGalleryItems([]); }
    finally { setLoading(false); }
  }, [handleError]);

  const addGalleryItem = useCallback(async (item: Omit<GalleryItem, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase.from('gallery').insert([item]).select().single();
      if (err) throw err;
      if (data) setGalleryItems(p => [data, ...p]);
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

  const deleteGalleryItem = useCallback(async (id: string) => {
    try {
      const { error: err } = await supabase.from('gallery').delete().eq('id', id);
      if (err) throw err;
      setGalleryItems(p => p.filter(gi => gi.id !== id));
    } catch (e) { handleError(e, 'deleteGalleryItem'); }
  }, [handleError]);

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
      const { error: err } = await supabase.from('settings').update(data).limit(1);
      if (err) throw err;
      setSettings(p => ({ ...p, ...data }));
    } catch (e) { handleError(e, 'updateSettings'); }
  }, [handleError]);

  // INIT
  useEffect(() => {
    const init = async () => {
      await Promise.all([fetchEvents(), fetchNotices(), fetchNews(), fetchAnnouncements(), fetchRegistrations(), fetchCommitteeMembers(), fetchPlayers(), fetchGalleryItems(), fetchSettings()]);
    };
    init();
  }, [fetchEvents, fetchNotices, fetchNews, fetchAnnouncements, fetchRegistrations, fetchCommitteeMembers, fetchPlayers, fetchGalleryItems, fetchSettings]);

  const value: DataContextType = {
    events: events || [], notices: notices || [], news: news || [], announcements: announcements || [], tournaments: (events || []).map(e => ({ ...e, image: e.image_url, participants: e.max_participants || 0 })) as Tournament[], registrations: registrations || [], committeeMembers: committeeMembers || [], players: players || [], galleryItems: galleryItems || [], settings: settings || defaultSettings, loading, error,
    fetchEvents, addEvent, updateEvent, deleteEvent, fetchNotices, addNotice, updateNotice, deleteNotice, fetchNews, addNews, updateNews, deleteNews, fetchAnnouncements, addAnnouncement, updateAnnouncement, deleteAnnouncement, fetchRegistrations, addRegistration, updateRegistration, deleteRegistration, fetchCommitteeMembers, addCommitteeMember, updateCommitteeMember, deleteCommitteeMember, fetchPlayers, addPlayer, updatePlayer, deletePlayer, fetchGalleryItems, addGalleryItem, updateGalleryItem, deleteGalleryItem, fetchSettings, updateSettings,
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
