import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function fetchLiveState() {
  const { data, error } = await supabase
    .from('game_state')
    .select('state, published_at')
    .eq('id', 1)
    .single();
  if (error) throw error;
  return data;
}

export async function publishState(state: object, publishedBy = 'commissioner') {
  // Primary path: secure edge function (writes with the service-role key).
  try {
    const res = await fetch(`${supabaseUrl}/functions/v1/publish-state`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseAnonKey}`,
      },
      body: JSON.stringify({ state, publishedBy }),
    });
    if (res.ok) return res.json();
  } catch {
    // network/function unavailable — fall through to direct write
  }

  // Fallback: write the single shared row directly with the anon key.
  // Works with no server functions deployed, as long as the anon
  // insert/update policy from the migration is in place.
  const { error } = await supabase
    .from('game_state')
    .upsert({
      id: 1,
      state,
      published_at: new Date().toISOString(),
      published_by: publishedBy,
    });
  if (error) throw new Error(error.message);
  return { success: true, via: 'direct' };
}
