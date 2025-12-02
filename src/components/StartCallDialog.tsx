// src/components/StartCallDialog.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Phone, Delete } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { startCallThunk, startSession, cancelSession } from '@/store/slices/callsSlice';
import { useToast } from '@/hooks/use-toast';

interface StartCallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const formatPhoneNumberDisplay = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 15);
  if (!digits) return '';
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  if (digits.length <= 10) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  const rest = digits.slice(10).match(/.{1,3}/g) || [];
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 10)}${
    rest.length ? ' ' + rest.join(' ') : ''
  }`;
};

export const StartCallDialog: React.FC<StartCallDialogProps> = ({ open, onOpenChange }) => {
  const dispatch = useAppDispatch();
  const { toast } = useToast();

  const isSessionActive = useAppSelector((s) => s.calls.isSessionActive);
  const loading = useAppSelector((s) => s.calls.loading);
  const error = useAppSelector((s) => s.calls.error);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const [rawNumber, setRawNumber] = useState(''); // digits only

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setRawNumber('');
    }
  }, [open]);

  const setDigitsOnly = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 15);
    setRawNumber(digits);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!pasted) return;
    e.preventDefault();
    setRawNumber((prev) => (prev + pasted).slice(0, 15));
  };

  const handleClear = () => {
    setRawNumber('');
    inputRef.current?.focus();
  };

  const handleStart = async () => {
    if (isSessionActive) {
      toast({
        title: 'Session already active',
        description: 'A call session is already running.',
      });
      onOpenChange(false);
      return;
    }

    const digits = rawNumber.replace(/\D/g, '');
    if (digits.length < 4) {
      toast({
        title: 'Invalid number',
        description: 'Enter at least 4 digits to start the session.',
        variant: 'destructive',
      });
      return;
    }

    try {
      // UI session flag (similar to your previous logic)
      dispatch(startSession());

      // API call — start-call
      const result = await dispatch(startCallThunk(`+${digits}`));

      if (startCallThunk.rejected.match(result)) {
        // revert optimistic UI flag
        dispatch(cancelSession());
        
        toast({
          title: 'Failed to start call session',
          description: (result.payload as any) || 'Something went wrong.',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Call session started',
        description: 'Conference created. You can now call leads.',
      });

      onOpenChange(false);
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err?.message || 'Unable to start call session.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              Start Call
            </span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-3">
          <label className="text-sm text-muted-foreground">Phone number</label>

          <div className="relative">
            <Input
              ref={inputRef}
              value={formatPhoneNumberDisplay(rawNumber)}
              onChange={(e) => setDigitsOnly(e.target.value)}
              onPaste={handlePaste}
              placeholder="Enter phone number to start session"
              aria-label="Phone number"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleStart();
                }
              }}
              disabled={loading}
            />

            {rawNumber && !loading && (
              <button
                onClick={handleClear}
                type="button"
                aria-label="Clear"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 hover:bg-muted/30"
              >
                <Delete className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            {/* <div>Digits: {rawNumber.length}</div> */}
            <div>{isSessionActive ? 'Session already active' : 'This will start a call session'}</div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              disabled={loading}
            >
              Cancel
            </Button>

            <Button
              onClick={handleStart}
              className="flex-1"
              disabled={loading}
            >
              {loading ? 'Starting…' : 'Start'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
