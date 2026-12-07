import React, { useState } from 'react';
import { useData, EventItem } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';

export default function EventsPage() {
  const { events, loading, addEvent, updateEvent, deleteEvent } = useData();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    date: '',
    time: '',
    location: '',
    prize_pool: '',
    entry_fee: '',
    tournament_link: '',
    description: '',
    status: 'upcoming'
  });

  const resetForm = () => {
    setFormData({
      title: '',
      date: '',
      time: '',
      location: '',
      prize_pool: '',
      entry_fee: '',
      tournament_link: '',
      description: '',
      status: 'upcoming'
    });
    setEditingId(null);
  };

  const handleOpenEdit = (event: EventItem) => {
    setEditingId(event.id);
    setFormData({
      title: event.title,
      date: event.date,
      time: event.time || '',
      location: event.location || '',
      prize_pool: event.prize_pool || '',
      entry_fee: event.entry_fee || '',
      tournament_link: event.tournament_link || '',
      description: event.description || '',
      status: event.status || 'upcoming'
    });
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await updateEvent(editingId, formData);
    } else {
      await addEvent(formData);
    }
    setIsOpen(false);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      await deleteEvent(id);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Manage Events & Tournaments</h1>
        <Dialog open={isOpen} onOpenChange={(open: boolean) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button>+ Add New Event</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md bg-white text-black p-6 rounded-lg">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Event' : 'Create New Event'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-3 mt-4">
              <div>
                <label className="text-sm font-medium">Event Title</label>
                <Input required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-sm font-medium">Date</label>
                  <Input type="date" required value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-medium">Time</label>
                  <Input value={formData.time} onChange={e => setFormData({ ...formData, time: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Location</label>
                <Input value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-sm font-medium">Prize Pool</label>
                  <Input value={formData.prize_pool} onChange={e => setFormData({ ...formData, prize_pool: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-medium">Entry Fee</label>
                  <Input value={formData.entry_fee} onChange={e => setFormData({ ...formData, entry_fee: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Join the Tournament</label>
                <Input type="url" value={formData.tournament_link} onChange={e => setFormData({ ...formData, tournament_link: e.target.value })} placeholder="Paste tournament join link (https://...)" />
              </div>
              <Button type="submit" className="w-full mt-4">{editingId ? 'Save Changes' : 'Create Event'}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading && events.length === 0 ? (
        <p>Loading events...</p>
      ) : (
        <div className="grid gap-4">
          {events.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No events found. Click "+ Add New Event" to create one!</p>
          ) : (
            events.map((event) => (
              <div key={event.id} className="p-4 border rounded-lg bg-card flex justify-between items-center shadow-sm">
                <div>
                  <h3 className="font-semibold text-lg">{event.title}</h3>
                  <p className="text-sm text-muted-foreground">{event.date} • {event.location || 'Online'}</p>
                  {event.prize_pool && <p className="text-xs text-green-600 font-medium mt-1">Prize: {event.prize_pool}</p>}
                  {event.tournament_link && <a href={event.tournament_link} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 underline mt-1 inline-block">Open tournament link</a>}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleOpenEdit(event)}>Edit</Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(event.id)}>Delete</Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
