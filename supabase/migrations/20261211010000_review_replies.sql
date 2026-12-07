-- A salon owner can answer a review of their own salon, once, and change or remove the answer.
-- They can read their salons' reviews and change only the reply text; the time is set here.

alter table public.reviews
  add column owner_reply text check (char_length(owner_reply) <= 1000),
  add column owner_reply_at timestamptz;

grant update (owner_reply) on public.reviews to authenticated;

create policy "owner reads reviews of own salons" on public.reviews for select to authenticated
  using (public.owns_salon(salon_id::text));
create policy "owner replies" on public.reviews for update to authenticated
  using (public.owns_salon(salon_id::text))
  with check (public.owns_salon(salon_id::text));

create function public.stamp_review_reply() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.owner_reply := nullif(btrim(new.owner_reply), '');
  new.owner_reply_at := case when new.owner_reply is null then null else now() end;
  return new;
end $$;

create trigger stamp_review_reply
  before update of owner_reply on public.reviews
  for each row execute function public.stamp_review_reply();

-- The public list now carries the id (so the owner can reply) and the reply
drop function public.salon_reviews(uuid);
create function public.salon_reviews(p_salon_id uuid)
returns table (
  id uuid, rating smallint, comment text, created_at timestamptz, reviewer text,
  owner_reply text, owner_reply_at timestamptz
)
language sql stable security definer set search_path = '' as $$
  select r.id, r.rating, r.comment, r.created_at,
         coalesce(nullif(split_part(coalesce(p.full_name, ''), ' ', 1), ''), 'A hairdresser'),
         r.owner_reply, r.owner_reply_at
  from public.reviews r
  join public.profiles p on p.id = r.hairdresser_id
  where r.salon_id = p_salon_id
  order by r.created_at desc;
$$;

revoke execute on function public.salon_reviews(uuid) from public;
grant execute on function public.salon_reviews(uuid) to anon, authenticated, service_role;
