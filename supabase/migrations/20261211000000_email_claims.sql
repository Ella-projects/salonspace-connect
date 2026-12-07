-- Each kind of email is recorded once per booking. The notifier writes the record before it
-- sends, so two runs at the same moment cannot both send, and removes it if the send fails
-- so the next run tries again.

delete from public.email_notifications a
using public.email_notifications b
where a.booking_id = b.booking_id
  and a.notification_type = b.notification_type
  and (a.created_at, a.id) > (b.created_at, b.id);

create unique index email_notifications_once
  on public.email_notifications (booking_id, notification_type);

-- Hairdressers' confirmations used to be sent without a record. Mark the existing bookings
-- as done so the first run does not email everyone again.
insert into public.email_notifications (booking_id, notification_type, recipient_email, recipient_name)
select b.id, 'hairdresser_confirmation', p.email, p.full_name
from public.bookings b
join public.profiles p on p.id = b.hairdresser_id
where p.email is not null
on conflict do nothing;
