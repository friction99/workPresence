import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

dotenv.config({
  path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.env"),
});
import fs from "fs/promises";

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

type Cluster = {
  clusterId: number;

  representatives: string[];
};

async function enrichClusters() {
  const raw = await fs.readFile("src/ml/clusters.json", "utf-8");

  const clusters: Cluster[] = JSON.parse(raw);

  const enriched = [];

  for (const cluster of clusters) {
    const prompt = `
        You are analyzing employee attendance-related Slack messages.

        Below are semantically grouped messages:

        ${cluster.representatives.map((r) => `- ${r}`).join("\n")}

        Generate:
        1. A short cluster name
        2. A concise semantic summary

        Return STRICT JSON:
        {
        "name": "...",
        "summary": "..."
        }
        Return ONLY valid JSON.
        Do not include markdown.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const content = response.text ?? "{}";
    const cleanContent = content
      .replace(/^```json/i, "")
      .replace(/^```/i, "")
      .replace(/```$/, "")
      .trim();

    const parsed = JSON.parse(cleanContent);

    enriched.push({
      clusterId: cluster.clusterId,

      representatives: cluster.representatives,

      ...parsed,
    });

    console.log(`Enriched cluster ${cluster.clusterId}`);

    // Respect Gemini API Free Tier Rate Limits (max 5 RPM)
    if (clusters.indexOf(cluster) < clusters.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, 13000));
    }
  }

  await fs.writeFile(
    "src/ml/enriched_clusters.json",

    JSON.stringify(enriched, null, 2),
  );

  console.log("enriched_clusters.json generated");
}

enrichClusters();
