import { configureStore } from '@reduxjs/toolkit';
import leadsReducer from './slices/leadsSlice';
import messagesReducer from './slices/messagesSlice';
import callsReducer from './slices/callsSlice';
import settingsReducer from './slices/settingsSlice';

export const store = configureStore({
  reducer: {
    leads: leadsReducer,
    messages: messagesReducer,
    calls: callsReducer,
    settings: settingsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
