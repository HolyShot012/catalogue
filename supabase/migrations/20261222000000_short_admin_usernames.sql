-- Allow 2-character admin usernames (e.g. "vu").
alter table public.admin_users drop constraint admin_users_username_check;
alter table public.admin_users
  add constraint admin_users_username_check check (username ~ '^[a-z0-9._-]{2,50}$');
