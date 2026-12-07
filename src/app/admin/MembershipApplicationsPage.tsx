import { useEffect } from 'react';
import { Mail, Phone, UserPlus } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

const MEMBERSHIP_MARKER = '[MEMBERSHIP_APPLICATION]\n';

function readApplicationDetails(message: string): { role: string; about: string } {
  try {
    const parsed = JSON.parse(message.slice(MEMBERSHIP_MARKER.length));
    return {
      role: typeof parsed.role === 'string' ? parsed.role : 'Member',
      about: typeof parsed.about === 'string' ? parsed.about : '',
    };
  } catch {
    return { role: 'Member', about: message.slice(MEMBERSHIP_MARKER.length) };
  }
}

export default function MembershipApplicationsPage() {
  const { contactMessages, updateContactMessage, fetchContactMessages } = useData();
  const applications = contactMessages.filter(message => message.message.startsWith(MEMBERSHIP_MARKER));

  useEffect(() => {
    void fetchContactMessages();
  }, [fetchContactMessages]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-2 text-2xl text-white">Volunteer With Us</h2>
        <p className="text-gray-300">Review people who applied through the Join as Member form.</p>
      </div>

      {applications.length === 0 ? (
        <div className="rounded-xl border border-purple-500/30 bg-purple-950/70 p-12 text-center text-purple-100">
          <UserPlus className="mx-auto mb-3 h-10 w-10 text-purple-300" />
          No applications yet.
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map(application => {
            const details = readApplicationDetails(application.message);
            return (
              <article key={application.id} className="rounded-xl border border-purple-500/30 bg-white p-5 shadow-lg">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-xl font-semibold text-slate-900">{application.name}</h3>
                      <Badge className="bg-amber-100 text-amber-900">{details.role}</Badge>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-600">
                      <span className="flex items-center gap-1"><Mail className="h-4 w-4" />{application.email}</span>
                      {application.phone && <span className="flex items-center gap-1"><Phone className="h-4 w-4" />{application.phone}</span>}
                    </div>
                    <p className="mt-4 whitespace-pre-wrap text-slate-800">{details.about}</p>
                    <p className="mt-3 text-xs text-slate-500">{application.created_at ? new Date(application.created_at).toLocaleString() : ''}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className="bg-purple-100 text-purple-800">{application.status || 'new'}</Badge>
                    <Select value={application.status || 'new'} onValueChange={(status: 'new' | 'in_progress' | 'resolved') => updateContactMessage(application.id, { status })}>
                      <SelectTrigger className="w-36 border-purple-300 text-slate-900"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="in_progress">Reviewing</SelectItem>
                        <SelectItem value="resolved">Contacted</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
