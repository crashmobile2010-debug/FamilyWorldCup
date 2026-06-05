# Getting the Family World Cup online (free) ⚽

The app is a normal static website plus a small Supabase database for sharing.
Once it's hosted, it keeps itself updated automatically:

- **Live scores** refresh every 60 seconds on every device (no one has to do anything).
- **BBC news ticker** refreshes every 10 minutes.
- **The family game** (draw + any manual fixes) syncs every 2 minutes after the
  commissioner taps **🌍 Publish Live**.

So you only "run" it once — then it ticks along on its own during the tournament.

---

## Option A — Easiest: deploy straight from Bolt (recommended)

In your Bolt project, click **Deploy** (top right) → **Netlify**. Bolt builds it,
pushes it to Netlify, and gives you a free public link like
`your-family-cup.netlify.app`. Your Supabase settings come along automatically.
Share the link with the family. Done.

## Option B — Free static host (Netlify drag-and-drop)

The site is already built in the `dist/` folder, with your Supabase keys baked in.

1. Go to https://app.netlify.com/drop
2. Drag the **`dist`** folder onto the page.
3. You get an instant live URL. (Create a free account to keep it permanently and
   rename it.)

This also works the same way on **Cloudflare Pages**, **Vercel**, or **GitHub Pages** —
upload the `dist` folder or connect the project's Git repo. If a host rebuilds from
source, it reads the keys from the included `.env` file automatically.

## Option C — Run it on your own computer (to test)

```
npm install
npm run dev      # opens a local preview, e.g. http://localhost:5173
```

---

## One-time step to enable family sync (≈20 seconds)

Live scores and the news ticker work anywhere with no setup. To let the
commissioner's **Publish Live** button share the draw and any manual score fixes
with everyone, run this once in your Supabase project:

1. Open https://supabase.com → your project → **SQL Editor** → **New query**.
2. Paste and **Run**:

```sql
create policy "public_insert_game_state" on game_state
  for insert to anon with check (id = 1);
create policy "public_update_game_state" on game_state
  for update to anon using (id = 1) with check (id = 1);
```

(If it says a policy already exists, you're already set — nothing to do.)

That's it. The commissioner runs the draw + taps Publish Live; everyone else just
opens the link and watches it update.

---

## Make it feel like an app 📱

On a phone, open the link in the browser and choose **Add to Home Screen**
(iPhone: Share → Add to Home Screen; Android: ⋮ menu → Add to Home screen).
It then opens full-screen with the ⚽ icon, just like an app.

---

## Notes

- **Live scores** come from ESPN's free public World Cup scoreboard (FIFA doesn't
  offer an open feed a website can read). If you ever need to change the source,
  it's the one line at the top of `src/hooks/useLiveScores.ts`.
- Manual scores you type always override the live feed — handy for penalty
  shoot-outs or if the feed lags.
- Everyone's own timezone is picked from the menu top-right, so kick-off times
  show correctly wherever family members are.
