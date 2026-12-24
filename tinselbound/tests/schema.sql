-- Run with: psql -v ON_ERROR_STOP=1 -f tests/schema.sql   (on an empty database, after stubbing Supabase)
\set ON_ERROR_STOP 1
set role anon;
do $$
declare c jsonb; v_id uuid; k text; t text; card jsonb; other jsonb;
begin
  c := public.create_recap(); v_id := (c->>'id')::uuid; k := c->>'key';
  card := jsonb_build_object('recipient','A','creator','B','songs','[]'::jsonb,'letter','hi','wishes','["x","y","z"]'::jsonb,
    'moments', jsonb_build_array(jsonb_build_object('photo', v_id||'/'||gen_random_uuid()||'.jpg','title','T','caption','C')),
    'photos', jsonb_build_array(jsonb_build_object('photo', v_id||'/'||gen_random_uuid()||'.jpg','caption','P')));
  assert not public.save_recap(v_id, 'wrong', card), 'wrong key saved';
  assert public.save_recap(v_id, k, card), 'save failed';
  assert public.save_recap(v_id, k, card), 'second save failed';
  assert public.get_recap_for_edit(v_id, 'wrong') is null, 'wrong key read';
  assert public.get_recap_for_edit(v_id, k)->'card' @> card, 'round trip';
  assert public.get_recap_for_edit(v_id, k)->>'token' is null, 'draft leaks token';
  assert public.publish_recap(v_id, 'wrong') is null, 'wrong key published';
  t := public.publish_recap(v_id, k);
  assert length(t) = 22, 'token length';
  assert public.get_live_recap(t) @> card, 'live read';
  assert public.get_live_recap('nope') is null, 'bad token';
  begin
    perform public.save_recap(v_id, k, jsonb_set(card, '{photos,0,photo}', '"11111111-1111-4111-8111-111111111111/11111111-1111-4111-8111-111111111111.jpg"'));
    raise exception 'foreign photo accepted';
  exception when check_violation then null; end;
  begin
    perform 1 from public.recaps; raise exception 'anon can read table';
  exception when insufficient_privilege then null; end;
  insert into storage.objects(bucket_id, name) values ('card-photos', v_id||'/'||gen_random_uuid()||'.jpg');
  begin
    insert into storage.objects(bucket_id, name) values ('card-photos', gen_random_uuid()||'/'||gen_random_uuid()||'.jpg');
    raise exception 'upload to unknown card accepted';
  exception when insufficient_privilege then null; end;
  c := public.create_recap();
  assert public.publish_recap((c->>'id')::uuid, c->>'key') is null, 'nameless card published';
end $$;
\echo schema ok
