import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAppSelector } from '@/store/hooks';
import { Users, Phone, MessageSquare, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const leads = useAppSelector(state => state.leads.leads);
  const calls = useAppSelector(state => state.calls.calls);
  const messages = useAppSelector(state => state.messages.messages);

  const stats = [
    {
      title: 'Total Leads',
      value: leads.length,
      icon: Users,
      trend: '+12%',
      action: () => navigate('/leads'),
    },
    {
      title: 'Calls Today',
      value: calls.filter(c => c.timestamp.includes('Today')).length,
      icon: Phone,
      trend: '+8%',
      action: () => navigate('/calls'),
    },
    {
      title: 'Messages',
      value: messages.length,
      icon: MessageSquare,
      trend: '+23%',
      action: () => navigate('/messages'),
    },
    {
      title: 'Interested Leads',
      value: leads.filter(l => l.status === 'Interested').length,
      icon: TrendingUp,
      trend: '+15%',
      action: () => navigate('/leads'),
    },
  ];

  const recentLeads = leads.slice(0, 5);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's an overview of your CRM activity.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card
            key={stat.title}
            className="cursor-pointer transition-all hover:shadow-md"
            onClick={stat.action}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-success">
                {stat.trend} from last week
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="font-medium">{lead.name}</p>
                    <p className="text-sm text-muted-foreground">{lead.phone}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{lead.status}</p>
                    <p className="text-xs text-muted-foreground">{lead.lastContacted}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              className="mt-4 w-full"
              onClick={() => navigate('/leads')}
            >
              View All Leads
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button className="w-full justify-start" onClick={() => navigate('/leads')}>
              <Users className="mr-2 h-4 w-4" />
              View All Leads
            </Button>
            <Button className="w-full justify-start" onClick={() => navigate('/messages')}>
              <MessageSquare className="mr-2 h-4 w-4" />
              Check Messages
            </Button>
            <Button className="w-full justify-start" onClick={() => navigate('/calls')}>
              <Phone className="mr-2 h-4 w-4" />
              Call History
            </Button>
            <Button className="w-full justify-start" onClick={() => navigate('/settings')}>
              <Users className="mr-2 h-4 w-4" />
              Manage Associates
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
