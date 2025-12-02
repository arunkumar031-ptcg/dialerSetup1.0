import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Phone } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setSearchQuery, setStatusFilter, setSelectedLead } from '@/store/slices/leadsSlice';
import { StatusBadge } from '@/components/StatusBadge';
import { LeadStatus } from '@/types';
import { cn } from '@/lib/utils';
import { AddLeadDialog } from '@/components/AddLeadDialog';
import { DialerDialog } from '@/components/DialerDialog';
import { StartCallDialog } from '@/components/StartCallDialog';
import { addLeadLocally, addMemberThunk } from '@/store/slices/callsSlice';
import { useToast } from '@/hooks/use-toast';

export default function Leads() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { leads, searchQuery, statusFilter } = useAppSelector(state => state.leads);
  const isSessionActive = useAppSelector(state => state.calls.isSessionActive);
  const currentConferenceName = useAppSelector(state => state.calls.currentConferenceName);
  const callsLoading = useAppSelector(state => state.calls.loading);

  const { toast } = useToast();

  const [addLeadOpen, setAddLeadOpen] = useState(false);
  const [dialerOpen, setDialerOpen] = useState(false);
  const [startDialogOpen, setStartDialogOpen] = useState(false);

  const statusFilters: (LeadStatus | 'All')[] = ['All', 'New', 'Attempted', 'Interested', 'Not Interested', 'Callback'];

  const filteredLeads = leads.filter(lead => {
    const matchesSearch =
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.phone.includes(searchQuery) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'All' || lead.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleLeadClick = (lead: typeof leads[0]) => {
    dispatch(setSelectedLead(lead));
    navigate(`/leads/${lead.id}`);
  };

  const handleRowCallClick = async (e: React.MouseEvent, lead: typeof leads[0]) => {
    e.stopPropagation();
    if (!isSessionActive) return;

    // Optimistically create activeCall in UI
    dispatch(addLeadLocally({ leadId: lead.id, leadName: lead.name, leadPhone: lead.phone }));

    if (!currentConferenceName) {
      // This should rarely happen if session is active, but be safe:
      toast({
        title: 'Missing conference',
        description: 'No conference found. Please restart the call session.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const res = await dispatch(
        addMemberThunk({
          memberNumber: lead.phone,
          memberRole: 'lead',
          conferenceName: currentConferenceName,
        })
      );

      if (addMemberThunk.rejected.match(res)) {
        // API failed
        toast({
          title: 'Failed to add lead',
          description: (res.payload as any) || 'Unable to add the lead to the conference.',
          variant: 'destructive',
        });
        return;
      }

      // success
      toast({
        title: 'Lead added',
        description: `${lead.name} has been added to the conference.`,
      });

      // select & navigate (same behavior as earlier)
      dispatch(setSelectedLead(lead));
      navigate(`/leads/${lead.id}`);
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err?.message || 'Unexpected error while adding lead.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="flex h-full flex-col p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Leads</h1>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="gap-2"
            onClick={(e) => { e.stopPropagation(); (isSessionActive ? setDialerOpen(true) : setStartDialogOpen(true)); }}
          >
            <Phone className="h-4 w-4" />
            {isSessionActive ? 'Dialer' : 'Start Call'}
          </Button>
          <Button className="gap-2" onClick={() => setAddLeadOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Lead
          </Button>
        </div>
      </div>

      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, phone, or email..."
            value={searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            className="pl-10"
          />
        </div>
      </div>

      <div className="mb-4 flex gap-2">
        {statusFilters.map((status) => (
          <Button
            key={status}
            variant={statusFilter === status ? 'default' : 'outline'}
            size="sm"
            onClick={() => dispatch(setStatusFilter(status))}
            className={cn(
              statusFilter === status && 'bg-foreground text-background hover:bg-foreground/90'
            )}
          >
            {status}
          </Button>
        ))}
      </div>

      <div className="flex-1 overflow-auto rounded-lg border border-border bg-card">
        <table className="w-full">
          <thead className="border-b border-border bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Name</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Phone</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Email</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Last Contacted</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Assigned Associate</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredLeads.map((lead) => (
              <tr
                key={lead.id}
                onClick={() => handleLeadClick(lead)}
                className="cursor-pointer border-b border-border transition-colors hover:bg-muted/50"
              >
                <td className="px-4 py-3 font-medium truncate max-w-[140px] overflow-hidden text-ellipsis whitespace-nowrap">{lead.name}</td>
                <td className="px-4 py-3 text-muted-foreground truncate max-w-[140px] overflow-hidden text-ellipsis whitespace-nowrap">{lead.phone}</td>
                <td className="px-4 py-3 text-muted-foreground truncate max-w-[140px] overflow-hidden text-ellipsis whitespace-nowrap">{lead.email}</td>
                <td className="px-4 py-3 truncate max-w-[140px] overflow-hidden text-ellipsis whitespace-nowrap">
                  <StatusBadge status={lead.status} />
                </td>
                <td className="px-4 py-3 text-muted-foreground truncate max-w-[140px] overflow-hidden text-ellipsis whitespace-nowrap">{lead.lastContacted}</td>
                <td className="px-4 py-3 text-muted-foreground truncate max-w-[140px] overflow-hidden text-ellipsis whitespace-nowrap">{lead.assignedAssociate}</td>
                <td className="px-4 py-3" onClick={(e) => e.stopPropagation()} title={!isSessionActive ? 'Please start the call to add the lead' : undefined}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); handleRowCallClick(e, lead); }}
                    disabled={!isSessionActive || callsLoading}
                    aria-disabled={!isSessionActive || callsLoading}
                    title={!isSessionActive ? 'Please start the call to add the lead' : undefined}
                  >
                    <Phone className="h-4 w-4" /> Call
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AddLeadDialog open={addLeadOpen} onOpenChange={setAddLeadOpen} />
      <DialerDialog open={dialerOpen} onOpenChange={setDialerOpen} />
      <StartCallDialog open={startDialogOpen} onOpenChange={setStartDialogOpen} />
    </div>
  );
}
