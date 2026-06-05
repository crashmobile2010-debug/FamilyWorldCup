/*
  Allow the family "commissioner" to publish the shared game state directly
  with the public anon key, so the app's Publish Live button works even when
  no edge function is deployed (i.e. when hosted on any free static host).

  There is only ever ONE shared row (id = 1). These policies let anyone with
  the site write to that single row — acceptable for a private family game.
  Re-running is safe (drops first if present).
*/

DROP POLICY IF EXISTS "public_insert_game_state" ON game_state;
DROP POLICY IF EXISTS "public_update_game_state" ON game_state;

CREATE POLICY "public_insert_game_state" ON game_state
  FOR INSERT TO anon
  WITH CHECK (id = 1);

CREATE POLICY "public_update_game_state" ON game_state
  FOR UPDATE TO anon
  USING (id = 1)
  WITH CHECK (id = 1);
