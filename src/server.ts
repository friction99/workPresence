import dotenv from "dotenv";
import { logger } from "./logger/logger.js";
import { QdrantSetup } from "./qdrant/setup.js";
import { ClusterPersistenceService } from "./persistClusters.js";
dotenv.config();

const { SlackRTM } = await import("./slack/rtm.js");

async function main() {
  const qdrantSetup = new QdrantSetup();
  await qdrantSetup.setup();

  const slackRTM = new SlackRTM();
  slackRTM.startSlackRTM();

  const clusterPersistenceService = new ClusterPersistenceService();
  await clusterPersistenceService.persistClustersFromFile(
    "src/ml/enriched_clusters.json",
  );
}
main().catch((err) => {
  logger.error("Error starting server:", err);
  process.exit(1);
});
