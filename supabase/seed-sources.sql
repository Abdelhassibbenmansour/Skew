-- biasly — scrape sources seed.
--
-- Run in Supabase Dashboard → SQL Editor after supabase/schema.sql.
-- Safe to re-run (on conflict do nothing).
--
-- listing_url must be the outlet's homepage entry page (AGENTS.md §9). Add more
-- sources the same way, using real homepage URLs only. parser_strategy picks
-- the parsing rules in lib/parsing/strategies (null → generic).

insert into public.sources (name, listing_url, parser_strategy, is_active)
values ('BBC News', 'https://www.bbc.com/news', 'bbc', true)
on conflict (listing_url) do nothing;
