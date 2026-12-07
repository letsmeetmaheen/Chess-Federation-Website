# Chess Federation Website - Complete Supabase Integration Guide

This guide provides complete, production-ready code for full-stack Supabase integration.

## Quick Start Steps

1. **Import SQL Schema**: Copy content from `supabase/schema.sql` into Supabase SQL editor
2. **Replace DataContext**: Replace `src/app/contexts/DataContext.tsx` with the complete code below
3. **Update Components**: Apply the safety patterns shown in the component sections

---

## Part 1: Environment Setup

### `.env.local` (Add these to your project root)

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Get these from Supabase Dashboard → Settings → API

---

## Part 2: Complete DataContext.tsx

This is the **COMPLETE** file. Copy and paste it entirely:

```typescript
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../../../utils/supabase/info';

// ============================================================================
// TYPESCRIPT INTERFACES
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

  // ===== EVENTS CRUD =====
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('events')
        .select('*')
        .order('date', { ascending: true });

      if (fetchError) throw fetchError;
      setEvents(data || []);
    } catch (err) {
      handleError(err, 'fetchEvents');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const addEvent = useCallback(async (event: Omit<EventItem, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: insertError } = await supabase
        .from('events')
        .insert([event])
        .select()
        .single();

      if (insertError) throw insertError;
      if (data) {
        setEvents((prev) => [...prev, data]);
        return data;
      }
      return null;
    } catch (err) {
      handleError(err, 'addEvent');
      return null;
    }
  }, [handleError]);

  const updateEvent = useCallback(async (id: string, data: Partial<EventItem>) => {
    try {
      const { error: updateError } = await supabase
        .from('events')
        .update(data)
        .eq('id', id);

      if (updateError) throw updateError;
      setEvents((prev) =>
        prev.map((event) => (event.id === id ? { ...event, ...data } : event))
      );
    } catch (err) {
      handleError(err, 'updateEvent');
    }
  }, [handleError]);

  const deleteEvent = useCallback(async (id: string) => {
    try {
      const { error: deleteError } = await supabase
        .from('events')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      setEvents((prev) => prev.filter((event) => event.id !== id));
    } catch (err) {
      handleError(err, 'deleteEvent');
    }
  }, [handleError]);

  // ===== NOTICES CRUD =====
  const fetchNotices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('notices')
        .select('*')
        .order('date', { ascending: false });

      if (fetchError) throw fetchError;
      setNotices(data || []);
    } catch (err) {
      handleError(err, 'fetchNotices');
      setNotices([]);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const addNotice = useCallback(async (notice: Omit<NoticeItem, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: insertError } = await supabase
        .from('notices')
        .insert([notice])
        .select()
        .single();

      if (insertError) throw insertError;
      if (data) {
        setNotices((prev) => [data, ...prev]);
        return data;
      }
      return null;
    } catch (err) {
      handleError(err, 'addNotice');
      return null;
    }
  }, [handleError]);

  const updateNotice = useCallback(async (id: string, data: Partial<NoticeItem>) => {
    try {
      const { error: updateError } = await supabase
        .from('notices')
        .update(data)
        .eq('id', id);

      if (updateError) throw updateError;
      setNotices((prev) =>
        prev.map((notice) => (notice.id === id ? { ...notice, ...data } : notice))
      );
    } catch (err) {
      handleError(err, 'updateNotice');
    }
  }, [handleError]);

  const deleteNotice = useCallback(async (id: string) => {
    try {
      const { error: deleteError } = await supabase
        .from('notices')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      setNotices((prev) => prev.filter((notice) => notice.id !== id));
    } catch (err) {
      handleError(err, 'deleteNotice');
    }
  }, [handleError]);

  // ===== NEWS CRUD =====
  const fetchNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('news')
        .select('*')
        .order('date', { ascending: false });

      if (fetchError) throw fetchError;
      setNews(data || []);
    } catch (err) {
      handleError(err, 'fetchNews');
      setNews([]);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const addNews = useCallback(async (newsItem: Omit<NewsItem, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: insertError } = await supabase
        .from('news')
        .insert([newsItem])
        .select()
        .single();

      if (insertError) throw insertError;
      if (data) {
        setNews((prev) => [data, ...prev]);
        return data;
      }
      return null;
    } catch (err) {
      handleError(err, 'addNews');
      return null;
    }
  }, [handleError]);

  const updateNews = useCallback(async (id: string, data: Partial<NewsItem>) => {
    try {
      const { error: updateError } = await supabase
        .from('news')
        .update(data)
        .eq('id', id);

      if (updateError) throw updateError;
      setNews((prev) =>
        prev.map((newsItem) => (newsItem.id === id ? { ...newsItem, ...data } : newsItem))
      );
    } catch (err) {
      handleError(err, 'updateNews');
    }
  }, [handleError]);

  const deleteNews = useCallback(async (id: string) => {
    try {
      const { error: deleteError } = await supabase
        .from('news')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      setNews((prev) => prev.filter((newsItem) => newsItem.id !== id));
    } catch (err) {
      handleError(err, 'deleteNews');
    }
  }, [handleError]);

  // ===== ANNOUNCEMENTS CRUD =====
  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('announcements')
        .select('*')
        .eq('status', 'active')
        .order('pinned', { ascending: false })
        .order('date', { ascending: false });

      if (fetchError) throw fetchError;
      setAnnouncements(data || []);
    } catch (err) {
      handleError(err, 'fetchAnnouncements');
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const addAnnouncement = useCallback(async (announcement: Omit<AnnouncementItem, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: insertError } = await supabase
        .from('announcements')
        .insert([announcement])
        .select()
        .single();

      if (insertError) throw insertError;
      if (data) {
        setAnnouncements((prev) => [data, ...prev]);
        return data;
      }
      return null;
    } catch (err) {
      handleError(err, 'addAnnouncement');
      return null;
    }
  }, [handleError]);

  const updateAnnouncement = useCallback(async (id: string, data: Partial<AnnouncementItem>) => {
    try {
      const { error: updateError } = await supabase
        .from('announcements')
        .update(data)
        .eq('id', id);

      if (updateError) throw updateError;
      setAnnouncements((prev) =>
        prev.map((announcement) => (announcement.id === id ? { ...announcement, ...data } : announcement))
      );
    } catch (err) {
      handleError(err, 'updateAnnouncement');
    }
  }, [handleError]);

  const deleteAnnouncement = useCallback(async (id: string) => {
    try {
      const { error: deleteError } = await supabase
        .from('announcements')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      setAnnouncements((prev) => prev.filter((announcement) => announcement.id !== id));
    } catch (err) {
      handleError(err, 'deleteAnnouncement');
    }
  }, [handleError]);

  // ===== REGISTRATIONS CRUD =====
  const fetchRegistrations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('registrations')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setRegistrations(data || []);
    } catch (err) {
      handleError(err, 'fetchRegistrations');
      setRegistrations([]);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const addRegistration = useCallback(async (registration: Omit<Registration, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: insertError } = await supabase
        .from('registrations')
        .insert([registration])
        .select()
        .single();

      if (insertError) throw insertError;
      if (data) {
        setRegistrations((prev) => [...prev, data]);
        return data;
      }
      return null;
    } catch (err) {
      handleError(err, 'addRegistration');
      return null;
    }
  }, [handleError]);

  const updateRegistration = useCallback(async (id: string, data: Partial<Registration>) => {
    try {
      const { error: updateError } = await supabase
        .from('registrations')
        .update(data)
        .eq('id', id);

      if (updateError) throw updateError;
      setRegistrations((prev) =>
        prev.map((registration) => (registration.id === id ? { ...registration, ...data } : registration))
      );
    } catch (err) {
      handleError(err, 'updateRegistration');
    }
  }, [handleError]);

  const deleteRegistration = useCallback(async (id: string) => {
    try {
      const { error: deleteError } = await supabase
        .from('registrations')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      setRegistrations((prev) => prev.filter((registration) => registration.id !== id));
    } catch (err) {
      handleError(err, 'deleteRegistration');
    }
  }, [handleError]);

  // ===== COMMITTEE MEMBERS CRUD =====
  const fetchCommitteeMembers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('committee_members')
        .select('*')
        .order('created_at', { ascending: true });

      if (fetchError) throw fetchError;
      setCommitteeMembers(data || []);
    } catch (err) {
      handleError(err, 'fetchCommitteeMembers');
      setCommitteeMembers([]);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const addCommitteeMember = useCallback(async (member: Omit<CommitteeMember, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: insertError } = await supabase
        .from('committee_members')
        .insert([member])
        .select()
        .single();

      if (insertError) throw insertError;
      if (data) {
        setCommitteeMembers((prev) => [...prev, data]);
        return data;
      }
      return null;
    } catch (err) {
      handleError(err, 'addCommitteeMember');
      return null;
    }
  }, [handleError]);

  const updateCommitteeMember = useCallback(async (id: string, data: Partial<CommitteeMember>) => {
    try {
      const { error: updateError } = await supabase
        .from('committee_members')
        .update(data)
        .eq('id', id);

      if (updateError) throw updateError;
      setCommitteeMembers((prev) =>
        prev.map((member) => (member.id === id ? { ...member, ...data } : member))
      );
    } catch (err) {
      handleError(err, 'updateCommitteeMember');
    }
  }, [handleError]);

  const deleteCommitteeMember = useCallback(async (id: string) => {
    try {
      const { error: deleteError } = await supabase
        .from('committee_members')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      setCommitteeMembers((prev) => prev.filter((member) => member.id !== id));
    } catch (err) {
      handleError(err, 'deleteCommitteeMember');
    }
  }, [handleError]);

  // ===== PLAYERS CRUD =====
  const fetchPlayers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('players')
        .select('*')
        .order('rank', { ascending: true });

      if (fetchError) throw fetchError;
      setPlayers(data || []);
    } catch (err) {
      handleError(err, 'fetchPlayers');
      setPlayers([]);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const addPlayer = useCallback(async (player: Omit<Player, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: insertError } = await supabase
        .from('players')
        .insert([player])
        .select()
        .single();

      if (insertError) throw insertError;
      if (data) {
        setPlayers((prev) => [...prev, data].sort((a, b) => a.rank - b.rank));
        return data;
      }
      return null;
    } catch (err) {
      handleError(err, 'addPlayer');
      return null;
    }
  }, [handleError]);

  const updatePlayer = useCallback(async (id: string, data: Partial<Player>) => {
    try {
      const { error: updateError } = await supabase
        .from('players')
        .update(data)
        .eq('id', id);

      if (updateError) throw updateError;
      setPlayers((prev) =>
        prev.map((player) => (player.id === id ? { ...player, ...data } : player)).sort((a, b) => a.rank - b.rank)
      );
    } catch (err) {
      handleError(err, 'updatePlayer');
    }
  }, [handleError]);

  const deletePlayer = useCallback(async (id: string) => {
    try {
      const { error: deleteError } = await supabase
        .from('players')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      setPlayers((prev) => prev.filter((player) => player.id !== id));
    } catch (err) {
      handleError(err, 'deletePlayer');
    }
  }, [handleError]);

  // ===== GALLERY CRUD =====
  const fetchGalleryItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('gallery')
        .select('*')
        .eq('visible', true)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setGalleryItems(data || []);
    } catch (err) {
      handleError(err, 'fetchGalleryItems');
      setGalleryItems([]);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const addGalleryItem = useCallback(async (item: Omit<GalleryItem, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: insertError } = await supabase
        .from('gallery')
        .insert([item])
        .select()
        .single();

      if (insertError) throw insertError;
      if (data) {
        setGalleryItems((prev) => [data, ...prev]);
        return data;
      }
      return null;
    } catch (err) {
      handleError(err, 'addGalleryItem');
      return null;
    }
  }, [handleError]);

  const updateGalleryItem = useCallback(async (id: string, data: Partial<GalleryItem>) => {
    try {
      const { error: updateError } = await supabase
        .from('gallery')
        .update(data)
        .eq('id', id);

      if (updateError) throw updateError;
      setGalleryItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...data } : item))
      );
    } catch (err) {
      handleError(err, 'updateGalleryItem');
    }
  }, [handleError]);

  const deleteGalleryItem = useCallback(async (id: string) => {
    try {
      const { error: deleteError } = await supabase
        .from('gallery')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      setGalleryItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      handleError(err, 'deleteGalleryItem');
    }
  }, [handleError]);

  // ===== SETTINGS CRUD =====
  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('settings')
        .select('*')
        .limit(1);

      if (fetchError) throw fetchError;
      if (data && data.length > 0) {
        const settingsData = data[0];
        setSettings({
          ...settingsData,
          contact: {
            email: settingsData.email,
            phone: settingsData.phone,
            address: settingsData.address,
          },
        });
      } else {
        setSettings(defaultSettings);
      }
    } catch (err) {
      handleError(err, 'fetchSettings');
      setSettings(defaultSettings);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const updateSettings = useCallback(async (data: Partial<Settings>) => {
    try {
      const { error: updateError } = await supabase
        .from('settings')
        .update(data)
        .limit(1);

      if (updateError) throw updateError;
      setSettings((prev) => ({ ...prev, ...data }));
    } catch (err) {
      handleError(err, 'updateSettings');
    }
  }, [handleError]);

  // ===== INITIAL DATA FETCH =====
  useEffect(() => {
    const initializeData = async () => {
      await Promise.all([
        fetchEvents(),
        fetchNotices(),
        fetchNews(),
        fetchAnnouncements(),
        fetchRegistrations(),
        fetchCommitteeMembers(),
        fetchPlayers(),
        fetchGalleryItems(),
        fetchSettings(),
      ]);
    };

    initializeData();
  }, [
    fetchEvents,
    fetchNotices,
    fetchNews,
    fetchAnnouncements,
    fetchRegistrations,
    fetchCommitteeMembers,
    fetchPlayers,
    fetchGalleryItems,
    fetchSettings,
  ]);

  // ===== CONTEXT VALUE =====
  const value: DataContextType = {
    events: events || [],
    notices: notices || [],
    news: news || [],
    announcements: announcements || [],
    tournaments: (events || []).map((event) => ({
      ...event,
      image: event.image_url,
      participants: event.max_participants || 0,
    })) as Tournament[],
    registrations: registrations || [],
    committeeMembers: committeeMembers || [],
    players: players || [],
    galleryItems: galleryItems || [],
    settings: settings || defaultSettings,
    loading,
    error,

    fetchEvents,
    addEvent,
    updateEvent,
    deleteEvent,

    fetchNotices,
    addNotice,
    updateNotice,
    deleteNotice,

    fetchNews,
    addNews,
    updateNews,
    deleteNews,

    fetchAnnouncements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,

    fetchRegistrations,
    addRegistration,
    updateRegistration,
    deleteRegistration,

    fetchCommitteeMembers,
    addCommitteeMember,
    updateCommitteeMember,
    deleteCommitteeMember,

    fetchPlayers,
    addPlayer,
    updatePlayer,
    deletePlayer,

    fetchGalleryItems,
    addGalleryItem,
    updateGalleryItem,
    deleteGalleryItem,

    fetchSettings,
    updateSettings,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (!context) {
    console.warn('useData must be used within a DataProvider');
    return defaultContextValue;
  }
  return context;
};
```

