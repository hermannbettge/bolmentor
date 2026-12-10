-- Public daily energy cache for the hermannbettge.de demo widget.
-- One row per calendar date (Europe/Berlin). No user data stored.
create table if not exists public_daily_cache (
  date        text        primary key,  -- YYYY-MM-DD (Europe/Berlin)
  content     text        not null,
  created_at  timestamptz not null default now()
);

-- Restrict access: the service role (server) may read and write.
-- Anonymous/public Supabase access is not needed — the server fetches on behalf of visitors.
alter table public_daily_cache enable row level security;

-- Service-role key bypasses RLS automatically, so no policy is required for the server.
-- If you ever need direct SQL inspection, use the Supabase dashboard (service role).
