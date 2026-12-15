import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
const root=process.env.LUMIS_GAME_ROOT||path.resolve(import.meta.dirname,'../../Resources/LumisGame.bundle');
const M=await import(pathToFileURL(root+'/session/model.js'));
const C=await import(pathToFileURL(root+'/session/content.js'));
const V=await import(pathToFileURL(root+'/session/view.js'));
const tick=s=>M.reduce(s,{type:'TICK'});
function answer(s,wrong=false){const q=M.currentQuestion(s);if(q.kind==='quantity'){s={...s,selected:[]};for(let i=0;i<(wrong?0:+q.target);i++)s=M.reduce(s,{type:'TOUCH',index:i});return M.reduce(s,{type:'ANSWER'});}return M.reduce(s,{type:'ANSWER',value:wrong?q.options.find(v=>v!==q.target):q.target});}
function checkpoints(mode){let s=M.fresh();const out=[structuredClone(s)],handled=new Set();s=M.reduce(s,{type:'START'});
for(let i=0;i<250&&s.phase!=='done';i++){out.push(structuredClone(s));assert.ok(M.valid(s));
 const key=s.station+':'+s.round;
 if(s.phase==='question'||s.phase==='support'){
  if(mode==='help'&&s.phase==='question'&&!handled.has(key)){handled.add(key);s=M.reduce(s,{type:'HELP'});}
  else if(mode==='wrong'&&s.phase==='question'&&!handled.has(key)){handled.add(key);s=answer(s,true);}
  else s=answer(s);
 }else s=tick(s);
}assert.equal(s.phase,'done');out.push(s);return out;}
const states=[...checkpoints('correct'),...checkpoints('wrong'),...checkpoints('help')];
if(process.env.FIXTURE_OUTPUT)fs.writeFileSync(process.env.FIXTURE_OUTPUT,JSON.stringify(states,null,2));

