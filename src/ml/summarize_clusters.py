import json

import numpy as np
import pandas as pd

import hdbscan


# -----------------------------------
# Load embeddings
# -----------------------------------

with open("embeddings.json", "r") as f:
    data = json.load(f)

vectors = np.array([
    item["embedding"]
    for item in data
])

texts = [
    item["payload"]["text"]
    for item in data
]

slack_ts = [
    item["payload"]["slackTs"]
    for item in data
]
# -----------------------------------
# Cluster
# -----------------------------------

clusterer = hdbscan.HDBSCAN(
    min_cluster_size=3
)

labels = clusterer.fit_predict(vectors)


# -----------------------------------
# DataFrame
# -----------------------------------

df = pd.DataFrame({
    "text": texts,
    "cluster": labels,
    "slack_ts": slack_ts
})

df["vector"] = list(vectors)


# -----------------------------------
# Representative extraction
# -----------------------------------
clusters = []
event_cluster_mappings = []
for cluster_id in sorted(df["cluster"].unique()):

    if cluster_id == -1:
        continue

    cluster_df = df[
        df["cluster"] == cluster_id
    ]

    cluster_vectors = np.stack(
        cluster_df["vector"].values
    )

    cluster_rows = df[df["cluster"] == cluster_id]
    for _, row in cluster_rows.iterrows():
        event_cluster_mappings.append({
            "slackTs": row["slack_ts"],
            "clusterId": int(cluster_id)
        })
    # centroid
    centroid = cluster_vectors.mean(axis=0)

    # cosine similarity
    similarities = (
        cluster_vectors @ centroid
    )

    cluster_df = cluster_df.copy()

    cluster_df["similarity"] = similarities

    representatives = cluster_df.sort_values(
        by="similarity",
        ascending=False
    ).head(5)

    clusters.append({
    "clusterId": int(cluster_id),

    "representatives":
        representatives["text"].tolist(),
    "slackTs":
        representatives["slack_ts"].tolist()
    })

with open("clusters.json", "w") as f:
    json.dump(clusters, f, indent=2)
with open(
    "event_cluster_mappings.json",
    "w"
) as f:
    json.dump(
        event_cluster_mappings,
        f,
        indent=2
    )