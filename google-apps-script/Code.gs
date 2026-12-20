const SHEET_NAME = 'Goles Web';
const MVP_SHEET_NAME = 'MVP Web';
const LINEUP_SHEET_NAME = 'Equipos Web';
const SANCTION_SHEET_NAME = 'Sanciones Web';
const RESULTS_SHEET_NAME = 'Resultados Web';
const PLAYERS_SHEET_NAME = 'Jugadores Web';
const PLAYOFF_SHEET_NAME = 'Playoffs Web';
const DELETED_DATES_SHEET_NAME = 'Fechas Eliminadas Web';
const HISTORY_SHEET_NAME = 'Historial Torneos Web';
const FUND_SHEET_NAME = 'Caja Web';
const MATCH_RECORDS_SHEET_NAME = 'Registro Partido Web';
const MVP_VOTES_SHEET_NAME = 'Votos MVP Web';
const DUELS_SHEET_NAME = 'Desafios Web';
const BIRTHDAYS_SHEET_NAME = 'Cumpleanos Web';

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    if(body.action==='correctPlayerRating'){requirePin_(body.pin);return json_({ok:true,item:correctPlayerRating_(body.item)})}
    if(body.action==='listRatingCorrections'){requirePin_(body.pin);return json_({ok:true,items:ratingCorrections_()})}
    if(body.action==='createRosterPlayer'){requirePin_(body.pin);return json_({ok:true,...createRosterPlayer_(body.item)})}
    if(body.action==='listPlayerPositions')return json_({ok:true,items:listPlayerPositions_()});
    if(body.action==='savePlayerPosition')return json_({ok:true,item:savePlayerPosition_(body.item)});
    if(body.action==='saveMatchParticipation'){requirePin_(body.pin);return json_({ok:true,item:saveMatchParticipation_(body.item)})}
    if(body.action==='replacePublishedParticipant'){requirePin_(body.pin);return json_({ok:true,item:correctMatchParticipant_({...body.item,requireGuards:true})})}
    if(body.action==='addPublishedSubstitute'){requirePin_(body.pin);return json_({ok:true,item:addPublishedSubstitute_(body.item)})}
    if(body.action==='createLiveSession'){requirePin_(body.pin);return json_({ok:true,...createLiveSession_(body.item)})}
    if(body.action==='getLiveSession')return json_({ok:true,session:getLiveSession_(body.token)});
    if(body.action==='applyLiveOperation')return json_({ok:true,session:applyLiveOperation_(body.token,body.operation)});
    if(body.action==='getClubFixtures')return json_({ok:true,...getClubFixtures_(body.clubs,body.month)});
    if(body.action==='getBirthdays')return json_({ok:true,birthdays:publicBirthdays_()});
    if(body.action==='saveBirthday'){requirePin_(body.pin);return json_({ok:true,...saveBirthdayAdmin_(body.item)})}
    if(body.action==='listBirthdaysAdmin'){requirePin_(body.pin);return json_({ok:true,items:rawBirthdays_().map(b=>({player:b.player,day:Number(b.day),month:Number(b.month)}))})}
    if(body.action==='saveBirthdayAdmin'){requirePin_(body.pin);return json_({ok:true,...saveBirthdayAdmin_(body.item)})}
    if(body.action==='deleteBirthdayAdmin'){requirePin_(body.pin);return json_({ok:true,...deleteBirthdayAdmin_(body.player)})}
    if (body.action === 'submit') throw new Error('Los goles los registra el administrador. Usá Votación de MVP.');
    if (body.action === 'voteMvp') { migrateMvpSchedule_(); const item=voteMvp_(body.item); try{closeMvpVoting()}catch(error){console.error('Cierre de MVP pendiente: '+error.message)} return json_({ok:true,item}); }
    if (body.action === 'listMatchRecords') { closeMvpVoting(); return json_({ok:true,items:listMatchRecords_(),serverNow:new Date().toISOString()}); }
    if (body.action === 'listMvpVotes') { requirePin_(body.pin); closeMvpVoting(); return json_({ok:true,items:listMvpVotes_()}); }
    if (body.action === 'list') return json_({ ok: true, items: list_() });
    if (body.action === 'auth') return json_({ ok: true, authenticated: validPin_(body.pin) });
    if (body.action === 'listMvp') { closeMvpVoting(); return json_({ok:true,items:listMvp_()}); }
    if (body.action === 'confirmMvp') {
      if (!validPin_(body.pin)) throw new Error('PIN incorrecto');
      if (findMatchRecord_(body.matchNumber)) throw new Error('El MVP de esta fecha se publica automáticamente al cerrar la votación.');
      if (!validParticipant_(body.matchNumber, body.player)) throw new Error('El MVP debe haber participado en esa fecha.');
      return json_({ ok: true, item: confirmMvp_(body.matchNumber, body.player) });
    }
    if (body.action === 'deleteMvp') { requirePin_(body.pin); if(findMatchRecord_(body.matchNumber)) throw new Error('Esta fecha usa votación automática.'); deleteMvp_(body.matchNumber); return json_({ ok:true }); }
    if (body.action === 'listLineups') return json_({ ok:true, items:listRows_(LINEUP_SHEET_NAME,['matchNumber','date','white','black','updatedAt']) });
    if (body.action === 'saveLineup') { requirePin_(body.pin); return json_({ok:true,item:saveVotingLineup_(body.item)}); }
    if (body.action === 'correctMatchParticipant') { requirePin_(body.pin); return json_({ok:true,item:correctMatchParticipant_(body.item)}); }
    if (body.action === 'listResults') return json_({ok:true,items:listResults_()});
    if (body.action === 'listDuels') return json_({ok:true,items:listDuels_()});
    if (body.action === 'saveDuel') { requirePin_(body.pin); return json_({ok:true,item:saveDuel_(body.item)}); }
    if (body.action === 'deleteDuel') { requirePin_(body.pin); locked_(()=>deleteDuel_(body.matchNumber)); return json_({ok:true}); }
    if (body.action === 'saveResult') { requirePin_(body.pin); migrateMvpSchedule_(); return json_({ok:true,item:saveOfficialMatch_(body.item)}); }
    if (body.action === 'listSanctions') return json_({ok:true,items:listRows_(SANCTION_SHEET_NAME,['id','player','points','reason','createdAt'])});
    if (body.action === 'addSanction') { requirePin_(body.pin); return json_({ok:true,item:addSanction_(body.item)}); }
    if (body.action === 'deleteSanction') { requirePin_(body.pin); deleteRowById_(SANCTION_SHEET_NAME,body.id); return json_({ok:true}); }
    if (body.action === 'deleteSubmission') { requirePin_(body.pin); deleteRowById_(SHEET_NAME,body.id); return json_({ok:true}); }
    if (body.action === 'clearGoals') { requirePin_(body.pin); clearGoals_(body.id); return json_({ok:true}); }
    if (body.action === 'listDeletedDates') return json_({ok:true,items:listRows_(DELETED_DATES_SHEET_NAME,['matchNumber','deletedAt'])});
    if (body.action === 'deleteDate') { requirePin_(body.pin); deleteDate_(body.matchNumber); return json_({ok:true}); }
    if (body.action === 'listWebPlayers') return json_({ok:true,items:listWebPlayers_()});
    if (body.action === 'addPlayer') { requirePin_(body.pin); return json_({ok:true,item:setWebPlayer_(body.name,'active')}); }
    if (body.action === 'deletePlayer') { requirePin_(body.pin); return json_({ok:true,item:setWebPlayer_(body.name,'deleted')}); }
    if (body.action === 'listPlayoffs') return json_({ok:true,items:listRows_(PLAYOFF_SHEET_NAME,['key','round','slot','player1','player2','score1','score2','winner','updatedAt'])});
    if (body.action === 'savePlayoff') { requirePin_(body.pin); return json_({ok:true,item:savePlayoff_(body.item)}); }
    if (body.action === 'saveFund') { requirePin_(body.pin); return json_({ok:true,item:saveFund_(body.amount)}); }
    if (body.action === 'addHistoricalChampion') { requirePin_(body.pin); return json_({ok:true,item:addHistoricalChampion_(body.item)}); }
    if (body.action === 'deleteHistoricalChampion') { requirePin_(body.pin); deleteHistoricalChampion_(body.season,body.player); return json_({ok:true}); }
    if (body.action === 'resetSeason') { requirePin_(body.pin); resetSeason_(body.seasonName); return json_({ok:true}); }
    if (body.action === 'decide') {
      if (!validPin_(body.pin)) throw new Error('PIN incorrecto');
      return json_({ ok: true, item: decide_(body.id, body.status) });
    }
    throw new Error('Acción desconocida');
  } catch (error) { return json_({ ok: false, error: error.message }); }
}

function doGet(e) {
  const payload = e && e.parameter && e.parameter.mode === 'state' ? tournamentState_() : {
    ok: true,
    version: '2026-07-18-resultados-v4',
    results: listResults_()
  };
  const callback = e && e.parameter ? String(e.parameter.callback || '') : '';
  if (callback && /^[A-Za-z_$][0-9A-Za-z_$]*$/.test(callback)) {
    return ContentService
      .createTextOutput(callback + '(' + JSON.stringify(payload) + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return json_(payload);
}

function tournamentState_() {
  closeMvpVoting();
  return {
    ok: true,
    version: '2026-12-cierre-completo-v1',
    playerPositions: listPlayerPositions_(),
    playerBirthDates: listPlayerBirthDates_(),
    capabilities: {allVotersCloseV1:true,sundayVotingDeadlineV1:true,ratingModerationV2:true,ratingModerationV1:true,publishedReplacementV1:true,sharedPlayerPositionsV1:true,publishedSubstitutesV1:true,clubFixturesV1:true,matchVotingV2:true,matchRatingsV1:true,matchRatingsEnabled:PropertiesService.getScriptProperties().getProperty('MATCH_RATINGS_ENABLED')==='true',matchParticipationV2:true,voteProgress:true,duelsV1:true,assistsV1:true,substitutesV1:true,participantCorrectionV1:true,sharedLiveV1:true,birthdaysV1:birthdaysReady_(),birthdayAdminV1:true,birthdaysAdminOnly:true},
    birthdays: publicBirthdays_(),
    automationReady: automationReady_(),
    serverNow: new Date().toISOString(),
    matchRecords: listMatchRecords_(),
    players: listWebPlayers_(),
    lineups: listRows_(LINEUP_SHEET_NAME,['matchNumber','date','white','black','updatedAt']),
    results: listResults_(),
    duels: listDuels_(),
    mvps: listMvp_(),
    sanctions: listRows_(SANCTION_SHEET_NAME,['id','player','points','reason','createdAt']),
    deletedDates: listRows_(DELETED_DATES_SHEET_NAME,['matchNumber','deletedAt']),
    playoffs: listRows_(PLAYOFF_SHEET_NAME,['key','round','slot','player1','player2','score1','score2','winner','updatedAt']),
    history: listRows_(HISTORY_SHEET_NAME,['season','player','champion','points','goals','attendance','mvps','placement','archivedAt']),
    fund: currentFund_()
  };
}

function resultsSheet_() {
  return genericSheet_(RESULTS_SHEET_NAME, [
    'matchNumber', 'whiteGoals', 'blackGoals', 'winner', 'played', 'updatedAt'
  ]);
}

function listResults_() {
  const values = resultsSheet_().getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values.shift();
  return values
    .filter(row => row[0] !== '' && row[0] != null)
    .map(row => Object.fromEntries(headers.map((header, index) => [header, row[index]])));
}

function saveResult_(item) {
  const matchNumber = Number(item && item.matchNumber);
  const whiteGoals = Number(item && item.whiteGoals);
  const blackGoals = Number(item && item.blackGoals);
  if (!matchNumber || !Number.isFinite(whiteGoals) || !Number.isFinite(blackGoals) || whiteGoals < 0 || blackGoals < 0) {
    throw new Error('Completá una fecha y un marcador válidos.');
  }
  const winner = whiteGoals === blackGoals ? 'draw' : whiteGoals > blackGoals ? 'white' : 'black';
  const saved = {
    matchNumber: matchNumber,
    whiteGoals: whiteGoals,
    blackGoals: blackGoals,
    winner: winner,
    played: true,
    updatedAt: new Date().toISOString()
  };
  const sheet = resultsSheet_();
  const values = sheet.getDataRange().getValues();
  const index = values.findIndex((row, rowIndex) => rowIndex > 0 && String(row[0]) === String(matchNumber));
  const row = [saved.matchNumber, saved.whiteGoals, saved.blackGoals, saved.winner, saved.played, saved.updatedAt];
  if (index >= 0) sheet.getRange(index + 1, 1, 1, row.length).setValues([row]);
  else sheet.appendRow(row);
  return saved;
}

function syncResultToTournamentSheet_(result) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const resultLabel = result.winner === 'draw' ? 'Empate' : result.winner === 'white' ? 'Gana E1' : 'Gana E2';
  const ignored = [SHEET_NAME, MVP_SHEET_NAME, LINEUP_SHEET_NAME, SANCTION_SHEET_NAME, RESULTS_SHEET_NAME];

  for (const candidate of book.getSheets()) {
    if (ignored.includes(candidate.getName()) || candidate.getLastRow() < 2) continue;
    const values = candidate.getDataRange().getDisplayValues();
    const headerIndex = values.findIndex(row => {
      const headers = row.map(normalize_);
      return headers.includes('PARTIDO') && headers.includes('G/P/E');
    });
    if (headerIndex < 0) continue;

    const headers = values[headerIndex].map(normalize_);
    const matchColumn = headers.indexOf('PARTIDO');
    const resultColumn = headers.indexOf('G/P/E');
    const whiteGoalsColumn = headers.indexOf('GOLES CLARO WEB');
    const blackGoalsColumn = headers.indexOf('GOLES OSCURO WEB');
    const rowIndex = values.findIndex((row, index) => index > headerIndex && String(row[matchColumn]).trim() === String(result.matchNumber));
    if (rowIndex < 0) continue;

    candidate.getRange(rowIndex + 1, resultColumn + 1).setValue(resultLabel);
    if (whiteGoalsColumn >= 0) candidate.getRange(rowIndex + 1, whiteGoalsColumn + 1).setValue(result.whiteGoals);
    if (blackGoalsColumn >= 0) candidate.getRange(rowIndex + 1, blackGoalsColumn + 1).setValue(result.blackGoals);
    SpreadsheetApp.flush();
    return;
  }

  throw new Error('No se encontró la fecha en la hoja original de partidos.');
}

function sheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME);
    sheet.appendRow(['id','createdAt','matchNumber','matchDate','player','team','goals','mvpVote','note','status','reviewedAt']);
    sheet.setFrozenRows(1);
  }
  const headers = sheet.getRange(1,1,1,sheet.getLastColumn()).getValues()[0];
  if (!headers.includes('mvpVote')) {
    const goalsColumn = headers.indexOf('goals') + 1;
    sheet.insertColumnAfter(goalsColumn);
    sheet.getRange(1,goalsColumn + 1).setValue('mvpVote');
  }
  return sheet;
}

