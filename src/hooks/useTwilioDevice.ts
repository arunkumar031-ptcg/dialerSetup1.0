import { useState, useEffect, useCallback, useRef } from 'react';
import { Device, Call } from '@twilio/voice-sdk';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export type DeviceState = 'offline' | 'connecting' | 'ready' | 'busy';

export function useTwilioDevice() {
  const { toast } = useToast();
  const [deviceState, setDeviceState] = useState<DeviceState>('offline');
  const [activeCall, setActiveCall] = useState<Call | null>(null);
  const deviceRef = useRef<Device | null>(null);

  const initializeDevice = useCallback(async () => {
    try {
      setDeviceState('connecting');
      
      // Get token from edge function
      const { data, error } = await supabase.functions.invoke('twilio-token', {
        body: { identity: `va-${Date.now()}` },
      });

      if (error) throw error;

      console.log('Got Twilio token, initializing device...');

      // Create new Device
      const device = new Device(data.token, {
        logLevel: 1,
        codecPreferences: [Call.Codec.Opus, Call.Codec.PCMU],
      });

      device.on('registered', () => {
        console.log('Twilio Device registered');
        setDeviceState('ready');
        toast({
          title: 'Connected',
          description: 'Ready to make calls',
        });
      });

      device.on('error', (error) => {
        console.error('Twilio Device error:', error);
        toast({
          title: 'Device Error',
          description: error.message,
          variant: 'destructive',
        });
        setDeviceState('offline');
      });

      device.on('incoming', (call) => {
        console.log('Incoming call:', call);
        call.accept();
        setActiveCall(call);
        setDeviceState('busy');
      });

      await device.register();
      deviceRef.current = device;

    } catch (error: any) {
      console.error('Error initializing Twilio device:', error);
      toast({
        title: 'Connection Failed',
        description: error.message || 'Failed to connect to Twilio',
        variant: 'destructive',
      });
      setDeviceState('offline');
    }
  }, [toast]);

  const makeCall = useCallback(async (params: Record<string, string>) => {
    if (!deviceRef.current || deviceState !== 'ready') {
      toast({
        title: 'Not Ready',
        description: 'Device is not connected. Please wait.',
        variant: 'destructive',
      });
      return null;
    }

    try {
      console.log('Making call with params:', params);
      setDeviceState('busy');
      
      const call = await deviceRef.current.connect({ params });
      
      call.on('accept', () => {
        console.log('Call accepted');
      });

      call.on('disconnect', () => {
        console.log('Call disconnected');
        setActiveCall(null);
        setDeviceState('ready');
      });

      call.on('error', (error) => {
        console.error('Call error:', error);
        setActiveCall(null);
        setDeviceState('ready');
      });

      setActiveCall(call);
      return call;
    } catch (error: any) {
      console.error('Error making call:', error);
      toast({
        title: 'Call Failed',
        description: error.message || 'Failed to make call',
        variant: 'destructive',
      });
      setDeviceState('ready');
      return null;
    }
  }, [deviceState, toast]);

  const hangup = useCallback(() => {
    if (activeCall) {
      activeCall.disconnect();
      setActiveCall(null);
      setDeviceState('ready');
    }
  }, [activeCall]);

  const destroy = useCallback(() => {
    if (deviceRef.current) {
      deviceRef.current.destroy();
      deviceRef.current = null;
    }
    setActiveCall(null);
    setDeviceState('offline');
  }, []);

  useEffect(() => {
    return () => {
      destroy();
    };
  }, [destroy]);

  return {
    deviceState,
    activeCall,
    initializeDevice,
    makeCall,
    hangup,
    destroy,
    isReady: deviceState === 'ready',
    isBusy: deviceState === 'busy',
  };
}
