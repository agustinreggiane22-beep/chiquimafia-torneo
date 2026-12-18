/* Shared positions only. Players choose their roster name; no account or photo upload. */
(function(){'use strict';
 const key=ChiquiSheets.key;let enabled=false,rows=new Map(),pending=null;
 function seed(state){enabled=Boolean(state.capabilities?.sharedPlayerPositionsV1)&&!ChiquiGoals.isPreview?.();rows=new Map((enabled?state.playerPositions||[]:[]).map(p=>[key(p.player),p]));window.ChiquiPlayerAges?.seed?.(state.playerBirthDates||[])}
 async function refresh(){if(!enabled)return[];if(!pending)pending=ChiquiGoals.playerPositions(true).then(items=>{rows=new Map(items.map(p=>[key(p.player),p]));return items}).finally(()=>pending=null);return pending}
 async function save(name,values,version){if(!enabled)throw Error('La sincronización todavía necesita actualizar Apps Script.');const row=await ChiquiGoals.savePlayerPosition({player:name,role:values.role,secondaryRole:values.secondaryRole,expectedVersion:version});rows.set(key(row.player),row);return row}
 function accept(row,birthDates){if(row)rows.set(key(row.player),row);window.ChiquiPlayerAges?.seed?.(birthDates||[])}
 window.ChiquiSharedPositions={seed,enabled:()=>enabled,get:name=>rows.get(key(name)),refresh,save,accept};
})();