function submit_(item) {
  const sheet = sheet_(), rows = list_();
  if (!validParticipant_(item.matchNumber, item.player)) throw new Error('Solo pueden votar los jugadores que participaron en esa fecha.');
  if (!validParticipant_(item.matchNumber, item.mvpVote)) throw new Error('El voto MVP debe ser para un jugador que participó en esa fecha.');
  if (String(item.player).trim() === String(item.mvpVote).trim()) throw new Error('No podés votarte a vos mismo como MVP.');
  if (rows.some(x => String(x.matchNumber) === String(item.matchNumber) && x.player === item.player && x.status !== 'rejected')) throw new Error('Ya existe una declaración para ese jugador en esta fecha.');
  sheet.appendRow([item.id,item.createdAt,item.matchNumber,item.matchDate,item.player,item.team,item.goals,item.mvpVote||'',item.note||'',item.status||'pending','']);
  return item;
}

function validParticipant_(matchNumber, player) {
  const wantedPlayer = normalize_(player);
  if (!wantedPlayer) return false;
  const custom = listRows_(LINEUP_SHEET_NAME,['matchNumber','date','white','black','updatedAt']).find(x => String(x.matchNumber) === String(matchNumber));
  if (custom) {
    let white=[],black=[];
    try { white=JSON.parse(custom.white||'[]'); black=JSON.parse(custom.black||'[]'); } catch(error) {}
    return [...white,...black].some(name => normalize_(name) === wantedPlayer);
  }
  const sheets = SpreadsheetApp.getActiveSpreadsheet().getSheets();
  for (const candidate of sheets) {
    if ([SHEET_NAME,MVP_SHEET_NAME,LINEUP_SHEET_NAME,SANCTION_SHEET_NAME].includes(candidate.getName()) || candidate.getLastRow() < 2) continue;
    const values = candidate.getDataRange().getDisplayValues();
    const headerIndex = values.findIndex(row => row.some(v => normalize_(v) === 'JUGADOR 1') && row.some(v => normalize_(v) === 'JUGADOR 16'));
    if (headerIndex < 0) continue;
    const headers = values[headerIndex].map(normalize_);
    const matchColumn = headers.indexOf('PARTIDO');
    const playerColumns = headers.map((value,index) => /^JUGADOR ([1-9]|1[0-6])$/.test(value) ? index : -1).filter(index => index >= 0);
    const row = values.slice(headerIndex + 1).find(r => String(r[matchColumn]).trim() === String(matchNumber).trim());
    if (!row) continue;
    return playerColumns.some(column => normalize_(row[column]) === wantedPlayer);
  }
  throw new Error('No se encontró la hoja de partidos para validar la fecha.');
}

function mvpSheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(MVP_SHEET_NAME);
  if (!sheet) { sheet = book.insertSheet(MVP_SHEET_NAME); sheet.appendRow(['matchNumber','player','confirmedAt']); sheet.setFrozenRows(1); }
  return sheet;
}

function listLegacyMvp_() {
  const values = mvpSheet_().getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values.shift();
  return values.filter(r => r[0] !== '').map(row => Object.fromEntries(headers.map((h,i) => [h,row[i]])));
}

function confirmMvp_(matchNumber, player) {
  const sheet = mvpSheet_(), values = sheet.getDataRange().getValues();
  const rowIndex = values.findIndex((row,i) => i > 0 && String(row[0]) === String(matchNumber));
  const row = [matchNumber,player,new Date().toISOString()];
  if (rowIndex >= 0) sheet.getRange(rowIndex + 1,1,1,3).setValues([row]); else sheet.appendRow(row);
  return { matchNumber: matchNumber, player: player, confirmedAt: row[2] };
}

function deleteMvp_(matchNumber) {
  const sheet=mvpSheet_(), values=sheet.getDataRange().getValues();
  const index=values.findIndex((row,i)=>i>0&&String(row[0])===String(matchNumber));
  if(index>=0) sheet.deleteRow(index+1);
}

function requirePin_(pin) { if(!validPin_(pin)) throw new Error('PIN incorrecto'); }

function genericSheet_(name,headers) {
  const book=SpreadsheetApp.getActiveSpreadsheet(); let sheet=book.getSheetByName(name);
  if(!sheet){sheet=book.insertSheet(name);sheet.appendRow(headers);sheet.setFrozenRows(1)} return sheet;
}

function listRows_(name,headers) {
  const values=genericSheet_(name,headers).getDataRange().getValues(); if(values.length<2)return[];
  const columns=values.shift(); return values.filter(r=>r[0]!==''&&r[0]!=null).map(row=>Object.fromEntries(columns.map((h,i)=>[h,row[i]])));
}

function saveLineup_(item) {
  const white=Array.isArray(item.white)?item.white:[], black=Array.isArray(item.black)?item.black:[];
  if(!item.matchNumber||white.length===0||black.length===0)throw new Error('Completá ambos equipos.');
  if(new Set([...white,...black].map(normalize_)).size!==white.length+black.length)throw new Error('Un jugador no puede estar en los dos equipos.');
  const sheet=genericSheet_(LINEUP_SHEET_NAME,['matchNumber','date','white','black','updatedAt']),values=sheet.getDataRange().getValues();
  const index=values.findIndex((r,i)=>i>0&&String(r[0])===String(item.matchNumber));
  const headers=values[0],column=headers.indexOf('substitutes');
  let substitutes=[];
  if(Object.prototype.hasOwnProperty.call(item,'substitutes')){
    if(!Array.isArray(item.substitutes))throw new Error('La lista de suplentes no es válida.');
    substitutes=item.substitutes.map(name=>String(name||'').trim()).filter(Boolean);
  }else if(index>=0&&column>=0){try{substitutes=JSON.parse(values[index][column]||'[]')}catch{}}
  if(new Set([...white,...black,...substitutes].map(participantKey_)).size!==white.length+black.length+substitutes.length)throw new Error('Cada jugador debe aparecer una sola vez, en un equipo o como suplente.');
  // Append the column to existing sheets without moving or deleting historical data.
  if(column<0){headers.push('substitutes');sheet.getRange(1,headers.length).setValue('substitutes')}
  if(Object.prototype.hasOwnProperty.call(item,'participation')&&!headers.includes('participation')){headers.push('participation');sheet.getRange(1,headers.length).setValue('participation')}
  const saved={...item,white,black,substitutes,updatedAt:new Date().toISOString()};
  const fields={matchNumber:saved.matchNumber,date:saved.date||'',white:JSON.stringify(white),black:JSON.stringify(black),updatedAt:saved.updatedAt,substitutes:JSON.stringify(substitutes)};
  if(Object.prototype.hasOwnProperty.call(item,'participation'))fields.participation=JSON.stringify(item.participation);else if(headers.includes('participation')&&index>=0&&(String(values[index][headers.indexOf('white')])!==JSON.stringify(white)||String(values[index][headers.indexOf('black')])!==JSON.stringify(black)))fields.participation='';
  const row=headers.map((header,i)=>Object.prototype.hasOwnProperty.call(fields,header)?fields[header]:index>=0?values[index][i]:'');
  if(index>=0)sheet.getRange(index+1,1,1,row.length).setValues([row]);else sheet.appendRow(row); return saved;
}

function addSanction_(item) {
  if(!item.player||!Number(item.points))throw new Error('Indicá jugador y puntos de sanción.');
  const saved={id:Utilities.getUuid(),player:item.player,points:-Math.abs(Number(item.points)),reason:item.reason||'',createdAt:new Date().toISOString()};
  genericSheet_(SANCTION_SHEET_NAME,['id','player','points','reason','createdAt']).appendRow([saved.id,saved.player,saved.points,saved.reason,saved.createdAt]);return saved;
}

function deleteRowById_(name,id) {
  const sheet=SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);if(!sheet)return;
  const values=sheet.getDataRange().getValues(),index=values.findIndex((r,i)=>i>0&&String(r[0])===String(id));if(index>=0)sheet.deleteRow(index+1);
}

function clearGoals_(id) {
  const sheet = sheet_(), values = sheet.getDataRange().getValues(), headers = values[0];
  const idColumn = headers.indexOf('id'), goalsColumn = headers.indexOf('goals');
  const index = values.findIndex((row, rowIndex) => rowIndex > 0 && String(row[idColumn]) === String(id));
  if (index >= 0 && goalsColumn >= 0) sheet.getRange(index + 1, goalsColumn + 1).setValue(0);
}

function listWebPlayers_() {
  let players = listRows_(PLAYERS_SHEET_NAME,['name','status','updatedAt']);
  if (!players.length) {
    seedPlayersFromExistingSheet_();
    players = listRows_(PLAYERS_SHEET_NAME,['name','status','updatedAt']);
  }
  return players;
}

function seedPlayersFromExistingSheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet(), target = genericSheet_(PLAYERS_SHEET_NAME,['name','status','updatedAt']);
  for (const candidate of book.getSheets()) {
    if (candidate.getName() === PLAYERS_SHEET_NAME || candidate.getLastRow() < 2) continue;
    const values = candidate.getDataRange().getDisplayValues();
    for (let rowIndex = 0; rowIndex < Math.min(values.length,10); rowIndex++) {
      const column = values[rowIndex].findIndex(value => normalize_(value) === 'JUGADORES');
      if (column < 0) continue;
      const names = [...new Set(values.slice(rowIndex + 1).map(row => normalize_(row[column])).filter(Boolean))];
      if (!names.length) continue;
      const now = new Date().toISOString();
      target.getRange(2,1,names.length,3).setValues(names.map(name => [name,'active',now]));
      return;
    }
  }
}

function setWebPlayer_(name,status) {
  const normalized = normalize_(name);
  if (!normalized) throw new Error('Escribí el nombre del jugador.');
  const sheet = genericSheet_(PLAYERS_SHEET_NAME,['name','status','updatedAt']);
  const values = sheet.getDataRange().getValues();
  const index = values.findIndex((row,rowIndex) => rowIndex > 0 && normalize_(row[0]) === normalized);
  const saved = {name: normalized, status: status, updatedAt: new Date().toISOString()};
  const row = [saved.name,saved.status,saved.updatedAt];
  if (index >= 0) sheet.getRange(index + 1,1,1,row.length).setValues([row]); else sheet.appendRow(row);
  return saved;
}

function deleteDate_(matchNumber) {
  const number = String(matchNumber);
  [LINEUP_SHEET_NAME,RESULTS_SHEET_NAME,MVP_SHEET_NAME,MATCH_RECORDS_SHEET_NAME,MVP_VOTES_SHEET_NAME,DUELS_SHEET_NAME].forEach(name => {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
    if (!sheet) return;
    const values = sheet.getDataRange().getValues();
    for (let index = values.length - 1; index > 0; index--) if (String(values[index][0]) === number) sheet.deleteRow(index + 1);
  });
  const submissions = sheet_(), values = submissions.getDataRange().getValues(), headers = values[0], matchColumn = headers.indexOf('matchNumber');
  for (let index = values.length - 1; index > 0; index--) if (String(values[index][matchColumn]) === number) submissions.deleteRow(index + 1);
  const deleted = genericSheet_(DELETED_DATES_SHEET_NAME,['matchNumber','deletedAt']);
  deleted.appendRow([matchNumber,new Date().toISOString()]);
}

function savePlayoff_(item) {
  const sheet = genericSheet_(PLAYOFF_SHEET_NAME,['key','round','slot','player1','player2','score1','score2','winner','updatedAt']);
  const key = String(item.round) + '-' + String(item.slot), values = sheet.getDataRange().getValues();
  const saved = Object.assign({},item,{key:key,updatedAt:new Date().toISOString()});
  const row = [key,saved.round,saved.slot,saved.player1,saved.player2,saved.score1,saved.score2,saved.winner,saved.updatedAt];
  const index = values.findIndex((value,rowIndex) => rowIndex > 0 && String(value[0]) === key);
  if (index >= 0) sheet.getRange(index + 1,1,1,row.length).setValues([row]); else sheet.appendRow(row);
  return saved;
}

function resetSeason_(seasonName) {
  const book = SpreadsheetApp.getActiveSpreadsheet(), label = String(seasonName || 'Temporada').trim().slice(0,35);
  saveSeasonHistory_(label);
  const names = [SHEET_NAME,MVP_SHEET_NAME,LINEUP_SHEET_NAME,SANCTION_SHEET_NAME,RESULTS_SHEET_NAME,PLAYOFF_SHEET_NAME,DELETED_DATES_SHEET_NAME,MATCH_RECORDS_SHEET_NAME,MVP_VOTES_SHEET_NAME,DUELS_SHEET_NAME,LIVE_SESSIONS_SHEET_NAME];
  names.forEach(name => {
    const sheet = book.getSheetByName(name);
    if (!sheet) return;
    if (sheet.getLastRow() > 1) {
      const base = ('ARCHIVO ' + label + ' - ' + name).slice(0,90); let archiveName = base, counter = 2;
      while (book.getSheetByName(archiveName)) archiveName = (base.slice(0,85) + ' ' + counter++).slice(0,90);
      sheet.copyTo(book).setName(archiveName);
      sheet.deleteRows(2,sheet.getLastRow()-1);
    }
  });
  SpreadsheetApp.flush();
}

