PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 80),
  category TEXT NOT NULL CHECK(length(category) BETWEEN 1 AND 40),
  description TEXT NOT NULL CHECK(length(description) BETWEEN 1 AND 1200),
  creator TEXT NOT NULL CHECK(length(creator) BETWEEN 1 AND 40),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_projects_status_created ON projects(status, created_at DESC);

CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL CHECK(type IN ('Bug report', 'Feature idea', 'Question', 'Accessibility suggestion', 'General feedback')),
  message TEXT NOT NULL CHECK(length(message) BETWEEN 1 AND 1500),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'reviewed', 'closed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_feedback_status_created ON feedback(status, created_at DESC);

-- Stores a one-way hash of the connecting IP plus API route, never the raw IP.
-- Rows are overwritten at the next time window; old rows can be periodically pruned.
CREATE TABLE IF NOT EXISTS api_rate_limits (
  bucket TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  hits INTEGER NOT NULL DEFAULT 0
);
