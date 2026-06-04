import { qdrantClient } from "./client.js";
import { logger } from "../logger/logger.js";
export class QdrantSetup {
  async setup() {
    const collections = await qdrantClient.getCollections();
    const collectionExists = collections.collections.some(
      (col) => col.name === "presence_events",
    );
    if (collectionExists) {
      logger.info("Qdrant collection 'presence_events' already exists.");
      return;
    }
    await qdrantClient.createCollection("presence_events", {
      vectors: {
        size: 384,
        distance: "Cosine",
      },
    });
    logger.info("Qdrant setup completed.");
  }
}