function currentFund_(){const items=listRows_(FUND_SHEET_NAME,['amount','updatedAt']);return items.length?items[items.length-1]:{amount:0,updatedAt:''};}
function saveFund_(amount){const value=Math.max(0,Number(amount)||0),sheet=genericSheet_(FUND_SHEET_NAME,['amount','updatedAt']),stamp=new Date().toISOString();if(sheet.getLastRow()>1)sheet.getRange(2,1,1,2).setValues([[value,stamp]]);else sheet.appendRow([value,stamp]);return{amount:value,updatedAt:stamp};}
function addHistoricalChampion_(item){
  item=item||{};
  const season=String(item.season||'Temporada').trim(),player=String(item.player||'').trim();
  if(!player)throw new Error('Falta elegir el jugador.');
  const sheet=genericSheet_(HISTORY_SHEET_NAME,['season','player','champion','points','goals','attendance','mvps','placement','archivedAt']),stamp=new Date().toISOString(),values=sheet.getDataRange().getValues(),champion=!/::(P2|P3|GOLEADOR|MVP)$/.test(season),row=[season,player,champion,Number(item.points||0),Number(item.goals||0),Number(item.attendance||0),Number(item.mvps||0),Number(item.place||item.placement||0)||'',stamp],index=values.findIndex((value,rowIndex)=>rowIndex>0&&String(value[0]).trim()===season&&normalize_(value[1])===normalize_(player));
  if(index>=0)sheet.getRange(index+1,1,1,row.length).setValues([row]);else sheet.appendRow(row);
  return{season:season,player:player,champion:champion,points:row[3],goals:row[4],attendance:row[5],mvps:row[6],placement:row[7],archivedAt:stamp};
}
function deleteHistoricalChampion_(season,player){
  const sheet=genericSheet_(HISTORY_SHEET_NAME,['season','player','champion','points','goals','attendance','mvps','placement','archivedAt']),values=sheet.getDataRange().getValues();
  for(let index=values.length-1;index>0;index--)if(String(values[index][0]).trim()===String(season||'').trim()&&normalize_(values[index][1])===normalize_(player))sheet.deleteRow(index+1);
}
function saveSeasonHistory_(season) {
  closeMvpVoting();
  const lineups=listRows_(LINEUP_SHEET_NAME,['matchNumber','date','white','black','updatedAt']),results=new Map(listResults_().map(x=>[Number(x.matchNumber),x])),records=rawMatchRecords_(),managed=new Set(records.map(r=>Number(r.matchNumber))),rows=new Map();
  const add=name=>{const id=participantKey_(name);if(!id)return null;if(!rows.has(id))rows.set(id,{player:String(name).trim(),points:0,goals:0,assists:0,attendance:0,mvps:0});return rows.get(id)};
  listWebPlayers_().filter(x=>x.status!=='deleted').forEach(x=>add(x.name));
  lineups.filter(match=>Number(match.matchNumber)<=18).forEach(match=>{
    const result=results.get(Number(match.matchNumber));if(!result||String(result.played)==='false')return;
    const parse=x=>Array.isArray(x)?x:JSON.parse(x||'[]');
    [[parse(match.white),'white'],[parse(match.black),'black']].forEach(([names,team])=>names.forEach(name=>{const row=add(name);row.attendance++;row.points+=result.winner==='draw'?2:result.winner===team?3:1}));
  });
  listMvp_().forEach(item=>{const row=add(item.player),points=Number(item.points??1);if(row){row.mvps+=points;if(Number(item.matchNumber)<=18)row.points+=points}});
  records.forEach(record=>{record.scorers.forEach(item=>{const row=add(item.player);if(row)row.goals+=item.goals});(record.assists||[]).forEach(item=>{const row=add(item.player);if(row)row.assists+=item.assists});if(Number(record.matchNumber)<=18)[...record.scorerAwards,...(record.assistAwards||[])].forEach(award=>{const row=add(award.player);if(row)row.points+=award.points})});
  list_().filter(item=>item.status==='approved'&&!managed.has(Number(item.matchNumber))).forEach(item=>{const row=add(item.player);if(row)row.goals+=Number(item.goals||0)});
  listRows_(SANCTION_SHEET_NAME,['id','player','points','reason','createdAt']).forEach(item=>{const row=add(item.player);if(row)row.points+=Number(item.points||0)});
  listDuels_().filter(item=>Number(item.matchNumber)<=18).forEach(item=>item.awards.forEach(award=>{const row=add(award.player);if(row)row.points+=award.points}));
  const ranking=[...rows.values()].filter(row=>row.attendance||row.goals||row.mvps),playoffs=listRows_(PLAYOFF_SHEET_NAME,['key','round','slot','player1','player2','score1','score2','winner','updatedAt']),final=playoffs.find(x=>x.key==='final-1'),third=playoffs.find(x=>x.key==='third-1');
  const champion=final?.winner||[...ranking].sort((a,b)=>b.points-a.points)[0]?.player||'',runner=final?(final.winner===final.player1?final.player2:final.player1):'';
  const sheet=genericSheet_(HISTORY_SHEET_NAME,['season','player','champion','points','goals','attendance','mvps','placement','archivedAt']),stamp=new Date().toISOString();
  const headers=sheet.getRange(1,1,1,sheet.getLastColumn()).getValues()[0];let assistCol=headers.indexOf('assists');if(assistCol<0){assistCol=headers.length;sheet.getRange(1,assistCol+1).setValue('assists')}
  ranking.forEach(row=>{const values=[season,row.player,participantKey_(row.player)===participantKey_(champion),row.points,row.goals,row.attendance,row.mvps,participantKey_(row.player)===participantKey_(champion)?1:participantKey_(row.player)===participantKey_(runner)?2:participantKey_(row.player)===participantKey_(third?.winner)?3:'',stamp];values[assistCol]=row.assists;sheet.appendRow(values)});
}


function normalize_(value) {
  return String(value || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
}

function list_() {
  const values = sheet_().getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values.shift();
  return values.filter(r => r[0]).map(row => Object.fromEntries(headers.map((h,i) => [h,row[i]])));
}

function decide_(id, status) {
  if (!['approved','rejected'].includes(status)) throw new Error('Estado inválido');
  const sheet = sheet_(), values = sheet.getDataRange().getValues(), headers = values[0];
  const idCol = headers.indexOf('id'), statusCol = headers.indexOf('status'), reviewedCol = headers.indexOf('reviewedAt');
  const index = values.findIndex((row,i) => i > 0 && String(row[idCol]) === String(id));
  if (index < 0) throw new Error('Solicitud inexistente');
  sheet.getRange(index + 1,statusCol + 1).setValue(status);
  sheet.getRange(index + 1,reviewedCol + 1).setValue(new Date().toISOString());
  return list_().find(x => String(x.id) === String(id));
}

function validPin_(pin) { const configured=PropertiesService.getScriptProperties().getProperty('ADMIN_PIN'); return Boolean(configured)&&String(pin)===String(configured); }
function json_(value) { return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON); }// Official match goals and MVP voting. Old seasons/declarations remain readable.
function locked_(operation) {
  const lock=LockService.getScriptLock();lock.waitLock(20000);
  try{return operation()}finally{lock.releaseLock()}
}
function participantKey_(name) {
  const id=normalize_(name).replace(/[^A-Z0-9]/g,'');return id==='JOACO'?'JOACOREGGI':id;
}
function matchLineup_(number) {
  const item=listRows_(LINEUP_SHEET_NAME,['matchNumber','date','white','black','updatedAt']).find(x=>Number(x.matchNumber)===Number(number));
  if(!item)throw new Error('Primero guardá los equipos de esta fecha.');
  const parse=value=>Array.isArray(value)?value:JSON.parse(value||'[]');
  return {...item,white:parse(item.white),black:parse(item.black)};
}
function rawMatchRecords_() {
  return listRows_(MATCH_RECORDS_SHEET_NAME,['matchNumber','record','updatedAt']).map(row=>JSON.parse(row.record));
}
function findMatchRecord_(number){return rawMatchRecords_().find(x=>Number(x.matchNumber)===Number(number))}
function writeMatchRecord_(record) {
  const sheet=genericSheet_(MATCH_RECORDS_SHEET_NAME,['matchNumber','record','updatedAt']),values=sheet.getDataRange().getValues();
  record.updatedAt=new Date().toISOString();
  const row=[record.matchNumber,JSON.stringify(record),record.updatedAt],index=values.findIndex((r,i)=>i>0&&Number(r[0])===Number(record.matchNumber));
  if(index>=0)sheet.getRange(index+1,1,1,3).setValues([row]);else sheet.appendRow(row);
}
function listMatchRecords_() {
  // Publish aggregate proportions only. Individual ballots remain PIN-protected.
  const records=rawMatchRecords_();if(!records.length)return [];
  const votes=listMvpVotes_(),lineups=listRows_(LINEUP_SHEET_NAME,['matchNumber','date','white','black','updatedAt']);
  return records.map(record=>{
    const lineup=lineups.find(x=>Number(x.matchNumber)===Number(record.matchNumber)),players=new Map(),totals=new Map(),voters=new Set();
    if(lineup)['white','black'].forEach(team=>{
      const roster=Array.isArray(lineup[team])?lineup[team]:JSON.parse(lineup[team]||'[]');
      roster.forEach(player=>players.set(participantKey_(player),player));
    });
    votes.filter(v=>Number(v.matchNumber)===Number(record.matchNumber)).forEach(v=>{
      const voter=participantKey_(v.player),candidate=participantKey_(v.candidate);
      if(!players.has(voter)||!players.has(candidate)||voter===candidate||voters.has(voter))return;
      voters.add(voter);totals.set(candidate,(totals.get(candidate)||0)+1);
    });
    const voteProgress=[...totals].map(([id,count])=>({player:players.get(id),share:count/players.size}));
    return {...record,closed:Boolean(record.closed),mvpAwards:record.closed?record.mvpAwards||[]:[],voteCount:record.closed?Number(record.voteCount||0):null,voteProgress,ratings:publicMatchRatings_(record,lineup,votes)};
  });
}
function matchDay_(value) {
  let iso;
  if(value instanceof Date)iso=Utilities.formatDate(value,'America/Argentina/Buenos_Aires','yyyy-MM-dd');
  else {
    const raw=String(value||'').trim(),match=raw.match(/^(\d{4}-\d{2}-\d{2})/),parts=raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    iso=match?match[1]:parts?parts[3]+'-'+parts[2].padStart(2,'0')+'-'+parts[1].padStart(2,'0'):'';
    // Existing records contain Date.toString() with a localized timezone suffix.
    if(!iso&&/^[A-Za-z]{3} [A-Za-z]{3} \d{1,2} \d{4} /.test(raw)){const parsed=new Date(raw.replace(/\s*\([^)]*\)\s*$/,''));if(Number.isFinite(parsed.getTime()))iso=Utilities.formatDate(parsed,'America/Argentina/Buenos_Aires','yyyy-MM-dd')}
  }
  const day=new Date(iso+'T12:00:00Z');if(!iso||!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==iso)throw new Error('Confirmá el día del partido antes de abrir la votación.');
  return iso;
}
function votingWindow_(value) {
  const iso=matchDay_(value),day=new Date(iso+'T12:00:00Z');
  // Saturday of the match's Monday–Sunday week, in Argentine time (UTC−3).
  const weekday=day.getUTCDay();day.setUTCDate(day.getUTCDate()+(weekday===0?-1:6-weekday));
  const opensAt=new Date(day.toISOString().slice(0,10)+'T19:00:00-03:00'),closesAt=new Date(opensAt.getTime()+25*60*60*1000);
  return {opensAt:opensAt.toISOString(),closesAt:closesAt.toISOString()};
}
function validateScorers_(items,lineup,whiteGoals,blackGoals) {
  if(!Array.isArray(items))throw new Error('Revisá los goleadores desde el marcador en vivo antes de publicar.');
  const seen=new Set(),totals={white:0,black:0};
  const scorers=items.map(item=>{
    if(!item||!['white','black'].includes(item.team)||!Number.isInteger(item.goals)||item.goals<0)throw new Error('Los goles individuales deben ser números enteros positivos o cero.');
    const player=lineup[item.team].find(name=>participantKey_(name)===participantKey_(item.player));
    if(!player)throw new Error('Cada goleador debe pertenecer al equipo guardado para este partido.');
    const id=participantKey_(player);if(seen.has(id))throw new Error('Hay un goleador repetido.');seen.add(id);totals[item.team]+=item.goals;
    return {player,team:item.team,goals:item.goals};
  });
  if(totals.white!==whiteGoals||totals.black!==blackGoals)throw new Error('Los goles individuales no coinciden con el marcador. Revisá las anotaciones antes de publicar.');
  return scorers;
}
function validateGoalEvents_(items,lineup,scorers,whiteGoals,blackGoals) {
  if(!Array.isArray(items))throw new Error('Revisá los pases de gol desde el marcador en vivo.');
  const seen=new Set(),counts=new Map(),totals={white:0,black:0};
  const events=items.map(item=>{
    if(!item||!['white','black'].includes(item.team)||typeof item.id!=='string'||!item.id||seen.has(item.id))throw new Error('Hay una anotación de gol inválida o repetida.');
    seen.add(item.id);
    const player=lineup[item.team].find(name=>participantKey_(name)===participantKey_(item.player));
    if(!player)throw new Error('Cada gol debe pertenecer a un jugador de su equipo.');
    let assist=null;
    if(item.assist!=null&&item.assist!==''){
      assist=lineup[item.team].find(name=>participantKey_(name)===participantKey_(item.assist));
      if(!assist||participantKey_(assist)===participantKey_(player))throw new Error('El pase de gol debe ser de un compañero del mismo equipo, distinto del goleador.');
    }
    const id=participantKey_(player);counts.set(id,(counts.get(id)||0)+1);totals[item.team]++;
    return {id:item.id,team:item.team,player,assist,assistDecision:assist?'assigned':item.assistDecision==='none'?'none':'pending'};
  });
  if(totals.white!==whiteGoals||totals.black!==blackGoals||scorers.some(row=>(counts.get(participantKey_(row.player))||0)!==row.goals))throw new Error('Los goles y sus pases no coinciden con los goleadores o el marcador.');
  return events;
}
function assistTotals_(events){
  const rows=new Map();(events||[]).forEach(event=>{if(!event.assist)return;const id=participantKey_(event.assist),row=rows.get(id)||{player:event.assist,team:event.team,assists:0};row.assists++;rows.set(id,row)});return [...rows.values()];
}
function splitAward_(items,budget,valueOf) {
  const best=Math.max(0,...items.map(valueOf));if(!best)return [];
  const winners=items.filter(item=>valueOf(item)===best);
  return winners.map(item=>({player:item.player,points:budget/winners.length}));
}
function saveOfficialMatch_(item) {
  return locked_(()=>{
    const number=Number(item&&item.matchNumber),whiteGoals=Number(item&&item.whiteGoals),blackGoals=Number(item&&item.blackGoals);
    if(!Number.isInteger(number)||number<1||![whiteGoals,blackGoals].every(n=>Number.isInteger(n)&&n>=0&&n<=999))throw new Error('Completá una fecha y un marcador válidos.');
    const lineup=matchLineup_(number),existing=findMatchRecord_(number),oldResult=listResults_().find(x=>Number(x.matchNumber)===number),duel=rawDuels_().find(row=>Number(row.matchNumber)===number),alignedDuel=duel?duelInLineup_(duel,lineup):null;
    // Manual historical corrections preserve historical goals/MVP. A new match requires its scorer ledger.
    if(!Array.isArray(item.scorers)&&oldResult&&!existing){const saved=saveResult_(item);if(alignedDuel)writeDuel_(alignedDuel);return saved}
    let scorers;
    if(Array.isArray(item.scorers))scorers=validateScorers_(item.scorers,lineup,whiteGoals,blackGoals);
    else if(existing)scorers=validateScorers_(existing.scorers,lineup,whiteGoals,blackGoals);
    else throw new Error('Anotá los goles desde Marcador en vivo y tocá Revisar resultado.');
    let goalEvents;
    if(Array.isArray(item.goalEvents))goalEvents=validateGoalEvents_(item.goalEvents,lineup,scorers,whiteGoals,blackGoals);
    else if(Array.isArray(existing?.goalEvents))goalEvents=validateGoalEvents_(existing.goalEvents,lineup,scorers,whiteGoals,blackGoals);
    const shared=rawLiveSessions_().find(s=>s.matchNumber===number&&!s.closed&&s.lineupKey===liveLineupKey_(lineup));
    if(shared&&JSON.stringify(goalEvents)!==JSON.stringify(shared.events.map(e=>normalizeLiveEvent_(e,lineup))))throw new Error('Hay cambios en el anotador compartido. Abrilo, sincronizá y volvé a revisar el resultado antes de publicarlo.');
    const assists=assistTotals_(goalEvents);
    const window=votingWindow_(lineup.date),hasVotes=listMvpVotes_().some(v=>Number(v.matchNumber)===number);
    if(existing&&matchDay_(existing.matchDate)!==matchDay_(lineup.date)&&hasVotes)throw new Error('Esta fecha ya tiene votos. No se puede cambiar su día al publicar.');
    const legacyAwards=!existing&&oldResult?listLegacyMvp_().filter(a=>Number(a.matchNumber)===number):[];
    const requiresRatings=PropertiesService.getScriptProperties().getProperty('MATCH_RATINGS_ENABLED')==='true';
    const initial=legacyAwards.length?{...window,closed:true,closedAt:legacyAwards[0].confirmedAt,mvpAwards:legacyAwards.map(a=>({player:a.player,points:Number(a.points??1)})),voteCount:0,legacyMvp:true}:{...window,closed:false,mvpAwards:[],voteCount:0,requiresRatings};
    const record={...(existing||{}),matchNumber:number,matchDate:matchDay_(lineup.date),scorers,scorerAwards:splitAward_(scorers,0.5,x=>x.goals),...(goalEvents?{goalEvents,assists,assistAwards:splitAward_(assists,0.5,x=>x.assists)}:{}),...(existing?{}:initial)};
    const saved=saveResult_(item);writeMatchRecord_(record);if(shared){shared.closed=true;writeLiveSession_(shared)}if(alignedDuel)writeDuel_(alignedDuel);SpreadsheetApp.flush();
    if(automationReady_())scheduleVotingClose_(record);
    return {...saved,scorers};
  });
}
function listMvpVotes_(){return listRows_(MVP_VOTES_SHEET_NAME,['matchNumber','player','candidate','createdAt'])}
function voteMvp_(item) {
  return locked_(()=>{
    if(!item)throw new Error('Elegí tu nombre y a quién querés votar.');
    const number=Number(item.matchNumber),record=findMatchRecord_(number),now=Date.now();
    if(!record)throw new Error('Esta fecha todavía no tiene votación de MVP abierta.');
    if(record.closed||now>=Date.parse(record.closesAt))throw new Error('La votación de esta fecha ya terminó.');
    if(now<Date.parse(record.opensAt))throw new Error('La votación abre el sábado a las 19:00.');
    if(!listResults_().some(x=>Number(x.matchNumber)===number&&String(x.played)!=='false'))throw new Error('El partido todavía no tiene resultado publicado.');
    const lineup=matchLineup_(number),players=[...lineup.white,...lineup.black];
    const player=players.find(name=>participantKey_(name)===participantKey_(item.player)),candidate=players.find(name=>participantKey_(name)===participantKey_(item.candidate));
    if(!player||!candidate)throw new Error('Solo pueden votar y recibir votos los jugadores de este partido.');
    if(participantKey_(player)===participantKey_(candidate))throw new Error('No podés votarte a vos mismo.');
    if(listMvpVotes_().some(v=>Number(v.matchNumber)===number&&participantKey_(v.player)===participantKey_(player)))throw new Error('Ya votaste en esta fecha. Cada jugador tiene un solo voto.');
    const ratings=record.requiresRatings?validateMatchRatings_(item.ratings,lineup,player):null;
    const saved={matchNumber:number,player,candidate,createdAt:new Date().toISOString(),...(ratings?{ratings:JSON.stringify(ratings),matchDate:matchDay_(lineup.date)}:{})};
    const sheet=mvpBallotSheet_(Boolean(ratings)),headers=sheet.getRange(1,1,1,sheet.getLastColumn()).getValues()[0];
    sheet.appendRow(headers.map(header=>saved[header]??''));
    SpreadsheetApp.flush();return saved;
  });
}
// Shorten only unresolved standard 48-hour windows to Sunday 20:00 Argentina.
// Ballots, completed MVPs and custom windows are preserved.
function migrateMvpSchedule_() {
  const properties=PropertiesService.getScriptProperties(),flag='MVP_WINDOW_SUNDAY_20H_MIGRATED';
  if(properties.getProperty(flag)==='true')return;
  const revised=record=>{
    if(record.closed||(record.mvpReopenHistory||[]).length)return null;
    let window;try{window=votingWindow_(record.matchDate)}catch{try{window=votingWindow_(matchLineup_(record.matchNumber).date)}catch{return null}}
    const opening=Date.parse(window.opensAt),savedOpen=Date.parse(record.opensAt),savedClose=Date.parse(record.closesAt);
    return [0,3600000].some(shift=>savedOpen===opening+shift&&savedClose===opening+shift+48*3600000)?window:null;
  };
  if(!rawMatchRecords_().some(revised)){properties.setProperty(flag,'true');return}
  return locked_(()=>{
    if(properties.getProperty(flag)==='true')return;
    rawMatchRecords_().forEach(record=>{const window=revised(record);if(!window)return;Object.assign(record,window);writeMatchRecord_(record);if(automationReady_())scheduleVotingClose_(record)});
    SpreadsheetApp.flush();properties.setProperty(flag,'true');
  });
}
// Count each actual participant once; unused reserves and absent players are not in the lineup.
function allMvpParticipantsVoted_(record,votes){
 if(Date.now()<Date.parse(record.opensAt))return false;
 let lineup;try{lineup=matchLineup_(record.matchNumber);if(matchDay_(lineup.date)!==matchDay_(record.matchDate))return false}catch{return false}
 const eligible=new Set([...lineup.white,...lineup.black].map(participantKey_));if(!eligible.size)return false;
 const voters=new Set();for(const vote of votes){
  if(Number(vote.matchNumber)!==Number(record.matchNumber))continue;
  const voter=participantKey_(vote.player),candidate=participantKey_(vote.candidate);
  if(!eligible.has(voter)||!eligible.has(candidate)||voter===candidate)continue;
  if(vote.matchDate&&!sameRatingDay_(vote.matchDate,matchDay_(lineup.date)))continue;
  voters.add(voter);
 }
 return voters.size===eligible.size;
}
function closeMvpVoting() {
 migrateMvpSchedule_();
 const due=(record,votes)=>!record.closed&&(Date.now()>=Date.parse(record.closesAt)||allMvpParticipantsVoted_(record,votes));
 const open=rawMatchRecords_().filter(record=>!record.closed);if(!open.length)return;
 const initialVotes=listMvpVotes_();if(!open.some(record=>due(record,initialVotes)))return;
 return locked_(()=>{
  const votes=listMvpVotes_(),pending=rawMatchRecords_().filter(record=>due(record,votes));if(!pending.length)return;
  pending.forEach(record=>{
   const totals=new Map();votes.filter(v=>Number(v.matchNumber)===Number(record.matchNumber)).forEach(v=>{
    const id=participantKey_(v.candidate),row=totals.get(id)||{player:v.candidate,votes:0};row.votes++;totals.set(id,row);
   });
   record.mvpAwards=splitAward_([...totals.values()],1,x=>x.votes);record.voteCount=[...totals.values()].reduce((sum,row)=>sum+row.votes,0);record.closed=true;record.closedAt=new Date().toISOString();writeMatchRecord_(record);
  });SpreadsheetApp.flush();
 });
}
function listMvp_() {
  const records=rawMatchRecords_(),managed=new Set(records.map(r=>Number(r.matchNumber)));
  return listLegacyMvp_().filter(item=>!managed.has(Number(item.matchNumber))).concat(records.filter(r=>r.closed).flatMap(r=>(r.mvpAwards||[]).map(a=>({...a,matchNumber:r.matchNumber,confirmedAt:r.closedAt,automatic:true}))));
}
function automationReady_(){return PropertiesService.getScriptProperties().getProperty('MVP_AUTOMATION_READY')==='true'}
function scheduleVotingClose_(record) {
  if(record.closed||Date.parse(record.closesAt)<=Date.now())return;
  const properties=PropertiesService.getScriptProperties(),key='MVP_TRIGGER_'+record.matchNumber+'_'+record.closesAt;
  if(properties.getProperty(key))return;
  const trigger=ScriptApp.newTrigger('closeMvpVoting').timeBased().at(new Date(record.closesAt)).create();properties.setProperty(key,trigger.getUniqueId());
}
// Run once in the Apps Script editor and authorize Google's trigger permission.
function setupTournamentAutomation() {
  const properties=PropertiesService.getScriptProperties(),id=properties.getProperty('MVP_PERIODIC_TRIGGER_ID');
  if(!ScriptApp.getProjectTriggers().some(t=>t.getUniqueId()===id)){const trigger=ScriptApp.newTrigger('closeMvpVoting').timeBased().everyMinutes(5).create();properties.setProperty('MVP_PERIODIC_TRIGGER_ID',trigger.getUniqueId())}
  PropertiesService.getScriptProperties().setProperty('MVP_AUTOMATION_READY','true');
  migrateMvpSchedule_();rawMatchRecords_().forEach(scheduleVotingClose_);closeMvpVoting();
}

