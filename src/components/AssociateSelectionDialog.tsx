import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Phone, CheckCircle2 } from 'lucide-react';
import { Associate } from '@/types';

interface AssociateSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectAssociate: (associate: Associate) => void;
}

// Mock associates - replace with API call
const mockAssociates: Associate[] = [
  { id: '1', name: 'Praveen', phone: '+919908199571', status: 'Available' },
  { id: '2', name: 'Test', phone: '+12018579010', status: 'Available' },
  { id: '3', name: 'Srinivas', phone: '+918801909072', status: 'Available' },
  { id: '4', name: 'Arun', phone: '+917549683977', status: 'Available' }
];

export const AssociateSelectionDialog = ({
  open,
  onOpenChange,
  onSelectAssociate,
}: AssociateSelectionDialogProps) => {
  const [associates, setAssociates] = useState<Associate[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      // TODO: Replace with API call when backend is ready
      // associatesAPI.getAvailable().then(response => setAssociates(response.data));
      setAssociates(mockAssociates);
    }
  }, [open]);

  const handleSelect = (associate: Associate) => {
    setSelectedId(associate.id);
    onSelectAssociate(associate);
    setTimeout(() => {
      setSelectedId(null);
      onOpenChange(false);
    }, 500);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Select Associate</DialogTitle>
        </DialogHeader>

        <div className="space-y-3 py-4">
          {associates.map((associate) => (
            <div
              key={associate.id}
              className={`flex items-center justify-between rounded-lg border p-4 transition-colors ${
                associate.status === 'Available'
                  ? 'cursor-pointer hover:bg-muted'
                  : 'cursor-not-allowed opacity-60'
              } ${selectedId === associate.id ? 'border-primary bg-primary/5' : 'border-border'}`}
              onClick={() => associate.status === 'Available' && handleSelect(associate)}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Phone className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{associate.name}</p>
                  <p className="text-sm text-muted-foreground">{associate.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                    associate.status === 'Available'
                      ? 'bg-success/10 text-success'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${
                    associate.status === 'Available' ? 'bg-success' : 'bg-muted-foreground'
                  }`} />
                  {associate.status}
                </span>
                {selectedId === associate.id && (
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                )}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};
