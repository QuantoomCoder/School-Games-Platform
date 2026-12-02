-- School Games Platform: initial D1 schema
-- Jurusan IDs are normalized to lowercase to match both games.

CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL COLLATE NOCASE UNIQUE,
  jurusan TEXT NOT NULL CHECK (
    jurusan IN ('rpl', 'mp', 'dkv1', 'dkv2', 'br', 'akl')
  ),
  pin_salt TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

-- One best score per player for Flappy Face.
CREATE TABLE IF NOT EXISTS flappy_scores (
  player_id TEXT PRIMARY KEY,
  best_score INTEGER NOT NULL CHECK (best_score >= 0),
  achieved_at INTEGER NOT NULL,
  FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
);

-- Every completed run is kept for Adventure of Patpullians.
CREATE TABLE IF NOT EXISTS patpullians_runs (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL,
  duration_ms INTEGER NOT NULL CHECK (duration_ms >= 0),
  runs INTEGER NOT NULL CHECK (runs >= 0),
  sidequests INTEGER NOT NULL CHECK (sidequests BETWEEN 0 AND 3),
  finished_at INTEGER NOT NULL,
  FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_players_jurusan
  ON players(jurusan);

CREATE INDEX IF NOT EXISTS idx_patpullians_ranking
  ON patpullians_runs(duration_ms, runs, finished_at);

CREATE INDEX IF NOT EXISTS idx_patpullians_player
  ON patpullians_runs(player_id);

CREATE INDEX IF NOT EXISTS idx_flappy_ranking
  ON flappy_scores(best_score DESC, achieved_at ASC);