function saveVotingLineup_(item) {
  return locked_(()=>{
    const duel=rawDuels_().find(row=>Number(row.matchNumber)===Number(item.matchNumber));
    const aligned=duel?duelInLineup_(duel,item):null;
    const existing=findMatchRecord_(item.matchNumber);
    const prior=listRows_(LINEUP_SHEET_NAME,['matchNumber','date','white','black','updatedAt']).find(x=>Number(x.matchNumber)===Number(item.matchNumber));let participation;try{participation=JSON.parse(prior?.participation||'null')}catch{}
    if(participation?.entries?.some(e=>e.state!=='unused')&&(JSON.stringify(item.white)!==String(prior.white)||JSON.stringify(item.black)!==String(prior.black)))throw new Error('Esta fecha tiene suplentes con participación marcada. Ajustalos desde Suplentes: quién jugó antes de cambiar sus equipos.');
    if(existing){
      const previous=matchLineup_(item.matchNumber),changed=String(previous.date)!==String(item.date)||JSON.stringify(previous.white)!==JSON.stringify(item.white)||JSON.stringify(previous.black)!==JSON.stringify(item.black);
      if(changed)throw new Error('Esta fecha ya está publicada con goles oficiales. Conservá sus equipos y día; para otro partido, usá una fecha nueva.');
    }
    const saved=saveLineup_(item);if(aligned)writeDuel_(aligned);return saved;
  });
}

// Correct a mistaken participant after publication without deleting the game or ballots.
function correctMatchParticipant_(item) {
  return locked_(()=>{
    item=item||{};
    const number=Number(item.matchNumber),outKey=participantKey_(item.outgoing),inKey=participantKey_(item.incoming);
    if(!Number.isInteger(number)||number<1||!outKey||!inKey||outKey===inKey)throw new Error('Indicá la fecha, el jugador que no participó y su reemplazo.');
    const lineup=matchLineup_(number),record=findMatchRecord_(number),result=listResults_().find(row=>Number(row.matchNumber)===number&&String(row.played)!=='false');
    if(!record||!result)throw new Error('Esta corrección requiere un partido con resultado y goles oficiales.');
    const iso=matchDay_(lineup.date);
    if(listRows_(DELETED_DATES_SHEET_NAME,['matchNumber','deletedAt']).some(r=>Number(r.matchNumber)===number))throw Error('Esta fecha fue eliminada. No se modifica su participación.');
    if(item.requireGuards&&(!item.expectedDate||!item.expectedScore||item.expectedOutgoingGoals==null||item.expectedRecipientGoals==null))throw Error('Volvé a cargar el partido antes de confirmar el reemplazo.');
    if(item.expectedDate&&iso!==item.expectedDate)throw new Error('La fecha del partido no coincide. No se aplicó la corrección.');
    if(item.expectedScore&&(Number(result.whiteGoals)!==Number(item.expectedScore.white)||Number(result.blackGoals)!==Number(item.expectedScore.black)))throw new Error('El marcador cambió. Revisá el partido antes de corregirlo.');
    const all=[...lineup.white,...lineup.black],outgoing=all.find(name=>participantKey_(name)===outKey);
    if(!outgoing){
      if(all.some(name=>participantKey_(name)===inKey)&&(record.participantCorrections||[]).some(c=>participantKey_(c.outgoing)===outKey&&participantKey_(c.incoming)===inKey&&participantKey_(c.goalRecipient||'')===participantKey_(item.goalRecipient||'')))return{matchNumber:number,alreadyApplied:true};
      throw new Error('El jugador que querés reemplazar ya no figura en los equipos.');
    }
    if(all.some(name=>participantKey_(name)===inKey))throw new Error('El reemplazo ya está en uno de los equipos.');
    const incoming=listWebPlayers_().find(player=>player.status!=='deleted'&&participantKey_(player.name)===inKey)?.name;
    if(!incoming)throw new Error('El reemplazo debe ser un jugador activo del torneo.');
    const duel=rawDuels_().find(row=>Number(row.matchNumber)===number);
    if(duel&&[duel.whitePlayer,duel.blackPlayer].some(name=>participantKey_(name)===outKey))throw new Error('Ese jugador es capitán de un desafío. Primero hay que resolver el desafío.');
    const ballots=listMvpVotes_().filter(row=>Number(row.matchNumber)===number);
    if(ballots.some(v=>participantKey_(v.player)===outKey||participantKey_(v.candidate)===outKey)||(record.mvpAwards||[]).some(a=>participantKey_(a.player)===outKey))throw new Error('El jugador figura en la votación de MVP. Revisá esos votos antes de corregir su participación.');
    const side=lineup.white.some(name=>participantKey_(name)===outKey)?'white':'black';
    const parse=value=>Array.isArray(value)?value:JSON.parse(value||'[]');
    const nextLineup={matchNumber:number,date:lineup.date,white:lineup.white.map(name=>participantKey_(name)===outKey?incoming:name),black:lineup.black.map(name=>participantKey_(name)===outKey?incoming:name),substitutes:parse(lineup.substitutes).filter(name=>participantKey_(name)!==inKey)};
    const goals=record.scorers.filter(row=>participantKey_(row.player)===outKey).reduce((n,row)=>n+Number(row.goals||0),0);
    const goalRecipient=nextLineup[side].find(name=>participantKey_(name)===participantKey_(item.goalRecipient));
    if(goals&&!goalRecipient)throw new Error('Indicá quién hizo los goles atribuidos al jugador ausente, dentro del mismo equipo.');
    const recipientGoals=record.scorers.filter(row=>participantKey_(row.player)===participantKey_(goalRecipient)).reduce((n,row)=>n+Number(row.goals||0),0);
    if(item.expectedOutgoingGoals!=null&&goals!==Number(item.expectedOutgoingGoals)||item.expectedRecipientGoals!=null&&recipientGoals!==Number(item.expectedRecipientGoals))throw new Error('Los goleadores cambiaron. Revisá su autoría antes de aplicar la corrección.');
    if((record.assists||[]).some(row=>participantKey_(row.player)===outKey&&Number(row.assists)>0)||(record.goalEvents||[]).some(e=>participantKey_(e.assist)===outKey))throw new Error('El jugador ausente tiene asistencias anotadas. Corregí su autoría antes de reemplazarlo.');
    const scorers=record.scorers.filter(row=>participantKey_(row.player)!==outKey).map(row=>({...row}));
    if(goals){const recipient=scorers.find(row=>participantKey_(row.player)===participantKey_(goalRecipient));if(recipient)recipient.goals+=goals;else scorers.push({player:goalRecipient,team:side,goals})}
    const validated=validateScorers_(scorers,nextLineup,Number(result.whiteGoals),Number(result.blackGoals));
    let goalEvents;
    if(Array.isArray(record.goalEvents)){
      goalEvents=record.goalEvents.map(e=>participantKey_(e.player)===outKey?{...e,player:goalRecipient}:e);
      goalEvents=validateGoalEvents_(goalEvents,nextLineup,validated,Number(result.whiteGoals),Number(result.blackGoals));
    }
    const revision=Utilities.getUuid(),correction={id:revision,outgoing,incoming,goalRecipient:goals?goalRecipient:'',goals,createdAt:new Date().toISOString()};
    const nextRecord={...record,scorers:validated,scorerAwards:splitAward_(validated,0.5,row=>row.goals),participantCorrectionId:revision,participantCorrections:[...(record.participantCorrections||[]),correction]};
    if(goalEvents){const assists=assistTotals_(goalEvents);Object.assign(nextRecord,{goalEvents,assists,assistAwards:splitAward_(assists,0.5,row=>row.assists)})}
    const snapshots=[[MATCH_RECORDS_SHEET_NAME,number],[LINEUP_SHEET_NAME,number]].map(([name,n])=>{const sheet=SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name),values=sheet.getDataRange().getValues(),index=values.findIndex((row,i)=>i>0&&Number(row[0])===n);return{sheet,index,row:values[index]}});
    const sessions=rawLiveSessions_().filter(s=>Number(s.matchNumber)===number&&!s.closed&&s.lineupKey===liveLineupKey_(lineup));
    const migrated=sessions.map(s=>({...s,white:nextLineup.white,black:nextLineup.black,lineupKey:liveLineupKey_(nextLineup),events:s.events.map(e=>{const next=participantKey_(e.player)===outKey?{...e,player:goalRecipient}:e;return{...next,...normalizeLiveEvent_(next,nextLineup)}})}));
    if(sessions.length){const sheet=genericSheet_(LIVE_SESSIONS_SHEET_NAME,['id','record','updatedAt']),values=sheet.getDataRange().getValues();for(const session of sessions){const index=values.findIndex((r,i)=>i&&r[0]===session.id);if(index<1)throw Error('No se pudo respaldar el anotador compartido.');snapshots.push({sheet,index,row:values[index]})}}
    try{writeMatchRecord_(nextRecord);saveLineup_(nextLineup);migrated.forEach(writeLiveSession_);SpreadsheetApp.flush()}catch(error){snapshots.forEach(s=>s.sheet.getRange(s.index+1,1,1,s.row.length).setValues([s.row]));SpreadsheetApp.flush();throw error}
    return{matchNumber:number,correction,whiteGoals:Number(result.whiteGoals),blackGoals:Number(result.blackGoals)};
  });
}
// One-time repair requested by the organizer. Run in the Apps Script editor.
// Expected day and score prevent this helper from affecting a later season.
function corregirFecha3DiegoPorNico() {
  const result=correctMatchParticipant_({matchNumber:3,outgoing:'DIEGO',incoming:'NICO',goalRecipient:'AUGUSTO',expectedDate:'2026-10-17',expectedScore:{white:7,black:15},expectedOutgoingGoals:1,expectedRecipientGoals:4});
  migrateMvpSchedule_();
  console.log(result.alreadyApplied?'La corrección de la fecha 3 ya estaba aplicada.':'Fecha 3 corregida: Nico por Diego; el gol pasa a Augusto; resultado y votos conservados.');
  return result;
}

