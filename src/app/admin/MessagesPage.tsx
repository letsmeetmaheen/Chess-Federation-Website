import { useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Mail, Phone, MessageSquare } from 'lucide-react';

export default function MessagesPage() {
  const { contactMessages, fetchContactMessages, updateContactMessage } = useData();
  const messages = contactMessages.filter(message => !message.message.startsWith('[MEMBERSHIP_APPLICATION]\n'));

  useEffect(() => {
    void fetchContactMessages();
  }, [fetchContactMessages]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl text-white mb-2">Contact Messages</h2>
        <p className="text-gray-300">Review complaints, questions, and messages from website visitors.</p>
      </div>
      <div className="space-y-4">
        {messages.length === 0 ? (
          <div className="rounded-xl border border-purple-500/30 bg-purple-950/70 p-12 text-center text-purple-100">
            <MessageSquare className="mx-auto mb-3 h-10 w-10 text-purple-300" />
            No messages yet.
          </div>
        ) : messages.map(message => (
          <article key={message.id} className="rounded-xl border border-purple-500/30 bg-white p-5 shadow-lg">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-semibold text-slate-900">{message.name}</h3>
                <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-600">
                  <span className="flex items-center gap-1"><Mail className="h-4 w-4" />{message.email}</span>
                  {message.phone && <span className="flex items-center gap-1"><Phone className="h-4 w-4" />{message.phone}</span>}
                </div>
                <p className="mt-4 whitespace-pre-wrap text-slate-800">{message.message}</p>
                <p className="mt-3 text-xs text-slate-500">{message.created_at ? new Date(message.created_at).toLocaleString() : ''}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge className="bg-purple-100 text-purple-800">{message.status || 'new'}</Badge>
                <Select value={message.status || 'new'} onValueChange={(status: 'new' | 'in_progress' | 'resolved') => updateContactMessage(message.id, { status })}>
                  <SelectTrigger className="w-36 border-purple-300 text-slate-900"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="new">New</SelectItem><SelectItem value="in_progress">In progress</SelectItem><SelectItem value="resolved">Resolved</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
