create schema if not exists private;
revoke all on schema private from public;

create table public.group_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z2-9]{6}$'),
  host_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'lobby' check (status in ('lobby', 'result')),
  filters jsonb not null,
  candidate_food_ids integer[] not null check (cardinality(candidate_food_ids) between 1 and 154),
  selected_food_id integer check (
    selected_food_id is null or selected_food_id = any(candidate_food_ids)
  ),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

create table public.group_participants (
  room_id uuid not null references public.group_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 24),
  ready boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create table public.group_vetoes (
  room_id uuid not null references public.group_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  food_id integer not null,
  created_at timestamptz not null default now(),
  primary key (room_id, user_id, food_id),
  foreign key (room_id, user_id)
    references public.group_participants(room_id, user_id)
    on delete cascade
);

create index group_participants_user_id_idx
  on public.group_participants(user_id);
create index group_vetoes_room_id_idx
  on public.group_vetoes(room_id);
create index group_rooms_expires_at_idx
  on public.group_rooms(expires_at);

alter table public.group_rooms enable row level security;
alter table public.group_participants enable row level security;
alter table public.group_vetoes enable row level security;

create or replace function private.can_access_group(target_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.group_participants participant
    join public.group_rooms room on room.id = participant.room_id
    where participant.room_id = target_room_id
      and participant.user_id = (select auth.uid())
      and room.expires_at > now()
  );
$$;

create policy "members can read active rooms"
on public.group_rooms for select to authenticated
using (private.can_access_group(id));

create policy "members can read room participants"
on public.group_participants for select to authenticated
using (private.can_access_group(room_id));

create policy "members can read room vetoes"
on public.group_vetoes for select to authenticated
using (private.can_access_group(room_id));

grant select on public.group_rooms to authenticated;
grant select on public.group_participants to authenticated;
grant select on public.group_vetoes to authenticated;

