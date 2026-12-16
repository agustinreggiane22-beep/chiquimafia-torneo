-- CMC: base inicial para un proyecto de PRUEBA nuevo de Supabase.
-- No migra la planilla ni activa calificaciones en el torneo actual.
begin;
create schema if not exists cmc_private;
revoke all on schema cmc_private from public, anon, authenticated;

create table if not exists public.cmc_tournaments (
 id uuid primary key default gen_random_uuid(),
 name text not null check(char_length(name) between 1 and 80),
 timezone text not null default 'America/Argentina/Buenos_Aires',
 rating_min_votes smallint not null default 3 check(rating_min_votes between 1 and 16),
 created_at timestamptz not null default now()
);
create table if not exists public.cmc_memberships (
 tournament_id uuid not null references public.cmc_tournaments(id),
 user_id uuid not null references auth.users(id),
 role text not null default 'player' check(role in ('admin','player')),
 active boolean not null default true,
 primary key(tournament_id,user_id)
);
create table if not exists public.cmc_players (
 id uuid primary key default gen_random_uuid(),
 tournament_id uuid not null references public.cmc_tournaments(id),
 user_id uuid references auth.users(id),
 name text not null check(char_length(name) between 1 and 60),
 display_name text,
 avatar_path text,
 active boolean not null default true,
 unique(id,tournament_id), unique(tournament_id,user_id)
);
create table if not exists public.cmc_matches (
 id uuid primary key default gen_random_uuid(),
 tournament_id uuid not null references public.cmc_tournaments(id),
 number integer not null check(number>0),
 status text not null default 'scheduled' check(status in ('scheduled','finalized')),
 kickoff_at timestamptz,
 white_goals integer check(white_goals>=0),
 black_goals integer check(black_goals>=0),
 voting_opens_at timestamptz,
 voting_closes_at timestamptz,
 unique(id,tournament_id),unique(tournament_id,number),
 check(voting_closes_at is null or voting_opens_at is not null and voting_closes_at>voting_opens_at),
 check(status<>'finalized' or white_goals is not null and black_goals is not null)
);
create table if not exists public.cmc_match_participants (
 match_id uuid not null,
 tournament_id uuid not null,
 player_id uuid not null,
 team text not null check(team in ('white','black')),
 kind text not null default 'starter' check(kind in ('starter','reserve')),
 played boolean not null default false,
 field_slot smallint check(field_slot between 1 and 8),
 replaced_player_id uuid,
 primary key(match_id,player_id),
 foreign key(match_id,tournament_id) references public.cmc_matches(id,tournament_id),
 foreign key(player_id,tournament_id) references public.cmc_players(id,tournament_id),
 foreign key(match_id,replaced_player_id) references public.cmc_match_participants(match_id,player_id),
 check(replaced_player_id is null or replaced_player_id<>player_id),
 check(kind<>'starter' or field_slot is not null)
);
create unique index if not exists cmc_one_played_field_slot on public.cmc_match_participants(match_id,team,field_slot) where played and field_slot is not null;
create unique index if not exists cmc_initial_field_slot on public.cmc_match_participants(match_id,team,field_slot) where kind='starter';
create index if not exists cmc_players_user on public.cmc_players(user_id,tournament_id);
create index if not exists cmc_participants_match_team on public.cmc_match_participants(match_id,team,played);

create table if not exists cmc_private.ballots (
 id uuid primary key default gen_random_uuid(),
 match_id uuid not null references public.cmc_matches(id),
 voter_player_id uuid not null,
 voter_user_id uuid not null references auth.users(id),
 mvp_player_id uuid not null,
 submitted_at timestamptz not null default now(),
 unique(match_id,voter_player_id), unique(match_id,voter_user_id), unique(id,match_id),
 foreign key(match_id,voter_player_id) references public.cmc_match_participants(match_id,player_id),
 foreign key(match_id,mvp_player_id) references public.cmc_match_participants(match_id,player_id),
 check(voter_player_id<>mvp_player_id)
);
create table if not exists cmc_private.ratings (
 ballot_id uuid not null,
 match_id uuid not null,
 target_player_id uuid not null,
 note numeric(3,1) not null check(note between 1 and 10 and note*2=trunc(note*2)),
 primary key(ballot_id,target_player_id),
 foreign key(ballot_id,match_id) references cmc_private.ballots(id,match_id) on delete cascade,
 foreign key(match_id,target_player_id) references public.cmc_match_participants(match_id,player_id)
);
create index if not exists cmc_ratings_match_target on cmc_private.ratings(match_id,target_player_id);
alter table cmc_private.ballots enable row level security;
alter table cmc_private.ratings enable row level security;
revoke all on all tables in schema cmc_private from public,anon,authenticated;

create or replace function public.cmc_is_member(p_tournament uuid) returns boolean
 language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.cmc_memberships m where m.tournament_id=p_tournament and m.user_id=auth.uid() and m.active);
