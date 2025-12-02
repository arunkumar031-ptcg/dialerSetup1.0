import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Phone, Mic, MicOff, PhoneOff } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import {
  addAssociateLocally,
  updateCallStatus,
  updateCallDuration,
  toggleRecording,
  toggleMute,
  endCall,
  dropFromCall,
  addMemberThunk
} from '@/store/slices/callsSlice';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { AssociateSelectionDialog } from './AssociateSelectionDialog';
import { Associate } from '@/types';
import { useToast } from '@/hooks/use-toast';

export const CallControlModal = () => {
  const [showAssociateDialog, setShowAssociateDialog] = useState(false);
  const dispatch = useAppDispatch();
  const { toast } = useToast();

  const activeCall = useAppSelector(state => state.calls.activeCall);
  const conferenceName = useAppSelector(state => state.calls.currentConferenceName);
  const loading = useAppSelector(state => state.calls.loading);

  // Recording enabled automatically when connected
  useEffect(() => {
    if (activeCall && activeCall.status === 'connected' && !activeCall.isRecording) {
      dispatch(toggleRecording());
    }
  }, [activeCall?.status]);

  // Duration counter
  useEffect(() => {
    if (!activeCall || activeCall.status !== 'connected') return;

    const interval = setInterval(() => {
      dispatch(updateCallDuration(activeCall.duration + 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [activeCall, dispatch]);

  if (!activeCall) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  /* ==========================================================
     Connect Associate — REAL API FLOW (addMemberThunk)
     ========================================================== */
  const handleAssociateSelected = async (associate: Associate) => {
    if (!conferenceName) {
      toast({
        title: "No conference found",
        description: "Please restart call session.",
        variant: "destructive"
      });
      return;
    }

    // 1) Update state locally (UI)
    dispatch(addAssociateLocally({
      id: associate.id,
      name: associate.name,
      phone: associate.phone
    }));

    // 2) Call API to really add associate
    const result = await dispatch(
      addMemberThunk({
        memberNumber: associate.phone,
        memberRole: "associate",
        conferenceName
      })
    );

    if (addMemberThunk.rejected.match(result)) {
      toast({
        title: "Failed to connect associate",
        description: result.payload as any,
        variant: "destructive"
      });
      return;
    }

    // 3) API success → update state to joined
    dispatch(updateCallStatus("associate-joined"));

    toast({
      title: "Associate added",
      description: `${associate.name} has joined the conference.`
    });

    setShowAssociateDialog(false);
  };

  /* ==========================================================
     Drop Call (VA only — NO API, as requested)
     ========================================================== */
  const handleDropFromCall = () => {
    dispatch(dropFromCall());
    toast({
      title: "VA dropped",
      description: "You have left the call. Lead & associate continue."
    });
  };

  /* ==========================================================
     End Call (full hangup — NO API, as requested)
     ========================================================== */
  const handleEndCall = () => {
    dispatch(endCall());
    toast({
      title: "Call ended",
      description: "Conference ended and saved to history."
    });
  };

  return (
    <Dialog open={!!activeCall} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Call Control</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center space-y-6 py-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <Phone className="h-10 w-10 text-primary" />
          </div>

          <div className="text-center">
            <h3 className="text-xl font-semibold">{activeCall.leadName}</h3>
            <p className="text-sm text-muted-foreground">{activeCall.leadPhone}</p>
          </div>

          {/* Status chips */}
          {activeCall.status === 'dialing' && (
            <div className="rounded-lg bg-primary/10 p-3 text-center text-sm text-primary">
              Calling...
            </div>
          )}

          {/* {activeCall.status !== 'dialing' && (
            <div className="text-3xl font-bold tabular-nums">
              {formatTime(activeCall.duration)}
            </div>
          )} */}

          {activeCall.status === 'connecting-associate' && (
            <div className="rounded-lg bg-yellow-100 p-3 text-center text-sm text-yellow-700">
              Connecting associate...
            </div>
          )}

          {activeCall.status === 'associate-joined' && (
            <div className="rounded-lg bg-green-100 p-3 text-center text-sm text-green-700">
              Associate connected. VA can drop now.
            </div>
          )}

          {/* Recording toggle */}
          <div className="flex items-center space-x-2">
            <Switch
              id="record"
              checked={activeCall.isRecording}
              onCheckedChange={() => dispatch(toggleRecording())}
            />
            <Label htmlFor="record">Record Call</Label>
          </div>

          {/* Controls */}
          <div className="flex w-full gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => dispatch(toggleMute())}
              className="flex-1"
            >
              {activeCall.isMuted ?
                <MicOff className="h-5 w-5" /> :
                <Mic className="h-5 w-5" />}
            </Button>

            {activeCall.status === "connected" && (
              <Button
                variant="default"
                className="flex-1"
                onClick={() => setShowAssociateDialog(true)}
                disabled={loading}
              >
                Connect Associate
              </Button>
            )}

            {activeCall.status === "associate-joined" && (
              <Button
                variant="default"
                className="flex-1"
                onClick={handleDropFromCall}
                disabled={loading}
              >
                Drop from Call
              </Button>
            )}

            <Button
              variant="destructive"
              size="icon"
              onClick={handleEndCall}
              className="flex-1"
              disabled={loading}
            >
              <PhoneOff className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </DialogContent>

      <AssociateSelectionDialog
        open={showAssociateDialog}
        onOpenChange={setShowAssociateDialog}
        onSelectAssociate={handleAssociateSelected}
      />
    </Dialog>
  );
};