// Duel points are derived from the current official score. Corrections replace the
// transfer instead of appending points, and never change MVP votes or deadlines.
function rawDuels_(){return listRows_(DUELS_SHEET_NAME,['matchNumber','whitePlayer','blackPlayer','challengedPlayer','updatedAt'])}
function listDuels_(){
  const results=new Map(listResults_().map(result=>[Number(result.matchNumber),result]));
  return rawDuels_().map(duel=>{
    const result=results.get(Number(duel.matchNumber)),played=result&&String(result.played)!=='false',winner=played?result.winner:'',awards=[];
    if(winner==='white'||winner==='black'){
      awards.push({player:duel.whitePlayer,points:winner==='white'?0.5:-0.5},{player:duel.blackPlayer,points:winner==='black'?0.5:-0.5});
    }
    return {...duel,winner,status:!played?'pending':winner==='draw'?'draw':'finished',awards};
  });
}
function saveDuel_(item){
  return locked_(()=>{
    item=item||{};const number=Number(item.matchNumber);
    if(!Number.isInteger(number)||number<1||number>18)throw new Error('Los desafíos pertenecen a las fechas 1 a 18 de la fase regular.');
    if(item.confirmed!==true)throw new Error('Confirmá que el desafío fue aceptado en el grupo.');
    const active=listWebPlayers_().filter(player=>player.status!=='deleted').map(player=>player.name),challenger=active.find(name=>participantKey_(name)===participantKey_(item.challenger)),challenged=active.find(name=>participantKey_(name)===participantKey_(item.challenged));
    if(!challenger||!challenged)throw new Error('Los duelistas deben pertenecer al plantel del torneo. Los invitados no apuestan puntos de asistencia.');
    if(participantKey_(challenger)===participantKey_(challenged))throw new Error('Elegí dos capitanes distintos.');
    let whitePlayer=challenger,blackPlayer=challenged;
    const result=listResults_().find(row=>Number(row.matchNumber)===number);
    if(result&&String(result.played)!=='false'){const aligned=duelInLineup_({whitePlayer,blackPlayer},matchLineup_(number));whitePlayer=aligned.whitePlayer;blackPlayer=aligned.blackPlayer}
    const players=new Set([participantKey_(whitePlayer),participantKey_(blackPlayer)]),previous=rawDuels_().find(row=>Number(row.matchNumber)===number-1);
    if(previous&&[previous.whitePlayer,previous.blackPlayer].some(name=>players.has(participantKey_(name))))throw new Error('Quien participa de un desafío debe descansar de los duelos en la fecha siguiente.');
    const results=new Map(listResults_().map(result=>[Number(result.matchNumber),result]));
    rawDuels_().filter(row=>Number(row.matchNumber)<number).forEach(row=>{
      const result=results.get(Number(row.matchNumber));if(!result||Math.abs(Number(result.whiteGoals)-Number(result.blackGoals))<5)return;
      const loser=result.winner==='white'?row.blackPlayer:result.winner==='black'?row.whitePlayer:'';
      if(participantKey_(loser)===participantKey_(row.challengedPlayer)&&players.has(participantKey_(loser)))throw new Error(loser+' perdió un duelo por 5 goles o más y no puede volver a desafiar en esta temporada.');
    });
    writeDuel_({matchNumber:number,whitePlayer,blackPlayer,challengedPlayer:challenged});
    return listDuels_().find(duel=>Number(duel.matchNumber)===number);
  });
}
function deleteDuel_(number){
  const sheet=genericSheet_(DUELS_SHEET_NAME,['matchNumber','whitePlayer','blackPlayer','challengedPlayer','updatedAt']),values=sheet.getDataRange().getValues();
  for(let i=values.length-1;i>0;i--)if(Number(values[i][0])===Number(number))sheet.deleteRow(i+1);
}

function duelInLineup_(duel,lineup){
  const captains=[duel.whitePlayer,duel.blackPlayer],whitePlayer=(lineup.white||[]).find(name=>captains.some(captain=>participantKey_(captain)===participantKey_(name))),blackPlayer=(lineup.black||[]).find(name=>captains.some(captain=>participantKey_(captain)===participantKey_(name)));
  if(!whitePlayer||!blackPlayer||participantKey_(whitePlayer)===participantKey_(blackPlayer))throw new Error('Los dos capitanes del desafío deben estar en equipos opuestos. Corregí los equipos o eliminá el desafío si ya no se juega.');
  return {...duel,whitePlayer,blackPlayer};
}
function writeDuel_(duel){
  const sheet=genericSheet_(DUELS_SHEET_NAME,['matchNumber','whitePlayer','blackPlayer','challengedPlayer','updatedAt']),values=sheet.getDataRange().getValues(),index=values.findIndex((row,i)=>i>0&&Number(row[0])===Number(duel.matchNumber)),row=[Number(duel.matchNumber),duel.whitePlayer,duel.blackPlayer,duel.challengedPlayer,new Date().toISOString()];
  if(index>=0)sheet.getRange(index+1,1,1,row.length).setValues([row]);else sheet.appendRow(row);
}

// Shared live notes are separate from official results and private MVP ballots.
const LIVE_SESSIONS_SHEET_NAME='Marcador Compartido Web';
function rawLiveSessions_(){return listRows_(LIVE_SESSIONS_SHEET_NAME,['id','record','updatedAt']).map(row=>JSON.parse(row.record))}
function writeLiveSession_(session){
  session.updatedAt=new Date().toISOString();const serialized=JSON.stringify(session);
  if(serialized.length>45000)throw new Error('El registro compartido alcanzó su límite. Conservá las anotaciones y revisá el partido con el administrador.');
  const sheet=genericSheet_(LIVE_SESSIONS_SHEET_NAME,['id','record','updatedAt']),rows=sheet.getDataRange().getValues(),index=rows.findIndex((r,i)=>i>0&&r[0]===session.id),row=[session.id,serialized,session.updatedAt];
  if(index>=0)sheet.getRange(index+1,1,1,3).setValues([row]);else sheet.appendRow(row);
}
function liveLineupKey_(lineup){return JSON.stringify([matchDay_(lineup.date),lineup.white,lineup.black])}
function liveSessionForToken_(token){
  if(typeof token!=='string'||token.length>160)throw new Error('El enlace del anotador no es válido.');
  const session=rawLiveSessions_().find(s=>s.id+'.'+s.secret===token);
  if(!session)throw new Error('El enlace del anotador no es válido o ya no está disponible.');
  if(liveLineupKey_(matchLineup_(session.matchNumber))!==session.lineupKey)throw new Error('Los equipos de este partido cambiaron. Pedile al administrador un enlace nuevo.');
  return session;
}
function publicLiveSession_(session){
  const result=listResults_().find(r=>Number(r.matchNumber)===session.matchNumber&&String(r.played)!=='false');
  return {id:session.id,matchNumber:session.matchNumber,date:session.date,white:session.white,black:session.black,events:session.events,closed:Boolean(session.closed||result),updatedAt:session.updatedAt};
}
function normalizeLiveEvent_(event,lineup){
  if(!event||typeof event.id!=='string'||!event.id||event.id.length>100||!['white','black'].includes(event.team))throw new Error('La anotación de gol no es válida.');
  const player=event.player?lineup[event.team].find(p=>participantKey_(p)===participantKey_(event.player)):'';
  if(event.player&&!player)throw new Error('El goleador no pertenece a ese equipo.');
  const assist=event.assist?lineup[event.team].find(p=>participantKey_(p)===participantKey_(event.assist)):null;
  if(event.assist&&(!player||!assist||participantKey_(assist)===participantKey_(player)))throw new Error('La asistencia debe ser de otro jugador del mismo equipo.');
  return {id:event.id,team:event.team,player,assist:assist||null,assistDecision:assist?'assigned':event.assistDecision==='none'?'none':'pending'};
}
function createLiveSession_(item){return locked_(()=>{
  const number=Number(item&&item.matchNumber),lineup=matchLineup_(number);
  if(listResults_().some(r=>Number(r.matchNumber)===number&&String(r.played)!=='false'))throw new Error('El partido ya está publicado. El anotador compartido se abre antes de publicar el resultado.');
  const lineupKey=liveLineupKey_(lineup),sessions=rawLiveSessions_(),existing=sessions.find(s=>s.matchNumber===number&&!s.closed&&s.lineupKey===lineupKey);
  if(existing)return {token:existing.id+'.'+existing.secret,session:publicLiveSession_(existing)};
  if(!Array.isArray(item.events))throw new Error('No se pudieron leer las anotaciones del partido.');
  const seen=new Set(),events=item.events.map(e=>{const clean=normalizeLiveEvent_(e,lineup);if(seen.has(clean.id))throw new Error('Hay un gol repetido.');seen.add(clean.id);return {...clean,revision:0}});
  const session={id:Utilities.getUuid(),secret:Utilities.getUuid()+Utilities.getUuid(),matchNumber:number,date:matchDay_(lineup.date),lineupKey,white:lineup.white,black:lineup.black,events,applied:[],closed:false};
  writeLiveSession_(session);return {token:session.id+'.'+session.secret,session:publicLiveSession_(session)};
})}
function getLiveSession_(token){return publicLiveSession_(liveSessionForToken_(token))}
function applyLiveOperation_(token,op){return locked_(()=>{
  const session=liveSessionForToken_(token),lineup={white:session.white,black:session.black};
  if(!op||typeof op.id!=='string'||!op.id||op.id.length>100)throw new Error('El cambio del anotador no es válido.');
  // A timed-out request can be retried, including after the official publication.
  if(session.applied.includes(op.id))return publicLiveSession_(session);
  if(publicLiveSession_(session).closed)throw new Error('El resultado ya fue publicado. El administrador debe revisar cualquier anotación pendiente.');
  if(op.type==='add'){
    const goal=normalizeLiveEvent_(op.event,lineup);
    if(session.events.some(e=>e.id===goal.id))throw new Error('Ese gol ya figura en el partido.');
    session.events.push({...goal,revision:0});
  }else{
    const index=session.events.findIndex(e=>e.id===op.eventId),goal=session.events[index];
    if(!goal)throw new Error('Ese gol ya fue eliminado por la otra persona.');
    if(Number(op.expectedRevision)!==goal.revision)throw new Error('La otra persona modificó este gol. Revisá la versión compartida antes de cambiarlo.');
    if(op.type==='remove')session.events.splice(index,1);
    else if(op.type==='assist')session.events[index]={...normalizeLiveEvent_({...goal,assist:op.player||null,assistDecision:op.player?'assigned':'none'},lineup),revision:goal.revision+1};
    else if(op.type==='assign')session.events[index]={...normalizeLiveEvent_({...goal,player:op.player,assist:goal.assist===op.player?null:goal.assist,assistDecision:goal.assist===op.player?'pending':goal.assistDecision},lineup),revision:goal.revision+1};
    else throw new Error('Ese cambio no está permitido en el anotador compartido.');
  }
  session.applied.push(op.id); // Retained for the entire match: retries never duplicate a goal.
  writeLiveSession_(session);return publicLiveSession_(session);
})}