$$;
create or replace function public.cmc_is_admin(p_tournament uuid) returns boolean
 language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.cmc_memberships m where m.tournament_id=p_tournament and m.user_id=auth.uid() and m.active and m.role='admin');
$$;

alter table public.cmc_tournaments enable row level security;
alter table public.cmc_memberships enable row level security;
alter table public.cmc_players enable row level security;
alter table public.cmc_matches enable row level security;
alter table public.cmc_match_participants enable row level security;
drop policy if exists cmc_tournaments_read on public.cmc_tournaments;
create policy cmc_tournaments_read on public.cmc_tournaments for select to authenticated using(public.cmc_is_member(id));
drop policy if exists cmc_tournaments_admin on public.cmc_tournaments;
create policy cmc_tournaments_admin on public.cmc_tournaments for all to authenticated using(public.cmc_is_admin(id)) with check(public.cmc_is_admin(id));
drop policy if exists cmc_memberships_read on public.cmc_memberships;
create policy cmc_memberships_read on public.cmc_memberships for select to authenticated using(user_id=auth.uid() or public.cmc_is_admin(tournament_id));
drop policy if exists cmc_memberships_admin on public.cmc_memberships;
create policy cmc_memberships_admin on public.cmc_memberships for all to authenticated using(public.cmc_is_admin(tournament_id)) with check(public.cmc_is_admin(tournament_id));
drop policy if exists cmc_players_read on public.cmc_players;
create policy cmc_players_read on public.cmc_players for select to authenticated using(public.cmc_is_member(tournament_id));
drop policy if exists cmc_players_admin on public.cmc_players;
create policy cmc_players_admin on public.cmc_players for all to authenticated using(public.cmc_is_admin(tournament_id)) with check(public.cmc_is_admin(tournament_id));
drop policy if exists cmc_matches_read on public.cmc_matches;
create policy cmc_matches_read on public.cmc_matches for select to authenticated using(public.cmc_is_member(tournament_id));
drop policy if exists cmc_matches_admin on public.cmc_matches;
create policy cmc_matches_admin on public.cmc_matches for all to authenticated using(public.cmc_is_admin(tournament_id)) with check(public.cmc_is_admin(tournament_id));
drop policy if exists cmc_participants_read on public.cmc_match_participants;
create policy cmc_participants_read on public.cmc_match_participants for select to authenticated using(public.cmc_is_member(tournament_id));
drop policy if exists cmc_participants_admin on public.cmc_match_participants;
create policy cmc_participants_admin on public.cmc_match_participants for all to authenticated using(public.cmc_is_admin(tournament_id)) with check(public.cmc_is_admin(tournament_id));

-- Crear un torneo nuevo da rol admin únicamente sobre ese torneo.
create or replace function public.cmc_create_tournament(p_name text) returns uuid
 language plpgsql security definer set search_path='' as $$
declare v_id uuid;
begin
 if auth.uid() is null then raise exception 'Iniciá sesión.'; end if;
 if p_name is null or char_length(trim(p_name)) not between 1 and 80 then raise exception 'Nombre inválido.'; end if;
 insert into public.cmc_tournaments(name) values(trim(p_name)) returning id into v_id;
 insert into public.cmc_memberships(tournament_id,user_id,role) values(v_id,auth.uid(),'admin');
 return v_id;
end $$;

create or replace function public.cmc_admin_link_player(p_tournament uuid,p_player uuid,p_user uuid) returns void
 language plpgsql security definer set search_path='' as $$
begin
 if not public.cmc_is_admin(p_tournament) then raise exception 'Solo el administrador puede vincular cuentas.'; end if;
 update public.cmc_players set user_id=p_user where id=p_player and tournament_id=p_tournament;
 if not found then raise exception 'Jugador no encontrado en este torneo.'; end if;
 insert into public.cmc_memberships(tournament_id,user_id,role) values(p_tournament,p_user,'player')
 on conflict(tournament_id,user_id) do update set active=true;
end $$;

create or replace function public.cmc_update_my_profile(p_tournament uuid,p_display_name text,p_avatar_path text) returns void
 language plpgsql security definer set search_path='' as $$
begin
 if not public.cmc_is_member(p_tournament) then raise exception 'No pertenecés a este torneo.'; end if;
 if p_display_name is not null and char_length(trim(p_display_name)) not between 1 and 60 then raise exception 'Nombre inválido.'; end if;
 if p_avatar_path is not null and (p_avatar_path not like p_tournament::text||'/'||auth.uid()::text||'/%' or position('..' in p_avatar_path)>0 or char_length(p_avatar_path)>300) then raise exception 'La foto debe pertenecer a tu perfil.'; end if;
 update public.cmc_players set display_name=trim(p_display_name),avatar_path=p_avatar_path where tournament_id=p_tournament and user_id=auth.uid();
 if not found then raise exception 'La cuenta todavía no está vinculada a un jugador.'; end if;