test('fresh map cannot auto-start, even after repeated ticks',()=>{let s=M.fresh();for(let i=0;i<20;i++)assert.equal(tick(s),s);assert.equal(M.isMap(s),true);assert.equal(M.timed(s),false);});
test('one deliberate Start enters the first intro; it cannot restart mid-question',()=>{let s=M.reduce(M.fresh(),{type:'START'});assert.equal(s.phase,'intro');assert.equal(M.isMap(s),false);s=tick(s);assert.equal(M.reduce(s,{type:'START'}),s);});
for(const [i,s] of states.entries())test(`checkpoint ${i}: ${s.station}/${s.round}/${s.phase} map roundtrip`,()=>{
 let picked=s;if(['question','support'].includes(s.phase)&&['count','quantity'].includes(M.currentQuestion(s).kind))picked=M.reduce(s,{type:'TOUCH',index:0});
 const home=M.reduce(picked,{type:'OPEN_MAP'});assert.ok(M.valid(home));assert.ok(M.isMap(home));assert.equal(M.timed(home),false);
 assert.deepEqual(home.history,picked.history);assert.deepEqual(home.selected,picked.selected);assert.equal(home.itemID,picked.itemID);assert.equal(home.remaining,picked.remaining);
 assert.equal(tick(home),home);assert.equal(M.reduce(home,{type:'ANSWER',value:M.currentQuestion(home).target}),home);assert.equal(M.reduce(home,{type:'HELP'}),home);
 const html=V.render(home);assert.ok(html.includes('YOUR PICNIC MAP'));assert.ok(!html.includes('data-action="answer"'));
 const resumed=M.reduce(M.parse(JSON.stringify(home)),{type:'START'});assert.ok(M.valid(resumed));
 if(s.phase==='done'){assert.ok(M.isMap(resumed));assert.equal(M.report(resumed).completed,10);}
 else{assert.ok(!M.isMap(resumed));assert.deepEqual(resumed.history,picked.history);assert.deepEqual(resumed.selected,picked.selected);assert.equal(resumed.phase,s.phase==='map'?'intro':s.phase);}
});
test('every saved phase cold-launches on map without erasing evidence',()=>{for(const s of states){const launched=M.homeOnLaunch(s);assert.ok(M.valid(launched));assert.ok(M.isMap(launched));assert.deepEqual(launched.history,s.history);assert.deepEqual(launched.selected,s.selected);assert.equal(launched.remaining,s.remaining);}});
test('pre-update saves with no onMap field remain valid and migrate at launch',()=>{for(const original of states){const s={...original};delete s.onMap;s.auto=true;assert.ok(M.valid(s));const home=M.homeOnLaunch(s);assert.ok(M.isMap(home));assert.equal(home.auto,false);}});
test('navigation makes all prior pointer and timer tokens stale',()=>{const s=states.find(s=>s.phase==='question');const home=M.reduce(s,{type:'OPEN_MAP'});const resumed=M.reduce(home,{type:'START'});assert.equal(M.reduce(resumed,{type:'ANSWER',value:M.currentQuestion(resumed).target,expectedStep:s.stepID}),resumed);assert.equal(M.reduce(resumed,{type:'TICK',expectedStep:s.stepID}),resumed);});
test('map button exists in every active rendered phase, including transitions',()=>{for(const s of states)if(!M.isMap(s)){const html=V.render(s);assert.ok(html.includes('aria-label="Back to picnic map"'),s.phase);assert.ok(html.includes('>Map</span>'),s.phase);}});
test('map progress shows completed stops and upcoming destination without moving learning state',()=>{for(const s of states){const p=M.mapProgress(s);assert.equal(p.lit,p.completed.filter(Boolean).length);assert.equal(p.destination,s.phase==='travel'?s.station+1:s.station);}const end=states.at(-1);assert.equal(M.mapProgress(end).lit,5);});
test('a completed map never restarts unless Replay is explicitly selected',()=>{const s=M.homeOnLaunch(states.at(-1));assert.equal(M.reduce(s,{type:'START'}),s);assert.equal(tick(s),s);const replay=M.reduce(s,{type:'REPLAY'});assert.equal(replay.phase,'intro');assert.equal(replay.runNumber,s.runNumber+1);assert.notEqual(replay.runID,s.runID);assert.equal(replay.history.length,s.history.length);});
test('invalid navigation data is rejected',()=>{assert.equal(M.valid({...M.fresh(),onMap:'yes'}),false);});
test('future and complete nodes are not fake buttons',()=>{const html=V.render(M.fresh());assert.equal((html.match(/data-action="start-session"/g)||[]).length,2);assert.equal((html.match(/future-stop/g)||[]).length,4);});
test('opening and closing pause cannot lose a current selection',()=>{let s=M.reduce(M.fresh(),{type:'START'});s=tick(s);s=M.reduce(s,{type:'TOUCH',index:3});const pause=M.reduce(s,{type:'PAUSE',value:true});assert.deepEqual(pause.selected,[3]);const home=M.reduce(pause,{type:'OPEN_MAP'});assert.deepEqual(M.reduce(home,{type:'START'}).selected,[3]);});
test('ten correct decisions remain ten independent decisions after repeated map trips',()=>{let s=M.reduce(M.fresh(),{type:'START'});for(let i=0;i<200&&s.phase!=='done';i++){const old=s;s=M.reduce(M.reduce(s,{type:'OPEN_MAP'}),{type:'START'});assert.deepEqual(s.history,old.history);s=['question','support'].includes(s.phase)?answer(s):tick(s);}assert.equal(M.report(s).independent,10);assert.equal(M.report(s).completed,10);});
test('immutable original first-answer evidence survives helping and map interruptions',()=>{const bad=states.find(s=>s.phase==='teach');const first=bad.history[0];let s=M.reduce(M.reduce(bad,{type:'OPEN_MAP'}),{type:'START'});s=tick(tick(s));s=answer(s);s=tick(s);s=answer(s);assert.equal(s.history[0].firstCorrect,first.firstCorrect);assert.equal(s.history[0].firstAnswer,first.firstAnswer);assert.equal(s.history[0].assisted,true);});
test('original full journey entry and media-independent timing stay available',()=>{assert.ok(fs.readFileSync(root+'/session/entry.js','utf8').includes("../src/main.js"));const app=fs.readFileSync(root+'/session/app.js','utf8');assert.ok(app.includes('function goToMap()'));assert.ok(app.includes("clock.stop();motion.cancel();narrator.cancel()"));assert.ok(!app.includes("video.addEventListener('ended',()=>dispatch"));});