create or replace function public.create_group_room(
  p_code text,
  p_nickname text,
  p_filters jsonb,
  p_candidate_food_ids integer[]
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  new_room_id uuid;
begin
  if current_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if trim(p_nickname) = '' or char_length(trim(p_nickname)) > 24 then
    raise exception 'NICKNAME_INVALID';
  end if;
  if p_code !~ '^[A-Z2-9]{6}$' then
    raise exception 'ROOM_CODE_INVALID';
  end if;
  if cardinality(p_candidate_food_ids) is null
    or cardinality(p_candidate_food_ids) < 1
    or cardinality(p_candidate_food_ids) > 154 then
    raise exception 'CANDIDATES_INVALID';
  end if;
  if exists (
    select 1
    from unnest(p_candidate_food_ids) candidate_id
    where candidate_id < 1 or candidate_id > 154
  ) then
    raise exception 'CANDIDATES_INVALID';
  end if;
  if (
    select count(*) from unnest(p_candidate_food_ids)
  ) <> (
    select count(distinct candidate_id)
    from unnest(p_candidate_food_ids) candidate_id
  ) then
    raise exception 'CANDIDATES_INVALID';
  end if;

  insert into public.group_rooms (
    code,
    host_id,
    filters,
    candidate_food_ids
  ) values (
    p_code,
    current_user_id,
    p_filters,
    p_candidate_food_ids
  ) returning id into new_room_id;

  insert into public.group_participants (room_id, user_id, nickname)
  values (new_room_id, current_user_id, trim(p_nickname));

  return new_room_id;
end;
$$;

create or replace function public.join_group_room(
  p_code text,
  p_nickname text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  target_room public.group_rooms%rowtype;
begin
  if current_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if trim(p_nickname) = '' or char_length(trim(p_nickname)) > 24 then
    raise exception 'NICKNAME_INVALID';
  end if;

  select * into target_room
  from public.group_rooms
  where code = upper(trim(p_code));

  if target_room.id is null then
    raise exception 'ROOM_NOT_FOUND';
  end if;
  if target_room.expires_at <= now() then
    raise exception 'ROOM_EXPIRED';
  end if;

  insert into public.group_participants (room_id, user_id, nickname)
  values (target_room.id, current_user_id, trim(p_nickname))
  on conflict (room_id, user_id)
  do update set nickname = excluded.nickname;

  return target_room.id;
end;
$$;

create or replace function public.set_group_ready(
  p_room_id uuid,
  p_ready boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.can_access_group(p_room_id) then
    raise exception 'ROOM_NOT_FOUND';
  end if;
  if exists (
    select 1 from public.group_rooms
    where id = p_room_id and status <> 'lobby'
  ) then
    raise exception 'ROOM_LOCKED';
  end if;

  update public.group_participants
  set ready = p_ready
  where room_id = p_room_id and user_id = auth.uid();
end;
$$;

create or replace function public.toggle_group_veto(
  p_room_id uuid,
  p_food_id integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  target_room public.group_rooms%rowtype;
  veto_count integer;
begin
  if not private.can_access_group(p_room_id) then
    raise exception 'ROOM_NOT_FOUND';
  end if;

  select * into target_room
  from public.group_rooms
  where id = p_room_id;

  if target_room.status <> 'lobby' then
    raise exception 'ROOM_LOCKED';
  end if;
  if not (p_food_id = any(target_room.candidate_food_ids)) then
    raise exception 'FOOD_NOT_CANDIDATE';
  end if;

  if exists (
    select 1 from public.group_vetoes
    where room_id = p_room_id
      and user_id = current_user_id
      and food_id = p_food_id
  ) then
    delete from public.group_vetoes
    where room_id = p_room_id
      and user_id = current_user_id
      and food_id = p_food_id;
    update public.group_participants
      set ready = false
      where room_id = p_room_id and user_id = current_user_id;
    return false;
  end if;

  select count(*) into veto_count
  from public.group_vetoes
  where room_id = p_room_id and user_id = current_user_id;

  if veto_count >= 3 then
    raise exception 'VETO_LIMIT';
  end if;

  insert into public.group_vetoes (room_id, user_id, food_id)
  values (p_room_id, current_user_id, p_food_id);
  update public.group_participants
    set ready = false
    where room_id = p_room_id and user_id = current_user_id;
  return true;
end;
$$;

create or replace function public.draw_group_room(p_room_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_room public.group_rooms%rowtype;
  chosen_food_id integer;
begin
  select * into target_room
  from public.group_rooms
  where id = p_room_id
  for update;

  if target_room.id is null or target_room.expires_at <= now() then
    raise exception 'ROOM_NOT_FOUND';
  end if;
  if target_room.host_id <> auth.uid() then
    raise exception 'HOST_ONLY';
  end if;
  if target_room.status <> 'lobby' or target_room.selected_food_id is not null then
    raise exception 'ROOM_LOCKED';
  end if;
  if (select count(*) from public.group_participants where room_id = p_room_id) < 2 then
    raise exception 'NEED_MORE_PARTICIPANTS';
  end if;
  if exists (
    select 1 from public.group_participants
    where room_id = p_room_id and ready = false
  ) then
    raise exception 'NOT_ALL_READY';
  end if;

  select candidate_id into chosen_food_id
  from unnest(target_room.candidate_food_ids) as candidate_id
  where not exists (
    select 1 from public.group_vetoes veto
    where veto.room_id = p_room_id and veto.food_id = candidate_id
  )
  order by random()
  limit 1;

  if chosen_food_id is null then
    raise exception 'NO_CANDIDATES';
  end if;

  update public.group_rooms
  set status = 'result', selected_food_id = chosen_food_id
  where id = p_room_id;

  return chosen_food_id;
end;
$$;

revoke all on function public.create_group_room(text, text, jsonb, integer[]) from public;
revoke all on function public.join_group_room(text, text) from public;
revoke all on function public.set_group_ready(uuid, boolean) from public;
revoke all on function public.toggle_group_veto(uuid, integer) from public;
revoke all on function public.draw_group_room(uuid) from public;

grant execute on function public.create_group_room(text, text, jsonb, integer[]) to authenticated;
grant execute on function public.join_group_room(text, text) to authenticated;
grant execute on function public.set_group_ready(uuid, boolean) to authenticated;
grant execute on function public.toggle_group_veto(uuid, integer) to authenticated;
grant execute on function public.draw_group_room(uuid) to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'group_rooms'
  ) then
    alter publication supabase_realtime add table public.group_rooms;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'group_participants'
  ) then
    alter publication supabase_realtime add table public.group_participants;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'group_vetoes'
  ) then
    alter publication supabase_realtime add table public.group_vetoes;
  end if;
end $$;
