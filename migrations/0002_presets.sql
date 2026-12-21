CREATE TABLE IF NOT EXISTS call_presets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  seats INTEGER NOT NULL DEFAULT 5,
  numbers INTEGER NOT NULL DEFAULT 3,
  monthly_sms INTEGER NOT NULL DEFAULT 2500,
  billing_cycle TEXT NOT NULL DEFAULT 'annual' CHECK (billing_cycle IN ('annual', 'monthly')),
  tool_slugs_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_call_presets_user_updated
  ON call_presets (user_id, updated_at DESC);
