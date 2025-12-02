import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useTwilioDevice } from './useTwilioDevice';

export type CallStatus = 'idle' | 'connecting' | 'calling-lead' | 'connected-lead' | 'adding-associate' | 'conference' | 'va-dropped';

interface CallState {
  status: CallStatus;
  leadCallSid: string | null;
  associateCallSid: string | null;
  conferenceName: string | null;
  leadNumber: string;
  associateNumber: string;
}

export function useCallManager() {
  const { toast } = useToast();
  const twilioDevice = useTwilioDevice();
  
  const [callState, setCallState] = useState<CallState>({
    status: 'idle',
    leadCallSid: null,
    associateCallSid: null,
    conferenceName: null,
    leadNumber: '',
    associateNumber: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const initialize = useCallback(async () => {
    await twilioDevice.initializeDevice();
  }, [twilioDevice]);

  const callLead = useCallback(async (leadNumber: string) => {
    if (!twilioDevice.isReady) {
      toast({
        title: 'Not Connected',
        description: 'Please wait for the device to connect',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    const conferenceName = `warm-transfer-${Date.now()}`;
    
    try {
      setCallState(prev => ({
        ...prev,
        status: 'connecting',
        conferenceName,
        leadNumber,
      }));

      // First, VA joins the conference via browser
      console.log('VA joining conference:', conferenceName);
      const call = await twilioDevice.makeCall({ 
        conferenceName: conferenceName 
      });

      if (!call) {
        throw new Error('Failed to connect to conference');
      }

      toast({
        title: 'Connected to Conference',
        description: 'Now calling the lead...',
      });

      // Then call the lead and add them to the same conference
      const { data, error } = await supabase.functions.invoke('twilio-call', {
        body: {
          action: 'call-lead',
          to: leadNumber,
          conferenceName,
        },
      });

      if (error) throw error;

      setCallState(prev => ({
        ...prev,
        status: 'calling-lead',
        leadCallSid: data.callSid,
      }));

      toast({
        title: 'Calling Lead',
        description: `Dialing ${leadNumber}...`,
      });

      // Listen for call connection (in real app, use webhooks)
      setTimeout(() => {
        setCallState(prev => ({ ...prev, status: 'connected-lead' }));
        toast({
          title: 'Lead Connected',
          description: 'Lead has joined the call. You can now add an associate.',
        });
      }, 5000);

    } catch (error: any) {
      console.error('Error calling lead:', error);
      toast({
        title: 'Call Failed',
        description: error.message || 'Failed to call lead',
        variant: 'destructive',
      });
      twilioDevice.hangup();
      setCallState(prev => ({ ...prev, status: 'idle' }));
    } finally {
      setIsLoading(false);
    }
  }, [twilioDevice, toast]);

  const addAssociate = useCallback(async (associateNumber: string) => {
    if (!callState.conferenceName) {
      toast({
        title: 'Error',
        description: 'No active conference',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setCallState(prev => ({ ...prev, status: 'adding-associate', associateNumber }));

    try {
      const { data, error } = await supabase.functions.invoke('twilio-call', {
        body: {
          action: 'add-associate',
          to: associateNumber,
          conferenceName: callState.conferenceName,
        },
      });

      if (error) throw error;

      setCallState(prev => ({
        ...prev,
        status: 'conference',
        associateCallSid: data.callSid,
      }));

      toast({
        title: 'Calling Associate',
        description: `Dialing ${associateNumber}...`,
      });

    } catch (error: any) {
      console.error('Error adding associate:', error);
      toast({
        title: 'Failed to Add Associate',
        description: error.message || 'Failed to add associate',
        variant: 'destructive',
      });
      setCallState(prev => ({ ...prev, status: 'connected-lead' }));
    } finally {
      setIsLoading(false);
    }
  }, [callState.conferenceName, toast]);

  const dropVA = useCallback(async () => {
    // VA leaves the call but lead and associate stay connected
    twilioDevice.hangup();
    setCallState(prev => ({ ...prev, status: 'va-dropped' }));
    toast({
      title: 'You Left the Call',
      description: 'Lead and Associate are still connected.',
    });
  }, [twilioDevice, toast]);

  const endAllCalls = useCallback(async () => {
    setIsLoading(true);
    
    try {
      // Hangup browser call
      twilioDevice.hangup();
      
      // End other participants
      const callsToEnd = [callState.leadCallSid, callState.associateCallSid].filter(Boolean);
      
      for (const callSid of callsToEnd) {
        await supabase.functions.invoke('twilio-call', {
          body: {
            action: 'end-call',
            callSid,
          },
        });
      }

      setCallState({
        status: 'idle',
        leadCallSid: null,
        associateCallSid: null,
        conferenceName: null,
        leadNumber: '',
        associateNumber: '',
      });

      toast({
        title: 'Calls Ended',
        description: 'All calls have been terminated.',
      });

    } catch (error: any) {
      console.error('Error ending calls:', error);
      toast({
        title: 'Error',
        description: 'Failed to end calls',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [callState.leadCallSid, callState.associateCallSid, twilioDevice, toast]);

  const reset = useCallback(() => {
    twilioDevice.hangup();
    setCallState({
      status: 'idle',
      leadCallSid: null,
      associateCallSid: null,
      conferenceName: null,
      leadNumber: '',
      associateNumber: '',
    });
  }, [twilioDevice]);

  return {
    callState,
    isLoading,
    deviceState: twilioDevice.deviceState,
    initialize,
    callLead,
    addAssociate,
    dropVA,
    endAllCalls,
    reset,
  };
}
