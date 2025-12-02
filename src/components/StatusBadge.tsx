import { LeadStatus } from '@/types';
import { Badge } from './ui/badge';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: LeadStatus;
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  const getStatusStyles = (status: LeadStatus) => {
    switch (status) {
      case 'New':
        return 'bg-info/10 text-info border-info/20';
      case 'Interested':
        return 'bg-success/10 text-success border-success/20';
      case 'Attempted':
        return 'bg-warning/10 text-warning border-warning/20';
      case 'Callback':
        return 'bg-[hsl(271,81%,56%)]/10 text-[hsl(271,81%,56%)] border-[hsl(271,81%,56%)]/20';
      case 'Not Interested':
        return 'bg-destructive/10 text-destructive border-destructive/20';
      default:
        return '';
    }
  };

  return (
    <Badge variant="outline" className={cn('font-medium', getStatusStyles(status))}>
      {status}
    </Badge>
  );
};
