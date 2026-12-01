-- Broadcast menu changes (sold out, price edits, new dishes) to open menu pages.
-- The menu is public (RLS lets anyone read it), so every viewer may receive these.
alter publication supabase_realtime add table public.menu_items;
