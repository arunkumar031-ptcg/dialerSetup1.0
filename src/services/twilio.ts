// import { callsAPI } from './api';

// export interface TwilioCallOptions {
//   leadId: string;
//   leadPhone: string;
//   leadName: string;
// }

// export interface AssociateCallOptions {
//   callSid: string;
//   associateId: string;
// }

// class TwilioService {
//   // Initiate a call to a lead
//   async initiateCall(options: TwilioCallOptions) {
//     try {
//       const response = await callsAPI.initiate(options.leadId, options.leadPhone);
//       return response.data;
//     } catch (error) {
//       console.error('Failed to initiate call:', error);
//       throw error;
//     }
//   }

//   // Add associate to ongoing call
//   async addAssociate(options: AssociateCallOptions) {
//     try {
//       const response = await callsAPI.addAssociate(options.callSid, options.associateId);
//       return response.data;
//     } catch (error) {
//       console.error('Failed to add associate:', error);
//       throw error;
//     }
//   }

//   // Drop VA from call
//   async dropVA(callSid: string) {
//     try {
//       const response = await callsAPI.dropVA(callSid);
//       return response.data;
//     } catch (error) {
//       console.error('Failed to drop VA:', error);
//       throw error;
//     }
//   }

//   // End call completely
//   async endCall(callSid: string) {
//     try {
//       const response = await callsAPI.endCall(callSid);
//       return response.data;
//     } catch (error) {
//       console.error('Failed to end call:', error);
//       throw error;
//     }
//   }

//   // Toggle call recording
//   async toggleRecording(callSid: string, recording: boolean) {
//     try {
//       const response = await callsAPI.toggleRecording(callSid, recording);
//       return response.data;
//     } catch (error) {
//       console.error('Failed to toggle recording:', error);
//       throw error;
//     }
//   }

//   // Toggle mute
//   async toggleMute(callSid: string, muted: boolean) {
//     try {
//       const response = await callsAPI.toggleMute(callSid, muted);
//       return response.data;
//     } catch (error) {
//       console.error('Failed to toggle mute:', error);
//       throw error;
//     }
//   }
// }

// export const twilioService = new TwilioService();
