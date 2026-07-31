-- Business profile fields consumed by the public landing + contact sections.
-- Apply via Supabase SQL editor.

alter table businesses
  add column if not exists tagline     text,
  add column if not exists description  text,
  add column if not exists hero_image   text,
  add column if not exists address      text,
  add column if not exists phone        text,
  add column if not exists email        text;
