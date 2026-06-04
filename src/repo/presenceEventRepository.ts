import { pg } from "../db/postgres.js";
import type { PresenceEvent } from "../domain/presence/presenceEvent.js";

export class PresenceEventRepository {
  async savePresenceEvent(event: PresenceEvent) {
    const query = `
            INSERT INTO presence_events (slack_ts, user_id, channel_id, text, type, created_at)
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT (slack_ts) DO NOTHING
        `;
    const values = [
      event.slackTs,
      event.userId,
      event.channelId,
      event.text,
      event.type,
      event.createdAt,
    ];
    await pg.query(query, values);
  }
}
