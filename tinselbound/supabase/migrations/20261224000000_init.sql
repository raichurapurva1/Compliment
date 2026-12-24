-- Tinselbound, phase 1.
-- Tables are closed to the API. Everything goes through the functions below: editing needs the
-- card's private edit key, reading needs the unguessable token of a card that is live.

create table public.recaps (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  edit_key_hash text not null,
  recipient_name text not null default '' check (char_length(recipient_name) <= 40),
  creator_name text not null default '' check (char_length(creator_name) <= 40),
  songs jsonb not null default '[]'
    check (jsonb_typeof(songs) = 'array' and jsonb_array_length(songs) <= 3 and pg_column_size(songs) < 8000),
  letter text not null default '' check (char_length(letter) <= 6000),
  wishes text[] not null default '{}' check (cardinality(wishes) <= 3 and char_length(array_to_string(wishes, '')) <= 600),
  status text not null default 'draft' check (status in ('draft', 'live')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.moments (
  recap_id uuid not null references public.recaps on delete cascade,
  sort_order smallint not null check (sort_order between 0 and 2),
  photo_path text not null default '',
  title text not null default '' check (char_length(title) <= 60),
  caption text not null default '' check (char_length(caption) <= 200),
  primary key (recap_id, sort_order),
  check (photo_path = '' or photo_path ~ ('^' || recap_id || '/[0-9a-f-]{36}\.(jpg|png|webp)$'))
);

create table public.photos (
  recap_id uuid not null references public.recaps on delete cascade,
  sort_order smallint not null check (sort_order between 0 and 11),
  photo_path text not null,
  caption text not null default '' check (char_length(caption) <= 120),
  primary key (recap_id, sort_order),
  check (photo_path ~ ('^' || recap_id || '/[0-9a-f-]{36}\.(jpg|png|webp)$'))
);

alter table public.recaps enable row level security;
alter table public.moments enable row level security;
alter table public.photos enable row level security;
revoke all on public.recaps, public.moments, public.photos from anon, authenticated;

create schema if not exists private;
revoke all on schema private from public;

create function private.random_key() returns text language sql volatile set search_path = '' as $$
  select rtrim(translate(encode(uuid_send(gen_random_uuid()), 'base64'), '+/', '-_'), '=')
$$;

create function private.hash_key(p_key text) returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(p_key, 'UTF8')), 'hex')
$$;

create function private.card_json(p_id uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'recipient', r.recipient_name,
    'creator', r.creator_name,
    'songs', r.songs,
    'letter', r.letter,
    'wishes', to_jsonb(r.wishes),
    'moments', coalesce((select jsonb_agg(jsonb_build_object(
        'photo', m.photo_path, 'title', m.title, 'caption', m.caption) order by m.sort_order)
      from public.moments m where m.recap_id = r.id), '[]'),
    'photos', coalesce((select jsonb_agg(jsonb_build_object(
        'photo', p.photo_path, 'caption', p.caption) order by p.sort_order)
      from public.photos p where p.recap_id = r.id), '[]'))
  from public.recaps r where r.id = p_id
$$;

create function public.create_recap() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_id uuid;
  v_key text := private.random_key() || private.random_key();
begin
  insert into public.recaps (token, edit_key_hash)
  values (private.random_key(), private.hash_key(v_key)) returning id into v_id;
  return jsonb_build_object('id', v_id, 'key', v_key);
end $$;

-- Returns null when the id or key is wrong.
create function public.get_recap_for_edit(p_id uuid, p_key text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'card', private.card_json(r.id),
    'token', case when r.status = 'live' then r.token end)
  from public.recaps r where r.id = p_id and r.edit_key_hash = private.hash_key(p_key)
$$;

-- Replaces the whole card in one transaction, so a half-finished save is never visible.
create function public.save_recap(p_id uuid, p_key text, p_card jsonb) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
begin
  update public.recaps set
    recipient_name = coalesce(p_card->>'recipient', ''),
    creator_name = coalesce(p_card->>'creator', ''),
    songs = coalesce(p_card->'songs', '[]'),
    letter = coalesce(p_card->>'letter', ''),
    wishes = array(select jsonb_array_elements_text(coalesce(p_card->'wishes', '[]'))),
    updated_at = now()
  where id = p_id and edit_key_hash = private.hash_key(p_key);
  if not found then return false; end if;

  delete from public.moments where recap_id = p_id;
  insert into public.moments (recap_id, sort_order, photo_path, title, caption)
  select p_id, o - 1, coalesce(m->>'photo', ''), coalesce(m->>'title', ''), coalesce(m->>'caption', '')
  from jsonb_array_elements(coalesce(p_card->'moments', '[]')) with ordinality as t(m, o);

  delete from public.photos where recap_id = p_id;
  insert into public.photos (recap_id, sort_order, photo_path, caption)
  select p_id, o - 1, p->>'photo', coalesce(p->>'caption', '')
  from jsonb_array_elements(coalesce(p_card->'photos', '[]')) with ordinality as t(p, o);
  return true;
end $$;

create function public.publish_recap(p_id uuid, p_key text) returns text
language sql volatile security definer set search_path = '' as $$
  update public.recaps set status = 'live', updated_at = now()
  where id = p_id and edit_key_hash = private.hash_key(p_key) and recipient_name <> '' and creator_name <> ''
  returning token
$$;

create function public.get_live_recap(p_token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select private.card_json(r.id) from public.recaps r where r.token = p_token and r.status = 'live'
$$;

-- Uploads are accepted only into the folder of an existing card, 60 files at most.
create function public.card_accepts_upload(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$'
    and exists (select 1 from public.recaps r where r.id::text = split_part(p_name, '/', 1))
    and (select count(*) from storage.objects o
         where o.bucket_id = 'card-photos' and o.name like split_part(p_name, '/', 1) || '/%') < 60
$$;

revoke all on all functions in schema private from public;
revoke all on function public.create_recap(), public.get_recap_for_edit(uuid, text),
  public.save_recap(uuid, text, jsonb), public.publish_recap(uuid, text),
  public.get_live_recap(text), public.card_accepts_upload(text) from public;
grant execute on function public.create_recap(), public.get_recap_for_edit(uuid, text),
  public.save_recap(uuid, text, jsonb), public.publish_recap(uuid, text),
  public.get_live_recap(text), public.card_accepts_upload(text) to anon, authenticated;

-- Files open only at their exact random address. With no select policy the bucket cannot be listed.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('card-photos', 'card-photos', true, 4194304, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Upload into an existing card" on storage.objects for insert to anon, authenticated
with check (bucket_id = 'card-photos' and public.card_accepts_upload(name));
