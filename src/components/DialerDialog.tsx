import React, { useEffect, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Phone, Delete, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addLeadLocally, addMemberThunk } from '@/store/slices/callsSlice';
import { useToast } from '@/hooks/use-toast';

interface DialerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Simple grouping for readability; keeps non-digit chars out. No country code is assumed — universal input.
const formatPhoneNumber = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 15);
  if (!digits) return '';
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  if (digits.length <= 10) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  const rest = digits.slice(10).match(/.{1,3}/g) || [];
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 10)}${rest.length ? ' ' + rest.join(' ') : ''}`;
};

export const DialerDialog = ({ open, onOpenChange }: DialerDialogProps) => {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const [phoneNumber, setPhoneNumber] = useState('');
  const inputRef = useRef<HTMLDivElement | null>(null);

  const conferenceName = useAppSelector((s) => s.calls.currentConferenceName);
  const callsLoading = useAppSelector((s) => s.calls.loading);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const handleDigitClick = (digit: string) => {
    setPhoneNumber((prev) => (prev.replace(/\D/g, '').length < 15 ? prev + digit : prev));
  };

  const handleDelete = () => setPhoneNumber((p) => p.slice(0, -1));
  const handleClear = () => setPhoneNumber('');

  const sanitizeNumber = (input: string) => {
    const digits = input.replace(/\D/g, '');
    // send as +<digits> so backend gets a normalized format
    return digits ? `+${digits}` : '';
  };

  const handleCall = async () => {
    const digitCount = phoneNumber.replace(/\D/g, '').length;
    if (digitCount < 4) {
      // keep a low threshold so international shortcodes can still be dialed — adjust as needed
      toast({
        title: 'Invalid Number',
        description: 'Please enter a valid phone number.',
        variant: 'destructive',
      });
      return;
    }

    if (!conferenceName) {
      toast({
        title: 'No conference',
        description: 'No active conference found. Please start a call session first.',
        variant: 'destructive',
      });
      return;
    }

    const sanitized = sanitizeNumber(phoneNumber);

    // Optimistically show active call in UI
    dispatch(
      addLeadLocally({
        leadId: 'direct-dial',
        leadName: 'Direct Dial',
        leadPhone: sanitized,
      })
    );

    try {
      const res = await dispatch(
        addMemberThunk({
          memberNumber: sanitized,
          memberRole: 'lead',
          conferenceName,
        })
      );

      if (addMemberThunk.rejected.match(res)) {
        // rollback: clear active call since add-member failed (optional)
        // dispatch(dropFromCall()); // uncomment if you want automatic rollback
        toast({
          title: 'Failed to add number',
          description: (res.payload as any) || 'Unable to add the number to the conference.',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Call Initiated',
        description: `Calling ${formatPhoneNumber(phoneNumber)}...`,
      });

      setPhoneNumber('');
      onOpenChange(false);
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err?.message || 'Unexpected error while initiating call.',
        variant: 'destructive',
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (/^[0-9*#]$/.test(e.key)) {
      e.preventDefault();
      handleDigitClick(e.key);
      return;
    }

    if (e.key === 'Backspace') {
      e.preventDefault();
      handleDelete();
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (phoneNumber) handleCall();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!text) return;
    e.preventDefault();
    setPhoneNumber((prev) => (prev + text).slice(0, 15));
  };

  const digits = [
    { d: '1', sub: '' },
    { d: '2', sub: 'ABC' },
    { d: '3', sub: 'DEF' },
    { d: '4', sub: 'GHI' },
    { d: '5', sub: 'JKL' },
    { d: '6', sub: 'MNO' },
    { d: '7', sub: 'PQRS' },
    { d: '8', sub: 'TUV' },
    { d: '9', sub: 'WXYZ' },
    { d: '*', sub: '' },
    { d: '0', sub: '+' },
    { d: '#', sub: '' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[420px]"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-center text-lg font-semibold">Dial</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Phone Number Display */}
          <div
            ref={inputRef}
            role="textbox"
            aria-label="Phone number input"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            className="relative flex min-h-[64px] items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/60"
          >
            <span className="sr-only">Phone number</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-mono tracking-wider text-foreground">{formatPhoneNumber(phoneNumber) || 'Enter number'}</span>
            </div>

            {phoneNumber ? (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-2 h-8 w-8"
                onClick={handleClear}
                aria-label="Clear phone number"
                disabled={callsLoading}
              >
                <X className="h-4 w-4" />
              </Button>
            ) : null}
          </div>

          {/* Dialpad */}
          <div className="grid grid-cols-3 gap-3">
            {digits.map(({ d }) => (
              <button
                key={d}
                type="button"
                aria-label={`Dial ${d}`}
                onClick={() => handleDigitClick(d)}
                className="flex h-16 flex-col items-center justify-center gap-1 rounded-md border border-neutral-200 bg-white text-lg font-semibold transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary/50"
                disabled={callsLoading}
              >
                <span className="text-2xl leading-none">{d}</span>
              </button>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 gap-2"
              onClick={handleDelete}
              disabled={!phoneNumber || callsLoading}
              aria-disabled={!phoneNumber || callsLoading}
            >
              <Delete className="h-4 w-4" />
              Delete
            </Button>

            <Button
              className="flex-1 gap-2 bg-green-600 hover:bg-green-700 focus:ring-2 focus:ring-green-300"
              onClick={handleCall}
              disabled={!phoneNumber || callsLoading}
              size="lg"
              aria-disabled={!phoneNumber || callsLoading}
            >
              <Phone className="h-5 w-5" />
              {callsLoading ? 'Calling…' : 'Call'}
            </Button>
          </div>

          <p className="text-xs text-neutral-500">Tip: paste a phone number. Press Enter to call.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
