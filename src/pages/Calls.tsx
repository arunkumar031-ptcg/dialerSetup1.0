import { Phone, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppSelector } from '@/store/hooks';

export default function Calls() {
  const calls = useAppSelector(state => state.calls.calls);

  return (
    <div className="p-6">
      <h1 className="mb-6 text-3xl font-bold">Calls</h1>

      <div className="space-y-4">
        {calls.map((call) => (
          <div
            key={call.id}
            className="flex items-center justify-between rounded-lg border border-border bg-card p-4 transition-shadow hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <div
                className={`rounded-full p-3 ${
                  call.type === 'Outbound' ? 'bg-primary/10' : 'bg-success/10'
                }`}
              >
                <Phone
                  className={`h-5 w-5 ${
                    call.type === 'Outbound' ? 'text-primary' : 'text-success'
                  }`}
                />
              </div>
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <p className="font-semibold">{call.leadName}</p>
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
              <Button variant="outline" size="sm" className="gap-2">
                <Play className="h-4 w-4" />
                Play Recording
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