---

## Part 3: Component Safety Patterns

### Events Component (SAFE)

```typescript
import { useData } from '../contexts/DataContext';

export default function Events() {
  const { tournaments = [] } = useData();

  // ✅ SAFE: With fallback to empty array
  const filteredEvents = (tournaments || []).filter(t => t.status === 'upcoming');

  return (
    <div>
      {filteredEvents.map((event) => (
        <div key={event.id}>
          <h3>{event.title}</h3>
          <p>{event.location}</p>
        </div>
      ))}
    </div>
  );
}
```

### Committee Component (SAFE)

```typescript
import { useData } from '../contexts/DataContext';

export default function Committee() {
  const { committeeMembers = [] } = useData();

  // ✅ SAFE: Empty array fallback prevents undefined.map()
  return (
    <div className="grid">
      {(committeeMembers || []).map((member) => (
        <div key={member.id}>
          <h4>{member.name}</h4>
          <p>{member.title}</p>
        </div>
      ))}
    </div>
  );
}
```

### Rankings Component (SAFE)

```typescript
import { useData } from '../contexts/DataContext';

export default function Rankings() {
  const { players = [] } = useData();

  // ✅ SAFE: Filter with fallback
  const topPlayers = (players || []).slice(0, 10);

  return (
    <table>
      <tbody>
        {topPlayers.map((player) => (
          <tr key={player.id}>
            <td>{player.rank}</td>
            <td>{player.name}</td>
            <td>{player.rating}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

### Hero Component (SAFE)

```typescript
import { useData } from '../contexts/DataContext';

