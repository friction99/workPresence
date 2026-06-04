import { EventType } from "../domain/presence/eventTypes.js";

export function classifyPresenceEvent(text: string): EventType {
  const lower = text.toLowerCase();

  if (lower.includes("late") || lower.includes("running late")) {
    return EventType.LATE;
  }

  if (lower.includes("wfh") || lower.includes("work from home")) {
    return EventType.WFH;
  }

  if (
    lower.includes("sick") ||
    lower.includes("fever") ||
    lower.includes("not feeling well")
  ) {
    return EventType.SICK_LEAVE;
  }

  if (lower.includes("leaving early") || lower.includes("step out")) {
    return EventType.EARLY_EXIT;
  }

  return EventType.UNKNOWN;
}