// Exceptional MVP reopening. Run the public helper in the tournament's Apps Script editor.
function ensureReopenedMvpTimer_(record) {
  const properties=PropertiesService.getScriptProperties(),property='MVP_TRIGGER_'+record.matchNumber+'_'+record.closesAt,id=properties.getProperty(property);
  if(id&&ScriptApp.getProjectTriggers().some(trigger=>trigger.getUniqueId()===id))return;
  const trigger=ScriptApp.newTrigger('closeMvpVoting').timeBased().at(new Date(record.closesAt)).create();
  properties.setProperty(property,trigger.getUniqueId());
}
function reopenMvpVoting_(item) {
  return locked_(()=>{
    const number=Number(item&&item.matchNumber),end=Date.parse(item&&item.closesAt),now=Date.now(),requestId=String(item&&item.requestId||'').trim();
    if(!Number.isInteger(number)||number<1||!Number.isFinite(end)||end<=now||!requestId)throw new Error('Indicá una fecha publicada y un cierre futuro para la reapertura.');
    const record=findMatchRecord_(number),published=listResults_().some(result=>Number(result.matchNumber)===number&&String(result.played)!=='false'),deleted=listRows_(DELETED_DATES_SHEET_NAME,['matchNumber','deletedAt']).some(row=>Number(row.matchNumber)===number);
    if(!record||!published||deleted)throw new Error('Esta fecha no tiene un resultado y una votación vigentes. No se modificó ningún partido.');
    matchLineup_(number);
    const closesAt=new Date(end).toISOString(),history=Array.isArray(record.mvpReopenHistory)?record.mvpReopenHistory:[],prior=history.find(entry=>entry.requestId===requestId);
    if(prior){
      if(Date.parse(record.closesAt)!==end||record.closed)throw new Error('Esta reapertura ya se aplicó y luego cambió la votación. Revisá la fecha antes de volver a modificarla.');
      ensureReopenedMvpTimer_(record);
      return {matchNumber:number,opensAt:record.opensAt,closesAt:record.closesAt,alreadyApplied:true};
    }
    const stamp=new Date(now).toISOString(),next={...record,opensAt:stamp,closesAt,closed:false,closedAt:null,mvpAwards:[],voteCount:0,mvpReopenHistory:[...history,{requestId,reopenedAt:stamp,reason:String(item.reason||'Publicación tardía del resultado'),previous:{opensAt:record.opensAt,closesAt:record.closesAt,closed:Boolean(record.closed),closedAt:record.closedAt||null,mvpAwards:record.mvpAwards||[],voteCount:record.voteCount??null}}]};
    // Install the future timer first: a permission failure must not leave voting reopened without automatic closure.
    ensureReopenedMvpTimer_(next);
    writeMatchRecord_(next);SpreadsheetApp.flush();
    return {matchNumber:number,opensAt:next.opensAt,closesAt:next.closesAt,alreadyApplied:false};
  });
}
function reabrirUltimoMvpHastaViernes() {
  const closesAt='2026-11-20T19:00:00-03:00',requestId='publicacion-tardia-viernes-2026-11-20';
  if(Date.now()>=Date.parse(closesAt))throw new Error('El viernes 20 de noviembre de 2026 a las 19:00 de Argentina ya pasó. No se abrió otra votación.');
  const properties=PropertiesService.getScriptProperties(),targetProperty='MVP_REOPEN_TARGET_20261120',saved=Number(properties.getProperty(targetProperty)||0),deleted=new Set(listRows_(DELETED_DATES_SHEET_NAME,['matchNumber','deletedAt']).map(row=>Number(row.matchNumber))),latest=listResults_().filter(result=>String(result.played)!=='false'&&!deleted.has(Number(result.matchNumber))).sort((a,b)=>Number(b.matchNumber)-Number(a.matchNumber))[0];
  if(!latest)throw new Error('Todavía no hay un resultado publicado para reabrir su votación.');
  if(saved&&saved!==Number(latest.matchNumber))throw new Error('Ya se aplicó esta reapertura a la fecha '+saved+' y se publicó otro partido después. No se modificó la nueva fecha.');
  const result=reopenMvpVoting_({matchNumber:saved||Number(latest.matchNumber),closesAt,requestId,reason:'Se amplía hasta el viernes porque el resultado se publicó tarde.'});
  properties.setProperty(targetProperty,String(result.matchNumber));
  console.log('MVP de la fecha '+result.matchNumber+' abierto. Cierra el viernes 20/11/2026 a las 19:00 de Argentina. Se conservan los votos existentes.');
  return result;
}
function sumarPresenciaMatiBilloFecha7() {
  return locked_(()=>{
    const number=7,aliases=new Set(['MATIBILLO','BILLO']),players=listWebPlayers_().filter(player=>player.status!=='deleted'&&aliases.has(participantKey_(player.name))),ids=new Set(players.map(player=>participantKey_(player.name)));
    if(ids.size!==1)throw new Error(ids.size?'Hay dos registros distintos para Mati Billo. Revisá el nombre antes de ajustar sus puntos.':'Mati Billo no figura activo en el plantel. Revisá su registro antes de ajustar los puntos.');
    const player=players[0].name,id=participantKey_(player),published=listResults_().some(result=>Number(result.matchNumber)===number&&String(result.played)!=='false'),deleted=listRows_(DELETED_DATES_SHEET_NAME,['matchNumber','deletedAt']).some(row=>Number(row.matchNumber)===number);
    if(!published||deleted)throw new Error('La fecha 7 todavía no tiene un resultado publicado vigente. El punto se aplica después de publicarla.');
    const lineup=matchLineup_(number),automatic=[...lineup.white,...lineup.black].some(name=>participantKey_(name)===id),adjustmentId='presence-7-'+id,adjustments=listRows_(SANCTION_SHEET_NAME,['id','player','points','reason','createdAt']),existing=adjustments.find(row=>row.id===adjustmentId);
    if(existing){if(Number(existing.points)!==1||participantKey_(existing.player)!==id)throw new Error('El ajuste de presencia existente tiene otro valor. Revisalo antes de modificarlo.');console.log('El punto adicional de presencia de '+player+' en la fecha 7 ya estaba registrado.');return {matchNumber:number,player,added:false,points:1,source:'adjustment'}}
    if(automatic){console.log(player+' ya suma el punto de presencia por estar en los equipos de la fecha 7 publicada.');return {matchNumber:number,player,added:false,points:1,source:'match'}}
    genericSheet_(SANCTION_SHEET_NAME,['id','player','points','reason','createdAt']).appendRow([adjustmentId,player,1,'Presencia adicional · Fecha 7 (solo +1 punto)',new Date().toISOString()]);SpreadsheetApp.flush();
    console.log('Se sumó +1 de presencia a '+player+' por la fecha 7.');return {matchNumber:number,player,added:true,points:1,source:'adjustment'};
  });
}
function aplicarCambiosMvpYPresencia() {
  const result={};
  try{result.mvp=reabrirUltimoMvpHastaViernes()}catch(error){result.mvpError=error.message;console.log('MVP: '+error.message)}
  try{result.presence=sumarPresenciaMatiBilloFecha7()}catch(error){result.presenceError=error.message;console.log('Presencia de Mati Billo: '+error.message)}
  console.log('Terminó la comprobación de ambos cambios. Volvé a la página de instrucciones y tocá Comprobar cambios.');
  return result;
}

function birthdaysReady_(){return PropertiesService.getScriptProperties().getProperty('BIRTHDAYS_ENABLED')==='true'}
function rawBirthdays_(){return listRows_(BIRTHDAYS_SHEET_NAME,['player','day','month','createdAt'])}
function validBirthday_(day,month){
  day=Number(day);month=Number(month);const date=new Date(Date.UTC(2000,month-1,day));
  if(!Number.isInteger(day)||!Number.isInteger(month)||month<1||month>12||day<1||day>31||date.getUTCMonth()!==month-1||date.getUTCDate()!==day)throw new Error('Revisá el día y mes de tu cumpleaños.');
  return {day,month};
}
function publicBirthdays_(){
  const serverDate=matchDay_(new Date()),month=Number(serverDate.slice(5,7)),day=Number(serverDate.slice(8,10)),hidden=new Set(listWebPlayers_().filter(p=>p.status==='deleted').map(p=>participantKey_(p.name))),profiles=rawBirthdays_();
  return {serverDate,registeredPlayers:[...new Set(profiles.map(p=>p.player))],today:birthdaysReady_()?profiles.filter(p=>Number(p.day)===day&&Number(p.month)===month&&!hidden.has(participantKey_(p.player))).map(p=>p.player):[]};
}
function activarCumpleanos(){genericSheet_(BIRTHDAYS_SHEET_NAME,['player','day','month','createdAt']);PropertiesService.getScriptProperties().setProperty('BIRTHDAYS_ENABLED','true');return {enabled:true}}
function asignarMvpDelPlazoAnteriorALauti(){return locked_(()=>{
  const props=PropertiesService.getScriptProperties(),saved=Number(props.getProperty('MVP_LAUTI_TARGET_20261120')||props.getProperty('MVP_REOPEN_TARGET_20261120')||0),deleted=new Set(listRows_(DELETED_DATES_SHEET_NAME,['matchNumber','deletedAt']).map(r=>Number(r.matchNumber))),published=listResults_().filter(r=>String(r.played)!=='false'&&!deleted.has(Number(r.matchNumber))).sort((a,b)=>Number(b.matchNumber)-Number(a.matchNumber));
  const target=saved||Number(published.find(r=>{try{return matchDay_(matchLineup_(r.matchNumber).date)<='2026-11-20'}catch{return false}})?.matchNumber||0);
  if(!target||!published.some(r=>Number(r.matchNumber)===target))throw new Error('No se encontró el partido del plazo anterior. Revisá la fecha antes de asignar el MVP.');
  const record=findMatchRecord_(target),lineup=matchLineup_(target),names=[...lineup.white,...lineup.black].filter(name=>['LAUTI','LAUTY','LAUTARO'].includes(participantKey_(name)));
  if(!record||new Set(names.map(participantKey_)).size!==1)throw new Error('No se pudo identificar a un único Lauti entre los jugadores de ese partido.');
  const player=names[0],awards=record.mvpAwards||[];
  if(!(record.closed&&awards.length===1&&participantKey_(awards[0].player)===participantKey_(player)&&Number(awards[0].points)===1)){
    record.mvpAdminDecision={player,decidedAt:new Date().toISOString(),reason:'Ganador confirmado por el administrador tras la publicación tardía.',previousAwards:awards};record.mvpAwards=[{player,points:1}];record.closed=true;record.closedAt=record.closedAt||new Date().toISOString();record.voteCount=listMvpVotes_().filter(v=>Number(v.matchNumber)===target).length;writeMatchRecord_(record);SpreadsheetApp.flush();
  }
  props.setProperty('MVP_LAUTI_TARGET_20261120',String(target));console.log('MVP de la fecha '+target+': '+player+' (+1). Votación cerrada.');return {matchNumber:target,player,points:1};
})}
function aplicarCumpleanosMvpYPresencia(){
  const result={birthdays:activarCumpleanos()};
  try{result.mvp=asignarMvpDelPlazoAnteriorALauti()}catch(error){result.mvpError=error.message;console.log('MVP de Lauti: '+error.message)}
  try{result.presence=sumarPresenciaMatiBilloFecha7()}catch(error){result.presenceError=error.message;console.log('Presencia: '+error.message)}
  console.log('Cumpleaños activados. Volvé a comprobar los cambios desde la página.');return result;
}

function saveBirthdayAdmin_(item){return locked_(()=>{
  const birthday=validBirthday_(item&&item.day,item&&item.month),player=listWebPlayers_().find(p=>p.status!=='deleted'&&participantKey_(p.name)===participantKey_(item&&item.player))?.name;
  if(!player)throw new Error('Elegí un jugador activo del plantel.');
  const sheet=genericSheet_(BIRTHDAYS_SHEET_NAME,['player','day','month','createdAt']),rows=sheet.getDataRange().getValues(),header=rows[0],column=header.indexOf('player'),matches=[];
  rows.forEach((row,i)=>{if(i&&participantKey_(row[column])===participantKey_(player))matches.push(i+1)});
  if(matches.length>1)throw new Error('Hay cumpleaños duplicados para ese jugador. Revisá la planilla antes de modificarlo.');
  if(matches.length){const row=rows[matches[0]-1].slice();row[column]=player;row[header.indexOf('day')]=birthday.day;row[header.indexOf('month')]=birthday.month;sheet.getRange(matches[0],1,1,row.length).setValues([row])}
  else{const row=header.map(h=>({player,day:birthday.day,month:birthday.month,createdAt:new Date().toISOString()})[h]??'');sheet.appendRow(row)}
  PropertiesService.getScriptProperties().setProperty('BIRTHDAYS_ENABLED','true');SpreadsheetApp.flush();return {birthdays:publicBirthdays_()};
})}
function deleteBirthdayAdmin_(player){return locked_(()=>{
  if(!String(player||'').trim())throw new Error('Elegí el jugador cuyo cumpleaños querés borrar.');
  const sheet=genericSheet_(BIRTHDAYS_SHEET_NAME,['player','day','month','createdAt']),rows=sheet.getDataRange().getValues(),column=rows[0].indexOf('player');let removed=0;
  for(let i=rows.length-1;i>0;i--)if(participantKey_(rows[i][column])===participantKey_(player)){sheet.deleteRow(i+1);removed++}
  SpreadsheetApp.flush();return {removed,birthdays:publicBirthdays_()};
})}

// Ratings and the MVP are committed in the same locked ballot row.
function mvpBallotSheet_(withRatings){
 const sheet=genericSheet_(MVP_VOTES_SHEET_NAME,['matchNumber','player','candidate','createdAt']);
 if(withRatings){const headers=sheet.getRange(1,1,1,sheet.getLastColumn()).getValues()[0];for(const name of ['ratings','matchDate'])if(!headers.includes(name)){sheet.getRange(1,headers.length+1).setValue(name);headers.push(name)}}
 return sheet;
}
function validateMatchRatings_(items,lineup,voter){
 const side=lineup.white.some(p=>participantKey_(p)===participantKey_(voter))?'white':'black',others=lineup[side].filter(p=>participantKey_(p)!==participantKey_(voter)),seen=new Set();
 if(!Array.isArray(items)||items.length!==others.length)throw new Error('Calificá a todos tus compañeros antes de votar al MVP. Si no aparece el formulario, recargá la página.');
 return items.map(item=>{const player=others.find(p=>participantKey_(p)===participantKey_(item&&item.player)),note=item&&item.note;if(!player||seen.has(participantKey_(player)))throw new Error('Solo podés calificar una vez a cada compañero, sin incluirte ni calificar rivales.');if(typeof note!=='number'||!Number.isFinite(note)||note<1||note>10||!Number.isInteger(note*2))throw new Error('Cada nota debe estar entre 1 y 10, en pasos de 0,5.');seen.add(participantKey_(player));return{player,note}});
}
function publicMatchRatings_(record,lineup,votes){
 if(!lineup)return[];
 const parse=value=>Array.isArray(value)?value:JSON.parse(value||'[]');let white,black;try{white=parse(lineup.white);black=parse(lineup.black)}catch{return[]}
 const totals=new Map(),seen=new Set(),day=matchDay_(lineup.date);
 for(const vote of votes){if(Number(vote.matchNumber)!==Number(record.matchNumber)||!vote.ratings||vote.matchDate&&!sameRatingDay_(vote.matchDate,day))continue;const id=participantKey_(vote.player),side=white.some(p=>participantKey_(p)===id)?white:black.some(p=>participantKey_(p)===id)?black:null;if(!side||seen.has(id))continue;let notes;try{notes=JSON.parse(vote.ratings)}catch{continue}if(!Array.isArray(notes))continue;seen.add(id);const targets=new Set();for(const item of notes){const player=side.find(p=>participantKey_(p)===participantKey_(item.player));if(!player||participantKey_(player)===id||targets.has(participantKey_(player))||typeof item.note!=='number'||item.note<1||item.note>10||!Number.isFinite(item.note))continue;targets.add(participantKey_(player));const row=totals.get(participantKey_(player))||{player,sum:0,count:0};row.sum+=item.note;row.count++;totals.set(participantKey_(player),row)}}
 return [...totals.values()].map(row=>({player:row.player,average:row.sum/row.count,count:row.count})).sort((a,b)=>b.average-a.average||a.player.localeCompare(b.player));
}
function activarCalificaciones(){
 closeMvpVoting();
 return locked_(()=>{PropertiesService.getScriptProperties().setProperty('MATCH_RATINGS_ENABLED','true');let updated=0;for(const record of rawMatchRecords_())if(!record.closed&&Date.now()<Date.parse(record.closesAt)){record.requiresRatings=true;writeMatchRecord_(record);updated++}console.log('Calificaciones activadas. Los votos anteriores se conservan. Actualizá la implementación web existente.');return{ok:true,updated}});
}

