import fs from "fs/promises";

import { SemanticClusterRepository } from "./repo/semanticClusterRepository.js";

export class ClusterPersistenceService {
  private clusterRepo: SemanticClusterRepository;

  constructor() {
    this.clusterRepo = new SemanticClusterRepository();
  }

  async persistClustersFromFile(filePath: string) {
    const fileContent = await fs.readFile(filePath, "utf-8");
    const clusters = JSON.parse(fileContent);
    for (const cluster of clusters) {
      const dbId = await this.clusterRepo.upsertCluster({
        clusterName: cluster.name,
        summary: cluster.summary,
        representativeMessage: cluster.representatives,
        clusterSize: cluster.representatives.length,
      });
      console.log(
        `Cluster persisted with ID: ${dbId} and name: ${cluster.name}`,
      );
    }
    console.log("Clusters persisted successfully.");
  }
}
