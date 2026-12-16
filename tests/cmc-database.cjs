// Run with CMC_PGLITE_MODULE pointing to an installation of @electric-sql/pglite.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {PGlite}=require(process.env.CMC_PGLITE_MODULE||path.join(__dirname,'../backend/supabase/node_modules/@electric-sql/pglite'));
(async()=>{const db=new PGlite();try{
 await db.exec(`create role anon nologin;create role authenticated nologin;create schema auth;create table auth.users(id uuid primary key,email text);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth to authenticated,anon;grant execute on function auth.uid() to authenticated,anon;`);
 const sql=fs.readFileSync(path.join(__dirname,'../backend/supabase/001_cmc_core.sql'),'utf8');await db.exec(sql);
 const uid=i=>'10000000-0000-4000-8000-'+String(i).padStart(12,'0'),pid=i=>'20000000-0000-4000-8000-'+String(i).padStart(12,'0');
 for(let i=0;i<20;i++)await db.query('insert into auth.users(id,email) values($1,$2)',[uid(i),'person'+i+'@example.invalid']);
 const as=async(i,role='authenticated')=>{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[i===null?'':uid(i)]);await db.exec('set role '+role)};
 await as(0);const tournament=(await db.query("select public.cmc_create_tournament('CMC prueba') as id")).rows[0].id;
 for(let i=0;i<18;i++){await db.query('insert into public.cmc_players(id,tournament_id,name) values($1,$2,$3)',[pid(i),tournament,'Jugador '+i]);await db.query('select public.cmc_admin_link_player($1,$2,$3)',[tournament,pid(i),uid(i)])}
 assert.equal((await db.query('select public.cmc_is_admin($1) as ok',[tournament])).rows[0].ok,true);
 const matchId=i=>'30000000-0000-4000-8000-'+String(i).padStart(12,'0');
 async function match(number){await as(0);await db.query("insert into public.cmc_matches(id,tournament_id,number,status,white_goals,black_goals,voting_opens_at,voting_closes_at) values($1,$2,$3,'finalized',3,1,now()-interval '1 hour',now()+interval '47 hours')",[matchId(number),tournament,number]);for(let i=0;i<18;i++)await db.query('insert into public.cmc_match_participants(match_id,tournament_id,player_id,team,kind,played,field_slot) values($1,$2,$3,$4,$5,$6,$7)',[matchId(number),tournament,pid(i),i<8||i===16?'white':'black',i<16?'starter':'reserve',i<16,i<16?i%8+1:null]);}
 await match(1);
 await db.query('insert into public.cmc_players(id,tournament_id,name) values($1,$2,$3)',[pid(18),tournament,'Reserva extra']);for(const kind of ['starter','reserve'])await assert.rejects(()=>db.query('insert into public.cmc_match_participants(match_id,tournament_id,player_id,team,kind,played,field_slot) values($1,$2,$3,$4,$5,false,$6)',[matchId(1),tournament,pid(18),'white',kind,kind==='starter'?1:null]),/Máximo 16 titulares y 2 suplentes/);
 const notes=(voter,ids,value=7)=>Object.fromEntries(ids.filter(i=>i!==voter).map(i=>[pid(i),value]));
 const whites=Array.from({length:8},(_,i)=>i);const submit=(number,payload,mvp=8)=>db.query('select public.cmc_submit_ballot($1,$2::jsonb,$3) as id',[matchId(number),JSON.stringify(payload),pid(mvp)]);
 await as(1);assert.equal((await db.query('select * from public.cmc_matches')).rows.length,1);
 await assert.rejects(()=>db.query('select * from cmc_private.ballots'),/permission denied/);
 await assert.rejects(()=>db.query('select * from public.cmc_admin_ballots($1)',[matchId(1)]),/Solo el administrador/);
 assert.equal((await db.query("update public.cmc_memberships set role='admin' where tournament_id=$1 and user_id=$2 returning role",[tournament,uid(1)])).rows.length,0);
 assert.equal((await db.query('select public.cmc_is_admin($1) as ok',[tournament])).rows[0].ok,false);
 await assert.rejects(()=>db.query('select public.cmc_admin_link_player($1,$2,$3)',[tournament,pid(0),uid(1)]),/Solo el administrador/);
 await db.query('select public.cmc_update_my_profile($1,$2,$3)',[tournament,'Mi apodo',tournament+'/'+uid(1)+'/photo.webp']);
 await assert.rejects(()=>db.query('select public.cmc_update_my_profile($1,$2,$3)',[tournament,'Otro',tournament+'/'+uid(0)+'/photo.webp']),/foto debe pertenecer/);
 for(const payload of [{},notes(1,whites.slice(0,7)),{...notes(1,whites),[pid(1)]:7},{...notes(1,whites),[pid(0)]:11},{...notes(1,whites),[pid(0)]:'7'},{...notes(1,whites),[pid(0)]:6.2},{...notes(1,whites),[pid(0)]:undefined,[pid(8)]:7}])await assert.rejects(()=>submit(1,payload));
 await assert.rejects(()=>submit(1,notes(1,whites),1),/MVP inválido/);await assert.rejects(()=>submit(1,notes(1,whites),16),/MVP inválido/);
 await as(16);await assert.rejects(()=>submit(1,notes(16,whites)),/Solo pueden votar quienes jugaron/);
 await as(null,'anon');await assert.rejects(()=>db.query('select * from public.cmc_matches'),/permission denied/);await assert.rejects(()=>submit(1,notes(1,whites)),/permission denied/);
 await as(19);const other=(await db.query("select public.cmc_create_tournament('Otro torneo') as id")).rows[0].id;assert.notEqual(tournament,other);assert.equal((await db.query('select * from public.cmc_matches')).rows.length,0);await assert.rejects(()=>db.query('select * from public.cmc_public_ratings($1)',[matchId(1)]),/Partido no disponible/);await assert.rejects(()=>submit(1,notes(1,whites)),/Partido no disponible/);
 await db.exec('reset role');assert.equal(Number((await db.query('select count(*) as n from cmc_private.ballots')).rows[0].n),0,'failed operations wrote no partial ballots');
 console.log('PASS: roles, tournament isolation, private raw votes, profile ownership, invalid/self/opponent/incomplete notes and unused-reserve rejection.');
 for(const [i,value]of [[0,4],[1,10],[2,7]]){await as(i);await submit(1,notes(i,whites,value))}
 await as(0);await assert.rejects(()=>submit(1,notes(0,whites)),/ya fue enviada/);const raw=(await db.query('select * from public.cmc_admin_ballots($1)',[matchId(1)])).rows;assert.equal(raw.length,3);assert.equal(Object.keys(raw[0].notes).length,7);
 await as(3);const publicRows=(await db.query('select * from public.cmc_public_ratings($1)',[matchId(1)])).rows;assert.equal(publicRows.length,16);const rated=publicRows.find(r=>r.player_id===pid(3));assert.equal(Number(rated.vote_count),3);assert.equal(Number(rated.average_note),7);assert.equal(publicRows.find(r=>r.player_id===pid(0)).average_note,null);assert.deepEqual(Object.keys(rated).sort(),['average_note','player_id','vote_count']);assert.equal((await db.query('select public.cmc_my_ballot($1) as ballot',[matchId(1)])).rows[0].ballot,null);
 await as(1);const own=(await db.query('select public.cmc_my_ballot($1) as ballot',[matchId(1)])).rows[0].ballot;assert.equal(own.mvp,pid(8));assert.equal(Object.keys(own.notes).length,7);
 await as(0);await assert.rejects(()=>db.query('update public.cmc_match_participants set played=false where match_id=$1 and player_id=$2',[matchId(1),pid(3)]),/ya tiene votos/);
 await db.query("update public.cmc_matches set voting_closes_at=now()-interval '1 second' where id=$1",[matchId(1)]);await as(3);await assert.rejects(()=>submit(1,notes(3,whites)),/no está abierta/);
 console.log('PASS: complete atomic bundles, one vote, correct averages, public aggregates only, own receipt, admin review, participant lock and server deadline.');
 await match(2);await db.query('update public.cmc_match_participants set played=true where match_id=$1 and player_id=$2',[matchId(2),pid(16)]);await as(16);await submit(2,notes(16,whites));assert.equal((await db.query('select * from public.cmc_match_participants where match_id=$1 and played',[matchId(2)])).rows.length,17);
 await match(3);await db.query('update public.cmc_match_participants set played=false where match_id=$1 and player_id=$2',[matchId(3),pid(1)]);await db.query('update public.cmc_match_participants set played=true,field_slot=2,replaced_player_id=$3 where match_id=$1 and player_id=$2',[matchId(3),pid(16),pid(1)]);assert.equal((await db.query('select * from public.cmc_match_participants where match_id=$1 and played',[matchId(3)])).rows.length,16);await assert.rejects(()=>db.query("update public.cmc_match_participants set team='black' where match_id=$1 and player_id=$2",[matchId(3),pid(1)]),/equipo de su suplente/);await assert.rejects(()=>db.query('update public.cmc_match_participants set played=true where match_id=$1 and player_id=$2',[matchId(3),pid(1)]),/ya fue reemplazado/);
 await as(1);await assert.rejects(()=>submit(3,notes(1,whites)),/Solo pueden votar quienes jugaron/);await as(16);await submit(3,notes(16,whites.filter(i=>i!==1)));assert.equal(Object.keys((await db.query('select public.cmc_my_ballot($1) as ballot',[matchId(3)])).rows[0].ballot.notes).length,7);
 await db.exec('reset role');const before=(await db.query('select count(*)::int as n from cmc_private.ballots')).rows[0].n;await db.exec(sql);assert.equal((await db.query('select count(*)::int as n from cmc_private.ballots')).rows[0].n,before);
 console.log('PASS: rotations count both players, replacements exclude the absent player, ratings adapt, and rerunning setup preserves records. Local PostgreSQL only; no Supabase project or live tournament changed.');
 }finally{await db.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
