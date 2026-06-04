import json

import numpy as np
import pandas as pd 

import umap 
import hdbscan 

import matplotlib.pyplot as plt


with open("embeddings.json", "r") as f:
    data = json.load(f)

vectors = np.array([
    item["embedding"] for item in data
])                                                                                                                           

texts = [
    item["payload"]["text"] for item in data
]

slack_ts = [
    item["payload"]["slackTs"]
    for item in data
]

print("Loaded vectors",vectors.shape)

# umap dimensionality reduction

reducer = umap.UMAP(n_neighbors=15, min_dist=0.1, metric="cosine", random_state=42)

embeddings_2d = reducer.fit_transform(vectors)

print("Reduced to 2D", embeddings_2d.shape)

# -----------------------------------
# HDBSCAN clustering
# -----------------------------------

clusterer = hdbscan.HDBSCAN(
    min_cluster_size=3,
    metric="euclidean"
)

labels = clusterer.fit_predict(vectors)

print("Clusters found:",
      len(set(labels)) - (
          1 if -1 in labels else 0
      ))

# -----------------------------------
# Visualization
# -----------------------------------

plt.figure(figsize=(12, 8))

scatter = plt.scatter(
    embeddings_2d[:, 0],
    embeddings_2d[:, 1],
    c=labels
)

plt.title("Semantic Clusters")

plt.show()

# -----------------------------------
# Print clusters
# -----------------------------------

df = pd.DataFrame({
    "slack_ts": slack_ts,
    "text": texts,
    "cluster": labels
})

for cluster_id in sorted(df["cluster"].unique()):

    if cluster_id == -1:
        continue

    print("\n")
    print("=" * 50)
    print(f"CLUSTER {cluster_id}")
    print("=" * 50)

    cluster_texts = df[
        df["cluster"] == cluster_id
    ]["text"].tolist()

    for text in cluster_texts[:10]:
        print("-", text)