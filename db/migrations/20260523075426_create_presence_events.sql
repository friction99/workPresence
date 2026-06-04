-- migrate:up

CREATE TABLE presence_events (
  slack_ts TEXT PRIMARY KEY,

  user_id TEXT NOT NULL,
  channel_id TEXT NOT NULL,

  text TEXT NOT NULL,

  type TEXT NOT NULL,

  created_at TIMESTAMP NOT NULL
);

CREATE TABLE semantic_clusters(
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_name TEXT NOT NULL UNIQUE,
  summary TEXT NOT NULL,
  representative_message JSONB NOT NULL,
  cluster_size INTEGER NOT NULL,
  generated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE event_cluster_mapping (
  slack_ts TEXT NOT NULL,
  cluster_id UUID NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (slack_ts, cluster_id)
);

CREATE INDEX IF NOT EXISTS idx_presence_type
ON presence_events(type);

CREATE INDEX IF NOT EXISTS idx_presence_user
ON presence_events(user_id);

CREATE INDEX IF NOT EXISTS idx_presence_created_at
ON presence_events(created_at);

-- migrate:down

DROP TABLE IF EXISTS presence_events;

DROP TABLE IF EXISTS event_cluster_mapping;

DROP TABLE IF EXISTS semantic_clusters;