end $$;

-- Bloquear la participación al empezar a votar evita invalidar votos silenciosamente.
-- Un futuro flujo de correcciones auditadas deberá tratar esos cambios expresamente.
create or replace function cmc_private.guard_participants() returns trigger
 language plpgsql security definer set search_path='' as $$
declare v_match uuid; v_out public.cmc_match_participants%rowtype;
begin
 if tg_op='DELETE' then v_match=old.match_id; else v_match=new.match_id; end if;
 if tg_op='UPDATE' and (new.match_id<>old.match_id or new.player_id<>old.player_id) then raise exception 'No se puede reasignar la identidad de una participación.'; end if;
 perform 1 from public.cmc_matches where id=v_match for update;
 if exists(select 1 from cmc_private.ballots where match_id=v_match) then raise exception 'La participación ya tiene votos. Requiere una corrección auditada.'; end if;
 if tg_op<>'DELETE' then
  if (select count(*) from public.cmc_match_participants p where p.match_id=new.match_id and p.kind=new.kind and p.player_id<>new.player_id)>=(case when new.kind='starter' then 16 else 2 end) then raise exception 'Máximo 16 titulares y 2 suplentes.'; end if;
  if exists(select 1 from public.cmc_match_participants p where p.match_id=new.match_id and p.replaced_player_id=new.player_id and p.played and p.team<>new.team) then raise exception 'El reemplazado debe permanecer en el equipo de su suplente.'; end if;
 end if;
 if tg_op<>'DELETE' and new.replaced_player_id is not null then
  select * into v_out from public.cmc_match_participants where match_id=new.match_id and player_id=new.replaced_player_id;
  if not found or v_out.team<>new.team or v_out.played then raise exception 'El reemplazado debe ser del mismo equipo y no haber jugado.'; end if;
 end if;
 if tg_op<>'DELETE' and new.played and exists(select 1 from public.cmc_match_participants where match_id=new.match_id and replaced_player_id=new.player_id and played) then raise exception 'Ese jugador ya fue reemplazado por no haber jugado.'; end if;
 if tg_op='DELETE' then return old; else return new; end if;
end $$;
drop trigger if exists cmc_guard_participants on public.cmc_match_participants;
create trigger cmc_guard_participants before insert or update or delete on public.cmc_match_participants for each row execute function cmc_private.guard_participants();
create unique index if not exists cmc_unique_replacement on public.cmc_match_participants(match_id,replaced_player_id) where played and replaced_player_id is not null;

create or replace function public.cmc_submit_ballot(p_match uuid,p_notes jsonb,p_mvp uuid) returns uuid
 language plpgsql security definer set search_path='' as $$
declare v_match public.cmc_matches%rowtype; v_voter public.cmc_match_participants%rowtype;
 v_required integer; v_ballot uuid; v_item record; v_note numeric;
