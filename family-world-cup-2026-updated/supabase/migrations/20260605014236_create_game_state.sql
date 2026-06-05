
CREATE TABLE IF NOT EXISTS game_state (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  state JSONB NOT NULL DEFAULT '{}',
  published_at TIMESTAMPTZ DEFAULT NOW(),
  published_by TEXT DEFAULT 'commissioner'
);

INSERT INTO game_state (id, state) VALUES (1, '{}') ON CONFLICT DO NOTHING;

ALTER TABLE game_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_game_state" ON game_state
  FOR SELECT TO anon USING (true);

CREATE POLICY "authenticated_read_game_state" ON game_state
  FOR SELECT TO authenticated USING (true);
