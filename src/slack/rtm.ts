import { WebClient } from "@slack/web-api";
import { mapSlackMessageToPresenceEvent } from "../mappers/mapSlackMessages.js";
import { PresenceEventRepository } from "../repo/presenceEventRepository.js";
import { logger } from "../logger/logger.js";
import { EmbeddingService } from "../embeddings/generateEmbedding.js";
import { QdrantService } from "../qdrant/upsertPresenceEvent.js";
let lastTimestamp = "0";
export class SlackRTM {
  private CHANNEL_ID = process.env.SLACK_CHANNEL_ID!;
  private POLL_INTERVAL_MS = 5000;

  private web = new WebClient(process.env.SLACK_BOT_TOKEN!);
  private embeddingService = new EmbeddingService();
  private qdrantService: QdrantService;
  private processedMessages = new Set<string>();
  private presenceEventRepository: PresenceEventRepository;
  constructor() {
    this.presenceEventRepository = new PresenceEventRepository();
    this.embeddingService = new EmbeddingService();
    this.qdrantService = new QdrantService();
  }
  async startSlackRTM() {
    logger.info("Slack polling started");

    setInterval(async () => {
      try {
        const result = await this.web.conversations.history({
          channel: this.CHANNEL_ID,
          oldest: lastTimestamp,
          limit: 100,
        });

        const messages = result.messages ?? [];

        for (const msg of messages.reverse()) {
          if (
            !msg.ts ||
            msg.subtype === "bot_message" ||
            this.processedMessages.has(msg.ts)
          ) {
            continue;
          }
          const structuredEvent = mapSlackMessageToPresenceEvent(msg);
          logger.info("Presence event classified:", {
            type: structuredEvent.type,
            userId: structuredEvent.userId,
            slackTs: structuredEvent.slackTs,
          });
          await this.presenceEventRepository.savePresenceEvent(structuredEvent);
          logger.info("Presence event saved to DB:", {
            slackTs: structuredEvent.slackTs,
            userId: structuredEvent.userId,
          });
          this.processedMessages.add(msg.ts);
          const embedding = await this.embeddingService.generateEmbedding(
            msg.text ?? "",
          );
          await this.qdrantService.upsertPresenceEvent(
            structuredEvent,
            embedding,
          );
          logger.info("MESSAGE:", { text: msg.text });

          lastTimestamp = msg.ts;
        }
      } catch (error) {
        logger.error("Error fetching Slack messages", { error });
      }
    }, this.POLL_INTERVAL_MS);
  }
}
