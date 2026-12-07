import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle, XCircle, Trash2, Search, Filter, Clock, Mail, Phone, ExternalLink, Save, RefreshCw, Link2 } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { toast } from 'sonner';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

export default function RegistrationsPage() {
  const { registrations, tournaments: eventList, fetchRegistrations, approveRegistration, rejectRegistration, deleteRegistration, updateEvent, error } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTournament, setFilterTournament] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [joinLinks, setJoinLinks] = useState<Record<string, string>>({});
  const [savingJoinLinkId, setSavingJoinLinkId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    void fetchRegistrations();
  }, [fetchRegistrations]);

  const safeRegistrations = Array.isArray(registrations) ? registrations : [];
  const safeEvents = Array.isArray(eventList) ? eventList : [];
  const tournaments = Array.from(new Set(safeRegistrations.map(r => r.tournamentTitle || r.event_name || 'General Event').filter(Boolean)));

  const filteredRegistrations = safeRegistrations.filter(reg => {
    const regName = (reg.playerName ?? reg.player_name ?? '').toString().toLowerCase();
    const regEmail = (reg.email ?? '').toString().toLowerCase();
    const regPhone = (reg.phone ?? '').toString();
    const regTournament = (reg.tournamentTitle ?? reg.event_name ?? 'General Event').toString();
    const status = reg.status ?? 'pending';

    const matchesSearch =
      regName.includes(searchTerm.toLowerCase()) ||
      regEmail.includes(searchTerm.toLowerCase()) ||
      regPhone.includes(searchTerm);

    const matchesTournament = filterTournament === 'all' || regTournament === filterTournament;
    const matchesStatus = filterStatus === 'all' || status === filterStatus;

    return matchesSearch && matchesTournament && matchesStatus;
  });

  const handleApprove = async (id: string) => {
    const approved = await approveRegistration(id);
    if (approved) toast.success('Registration approved successfully');
    else toast.error('Registration could not be approved. Please refresh and try again.');
  };

  const handleReject = async (id: string) => {
    const rejected = await rejectRegistration(id);
    if (rejected) toast.success('Registration rejected');
    else toast.error('Registration could not be rejected. Please refresh and try again.');
  };

  const handleDelete = (id: string) => {
    deleteRegistration(id);
    toast.success('Registration deleted');
    setDeletingId(null);
  };

  const refreshRegistrationList = async () => {
    setIsRefreshing(true);
    try {
      const refreshed = await fetchRegistrations();
      if (refreshed) toast.success('Registration list refreshed');
      else toast.error('Could not load registrations from Supabase. See the message above the list.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'approved': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'rejected': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'blitz': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'rapid': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'classical': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const pendingCount = safeRegistrations.filter(r => (r.status ?? 'pending') === 'pending').length;
  const approvedCount = safeRegistrations.filter(r => r.status === 'approved').length;
  const rejectedCount = safeRegistrations.filter(r => r.status === 'rejected').length;

  const saveJoinLink = async (eventId: string) => {
    const tournamentLink = (joinLinks[eventId] ?? safeEvents.find(event => event.id === eventId)?.tournament_link ?? '').trim();
    if (tournamentLink && !/^https?:\/\//i.test(tournamentLink)) {
      toast.error('Enter a complete link starting with https://');
      return;
    }

    setSavingJoinLinkId(eventId);
    try {
      const saved = await updateEvent(eventId, { tournament_link: tournamentLink });
      if (saved) toast.success('Tournament join link saved');
      else toast.error('Could not save the link. Check the events table migration and try again.');
    } finally {
      setSavingJoinLinkId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Guide */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-royal rounded-lg p-5 border border-green-500/30 royal-glow"
      >
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-white mb-2">Tournament Registration Management</h3>
            <p className="text-gray-300 text-sm mb-3">
              Review player registrations and take action. View all registrations in the table below.
            </p>
            <div className="grid md:grid-cols-3 gap-3 text-sm">
              <div className="flex items-center gap-2 text-green-400">
                <CheckCircle className="w-4 h-4" />
                <span>Click <strong>Approve</strong> to accept players</span>
              </div>
              <div className="flex items-center gap-2 text-red-400">
                <XCircle className="w-4 h-4" />
                <span>Click <strong>Reject</strong> to decline players</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Trash2 className="w-4 h-4" />
                <span>Click <strong>Delete</strong> to remove permanently</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-white mb-2">Tournament Registrations</h2>
          <p className="text-gray-400">Review and manage player registrations</p>
        </div>
        <Button type="button" onClick={() => void refreshRegistrationList()} disabled={isRefreshing} variant="outline" className="border-purple-400/40 text-purple-200">
          <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          {isRefreshing ? 'Refreshing...' : 'Refresh list'}
        </Button>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-500/40 bg-red-950/40 p-4 text-sm text-red-200">
          Registration data could not be loaded: {error}. Check the Supabase registrations migration and admin login, then refresh this list.
        </div>
      )}

      <Card className="glass-royal border-purple-500/30">
        <CardContent className="p-5 space-y-4">
          <div>
            <h3 className="text-lg text-white">Join the Tournament</h3>
            <p className="text-sm text-gray-400">Paste the event’s external tournament link here. Approved players will see the Join button on the public event card.</p>
          </div>
          {safeEvents.length === 0 ? (
            <p className="text-sm text-gray-400">No events found. Create an event first.</p>
          ) : safeEvents.map(event => (
            <div key={event.id} className="grid gap-3 rounded-lg border border-purple-500/20 p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
              <div className="space-y-2">
                <label htmlFor={`join-link-${event.id}`} className="text-sm font-medium text-gray-200">{event.title}</label>
                <Input
                  id={`join-link-${event.id}`}
                  type="url"
                  value={joinLinks[event.id] ?? event.tournament_link ?? ''}
                  onChange={e => setJoinLinks(previous => ({ ...previous, [event.id]: e.target.value }))}
                  placeholder="https://tournament-site.com/..."
                  className="bg-white text-slate-900 placeholder:text-slate-500"
                />
                <p className="flex items-center gap-1 text-xs text-gray-400">
                  <Link2 className="h-3 w-3" />
                  {event.tournament_link ? 'Join link is set; it unlocks after admin approval.' : 'No join link set yet. Add the official tournament URL so approved players can join.'}
                </p>
                {event.tournament_link && (
                  <a href={event.tournament_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-purple-300 underline">
                    View current tournament link <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <Button type="button" disabled={savingJoinLinkId === event.id} onClick={() => void saveJoinLink(event.id)} className="bg-purple-600 hover:bg-purple-700">
                <Save className="mr-2 h-4 w-4" />{savingJoinLinkId === event.id ? 'Saving...' : 'Save Link'}
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass-royal border-amber-500/30 royal-glow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Pending Review</p>
                <h3 className="text-3xl text-white">{pendingCount}</h3>
              </div>
              <Clock className="w-10 h-10 text-amber-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="glass-royal border-green-500/30 royal-glow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Approved</p>
                <h3 className="text-3xl text-white">{approvedCount}</h3>
              </div>
              <CheckCircle className="w-10 h-10 text-green-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="glass-royal border-red-500/30 royal-glow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Rejected</p>
                <h3 className="text-3xl text-white">{rejectedCount}</h3>
              </div>
              <XCircle className="w-10 h-10 text-red-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="glass-royal border-purple-500/30">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, email, or phone..."
                className="pl-10 bg-white border-purple-500/30 text-slate-900 placeholder:text-slate-500"
              />
            </div>
            <Select value={filterTournament} onValueChange={setFilterTournament}>
              <SelectTrigger className="bg-white/5 border-purple-500/30 text-white">
                <SelectValue placeholder="Filter by tournament" />
              </SelectTrigger>
              <SelectContent className="glass-royal border-purple-500/30">
                <SelectItem value="all">All Tournaments</SelectItem>
                {tournaments.map((tournament) => (
                  <SelectItem key={tournament} value={tournament}>
                    {tournament}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
              <SelectTrigger className="bg-white/5 border-purple-500/30 text-white">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent className="glass-royal border-purple-500/30">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabs for different views */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="glass-purple border border-purple-500/30">
          <TabsTrigger value="all" className="data-[state=active]:bg-purple-600">
            All ({safeRegistrations.length})
          </TabsTrigger>
          <TabsTrigger value="pending" className="data-[state=active]:bg-amber-600">
            Pending ({pendingCount})
          </TabsTrigger>
          <TabsTrigger value="approved" className="data-[state=active]:bg-green-600">
            Approved ({approvedCount})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <RegistrationsTable
            registrations={filteredRegistrations}
            totalRegistrations={safeRegistrations.length}
            hasActiveFilters={Boolean(searchTerm || filterTournament !== 'all' || filterStatus !== 'all')}
            onApprove={handleApprove}
            onReject={handleReject}
            onDelete={setDeletingId}
            getStatusColor={getStatusColor}
            getCategoryColor={getCategoryColor}
          />
        </TabsContent>

        <TabsContent value="pending">
          <RegistrationsTable
            registrations={filteredRegistrations.filter(r => r.status === 'pending')}
            totalRegistrations={safeRegistrations.length}
            hasActiveFilters={Boolean(searchTerm || filterTournament !== 'all' || filterStatus !== 'all')}
            onApprove={handleApprove}
            onReject={handleReject}
            onDelete={setDeletingId}
            getStatusColor={getStatusColor}
            getCategoryColor={getCategoryColor}
          />
        </TabsContent>

        <TabsContent value="approved">
          <RegistrationsTable
            registrations={filteredRegistrations.filter(r => r.status === 'approved')}
            totalRegistrations={safeRegistrations.length}
            hasActiveFilters={Boolean(searchTerm || filterTournament !== 'all' || filterStatus !== 'all')}
            onApprove={handleApprove}
            onReject={handleReject}
            onDelete={setDeletingId}
            getStatusColor={getStatusColor}
            getCategoryColor={getCategoryColor}
          />
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent className="glass-royal border-purple-500/30">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Registration?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              This action cannot be undone. This will permanently delete this registration.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="glass-purple border-purple-500/30 text-gray-300">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingId && handleDelete(deletingId)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

interface RegistrationsTableProps {
  registrations: any[];
  totalRegistrations: number;
  hasActiveFilters: boolean;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onDelete: (id: string) => void;
  getStatusColor: (status: string) => string;
  getCategoryColor: (category: string) => string;
}

function RegistrationsTable({
  registrations,
  totalRegistrations,
  hasActiveFilters,
  onApprove,
  onReject,
  onDelete,
  getStatusColor,
  getCategoryColor,
}: RegistrationsTableProps) {
  return (
    <Card className="glass-royal border-purple-500/30 royal-glow overflow-hidden">
      <CardContent className="p-0">
        {registrations.length === 0 ? (
          <div className="p-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-500/20 rounded-full mb-4">
              <CheckCircle className="w-8 h-8 text-purple-400" />
            </div>
            <h3 className="text-white mb-2">No Registrations Found</h3>
            <p className="text-gray-400">
              {hasActiveFilters && totalRegistrations > 0
                ? 'Try adjusting your filters or search terms'
                : 'No players have registered yet. Registrations will appear here when players sign up from the website.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-purple-500/30 hover:bg-purple-500/5">
                  <TableHead className="text-gray-300">Player Name</TableHead>
                  <TableHead className="text-gray-300">Contact</TableHead>
                  <TableHead className="text-gray-300">Tournament</TableHead>
                  <TableHead className="text-gray-300">Category</TableHead>
                  <TableHead className="text-gray-300">Rating</TableHead>
                  <TableHead className="text-gray-300">Status</TableHead>
                  <TableHead className="text-gray-300">Date</TableHead>
                  <TableHead className="text-gray-300">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registrations.map((reg, index) => (
                  <motion.tr
                    key={reg.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-purple-500/20 hover:bg-purple-500/10 gel-transition"
                  >
                    <TableCell className="text-white">{reg.playerName ?? reg.player_name ?? 'Unknown Player'}</TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-gray-400 text-sm">
                          <Mail className="w-3 h-3" />
                          <span>{reg.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-400 text-sm">
                          <Phone className="w-3 h-3" />
                          <span>{reg.mobile_number || reg.phone || 'No mobile number'}</span>
                        </div>
                        <div className="text-xs text-slate-600">FIDE: {reg.fide_id || 'Not provided'}{reg.date_of_birth ? ` | DOB: ${reg.date_of_birth}` : ''}</div>
                        <div className="text-xs text-amber-300">bKash Txn: {reg.bkash_transaction_id || 'Not provided'}</div>
                        <div className="max-w-xs truncate text-xs text-slate-600">{reg.address || 'No address provided'}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-400 max-w-xs truncate">
                      {(reg.tournamentTitle ?? reg.event_name ?? 'General Event')}
                    </TableCell>
                    <TableCell>
                      <Badge className={getCategoryColor(reg.category)}>
                        {reg.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-purple-400">
                      {reg.rating || 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(reg.status)}>
                        {reg.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-500 text-sm">
                      {new Date(reg.registeredAt ?? reg.created_at ?? Date.now()).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {reg.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => onApprove(reg.id)}
                              className="bg-green-600 hover:bg-green-700 text-white"
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onReject(reg.id)}
                              className="glass-purple border-red-500/30 text-red-400 hover:text-red-300"
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onDelete(reg.id)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
