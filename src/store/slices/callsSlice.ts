import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { callsAPI } from '@/services/api.ts';
import { Call } from '@/types';

/* -----------------------
   Async thunks (API)
   ----------------------- */

/**
 * startCallThunk
 * - Calls backend /start-call with agent number
 * - Expects response containing: { conference_name, call_sid, ... }
 */
export const startCallThunk = createAsyncThunk(
  'calls/startCallThunk',
  async (agentNumber: string, { rejectWithValue }) => {
    try {
      const res = await callsAPI.startCall(agentNumber);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

/**
 * addMemberThunk
 * - Generic member add: memberNumber, memberRole ('lead' | 'associate' | 'agent' etc), conferenceName
 * - Expects backend to return success info about the member addition.
 */
export const addMemberThunk = createAsyncThunk(
  'calls/addMemberThunk',
  async (
    params: { memberNumber: string; memberRole: string; conferenceName: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await callsAPI.addMember(
        params.memberNumber,
        params.memberRole,
        params.conferenceName
      );
      // keep the original args on success so reducers know who was added
      return { apiResponse: res.data, args: params };
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

/* -----------------------
   State types
   ----------------------- */

interface ActiveCall {
  leadId: string;
  leadName: string;
  leadPhone: string;
  duration: number;
  status: 'dialing' | 'connected' | 'connecting-associate' | 'associate-joined';
  isRecording: boolean;
  isMuted: boolean;
  associate?: {
    id: string;
    name: string;
    phone?: string;
  } | null;
}

interface CallsState {
  calls: Call[]; // history
  activeCall: ActiveCall | null;
  isSessionActive: boolean;

  currentConferenceName: string | null;
  currentCallSid: string | null;

  loading: boolean;
  error: string | null;
}

const mockCalls: Call[] = [
  {
    id: '1',
    leadId: '1',
    leadName: 'John Anderson',
    type: 'Outbound',
    timestamp: 'Today, 2:30 PM',
    duration: '12:45',
    recordingUrl: '#',
  },
  {
    id: '2',
    leadId: '2',
    leadName: 'Emily Rodriguez',
    type: 'Outbound',
    timestamp: 'Today, 10:15 AM',
    duration: '5:23',
    recordingUrl: '#',
  },
  {
    id: '3',
    leadId: '3',
    leadName: 'Michael Chen',
    type: 'Inbound',
    timestamp: 'Yesterday, 4:45 PM',
    duration: '8:12',
    recordingUrl: '#',
  },
  {
    id: '4',
    leadId: '4',
    leadName: 'Sarah Williams',
    type: 'Outbound',
    timestamp: '2 days ago, 11:30 AM',
    duration: '3:45',
    recordingUrl: '#',
  },
  {
    id: '5',
    leadId: '1',
    leadName: 'John Anderson',
    type: 'Outbound',
    timestamp: '3 days ago, 3:15 PM',
    duration: '15:20',
    recordingUrl: '#',
  },
  {
    id: '6',
    leadId: '6',
    leadName: 'Jennifer Brown',
    type: 'Outbound',
    timestamp: '1 week ago, 9:45 AM',
    duration: '7:08',
    recordingUrl: '#',
  },
];

const initialState: CallsState = {
  calls: mockCalls,
  activeCall: null,
  isSessionActive: false,
  currentConferenceName: null,
  currentCallSid: null,
  loading: false,
  error: null,
};

/* -----------------------
   Slice
   ----------------------- */

const callsSlice = createSlice({
  name: 'calls',
  initialState,
  reducers: {
    /**
     * startSession: UI only — enables Dialer (no API)
     */
    startSession: (state) => {
      state.isSessionActive = true;
    },

    /**
     * addLeadLocally: creates activeCall object and sets status 'dialing'
     * (use this before calling addMemberThunk for the lead)
     */
    addLeadLocally: (
      state,
      action: PayloadAction<{ leadId: string; leadName: string; leadPhone: string }>
    ) => {
      state.activeCall = {
        leadId: action.payload.leadId,
        leadName: action.payload.leadName,
        leadPhone: action.payload.leadPhone,
        duration: 0,
        status: 'dialing',
        isRecording: false,
        isMuted: false,
        associate: null,
      };
    },

    /**
     * addAssociateLocally: set associate info and status to connecting-associate
     * (use this before calling addMemberThunk for the associate)
     */
    addAssociateLocally: (
      state,
      action: PayloadAction<{ id: string; name: string; phone?: string }>
    ) => {
      if (!state.activeCall) return;
      state.activeCall.associate = {
        id: action.payload.id,
        name: action.payload.name,
        phone: action.payload.phone,
      };
      state.activeCall.status = 'connecting-associate';
    },

    updateCallStatus: (state, action: PayloadAction<ActiveCall['status']>) => {
      if (state.activeCall) {
        state.activeCall.status = action.payload;
      }
    },

    updateCallDuration: (state, action: PayloadAction<number>) => {
      if (state.activeCall) {
        state.activeCall.duration = action.payload;
      }
    },

    toggleRecording: (state) => {
      if (state.activeCall) state.activeCall.isRecording = !state.activeCall.isRecording;
    },

    toggleMute: (state) => {
      if (state.activeCall) state.activeCall.isMuted = !state.activeCall.isMuted;
    },

    /**
     * dropFromCall: UI-only plain reducer (no API call here per your request)
     */
    dropFromCall: (state) => {
      state.activeCall = null;
      state.isSessionActive = false;
      state.currentConferenceName = null;
      state.currentCallSid = null;
    },

    /**
     * endCall: UI-only plain reducer (no API call here per your request)
     * If you later call endCallThunk, you can replace this or keep both.
     */
    endCall: (state) => {
      if (state.activeCall) {
        const newCall: Call = {
          id: Date.now().toString(),
          leadId: state.activeCall.leadId,
          leadName: state.activeCall.leadName,
          type: 'Outbound',
          timestamp: 'Just now',
          duration: `${Math.floor(state.activeCall.duration / 60)}:${(state.activeCall.duration % 60)
            .toString()
            .padStart(2, '0')}`,
          recordingUrl: state.activeCall.isRecording ? '#' : undefined,
        };
        state.calls.unshift(newCall);
      }
      state.activeCall = null;
      state.isSessionActive = false;
      state.currentConferenceName = null;
      state.currentCallSid = null;
    },

    cancelSession: (state) => {
      state.isSessionActive = false;
      state.currentConferenceName = null;
      state.currentCallSid = null;
    },
  },

  extraReducers: (builder) => {
    /* ---------- startCallThunk ---------- */
    builder.addCase(startCallThunk.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(startCallThunk.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;
      // backend expected to return these fields:
      state.currentConferenceName = action.payload.conference_name ?? null;
      state.currentCallSid = action.payload.call_sid ?? null;
      state.isSessionActive = true;
      // keep activeCall null until addLeadLocally is dispatched (so UI flow remains clear)
    });

    builder.addCase(startCallThunk.rejected, (state, action) => {
      state.loading = false;
      state.error = (action.payload as any) || 'Failed to start call';
      // revert optimistic session flags
      state.isSessionActive = false;
      state.currentConferenceName = null;
      state.currentCallSid = null;
    });

    /* ---------- addMemberThunk ---------- */
    builder.addCase(addMemberThunk.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(addMemberThunk.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;

      const { args, apiResponse } = action.payload as {
        args: { memberNumber: string; memberRole: string; conferenceName: string };
        apiResponse: any;
      };

      const role = args.memberRole;

      // if lead was added: mark activeCall as connected
      if (role === 'lead') {
        if (state.activeCall) {
          state.activeCall.status = 'connected';
          // ensure leadPhone is set (safe-guard)
          state.activeCall.leadPhone = args.memberNumber;
        } else {
          // if no activeCall (edge-case), create a minimal activeCall
          state.activeCall = {
            leadId: 'unknown',
            leadName: 'Unknown',
            leadPhone: args.memberNumber,
            duration: 0,
            status: 'connected',
            isRecording: false,
            isMuted: false,
            associate: null,
          };
        }
      }

      // if associate was added: mark associate-joined and keep the number
      if (role === 'associate') {
        if (state.activeCall) {
          state.activeCall.status = 'associate-joined';
          // attach associate phone if we had previously set associate locally
          if (!state.activeCall.associate) {
            state.activeCall.associate = { id: 'unknown', name: 'Associate', phone: args.memberNumber };
          } else {
            state.activeCall.associate.phone = args.memberNumber;
          }
        } else {
          // create minimal activeCall with associate attached (edge-case)
          state.activeCall = {
            leadId: 'unknown',
            leadName: 'Unknown',
            leadPhone: 'unknown',
            duration: 0,
            status: 'associate-joined',
            isRecording: false,
            isMuted: false,
            associate: { id: 'unknown', name: 'Associate', phone: args.memberNumber },
          };
        }
      }

      // Optionally: you can store apiResponse somewhere if useful (not stored here)
    });

    builder.addCase(addMemberThunk.rejected, (state, action) => {
      state.loading = false;
      state.error = (action.payload as any) || 'Failed to add member';
    });
  },
});

/* -----------------------
   Exports
   ----------------------- */

export const {
  startSession,
  addLeadLocally,
  addAssociateLocally,
  updateCallStatus,
  updateCallDuration,
  toggleRecording,
  toggleMute,
  dropFromCall,
  endCall,
  cancelSession,
} = callsSlice.actions;

export default callsSlice.reducer;
