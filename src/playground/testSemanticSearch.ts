import { QdrantService } from "../qdrant/upsertPresenceEvent";
import { logger } from "../logger/logger";
export class TestSemanticSearch {
  private qdrantService: QdrantService;
  constructor() {
    this.qdrantService = new QdrantService();
  }
  async testSearch() {
    const query = "working remotely";
    const results = await this.qdrantService.searchPresenceEvents(query);
    const formattedResults = results.map((r) => ({
      score: r.score,
      payload: r.payload,
    }));
    logger.info("Search results:", formattedResults);
  }
}