// Availability is separate from the participants who actually played.
function saveMatchParticipation_(item){return locked_(()=>{
 const number=Number(item&&item.matchNumber),lineup=matchLineup_(number);
 if(findMatchRecord_(number)||listResults_().some(r=>Number(r.matchNumber)===number&&String(r.played)!=='false'))throw new Error('El resultado ya está publicado. Usá la corrección de participantes para revisar una ausencia.');
 let previous;try{previous=JSON.parse(lineup.participation||'null')}catch{}
 const baseWhite=previous?.baseWhite||lineup.white,baseBlack=previous?.baseBlack||lineup.black,base=[...baseWhite,...baseBlack],entries=item.entries;
 if(baseWhite.length!==8||baseBlack.length!==8)throw new Error('Primero guardá los 8 titulares de cada equipo.');
 if(!Array.isArray(entries)||entries.length>2)throw new Error('Podés registrar hasta dos suplentes.');
 const active=listWebPlayers_().filter(p=>p.status!=='deleted'),seen=new Set(),removed=new Set(),white=[...baseWhite],black=[...baseBlack],clean=[];
 for(const entry of entries){const player=active.find(p=>participantKey_(p.name)===participantKey_(entry?.player))?.name,state=entry?.state;
  if(!player||base.some(p=>participantKey_(p)===participantKey_(player))||seen.has(participantKey_(player)))throw new Error('Elegí suplentes activos distintos de los titulares, sin repetir nombres.');
  if(!['unused','rotation','replacement'].includes(state))throw new Error('Indicá si el suplente no jugó, entró o reemplazó a un ausente.');seen.add(participantKey_(player));
  const team=['white','black'].includes(entry.team)?entry.team:null,roster=team==='white'?white:black;
  if(state!=='unused'&&!team)throw new Error('Indicá en qué equipo jugó cada suplente.');
  let replaces='';if(state==='replacement'){replaces=roster.find(p=>participantKey_(p)===participantKey_(entry.replaces));if(!replaces||removed.has(participantKey_(replaces))||!base.some(p=>participantKey_(p)===participantKey_(replaces)))throw new Error('Elegí al titular de ese equipo que finalmente no jugó.');removed.add(participantKey_(replaces));roster.splice(roster.indexOf(replaces),1,player)}else if(state==='rotation')roster.push(player);
  clean.push({player,state,team:state==='unused'?null:team,replaces});
 }
 const next={matchNumber:number,date:lineup.date,white,black,substitutes:clean.filter(e=>e.state==='unused').map(e=>e.player),participation:{baseWhite,baseBlack,entries:clean}},nextKey=liveLineupKey_(next),sessions=rawLiveSessions_().filter(s=>Number(s.matchNumber)===number&&!s.closed);
 const duel=rawDuels_().find(d=>Number(d.matchNumber)===number);if(duel)duelInLineup_(duel,next);
 // Validate all recorded events before changing anything: no goal/assist is discarded.
 const migrated=sessions.map(s=>({...s,white,black,lineupKey:nextKey,events:s.events.map(e=>({...e,...normalizeLiveEvent_(e,next)}))}));
 const saved=saveLineup_(next);migrated.forEach(writeLiveSession_);SpreadsheetApp.flush();return saved;
})}

function sameRatingDay_(value,day){try{return matchDay_(value)===day}catch{return false}}

