import { useState } from 'react';
import { Search, Send } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { sendMessage, setSelectedLeadId } from '@/store/slices/messagesSlice';
import { StatusBadge } from '@/components/StatusBadge';
import { cn } from '@/lib/utils';

export default function Messages() {
  const dispatch = useAppDispatch();
  const leads = useAppSelector(state => state.leads.leads);
  const messages = useAppSelector(state => state.messages.messages);
  const selectedLeadId = useAppSelector(state => state.messages.selectedLeadId);
  
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const leadsWithMessages = leads.map(lead => {
    const leadMessages = messages.filter(m => m.leadId === lead.id);
    const lastMessage = leadMessages[leadMessages.length - 1];
    return {
      ...lead,
      lastMessage: lastMessage?.content || 'No messages',
      hasMessages: leadMessages.length > 0,
    };
  });

  const filteredLeads = leadsWithMessages.filter(lead =>
    lead.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedLead = leads.find(l => l.id === selectedLeadId);
  const selectedMessages = messages.filter(m => m.leadId === selectedLeadId);

  const handleSendMessage = () => {
    if (messageInput.trim() && selectedLeadId) {
      dispatch(sendMessage({ leadId: selectedLeadId, content: messageInput }));
      setMessageInput('');
    }
  };

  return (
    <div className="flex h-full">
      <div className="w-80 border-r border-border bg-card">
        <div className="border-b border-border p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search leads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="overflow-auto" style={{ height: 'calc(100% - 73px)' }}>
          {filteredLeads.map((lead) => (
            <div
              key={lead.id}
              onClick={() => dispatch(setSelectedLeadId(lead.id))}
              className={cn(
                'cursor-pointer border-b border-border p-4 transition-colors hover:bg-muted/50',
                selectedLeadId === lead.id && 'bg-muted'
              )}
            >
              <div className="mb-1 flex items-center justify-between">
                <p className="font-semibold">{lead.name}</p>
                <span className="text-xs text-muted-foreground">Today</span>
              </div>
              <p className="truncate text-sm text-muted-foreground">{lead.lastMessage}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col">
        {selectedLead ? (
          <>
            <div className="flex items-center justify-between border-b border-border p-4">
              <div>
                <h2 className="text-lg font-semibold">{selectedLead.name}</h2>
                <p className="text-sm text-muted-foreground">{selectedLead.phone}</p>
              </div>
              <StatusBadge status={selectedLead.status} />
            </div>

            <div className="flex-1 space-y-4 overflow-auto p-6">
              {selectedMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === 'va' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] rounded-lg px-4 py-2 ${
                      message.sender === 'va'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className="mt-1 text-xs opacity-70">{message.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-border p-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Type message..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1"
                />
                <Button onClick={handleSendMessage} size="icon">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            Select a lead to view messages
          </div>
        )}
      </div>
    </div>
  );
}
