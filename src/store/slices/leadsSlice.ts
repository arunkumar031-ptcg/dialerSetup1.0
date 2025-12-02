import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Lead, LeadStatus } from '@/types';

interface LeadsState {
  leads: Lead[];
  selectedLead: Lead | null;
  searchQuery: string;
  statusFilter: LeadStatus | 'All';
}

const mockLeads: Lead[] = [
  {
    id: '1',
    name: 'Abhishek',
    phone: '+916361657514',
    email: 'john.anderson@email.com',
    status: 'Interested',
    lastContacted: 'Today, 2:30 PM',
    assignedAssociate: 'Mike Wilson',
    loanAmount: '$350,000',
    source: 'Website Form',
    priority: 'High',
    createdAt: 'Jan 15, 2025',
    notes: 'Interested in refinancing. Follow up next week.',
  },
  {
    id: '2',
    name: 'Test',
    phone: '+12018579010',
    email: 'emily.rodriguez@email.com',
    status: 'New',
    lastContacted: 'Today, 10:15 AM',
    assignedAssociate: 'Sarah Thompson',
    loanAmount: '$420,000',
    source: 'Website Form',
    priority: 'High',
    createdAt: 'Jan 15, 2025',
    notes: 'Previous discussion about refinancing options. Follow up next week.',
  },
  {
    id: '3',
    name: 'Anirudh',
    phone: '+918919236492',
    email: 'michael.chen@email.com',
    status: 'Callback',
    lastContacted: 'Yesterday, 4:45 PM',
    assignedAssociate: 'Mike Wilson',
    loanAmount: '$280,000',
    source: 'Referral',
    priority: 'Medium',
    createdAt: 'Jan 14, 2025',
  },
  {
    id: '4',
    name: 'Bala',
    phone: '+1 (219) 307-5439',
    email: 'sarah.williams@email.com',
    status: 'Attempted',
    lastContacted: '2 days ago',
    assignedAssociate: 'Robert Davis',
    loanAmount: '$195,000',
    source: 'Cold Call',
    priority: 'Low',
    createdAt: 'Jan 13, 2025',
  },
  {
    id: '5',
    name: 'David Martinez',
    phone: '+1 (555) 567-8901',
    email: 'david.martinez@email.com',
    status: 'Not Interested',
    lastContacted: '3 days ago',
    assignedAssociate: 'Sarah Thompson',
    loanAmount: '$510,000',
    source: 'Website Form',
    priority: 'Low',
    createdAt: 'Jan 12, 2025',
  },
  {
    id: '6',
    name: 'Jennifer Brown',
    phone: '+1 (555) 678-9012',
    email: 'jennifer.brown@email.com',
    status: 'Interested',
    lastContacted: '1 week ago',
    assignedAssociate: 'Mike Wilson',
    loanAmount: '$385,000',
    source: 'Referral',
    priority: 'High',
    createdAt: 'Jan 8, 2025',
  },
];

const initialState: LeadsState = {
  leads: mockLeads,
  selectedLead: null,
  searchQuery: '',
  statusFilter: 'All',
};

const leadsSlice = createSlice({
  name: 'leads',
  initialState,
  reducers: {
    setSelectedLead: (state, action: PayloadAction<Lead | null>) => {
      state.selectedLead = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setStatusFilter: (state, action: PayloadAction<LeadStatus | 'All'>) => {
      state.statusFilter = action.payload;
    },
    updateLeadStatus: (state, action: PayloadAction<{ leadId: string; status: LeadStatus }>) => {
      const lead = state.leads.find(l => l.id === action.payload.leadId);
      if (lead) {
        lead.status = action.payload.status;
      }
      if (state.selectedLead?.id === action.payload.leadId) {
        state.selectedLead.status = action.payload.status;
      }
    },
    updateLeadNotes: (state, action: PayloadAction<{ leadId: string; notes: string }>) => {
      const lead = state.leads.find(l => l.id === action.payload.leadId);
      if (lead) {
        lead.notes = action.payload.notes;
      }
      if (state.selectedLead?.id === action.payload.leadId) {
        state.selectedLead.notes = action.payload.notes;
      }
    },
    addLead: (state, action: PayloadAction<Lead>) => {
      state.leads.unshift(action.payload);
    },
  },
});

export const {
  setSelectedLead,
  setSearchQuery,
  setStatusFilter,
  updateLeadStatus,
  updateLeadNotes,
  addLead,
} = leadsSlice.actions;

export default leadsSlice.reducer;
