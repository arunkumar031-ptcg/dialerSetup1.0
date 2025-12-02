import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Message } from '@/types';

interface MessagesState {
  messages: Message[];
  selectedLeadId: string | null;
}

const mockMessages: Message[] = [
  {
    id: '1',
    leadId: '1',
    content: 'Hi Sarah, yes I was hoping to discuss the interest rates.',
    sender: 'lead',
    timestamp: 'Today 2:32 PM',
  },
  {
    id: '2',
    leadId: '1',
    content: 'Great! I can definitely help you with that. Our current rates are very competitive. When would be a good time for a call?',
    sender: 'va',
    timestamp: 'Today 2:33 PM',
  },
  {
    id: '3',
    leadId: '1',
    content: 'Hi John, this is Sarah from ABC Lending. I wanted to follow up on your loan application.',
    sender: 'va',
    timestamp: 'Today 2:30 PM',
  },
  {
    id: '4',
    leadId: '2',
    content: 'Hello Emily, thank you for your interest in our lending services. How can I help you today?',
    sender: 'va',
    timestamp: 'Today 10:15 AM',
  },
  {
    id: '5',
    leadId: '3',
    content: 'Yes, please call me tomorrow morning between 9-11 AM.',
    sender: 'lead',
    timestamp: 'Yesterday 4:50 PM',
  },
];

const initialState: MessagesState = {
  messages: mockMessages,
  selectedLeadId: null,
};

const messagesSlice = createSlice({
  name: 'messages',
  initialState,
  reducers: {
    setSelectedLeadId: (state, action: PayloadAction<string | null>) => {
      state.selectedLeadId = action.payload;
    },
    sendMessage: (state, action: PayloadAction<{ leadId: string; content: string }>) => {
      const newMessage: Message = {
        id: Date.now().toString(),
        leadId: action.payload.leadId,
        content: action.payload.content,
        sender: 'va',
        timestamp: 'Just now',
      };
      state.messages.push(newMessage);
    },
  },
});

export const { setSelectedLeadId, sendMessage } = messagesSlice.actions;

export default messagesSlice.reducer;
