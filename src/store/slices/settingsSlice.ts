import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Associate, TwilioSettings } from '@/types';

interface SettingsState {
  twilioSettings: TwilioSettings;
  associates: Associate[];
}

const mockAssociates: Associate[] = [
  { id: '1', name: 'Mike Wilson', phone: '+1 (555) 111-2222', status: 'Available' },
  { id: '2', name: 'Sarah Thompson', phone: '+1 (555) 222-3333', status: 'Available' },
  { id: '3', name: 'Robert Davis', phone: '+1 (555) 333-4444', status: 'Busy' },
  { id: '4', name: 'Lisa Garcia', phone: '+1 (555) 444-5555', status: 'Available' },
  { id: '5', name: 'James Taylor', phone: '+1 (555) 555-6666', status: 'Busy' },
];

const initialState: SettingsState = {
  twilioSettings: {
    accountSid: 'AC1234567890abcdef1234567890abcd',
    authToken: '••••••••••••',
    phoneNumber: '+15550001234',
  },
  associates: mockAssociates,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    updateTwilioSettings: (state, action: PayloadAction<TwilioSettings>) => {
      state.twilioSettings = action.payload;
    },
    addAssociate: (state, action: PayloadAction<Associate>) => {
      state.associates.push(action.payload);
    },
    removeAssociate: (state, action: PayloadAction<string>) => {
      state.associates = state.associates.filter(a => a.id !== action.payload);
    },
    updateAssociateStatus: (state, action: PayloadAction<{ id: string; status: 'Available' | 'Busy' }>) => {
      const associate = state.associates.find(a => a.id === action.payload.id);
      if (associate) {
        associate.status = action.payload.status;
      }
    },
  },
});

export const {
  updateTwilioSettings,
  addAssociate,
  removeAssociate,
  updateAssociateStatus,
} = settingsSlice.actions;

export default settingsSlice.reducer;