export default function Hero() {
  const { announcements = [] } = useData();

  // ✅ SAFE: Always check for array existence
  const newsItems = (announcements || [])
    .filter(a => a?.pinned && a?.status === 'active')
    .slice(0, 3);

  return (
    <div>
      {newsItems.map((item) => (
        <div key={item.id}>{item.title}</div>
      ))}
    </div>
  );
}
```

### Admin Dashboard (SAFE)

```typescript
import { useData } from '../contexts/DataContext';

export default function AdminDashboard() {
  const { 
    events = [], 
    registrations = [], 
    committeeMembers = [],
    loading,
    error 
  } = useData();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  const pendingRegistrations = (registrations || []).filter(r => r?.status === 'pending');

  return (
    <div>
      <h2>Events: {(events || []).length}</h2>
      <h2>Pending Registrations: {pendingRegistrations.length}</h2>
      <h2>Committee Members: {(committeeMembers || []).length}</h2>
    </div>
  );
}
```

---

## Part 4: Error Handling Checklist

✅ **All CRUD functions return proper values**
✅ **All fetch operations set empty arrays on error**
✅ **Settings always have default fallback**
✅ **No undefined.filter(), undefined.map() possible**
✅ **Loading and error states tracked**
✅ **RLS policies prevent unauthorized access**
✅ **Supabase connection errors logged to console**

---

## Part 5: Testing Checklist

```typescript
// Test in browser console:

// 1. Check context loads
console.log(useData().events) // Should be array, never undefined

// 2. Simulate Supabase down
// Temporarily disconnect internet - should see empty arrays, not crash

// 3. Test CRUD operations
const { addEvent } = useData();
await addEvent({
  title: 'Test Event',
  date: '2026-10-01',
  location: 'Test Location',
  category: 'Blitz'
});

// 4. Test optional chaining
(useData().announcements || []).map(...)
// Should work even if announcements undefined
```

---

## Installation Instructions

1. **Copy SQL schema** from `supabase/schema.sql` into Supabase SQL editor
2. **Replace entire DataContext.tsx** with code above
3. **Update `.env.local`** with your Supabase credentials
4. **Apply safety patterns** to components (optional chaining + fallbacks)
5. **Test in browser** - refresh page, check console for no errors

All files are production-ready and crash-safe! ✅
