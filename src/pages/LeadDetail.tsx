import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, MessageSquare, ThumbsUp, ThumbsDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setSelectedLead, updateLeadStatus, updateLeadNotes } from '@/store/slices/leadsSlice';
import { sendMessage } from '@/store/slices/messagesSlice';
// import { startCall } from '@/store/slices/callsSlice';
import { StatusBadge } from '@/components/StatusBadge';
import { Badge } from '@/components/ui/badge';

export default function LeadDetail() {
  const [activeTab, setActiveTab] = useState('overview');
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const leads = useAppSelector(state => state.leads.leads);
  const lead = leads.find(l => l.id === id);
  const currentIndex = leads.findIndex(l => l.id === id);
  const messages = useAppSelector(state => state.messages.messages.filter(m => m.leadId === id));
  const calls = useAppSelector(state => state.calls.calls.filter(c => c.leadId === id));
  
  const [notes, setNotes] = useState(lead?.notes || '');
  const [messageInput, setMessageInput] = useState('');

  useEffect(() => {
    if (lead) {
      dispatch(setSelectedLead(lead));
      setNotes(lead.notes || '');
    }
  }, [lead, dispatch]);

  if (!lead) {
    return (
      <div className="flex h-full items-center justify-center">
        <p>Lead not found</p>
      </div>
    );
  }

  const handleSaveNotes = () => {
    dispatch(updateLeadNotes({ leadId: lead.id, notes }));
  };

  const handleSendMessage = () => {
    if (messageInput.trim()) {
      dispatch(sendMessage({ leadId: lead.id, content: messageInput }));
      setMessageInput('');
    }
  };

  // const handleCallLead = () => {
  //   dispatch(startCall({ leadId: lead.id, leadName: lead.name, leadPhone: lead.phone }));
  // };

  const handleSendSMS = () => {
    setActiveTab('messages');
  };

  const handlePreviousLead = () => {
    if (currentIndex > 0) {
      const prevLead = leads[currentIndex - 1];
      dispatch(setSelectedLead(prevLead));
      navigate(`/leads/${prevLead.id}`);
    }
  };

  const handleNextLead = () => {
    if (currentIndex < leads.length - 1) {
      const nextLead = leads[currentIndex + 1];
      dispatch(setSelectedLead(nextLead));
      navigate(`/leads/${nextLead.id}`);
    }
  };

  const activities = [
    { type: 'call', description: `Called by VA - ${lead.assignedAssociate}`, timestamp: '2 hours ago', color: 'text-primary' },
    { type: 'sms', description: 'SMS sent: "Thanks for your interest..."', timestamp: '1 day ago', color: 'text-success' },
    { type: 'status', description: 'Status changed to Interested', timestamp: '2 days ago', color: 'text-[hsl(271,81%,56%)]' },
  ];

  return (
    <>
      <div className="h-full overflow-auto p-6">
        <div className="mb-4 flex items-center justify-between">
          <Button
            variant="ghost"
            className="gap-2"
            onClick={() => navigate('/leads')}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Leads
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="gap-2"
              onClick={handlePreviousLead}
              disabled={currentIndex === 0}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous Lead
            </Button>
            <Button
              variant="outline"
              className="gap-2"
              onClick={handleNextLead}
              disabled={currentIndex === leads.length - 1}
            >
              Next Lead
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[400px,1fr]">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <h2 className="text-2xl font-bold">{lead.name}</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{lead.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{lead.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Loan Amount</p>
                  <p className="font-medium">{lead.loanAmount}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <div className="mt-1">
                    <StatusBadge status={lead.status} />
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Assigned Associate</p>
                  <p className="font-medium">{lead.assignedAssociate}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h3 className="font-semibold">Quick Actions</h3>
              </CardHeader>
              <CardContent className="space-y-2">
                {/* <Button className="w-full justify-start gap-2" onClick={handleCallLead}>
                  <Phone className="h-4 w-4" />
                  Call Lead
                </Button> */}
                <Button variant="outline" className="w-full justify-start gap-2" onClick={handleSendSMS}>
                  <MessageSquare className="h-4 w-4" />
                  Send SMS
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => dispatch(updateLeadStatus({ leadId: lead.id, status: 'Interested' }))}
                >
                  <ThumbsUp className="h-4 w-4" />
                  Mark Interested
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => dispatch(updateLeadStatus({ leadId: lead.id, status: 'Not Interested' }))}
                >
                  <ThumbsDown className="h-4 w-4" />
                  Mark Not Interested
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
              <div className="border-b border-border px-6 pt-6">
                <TabsList className="w-full justify-start">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="messages">Messages</TabsTrigger>
                  <TabsTrigger value="calls">Calls</TabsTrigger>
                  <TabsTrigger value="history">History</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="overview" className="p-6">
                <div className="space-y-6">
                  <div>
                    <h3 className="mb-2 font-semibold">Lead Details</h3>
                    <div className="grid gap-4 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Created:</span>
                        <span className="font-medium">{lead.createdAt}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Source:</span>
                        <span className="font-medium">{lead.source}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Priority:</span>
                        <span className="font-medium">{lead.priority}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 font-semibold">Notes</h3>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add notes about this lead..."
                      className="min-h-[100px]"
                    />
                    <Button className="mt-2" onClick={handleSaveNotes}>
                      Save Notes
                    </Button>
                  </div>

                  <div>
                    <h3 className="mb-4 font-semibold">Recent Activity</h3>
                    <div className="space-y-4">
                      {activities.map((activity, index) => (
                        <div key={index} className="flex items-start gap-3 border-b border-border pb-4 last:border-0">
                          <div className={`mt-1 h-2 w-2 rounded-full ${activity.color}`} />
                          <div className="flex-1">
                            <p className="text-sm">{activity.description}</p>
                            <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="messages" className="p-6">
                <div className="flex h-[500px] flex-col">
                  <div className="flex-1 space-y-4 overflow-auto">
                    {messages.map((message) => (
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
                  <div className="mt-4 flex gap-2">
                    <Input
                      placeholder="Type message..."
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    />
                    <Button onClick={handleSendMessage}>Send</Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="calls" className="p-6">
                <div className="space-y-4">
                  {calls.map((call) => (
                    <div key={call.id} className="flex items-center justify-between border-b border-border pb-4">
                      <div className="flex items-center gap-4">
                        <div className={`rounded-full p-2 ${call.type === 'Outbound' ? 'bg-primary/10' : 'bg-success/10'}`}>
                          <Phone className={`h-4 w-4 ${call.type === 'Outbound' ? 'text-primary' : 'text-success'}`} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{call.leadName}</p>
                            <Badge variant="outline" className="text-xs">
                              {call.type}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {call.timestamp} · Duration: {call.duration}
                          </p>
                        </div>
                      </div>
                      {call.recordingUrl && (
                        <Button variant="outline" size="sm">
                          Play Recording
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="history" className="p-6">
                <div className="space-y-4">
                  {activities.map((activity, index) => (
                    <div key={index} className="flex items-start gap-3 border-b border-border pb-4 last:border-0">
                      <div className={`mt-1 h-2 w-2 rounded-full ${activity.color}`} />
                      <div className="flex-1">
                        <p className="text-sm">{activity.description}</p>
                        <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>
    </>
  );
}
