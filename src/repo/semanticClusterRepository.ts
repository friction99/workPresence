import { pg } from "../db/postgres.js";

export interface UpsertClusterInput {
  clusterName: string;
  summary: string;
  representativeMessage: string[];
  clusterSize: number;
}

export class SemanticClusterRepository {
  async upsertCluster(input: UpsertClusterInput) {
    const query = `
            INSERT INTO semantic_clusters (cluster_name, summary, representative_message, cluster_size)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (cluster_name) DO UPDATE
            SET summary = EXCLUDED.summary,
                representative_message = EXCLUDED.representative_message,
                cluster_size = EXCLUDED.cluster_size,
                last_seen_at = NOW()
            RETURNING id;
        `;
    const values = [
      input.clusterName,
      input.summary,
      JSON.stringify(input.representativeMessage),
      input.clusterSize,
    ];
    const result = await pg.query(query, values);
    return result.rows[0].id;
  }
}
