import fs from "fs/promises";

import { qdrantClient } from "./qdrant/client.js";

async function exportEmbeddings() {
  const allPoints: any[] = [];
  let nextPageOffset: any = undefined;
  while (true) {
    const response = await qdrantClient.scroll("presence_events", {
      limit: 100,
      with_payload: true,
      with_vector: true,
      offset: nextPageOffset,
    });
    allPoints.push(...response.points);
    nextPageOffset = response.next_page_offset;
    if (!nextPageOffset) {
      break;
    }
  }
  const transformedData = allPoints.map((point) => ({
    id: point.id,
    embedding: point.vector,
    payload: point.payload,
  }));
  await fs.writeFile(
    "ml/embeddings.json",
    JSON.stringify(transformedData, null, 2),
  );
  console.log(
    "Export completed. Total points exported:",
    transformedData.length,
  );
}
exportEmbeddings().catch((err) => {
  console.error("Error exporting embeddings:", err);
});
