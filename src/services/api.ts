import axios from 'axios';

// Base API configuration
const api = axios.create({
  baseURL: 'https://call.piazza360.ai/bsm-agent',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  logout: () => api.post('/auth/logout'),
};

// Leads API
export const leadsAPI = {
  getAll: () => api.get('/leads'),
  
  getById: (id: string) => api.get(`/leads/${id}`),
  
  create: (data: any) => api.post('/leads', data),
  
  update: (id: string, data: any) => api.put(`/leads/${id}`, data),
  
  updateStatus: (id: string, status: string) =>
    api.patch(`/leads/${id}/status`, { status }),
  
  updateNotes: (id: string, notes: string) =>
    api.patch(`/leads/${id}/notes`, { notes }),
};

// Messages API
export const messagesAPI = {
  getByLeadId: (leadId: string) => api.get(`/messages/${leadId}`),
  
  send: (leadId: string, content: string) =>
    api.post('/messages', { leadId, content }),
};

// Calls API
// export const callsAPI = {
//   getByLeadId: (leadId: string) => api.get(`/calls/${leadId}`),
  
//   startCall: (leadId: string, leadPhone: string) =>
//     api.post('/start-call', { leadId, leadPhone }),
  
//   addMember: (callSid: string, associateId: string) =>
//     api.post('/add-member', { callSid, associateId }),
  
//   dropVA: (callSid: string) =>
//     api.post('/calls/drop-va', { callSid }),
  
//   endCall: (callSid: string) =>
//     api.post('/calls/end', { callSid }),
  
//   toggleRecording: (callSid: string, recording: boolean) =>
//     api.post('/calls/toggle-recording', { callSid, recording }),
  
//   toggleMute: (callSid: string, muted: boolean) =>
//     api.post('/calls/toggle-mute', { callSid, muted }),
// };

export const callsAPI = {
  // get call history for a lead
  getByLeadId: (leadId: string) => api.get(`/calls/${leadId}`),

  /**
   * startCall
   * Backend expects form/body param: agent_number
   * Response (example) contains: { agent_number, call_sid, conference_name, ... }
   */
  startCall: (agentNumber: string) => {
    const body = new URLSearchParams();
    body.append('agent_number', agentNumber);
    return api.post('/start-call', body.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
  },

  /**
   * addMember
   * Backend expects member_number, member_role, conference_name
   * We send them in the body so callers don't have to compose query strings.
   */
  addMember: (memberNumber: string, memberRole: string, conferenceName: string) => {
    const body = new URLSearchParams();
    body.append('member_number', memberNumber);
    body.append('member_role', memberRole);
    body.append('conference_name', conferenceName);
    return api.post('/add-member', body.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
  },

  /**
   * dropVA
   * Backend expects callSid (or conference identifier). Keep using callSid param.
   */
  dropVA: (callSid: string) =>
    api.post('/calls/drop-va', { callSid }),

  /**
   * endCall
   */
  endCall: (callSid: string) =>
    api.post('/calls/end', { callSid }),

  /**
   * toggleRecording
   */
  toggleRecording: (callSid: string, recording: boolean) =>
    api.post('/calls/toggle-recording', { callSid, recording }),

  /**
   * toggleMute
   */
  toggleMute: (callSid: string, muted: boolean) =>
    api.post('/calls/toggle-mute', { callSid, muted }),
};

// Associates API
export const associatesAPI = {
  getAvailable: () => api.get('/associates/available'),
  
  getAll: () => api.get('/associates'),
};

export default api;
