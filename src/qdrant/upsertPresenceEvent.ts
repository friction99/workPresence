import { qdrantClient } from "./client.js";

import type { PresenceEvent } from "../domain/presence/presenceEvent.js";
import { EmbeddingService } from "../embeddings/generateEmbedding.js";
export class QdrantService {
  private embeddingService: EmbeddingService;
  constructor() {
    this.embeddingService = new EmbeddingService();
  }
  async upsertPresenceEvent(event: PresenceEvent, embedding: number[]) {
    await qdrantClient.upsert("presence_events", {
      wait: true,
      points: [
        {
          id: parseInt(event.slackTs.replace(".", "")),
          vector: embedding,
          payload: {
            userId: event.userId,
            channelId: event.channelId,
            text: event.text,
            type: event.type,
            createdAt: event.createdAt,
            slackTs: event.slackTs,
          },
        },
      ],
    });
  }
  async searchPresenceEvents(query: string) {
    const embedding = await this.embeddingService.generateEmbedding(query);
    const results = await qdrantClient.search("presence_events", {
      vector: embedding,
      limit: 5,
    });
    return results;
  }
}
