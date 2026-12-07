-- Optional price for each full 7 days booked. Anything left over is charged at the day rate.
alter table public.salons
  add column weekly_rate integer check (weekly_rate > 0); -- pence
