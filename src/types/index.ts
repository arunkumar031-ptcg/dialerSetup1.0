export type LeadStatus = 'New' | 'Interested' | 'Attempted' | 'Callback' | 'Not Interested';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  status: LeadStatus;
  lastContacted: string;
  assignedAssociate: string;
  loanAmount?: string;
  source?: string;
  priority?: string;
  createdAt: string;
  notes?: string;
}

export interface Message {
  id: string;
  leadId: string;
  content: string;
  sender: 'va' | 'lead';
  timestamp: string;
}

export interface Call {
  id: string;
  leadId: string;
  leadName: string;
  type: 'Inbound' | 'Outbound';
  timestamp: string;
  duration: string;
  recordingUrl?: string;
}

export interface Associate {
  id: string;
  name: string;
  phone: string;
  status: 'Available' | 'Busy';
}

export interface TwilioSettings {
  accountSid: string;
  authToken: string;
  phoneNumber: string;
}

export interface Activity {
  id: string;
  type: 'call' | 'sms' | 'status_change';
  description: string;
  timestamp: string;
}
