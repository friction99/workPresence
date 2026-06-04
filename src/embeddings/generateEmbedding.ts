import { pipeline } from "@xenova/transformers";

export class EmbeddingService {
  private embedder: any;
  async generateEmbedding(text: string): Promise<number[]> {
    if (!this.embedder) {
      this.embedder = await pipeline(
        "feature-extraction",
        "Xenova/all-MiniLM-L6-v2",
      );
    }
    const output = await this.embedder(text, {
      pooling: "mean",
      normalize: true,
    });
    return Array.from(output.data);
  }
}
