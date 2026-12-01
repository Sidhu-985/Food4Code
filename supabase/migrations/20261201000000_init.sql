-- Coconut (Food4Code) schema: profiles, menu, orders.

-- ---------- Profiles ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Security definer so RLS policies can check the role without recursion.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create policy "profiles: read own or admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

-- Create a profile row for every new auth user. Role always starts as 'user';
-- promotion to admin happens server-side with the service role key.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Menu ----------
create table public.menu_items (
  id bigint generated always as identity primary key,
  name text not null,
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  category text not null default 'Mains',
  image_url text,
  is_veg boolean not null default true,
  available boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.menu_items enable row level security;

create policy "menu: anyone can read" on public.menu_items
  for select using (true);
create policy "menu: admin insert" on public.menu_items
  for insert with check (public.is_admin());
create policy "menu: admin update" on public.menu_items
  for update using (public.is_admin()) with check (public.is_admin());
create policy "menu: admin delete" on public.menu_items
  for delete using (public.is_admin());

-- ---------- Orders ----------
create table public.orders (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'preparing', 'ready', 'completed', 'cancelled')),
  total numeric(10, 2) not null default 0,
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_user_id_idx on public.orders (user_id, created_at desc);
create index orders_status_idx on public.orders (status, created_at desc);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders (id) on delete cascade,
  menu_item_id bigint references public.menu_items (id) on delete set null,
  name text not null,
  price numeric(10, 2) not null,
  quantity int not null check (quantity > 0)
);

create index order_items_order_id_idx on public.order_items (order_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "orders: read own or admin" on public.orders
  for select using (user_id = auth.uid() or public.is_admin());
-- Only admins change status. Customers create orders through place_order().
create policy "orders: admin update" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

create policy "order_items: read own or admin" on public.order_items
  for select using (
    public.is_admin()
    or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger orders_touch_updated_at
  before update on public.orders
  for each row execute function public.touch_updated_at();

-- Customers may cancel their own order while it is still pending.
create or replace function public.cancel_order(p_order_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.orders
     set status = 'cancelled'
   where id = p_order_id
     and user_id = auth.uid()
     and status = 'pending';
  if not found then
    raise exception 'Order cannot be cancelled';
  end if;
end;
$$;

-- Place an order. Prices come from the menu table, never from the client.
-- p_items: [{"id": 1, "quantity": 2}, ...]
create or replace function public.place_order(p_items jsonb, p_note text default '')
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_order_id bigint;
  v_total numeric(10, 2);
  v_count int;
begin
  if v_user is null then
    raise exception 'You must be signed in to order';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty';
  end if;

  create temporary table _cart on commit drop as
    select (x ->> 'id')::bigint as id, sum((x ->> 'quantity')::int) as quantity
      from jsonb_array_elements(p_items) as x
     group by 1;

  if exists (select 1 from _cart where quantity is null or quantity < 1 or quantity > 50) then
    raise exception 'Invalid quantity';
  end if;

  select count(*) into v_count
    from _cart c join public.menu_items m on m.id = c.id and m.available;
  if v_count <> (select count(*) from _cart) then
    raise exception 'Some items are no longer available';
  end if;

  select sum(m.price * c.quantity) into v_total
    from _cart c join public.menu_items m on m.id = c.id;

  insert into public.orders (user_id, total, note)
  values (v_user, v_total, left(coalesce(p_note, ''), 500))
  returning id into v_order_id;

  insert into public.order_items (order_id, menu_item_id, name, price, quantity)
  select v_order_id, m.id, m.name, m.price, c.quantity
    from _cart c join public.menu_items m on m.id = c.id;

  return v_order_id;
end;
$$;

revoke execute on function public.place_order(jsonb, text) from public, anon;
revoke execute on function public.cancel_order(bigint) from public, anon;
grant execute on function public.place_order(jsonb, text) to authenticated;
grant execute on function public.cancel_order(bigint) to authenticated;

-- ---------- Realtime ----------
alter publication supabase_realtime add table public.orders;

-- ---------- Storage for dish photos ----------
insert into storage.buckets (id, name, public)
values ('menu-images', 'menu-images', true)
on conflict (id) do nothing;

create policy "menu images: public read" on storage.objects
  for select using (bucket_id = 'menu-images');
create policy "menu images: admin upload" on storage.objects
  for insert with check (bucket_id = 'menu-images' and public.is_admin());
create policy "menu images: admin update" on storage.objects
  for update using (bucket_id = 'menu-images' and public.is_admin());
create policy "menu images: admin delete" on storage.objects
  for delete using (bucket_id = 'menu-images' and public.is_admin());
