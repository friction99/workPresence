import { EventType } from "./eventTypes.js";

export interface PresenceEvent {
  slackTs: string;
  channelId: string;
  userId: string;
  text: string;
  type: EventType;
  confidence?: number;
  createdAt: string;
}
