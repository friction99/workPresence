export interface SemanticCluster {
  id: string;
  clusterName: string;
  summary: string;
  representativeMessage: string[];
  clusterSize: number;
  generatedAt: Date;
}

export interface EventClusterMapping {
  eventId: string;
  clusterId: string;
}