// Club fixtures use a fixed public provider and never create tournament matches.
function footballClubSources_(){const arg=['arg.1','arg.copa','conmebol.libertadores','conmebol.sudamericana'],esp=['esp.1','esp.copa_del_rey','uefa.champions','uefa.europa'];return{Independiente:{id:'8',leagues:arg},Barcelona:{id:'83',leagues:esp},'Boca Juniors':{id:'5',leagues:arg},'River Plate':{id:'16',leagues:arg},'Racing Club':{id:'15',leagues:arg},'San Lorenzo':{id:'18',leagues:arg},'Vélez Sarsfield':{id:'21',leagues:arg},'Real Madrid':{id:'86',leagues:esp}}}
function footballFixtureScore_(raw){const value=raw&&typeof raw==='object'?raw.displayValue??raw.value:raw;return /^\d{1,3}$/.test(String(value??''))?String(value):''}
function parseClubFixtures_(payload,league,month){if(!payload||!Array.isArray(payload.events))throw new Error('La fuente no devolvió una agenda válida.');const definitions=footballClubSources_(),items=[];for(const event of payload.events.slice(0,1000)){const contest=event.competitions&&event.competitions[0],competitors=contest&&contest.competitors;if(!Array.isArray(competitors))continue;const home=competitors.find(t=>t.homeAway==='home'),away=competitors.find(t=>t.homeAway==='away');if(!home||!away||!home.team||!away.team)continue;const clubs=Object.keys(definitions).filter(club=>definitions[club].leagues.includes(league)&&[home,away].some(t=>String(t.team.id)===definitions[club].id));if(!clubs.length)continue;const start=new Date(contest.date||event.date),type=contest.status&&contest.status.type||event.status&&event.status.type||{},name=String(type.name||''),dateUnknown=event.dateTimeTBD===true||contest.dateValid===false,timeUnknown=dateUnknown||contest.timeValid===false||event.timeValid===false||/TBD/.test(name);if(!Number.isFinite(start.getTime()))continue;const localDate=start.toLocaleDateString('en-CA',{timeZone:'America/Argentina/Buenos_Aires'});if(!localDate.startsWith(month))continue;const status=/POSTPON/.test(name)?'Postergado':/CANCEL/.test(name)?'Cancelado':/SUSPEND/.test(name)?'Suspendido':type.completed||type.state==='post'?'Finalizado':type.state==='in'?'En juego':dateUnknown?'Fecha a confirmar':'Programado',time=timeUnknown||['Postergado','Cancelado','Suspendido'].includes(status)?'':start.toLocaleTimeString('es-AR',{timeZone:'America/Argentina/Buenos_Aires',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),rawLink=(event.links||[]).find(l=>/^https:\/\/(?:www\.)?espn\.(?:com|com\.ar)\//i.test(String(l.href||'')))?.href||'';items.push({id:'espn:'+String(event.id||contest.id||league+':'+home.team.id+'-'+away.team.id+'-'+start.toISOString()),clubs,home:String(home.team.displayName||home.team.name||'Local').slice(0,100),away:String(away.team.displayName||away.team.name||'Visitante').slice(0,100),startsAt:dateUnknown?null:start.toISOString(),localDate:dateUnknown?'':localDate,time,status,homeScore:status==='Finalizado'||status==='En juego'?footballFixtureScore_(home.score):null,awayScore:status==='Finalizado'||status==='En juego'?footballFixtureScore_(away.score):null,competition:String(payload.leagues?.[0]?.name||league).slice(0,100),source:'ESPN',url:rawLink})}return items}
function getClubFixtures_(requested,month){const definitions=footballClubSources_();if(!Array.isArray(requested)||requested.length<1||requested.length>2||requested.some(c=>!Object.prototype.hasOwnProperty.call(definitions,c)))throw new Error('Elegí uno o dos clubes de la lista.');if(!/^20\d{2}-(?:0[1-9]|1[0-2])$/.test(String(month)))throw new Error('Elegí un mes válido.');const clubs=[...new Set(requested)],leagues=[...new Set(clubs.flatMap(c=>definitions[c].leagues))],cache=CacheService.getScriptCache(),items=[],unavailable=[],missing=[];let available=0;for(const league of leagues){const cacheKey='club-fixtures-v1:'+league+':'+month;try{const cached=cache.get(cacheKey);if(cached){items.push(...JSON.parse(cached));available++;continue}}catch{}missing.push({league,cacheKey})}if(missing.length){const [year,part]=month.split('-').map(Number),start=new Date(Date.UTC(year,part-1,0)),end=new Date(Date.UTC(year,part,2)),dates=start.toISOString().slice(0,10).replace(/-/g,'')+'-'+end.toISOString().slice(0,10).replace(/-/g,'');let responses=[];try{responses=UrlFetchApp.fetchAll(missing.map(row=>({url:'https://site.api.espn.com/apis/site/v2/sports/soccer/'+row.league+'/scoreboard?dates='+dates+'&limit=1000&lang=es&region=ar',muteHttpExceptions:true,followRedirects:true})))}catch{}missing.forEach((row,i)=>{try{const response=responses[i];if(!response||response.getResponseCode()!==200)throw new Error('Fuente no disponible');const text=response.getContentText();if(text.length>10000000)throw new Error('Respuesta demasiado grande');const parsed=parseClubFixtures_(JSON.parse(text),row.league,month);items.push(...parsed);available++;try{cache.put(row.cacheKey,JSON.stringify(parsed),600)}catch{}}catch{unavailable.push(row.league)}})}const seen=new Set(),filtered=items.filter(m=>{if(!m.clubs.some(c=>clubs.includes(c))||seen.has(m.id))return false;seen.add(m.id);return true}).map(m=>({...m,clubs:m.clubs.filter(c=>clubs.includes(c))})).sort((a,b)=>String(a.startsAt||'z').localeCompare(String(b.startsAt||'z')));return{items:filtered,month,clubs,source:'ESPN',fetchedAt:new Date().toISOString(),unavailable,availableLeagues:available}}
function probarPartidosClubes(){const month=new Date().toLocaleDateString('en-CA',{timeZone:'America/Argentina/Buenos_Aires'}).slice(0,7),result=getClubFixtures_(['Independiente','Barcelona'],month);if(!result.availableLeagues)throw new Error('ESPN no respondió. Podés volver a probar sin modificar el torneo.');console.log('Agenda consultada: '+result.items.length+' partidos publicados para '+month+'.');return result}


// Add a player who entered after a teammate, while preserving both participants.
function addPublishedSubstitute_(item){return locked_(()=>{
 item=item||{};const number=Number(item.matchNumber),playerKey=participantKey_(item.player),anchorKey=participantKey_(item.enteredFor);
 if(!Number.isInteger(number)||number<1||!playerKey||!anchorKey||playerKey===anchorKey)throw new Error('Indicá el partido, quién entró y por quién ingresó. Ambos deben haber jugado.');
 const lineup=matchLineup_(number),record=findMatchRecord_(number),result=listResults_().find(r=>Number(r.matchNumber)===number&&String(r.played)!=='false'),day=matchDay_(lineup.date);
 if(!record||!result)throw new Error('Elegí una fecha con resultado oficial publicado.');
 if(listRows_(DELETED_DATES_SHEET_NAME,['matchNumber','deletedAt']).some(r=>Number(r.matchNumber)===number))throw new Error('Esta fecha fue eliminada. No se modifica su participación.');
 if(item.expectedDate!==day)throw new Error('El día del partido cambió. Volvé a revisar la fecha.');
 if(!item.expectedScore||Number(item.expectedScore.white)!==Number(result.whiteGoals)||Number(item.expectedScore.black)!==Number(result.blackGoals))throw new Error('El resultado cambió. Volvé a revisar el marcador.');
 const anchor=[...lineup.white,...lineup.black].find(p=>participantKey_(p)===anchorKey),team=lineup.white.some(p=>participantKey_(p)===anchorKey)?'white':'black';
 if(!anchor||item.team&&item.team!==team)throw new Error('El jugador por quien ingresó debe figurar en ese equipo.');
 const incoming=listWebPlayers_().find(p=>p.status!=='deleted'&&participantKey_(p.name)===playerKey)?.name;if(!incoming)throw new Error('Elegí un jugador activo del plantel.');
 const other=team==='white'?'black':'white';if(lineup[other].some(p=>participantKey_(p)===playerKey))throw new Error('El jugador ya figura en el otro equipo. Revisá su participación antes de continuar.');
 if(lineup[team].some(p=>participantKey_(p)===playerKey))return{matchNumber:number,player:incoming,enteredFor:anchor,team,alreadyApplied:true};
 const parse=v=>Array.isArray(v)?v:JSON.parse(v||'[]');let previous=null;if(lineup.participation){try{previous=JSON.parse(lineup.participation)}catch{throw new Error('No se pudo leer la participación guardada. Revisá la planilla antes de modificarla.')}}
 const priorEntries=previous&&Array.isArray(previous.entries)?previous.entries:[],additions=record.publishedSubstitutions||[],used=Math.max(priorEntries.filter(e=>e.state==='rotation'||e.state==='replacement').length,additions.length);
 if(used>=2||lineup.white.length+lineup.black.length>=18)throw new Error('Ya hay dos suplentes que participaron o dieciocho jugadores registrados. Revisá esa fecha.');
 const next={...lineup,white:[...lineup.white],black:[...lineup.black],substitutes:parse(lineup.substitutes).filter(p=>participantKey_(p)!==playerKey)};next[team].push(incoming);
 if(new Set([...next.white,...next.black].map(participantKey_)).size!==next.white.length+next.black.length)throw new Error('Hay jugadores repetidos en la fecha. Revisá sus equipos.');
 validateScorers_(record.scorers||[],next,Number(result.whiteGoals),Number(result.blackGoals));if(Array.isArray(record.goalEvents))validateGoalEvents_(record.goalEvents,next,record.scorers||[],Number(result.whiteGoals),Number(result.blackGoals));
 const correction={id:Utilities.getUuid(),player:incoming,enteredFor:anchor,team,createdAt:new Date().toISOString()},nextRecord={...record,participantCorrectionId:correction.id,publishedSubstitutions:[...additions,correction]};
 if(previous){const entries=priorEntries.filter(e=>participantKey_(e.player)!==playerKey);entries.push({player:incoming,state:'rotation',team,replaces:'',enteredFor:anchor});next.participation={...previous,entries}}
 const lineupSheet=genericSheet_(LINEUP_SHEET_NAME,['matchNumber','date','white','black','updatedAt']),rows=lineupSheet.getDataRange().getValues(),headers=rows[0],index=rows.findIndex((r,i)=>i&&Number(r[headers.indexOf('matchNumber')])===number);
 if(index<1)throw new Error('No se encontró el equipo para actualizar.');
 const fields={white:JSON.stringify(next.white),black:JSON.stringify(next.black),updatedAt:new Date().toISOString()};if(headers.includes('substitutes'))fields.substitutes=JSON.stringify(next.substitutes);if(headers.includes('participation')&&previous)fields.participation=JSON.stringify(next.participation);
 const lineupRow=headers.map((h,i)=>Object.prototype.hasOwnProperty.call(fields,h)?fields[h]:rows[index][i]),recordSheet=genericSheet_(MATCH_RECORDS_SHEET_NAME,['matchNumber','record','updatedAt']),recordRows=recordSheet.getDataRange().getValues(),recordIndex=recordRows.findIndex((r,i)=>i&&Number(r[0])===number);
 if(recordIndex<1)throw new Error('No se encontró el registro oficial para actualizar.');
 const currentKey=liveLineupKey_(lineup),sessions=rawLiveSessions_().filter(s=>Number(s.matchNumber)===number&&!s.closed&&s.lineupKey===currentKey),migrated=sessions.map(s=>({...s,white:next.white,black:next.black,lineupKey:liveLineupKey_(next),events:s.events.map(e=>({...e,...normalizeLiveEvent_(e,next)}))}));
 const snapshots=[{sheet:lineupSheet,index,row:rows[index]},{sheet:recordSheet,index:recordIndex,row:recordRows[recordIndex]}];if(sessions.length){const sheet=genericSheet_(LIVE_SESSIONS_SHEET_NAME,['id','record','updatedAt']),values=sheet.getDataRange().getValues();for(const s of sessions){const i=values.findIndex((r,n)=>n&&r[0]===s.id);if(i<1)throw new Error('No se pudo respaldar el anotador compartido.');snapshots.push({sheet,index:i,row:values[i]})}}
 try{writeMatchRecord_(nextRecord);lineupSheet.getRange(index+1,1,1,lineupRow.length).setValues([lineupRow]);migrated.forEach(writeLiveSession_);SpreadsheetApp.flush()}catch(error){for(const s of snapshots)s.sheet.getRange(s.index+1,1,1,s.row.length).setValues([s.row]);SpreadsheetApp.flush();throw error}
 return{matchNumber:number,player:incoming,enteredFor:anchor,team,alreadyApplied:false,participants:{white:next.white.length,black:next.black.length},correction};
})}

function previsualizarIngresoMatiBilloUltimoPartido(){
 const deleted=new Set(listRows_(DELETED_DATES_SHEET_NAME,['matchNumber','deletedAt']).map(r=>Number(r.matchNumber))),latest=listResults_().filter(r=>String(r.played)!=='false'&&!deleted.has(Number(r.matchNumber))).sort((a,b)=>Number(b.matchNumber)-Number(a.matchNumber))[0];if(!latest)throw new Error('Todavía no hay partidos publicados.');const lineup=matchLineup_(latest.matchNumber),all=[...lineup.white,...lineup.black],anchor=all.find(p=>participantKey_(p)==='LUCHO'),players=listWebPlayers_().filter(p=>p.status!=='deleted'&&['MATIBILLO','BILLO'].includes(participantKey_(p.name)));
 if(!anchor||players.length!==1)throw new Error('No pude identificar a Lucho y a un único Mati Billo en el último partido. Elegí la fecha desde la web.');const team=lineup.white.includes(anchor)?'white':'black';if(lineup[team==='white'?'black':'white'].some(p=>participantKey_(p)===participantKey_(players[0].name)))throw new Error('Mati Billo ya figura en el otro equipo. Revisá la fecha antes de corregirla.');
 const item={matchNumber:Number(latest.matchNumber),player:players[0].name,enteredFor:anchor,team,expectedDate:matchDay_(lineup.date),expectedScore:{white:Number(latest.whiteGoals),black:Number(latest.blackGoals)}};PropertiesService.getScriptProperties().setProperty('PREVIEW_BILLO_LUCHO_ENTRY_V1',JSON.stringify({...item,previewAt:new Date().toISOString()}));console.log(JSON.stringify({...item,LuchoSigueRegistrado:true,MatiBilloYaFigura:all.some(p=>participantKey_(p)===participantKey_(item.player))}));return item;
}
function registrarIngresoMatiBilloUltimoPartido(){const raw=PropertiesService.getScriptProperties().getProperty('PREVIEW_BILLO_LUCHO_ENTRY_V1');let item;try{item=JSON.parse(raw||'null')}catch{}if(!item||Date.now()-Date.parse(item.previewAt)>86400000)throw new Error('Ejecutá primero previsualizarIngresoMatiBilloUltimoPartido y revisá la fecha y el marcador.');const latest=listResults_().filter(r=>String(r.played)!=='false').sort((a,b)=>Number(b.matchNumber)-Number(a.matchNumber))[0];if(!latest||Number(latest.matchNumber)!==item.matchNumber)throw new Error('Cambió el último partido. Volvé a previsualizar antes de registrar el ingreso.');const result=addPublishedSubstitute_(item);console.log('Ingreso registrado. Lucho conserva su participación y Mati Billo figura en el mismo equipo.');return result}

// Shared playing positions, intentionally editable by roster name without an account.
// No birthday, photo, score, attendance or voting fields are accepted here.
const PLAYER_POSITIONS_SHEET_NAME='Posiciones Jugadores Web';
const PLAYER_POSITIONS_HEADERS=['player','role','secondaryRole','version','updatedAt'];
function playerPositionRows_(){
 const sheet=SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PLAYER_POSITIONS_SHEET_NAME);if(!sheet)return[];
 const rows=sheet.getDataRange().getValues(),headers=rows.shift()||[];
 return rows.filter(r=>r[0]).map(row=>Object.fromEntries(headers.map((h,i)=>[h,row[i]])));
}
function listPlayerPositions_(){
 const active=new Set(listWebPlayers_().filter(p=>p.status!=='deleted').map(p=>participantKey_(p.name)));
 return playerPositionRows_().filter(p=>active.has(participantKey_(p.player))).map(p=>({player:p.player,role:p.role||'',secondaryRole:p.secondaryRole||'',version:String(p.version||''),updatedAt:p.updatedAt}));
}
function savePlayerPosition_(item){return locked_(()=>{
 item=item||{};
 if(Object.keys(item).some(k=>!['player','role','secondaryRole','expectedVersion'].includes(k)))throw Error('Este formulario guarda únicamente la posición del jugador.');
 const player=listWebPlayers_().find(p=>p.status!=='deleted'&&participantKey_(p.name)===participantKey_(item.player))?.name;
 if(!player)throw Error('Elegí un jugador activo del torneo.');
 const roles=['','defender','midfielder','forward','utility'],role=String(item.role||''),secondaryRole=String(item.secondaryRole||'');
 if(!roles.includes(role)||!roles.includes(secondaryRole)||role&&role===secondaryRole)throw Error('Elegí posiciones válidas y diferentes. No hay arqueros fijos.');
 const previous=playerPositionRows_().find(p=>participantKey_(p.player)===participantKey_(player));
 if(typeof item.expectedVersion!=='string'||item.expectedVersion!==String(previous?.version||''))throw Error('La posición cambió en otro dispositivo. Tocá Actualizar posición, revisala y volvé a guardar.');
 const row={player,role,secondaryRole,version:Utilities.getUuid(),updatedAt:new Date().toISOString()},sheet=genericSheet_(PLAYER_POSITIONS_SHEET_NAME,PLAYER_POSITIONS_HEADERS),values=sheet.getDataRange().getValues(),index=values.findIndex((r,i)=>i&&participantKey_(r[0])===participantKey_(player)),saved=PLAYER_POSITIONS_HEADERS.map(h=>row[h]);
 if(index>0)sheet.getRange(index+1,1,1,saved.length).setValues([saved]);else sheet.appendRow(saved);
 return row;
})}

const PLAYER_BIRTH_DATES_SHEET='Datos Jugadores Web';
function listPlayerBirthDates_(){
 const sheet=SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PLAYER_BIRTH_DATES_SHEET);if(!sheet)return[];
 const rows=sheet.getDataRange().getValues(),headers=rows.shift(),active=new Set(listWebPlayers_().filter(p=>p.status!=='deleted').map(p=>participantKey_(p.name)));
 return rows.filter(r=>r[0]&&active.has(participantKey_(r[0]))).map(r=>({player:r[headers.indexOf('player')],birthDate:matchDay_(r[headers.indexOf('birthDate')])}));
}
function createRosterPlayer_(item){return locked_(()=>{
 item=item||{};if(Object.keys(item).some(k=>!['name','role','secondaryRole','birthDate'].includes(k)))throw Error('Completá solamente nombre, nacimiento y posición. Los puntos se calculan desde los partidos.');
 const name=String(item.name||'').trim();if(!/^[A-Za-zÀ-ÖØ-öø-ÿ0-9][A-Za-zÀ-ÖØ-öø-ÿ0-9 ._'’-]{0,49}$/.test(name))throw Error('Escribí un nombre o apodo de hasta 50 caracteres, sin símbolos especiales.');
 if(listWebPlayers_().some(p=>participantKey_(p.name)===participantKey_(name)))throw Error('Ese nombre ya existe en el plantel. Elegí un apodo diferente o revisá la lista.');
 const roles=['','defender','midfielder','forward','utility'],role=String(item.role||''),secondaryRole=String(item.secondaryRole||'');if(!roles.includes(role)||!roles.includes(secondaryRole)||role&&role===secondaryRole)throw Error('Elegí posiciones válidas y diferentes.');
 const birthDate=String(item.birthDate||'');let birthday=null;
 if(birthDate){const d=new Date(birthDate+'T12:00:00Z'),today=matchDay_(new Date());if(!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)||!Number.isFinite(+d)||d.toISOString().slice(0,10)!==birthDate||birthDate>today||Number(today.slice(0,4))-Number(birthDate.slice(0,4))>120)throw Error('Revisá la fecha de nacimiento. No puede ser futura ni superar los 120 años.');birthday={day:Number(birthDate.slice(8,10)),month:Number(birthDate.slice(5,7))}}
 const specs=[[PLAYERS_SHEET_NAME,['name','status','updatedAt']],[PLAYER_POSITIONS_SHEET_NAME,PLAYER_POSITIONS_HEADERS],[PLAYER_BIRTH_DATES_SHEET,['player','birthDate','createdAt']],[BIRTHDAYS_SHEET_NAME,['player','day','month','createdAt']]],snapshots=specs.map(([name,headers])=>{const sheet=genericSheet_(name,headers);return{sheet,rows:sheet.getDataRange().getValues()}}),properties=PropertiesService.getScriptProperties(),wasEnabled=properties.getProperty('BIRTHDAYS_ENABLED');
 try{const saved=setWebPlayer_(name,'active'),position={player:saved.name,role,secondaryRole,version:Utilities.getUuid(),updatedAt:new Date().toISOString()};snapshots[1].sheet.appendRow(PLAYER_POSITIONS_HEADERS.map(h=>position[h]));if(birthday){snapshots[2].sheet.appendRow([saved.name,birthDate,new Date().toISOString()]);const sheet=snapshots[3].sheet,rows=sheet.getDataRange().getValues(),headers=rows[0],index=rows.findIndex((r,i)=>i&&participantKey_(r[headers.indexOf('player')])===participantKey_(saved.name)),value={player:saved.name,...birthday,createdAt:new Date().toISOString()},row=headers.map(h=>value[h]??'');if(index>0)sheet.getRange(index+1,1,1,row.length).setValues([row]);else sheet.appendRow(row);properties.setProperty('BIRTHDAYS_ENABLED','true')}SpreadsheetApp.flush();return{item:saved,position,birthDates:listPlayerBirthDates_(),birthdays:publicBirthdays_()}}
 catch(error){for(const snapshot of snapshots){const extra=snapshot.sheet.getLastRow()-snapshot.rows.length;if(extra>0)snapshot.sheet.deleteRows(snapshot.rows.length+1,extra);snapshot.sheet.getRange(1,1,snapshot.rows.length,snapshot.rows[0].length).setValues(snapshot.rows)}properties.setProperty('BIRTHDAYS_ENABLED',wasEnabled||'false');SpreadsheetApp.flush();throw error}
})}

// Private administrative correction history, available only with the admin PIN.
const RATING_CORRECTIONS_SHEET='Correcciones Notas Web';
function ratingCorrections_(){
 const sheet=SpreadsheetApp.getActiveSpreadsheet().getSheetByName(RATING_CORRECTIONS_SHEET);if(!sheet)return[];
 const values=sheet.getDataRange().getValues();return values.slice(1).flatMap(row=>{try{const item=JSON.parse(row[1]);return item&&item.id===row[0]&&Number.isInteger(item.matchNumber)&&typeof item.matchDate==='string'?[item]:[]}catch{return[]}});
}
function correctPlayerRating_(item){return locked_(()=>{
 item=item||{};const number=Number(item.matchNumber),requestId=String(item.requestId||''),reason=String(item.reason||'').trim(),valid=value=>typeof value==='number'&&Number.isFinite(value)&&value>=1&&value<=10&&Number.isInteger(value*2);
 if(!Number.isInteger(number)||number<1||!/^[A-Za-z0-9_-]{8,100}$/.test(requestId))throw Error('Volvé a abrir la herramienta para revisar la calificación.');
 if(!valid(item.oldNote)||!valid(item.newNote)||item.oldNote===item.newNote)throw Error('La nueva nota debe ser diferente, entre 1 y 10, en pasos de 0,5.');
 if(reason.length>300)throw Error('El detalle opcional no puede superar los 300 caracteres.');
 const lineup=matchLineup_(number),day=matchDay_(lineup.date),record=findMatchRecord_(number);
 if(!record||!listResults_().some(r=>Number(r.matchNumber)===number&&String(r.played)!=='false')||listRows_(DELETED_DATES_SHEET_NAME,['matchNumber','deletedAt']).some(r=>Number(r.matchNumber)===number))throw Error('Elegí un partido publicado y vigente que tenga calificaciones.');
 if(item.expectedDate!==day)throw Error('La fecha del partido cambió. Volvé a cargar la calificación.');
 const voter=[...lineup.white,...lineup.black].find(p=>participantKey_(p)===participantKey_(item.voter)),side=lineup.white.some(p=>participantKey_(p)===participantKey_(voter))?lineup.white:lineup.black,player=side.find(p=>participantKey_(p)===participantKey_(item.player));
 if(!voter||!player||participantKey_(voter)===participantKey_(player))throw Error('Solo se corrigen notas existentes entre compañeros del mismo equipo.');
 const sheet=SpreadsheetApp.getActiveSpreadsheet().getSheetByName(MVP_VOTES_SHEET_NAME);if(!sheet)throw Error('Todavía no hay calificaciones para revisar.');const values=sheet.getDataRange().getValues(),headers=values[0],column=h=>headers.indexOf(h),rows=values.map((row,index)=>({row,index})).filter(({row,index})=>index&&Number(row[column('matchNumber')])===number&&participantKey_(row[column('player')])===participantKey_(voter));
 if(rows.length!==1||column('ratings')<0||column('matchDate')<0)throw Error('No se pudo identificar una única calificación. Revisá los votos de esa fecha.');
 const {row,index}=rows[0];if(matchDay_(row[column('matchDate')])!==day)throw Error('El voto guardado corresponde a otro día o no tiene fecha verificable.');let notes;try{notes=JSON.parse(row[column('ratings')]||'null')}catch{}if(!Array.isArray(notes))throw Error('Ese voto no tiene calificaciones guardadas. No se inventan notas.');
 const targets=notes.map((n,i)=>({note:n,index:i})).filter(p=>participantKey_(p.note?.player)===participantKey_(player));if(targets.length!==1||!valid(targets[0].note.note))throw Error('No se encontró una única nota válida de ese compañero.');
 const existing=ratingCorrections_().find(c=>c.id===requestId);if(existing){if(existing.matchNumber!==number||existing.matchDate!==day||participantKey_(existing.voter)!==participantKey_(voter)||participantKey_(existing.player)!==participantKey_(player)||existing.oldNote!==item.oldNote||existing.newNote!==item.newNote||existing.reason!==reason)throw Error('Ese identificador ya se usó para otra corrección. Actualizá la herramienta.');return{alreadyApplied:true,currentNote:targets[0].note.note}}
 if(targets[0].note.note!==item.oldNote)throw Error('La nota cambió desde que la abriste. Actualizá la herramienta antes de corregir.');
 const corrected=notes.map((n,i)=>i===targets[0].index?{...n,note:item.newNote}:n),newRow=row.slice();newRow[column('ratings')]=JSON.stringify(corrected);
 const audit={id:requestId,matchNumber:number,matchDate:day,voter,player,oldNote:item.oldNote,newNote:item.newNote,reason,createdAt:new Date().toISOString()},auditSheet=genericSheet_(RATING_CORRECTIONS_SHEET,['id','record','createdAt']),auditRows=auditSheet.getLastRow();
 try{sheet.getRange(index+1,1,1,newRow.length).setValues([newRow]);auditSheet.appendRow([requestId,JSON.stringify(audit),audit.createdAt]);SpreadsheetApp.flush()}catch(error){sheet.getRange(index+1,1,1,row.length).setValues([row]);const extra=auditSheet.getLastRow()-auditRows;if(extra>0)auditSheet.deleteRows(auditRows+1,extra);SpreadsheetApp.flush();throw error}
 return{alreadyApplied:false,currentNote:item.newNote};
})}
