-- What a chair rental includes, picked from a fixed list in the app
alter table public.salons
  add column amenities text[] not null default '{}';
