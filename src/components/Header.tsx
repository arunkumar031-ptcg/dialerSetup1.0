import { Bell, User } from 'lucide-react';
import { Button } from './ui/button';

export const Header = () => {
  return (
    <header className="flex h-16 items-center justify-end gap-4 border-b border-border bg-background px-6">
      <Button variant="ghost" size="icon" className="relative">
        <Bell className="h-5 w-5" />
      </Button>
      <Button variant="ghost" size="icon">
        <User className="h-5 w-5" />
      </Button>
    </header>
  );
};