begin
 if auth.uid() is null then raise exception 'Iniciá sesión.'; end if;
 select * into v_match from public.cmc_matches where id=p_match;
 if not found or not public.cmc_is_member(v_match.tournament_id) then raise exception 'Partido no disponible.'; end if;
 select * into v_match from public.cmc_matches where id=p_match for update;
 if v_match.status<>'finalized' or v_match.voting_opens_at is null or v_match.voting_closes_at is null or clock_timestamp()<v_match.voting_opens_at or clock_timestamp()>=v_match.voting_closes_at then raise exception 'La votación no está abierta.'; end if;
 select mp.* into v_voter from public.cmc_match_participants mp join public.cmc_players p on p.id=mp.player_id
 where mp.match_id=p_match and mp.played and p.user_id=auth.uid();
 if not found then raise exception 'Solo pueden votar quienes jugaron.'; end if;
 if exists(select 1 from cmc_private.ballots where match_id=p_match and (voter_player_id=v_voter.player_id or voter_user_id=auth.uid())) then raise exception 'Tu votación ya fue enviada.'; end if;
 if p_mvp is null or p_mvp=v_voter.player_id or not exists(select 1 from public.cmc_match_participants where match_id=p_match and player_id=p_mvp and played) then raise exception 'MVP inválido. No podés elegirte.'; end if;
 if p_notes is null or jsonb_typeof(p_notes)<>'object' then raise exception 'Completá todas las notas.'; end if;
 select count(*) into v_required from public.cmc_match_participants where match_id=p_match and played and team=v_voter.team and player_id<>v_voter.player_id;
 if (select count(*) from jsonb_object_keys(p_notes))<>v_required then raise exception 'Calificá a todos tus compañeros, sin incluirte ni incluir rivales.'; end if;
 for v_item in select key,value from jsonb_each(p_notes) loop
  if not exists(select 1 from public.cmc_match_participants where match_id=p_match and played and team=v_voter.team and player_id<>v_voter.player_id and player_id::text=v_item.key) then raise exception 'Solo podés calificar a tus compañeros.'; end if;
  if jsonb_typeof(v_item.value)<>'number' then raise exception 'Nota inválida.'; end if;
  v_note=(v_item.value#>>'{}')::numeric;
  if v_note<1 or v_note>10 or v_note*2<>trunc(v_note*2) then raise exception 'La nota debe estar entre 1 y 10, en pasos de 0,5.'; end if;
 end loop;
 insert into cmc_private.ballots(match_id,voter_player_id,voter_user_id,mvp_player_id) values(p_match,v_voter.player_id,auth.uid(),p_mvp) returning id into v_ballot;
 insert into cmc_private.ratings(ballot_id,match_id,target_player_id,note)
 select v_ballot,p_match,key::uuid,(value#>>'{}')::numeric from jsonb_each(p_notes);
 return v_ballot;
end $$;

create or replace function public.cmc_public_ratings(p_match uuid)
 returns table(player_id uuid,average_note numeric,vote_count bigint)
 language plpgsql stable security definer set search_path='' as $$
declare v_tournament uuid; v_minimum integer;
begin
 select m.tournament_id,t.rating_min_votes into v_tournament,v_minimum from public.cmc_matches m join public.cmc_tournaments t on t.id=m.tournament_id where m.id=p_match;
 if not found or not public.cmc_is_member(v_tournament) then raise exception 'Partido no disponible.'; end if;
 return query select mp.player_id,case when count(r.note)>=v_minimum then round(avg(r.note),1) else null end,count(r.note)
 from public.cmc_match_participants mp left join cmc_private.ratings r on r.match_id=mp.match_id and r.target_player_id=mp.player_id
 where mp.match_id=p_match and mp.played group by mp.player_id;
end $$;

create or replace function public.cmc_my_ballot(p_match uuid) returns jsonb
 language plpgsql stable security definer set search_path='' as $$
declare v_tournament uuid; v_result jsonb;
begin
 select tournament_id into v_tournament from public.cmc_matches where id=p_match;
 if not found or not public.cmc_is_member(v_tournament) then raise exception 'Partido no disponible.'; end if;
 select jsonb_build_object('mvp',b.mvp_player_id,'submittedAt',b.submitted_at,'notes',coalesce((select jsonb_object_agg(r.target_player_id,r.note) from cmc_private.ratings r where r.ballot_id=b.id),'{}'::jsonb)) into v_result from cmc_private.ballots b where b.match_id=p_match and b.voter_user_id=auth.uid();
 return v_result;
end $$;

create or replace function public.cmc_admin_ballots(p_match uuid)
 returns table(voter_player_id uuid,mvp_player_id uuid,notes jsonb,submitted_at timestamptz)
 language plpgsql stable security definer set search_path='' as $$
declare v_tournament uuid;
begin
 select tournament_id into v_tournament from public.cmc_matches where id=p_match;
 if not found or not public.cmc_is_admin(v_tournament) then raise exception 'Solo el administrador puede revisar votos individuales.'; end if;
 return query select b.voter_player_id,b.mvp_player_id,coalesce((select jsonb_object_agg(r.target_player_id,r.note) from cmc_private.ratings r where r.ballot_id=b.id),'{}'::jsonb),b.submitted_at from cmc_private.ballots b where b.match_id=p_match;
end $$;

revoke all on public.cmc_tournaments,public.cmc_memberships,public.cmc_players,public.cmc_matches,public.cmc_match_participants from public,anon,authenticated;
grant usage on schema public to authenticated;
grant select,insert,update,delete on public.cmc_tournaments,public.cmc_memberships,public.cmc_players,public.cmc_matches,public.cmc_match_participants to authenticated;
revoke all on all functions in schema cmc_private from public,anon,authenticated;
revoke all on function public.cmc_is_member(uuid),public.cmc_is_admin(uuid),public.cmc_create_tournament(text),public.cmc_admin_link_player(uuid,uuid,uuid),public.cmc_update_my_profile(uuid,text,text),public.cmc_submit_ballot(uuid,jsonb,uuid),public.cmc_public_ratings(uuid),public.cmc_my_ballot(uuid),public.cmc_admin_ballots(uuid) from public,anon;
grant execute on function public.cmc_is_member(uuid),public.cmc_is_admin(uuid),public.cmc_create_tournament(text),public.cmc_admin_link_player(uuid,uuid,uuid),public.cmc_update_my_profile(uuid,text,text),public.cmc_submit_ballot(uuid,jsonb,uuid),public.cmc_public_ratings(uuid),public.cmc_my_ballot(uuid),public.cmc_admin_ballots(uuid) to authenticated;
commit;
