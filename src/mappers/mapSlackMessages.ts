import type { PresenceEvent } from "../domain/presence/presenceEvent.js";
import { classifyPresenceEvent } from "../classifiers/classifyPresenceEvent.js";

export function mapSlackMessageToPresenceEvent(msg: any): PresenceEvent {
  return {
    slackTs: msg.ts || "",
    userId: msg.user || "",
    channelId: msg.channel || "",
    text: msg.text || "",
    type: classifyPresenceEvent(msg.text || ""),
    createdAt: new Date().toISOString(),
  };
}
