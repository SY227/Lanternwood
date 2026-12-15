import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root=process.env.LUMIS_GAME_ROOT;
if(!root)throw new Error('Set LUMIS_GAME_ROOT to the patched LumisGame.bundle directory.');
const {fresh,reduce,valid,parse,report,currentQuestion,nextItem,persist,load,SAVE_KEY,PREVIOUS_KEY}=await import(pathToFileURL(path.join(root,'session/model.js')));
const {STATIONS,voiceFor}=await import(pathToFileURL(path.join(root,'session/content.js')));
const {VOICE_LINES}=await import(pathToFileURL(path.join(root,'src/core/content.js')));
const {ActiveClock}=await import(pathToFileURL(path.join(root,'session/clock.js')));
const tick=s=>reduce(s,{type:s.phase==='map'?'START':'TICK',expectedStep:s.stepID});
function ready(s){for(let i=0;i<20&&!['question','support','done'].includes(s.phase);i++)s=tick(s);return s;}
function answer(s,wrong=false){const q=currentQuestion(s);if(q.kind==='quantity'){s.selected=[];if(!wrong)for(let i=0;i<Number(q.target);i++)s=reduce(s,{type:'TOUCH',index:i});return reduce(s,{type:'ANSWER'});}return reduce(s,{type:'ANSWER',value:wrong?q.options.find(v=>v!==q.target):q.target});}
function complete(s,wrong=false){let guard=0;const missed=new Set();while(s.phase!=='done'&&guard++<200){assert.ok(valid(s));s=ready(s);if(s.phase==='done')break;let op=s.station+':'+s.round;if(wrong&&s.phase==='question'&&!missed.has(op)){missed.add(op);s=answer(s,true);}else s=answer(s);}assert.equal(s.phase,'done');assert.ok(valid(s));return s;}
function memory(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),m};}

test('fresh session starts on the map without replacing kingdom progress',()=>{const s=fresh();assert.ok(valid(s));assert.equal(s.phase,'map');assert.notEqual(SAVE_KEY,'lumis-kingdom-star-keeper:v1');});
test('all ten primary prompts use approved existing narration IDs',()=>{for(const st of STATIONS)for(const id of [st.base,st.next,st.supportedNext]){for(const phase of ['question','support','teach']){const s={...fresh(),itemID:id,phase,teachStep:0};assert.ok(VOICE_LINES[voiceFor(s)],voiceFor(s));}}});
test('one successful session finishes exactly ten opportunities in five activities',()=>{const s=complete(fresh());const r=report(s);assert.equal(r.completed,10);assert.equal(r.independent,10);assert.equal(r.firstMisses,0);assert.equal(r.stations.length,5);});
test('a mistake on every challenge always teaches, practices, returns, and finishes',()=>{const s=complete(fresh(),true);const r=report(s);assert.equal(r.independent,0);assert.equal(r.supported,10);assert.equal(r.firstMisses,10);assert.ok(s.history.every(h=>h.firstCorrect===false&&h.teachings===1&&h.supportAttempts===1&&h.attempts===2));});
test('replay is opt-in and preserves the previous session report',()=>{const done=complete(fresh());assert.deepEqual(tick(done),done);const again=reduce(done,{type:'REPLAY'});assert.equal(again.runNumber,1);assert.equal(again.phase,'intro');assert.notEqual(again.runID,done.runID);assert.equal(again.history.length,10);assert.equal(report(again).answered,0);});
for(let station=0;station<5;station++){
 test(`station ${station+1}: exact first answer is retained after support`,()=>{let s=ready({...fresh(),station,itemID:STATIONS[station].base,phase:'intro',onMap:false});s=answer(s,true);assert.equal(s.phase,'teach');const record=structuredClone(s.history.at(-1));s=ready(s);assert.equal(s.phase,'support');s=answer(s);assert.equal(s.phase,'return');s=ready(s);s=answer(s);assert.equal(s.phase,'success');assert.equal(s.history.at(-1).firstAnswer,record.firstAnswer);assert.equal(s.history.at(-1).firstCorrect,false);assert.equal(s.history.at(-1).assisted,true);});
 test(`station ${station+1}: invalid choices do not count as answers`,()=>{let s=ready({...fresh(),station,itemID:STATIONS[station].base,phase:'intro',onMap:false});if(currentQuestion(s).kind!=='quantity')assert.deepEqual(reduce(s,{type:'ANSWER',value:'<bad>'}),s);else assert.deepEqual(reduce(s,{type:'TOUCH',index:999}),s);});
 test(`station ${station+1}: second item is an authored same-skill match`,()=>{let s=ready({...fresh(),station,itemID:STATIONS[station].base,phase:'intro',onMap:false});s=answer(s);assert.equal(nextItem(s),STATIONS[station].next);s=tick(s);assert.equal(s.itemID,STATIONS[station].next);assert.equal(s.round,1);assert.ok(valid(s));});
 test(`station ${station+1}: repeated support errors cannot grant independent evidence`,()=>{let s=ready({...fresh(),station,itemID:STATIONS[station].base,phase:'intro',onMap:false});s=answer(s,true);for(let i=0;i<3;i++){s=ready(s);assert.equal(s.phase,'support');s=answer(s,true);assert.equal(s.phase,'teach');}s=ready(s);s=answer(s);s=ready(s);s=answer(s);assert.equal(s.history.length,1);assert.equal(s.history[0].firstCorrect,false);assert.equal(s.history[0].supportAttempts,4);});
}
test('touching counting objects is play, not an assisted answer',()=>{let s=ready(fresh());s=reduce(s,{type:'TOUCH',index:0});assert.deepEqual(s.selected,[0]);assert.equal(s.history.length,0);s=answer(s);assert.equal(report(s).independent,1);});
test('quantity submission measures the actual basket, not a caller-supplied target',()=>{let s=ready({...fresh(),station:3,itemID:STATIONS[3].base,phase:'intro',onMap:false});s=reduce(s,{type:'ANSWER',value:'3'});assert.equal(s.phase,'teach');assert.equal(s.history[0].firstAnswer,'0');});
test('late events from a previous step cannot answer a new question',()=>{let s=ready(fresh());const step=s.stepID;s=answer(s);s=tick(s);assert.deepEqual(reduce(s,{type:'ANSWER',value:currentQuestion(s).target,expectedStep:step}),s);});
test('answers are ignored while teaching, celebrating or paused',()=>{let s=ready(fresh());s=answer(s,true);assert.deepEqual(reduce(s,{type:'ANSWER',value:'5'}),s);s=reduce(s,{type:'PAUSE',value:true});assert.deepEqual(tick(s),s);});
test('reload preserves every phase in a mistake/recovery run',()=>{let s=fresh();for(let i=0;i<100&&s.phase!=='done';i++){assert.deepEqual(parse(JSON.stringify(s)),s);s=['question','support'].includes(s.phase)?answer(s,s.phase==='question'&&!s.assisted):tick(s);}assert.equal(s.phase,'done');});
test('native-compatible save round-trips without touching original keys',()=>{const m=memory();m.setItem('lumis-kingdom-star-keeper:v1','OLD');const s=complete(fresh());persist(m,s);assert.deepEqual(load(m).state,s);assert.equal(m.getItem('lumis-kingdom-star-keeper:v1'),'OLD');});
test('corrupt primary falls back to valid previous',()=>{const m=memory(),s=fresh();m.setItem(SAVE_KEY,'bad');m.setItem(PREVIOUS_KEY,JSON.stringify(s));assert.equal(load(m).problem,'recovered');assert.deepEqual(load(m).state,s);});
test('corrupt data is not automatically erased',()=>{const m=memory();m.setItem(SAVE_KEY,'bad');assert.equal(load(m).problem,'invalid');assert.equal(m.getItem(SAVE_KEY),'bad');});
for(const [label,change] of [
 ['unknown content',s=>s.content='other'],['bad station',s=>s.station=9],['invalid phase',s=>s.phase='secret'],['fake success',s=>s.phase='done'],['unknown target',s=>s.itemID='flower-999'],['negative timer',s=>s.remaining=-1],['duplicate picked object',s=>s.selected=[1,1]],['nonboolean mute',s=>s.settings.muted='false'],['arbitrary HTML runID',s=>s.runID='a'.repeat(500)]
])test('rejects '+label,()=>{const s=fresh();change(s);assert.equal(valid(s),false);});
test('forged first-response correctness rejected',()=>{const s=complete(fresh());s.history[0].firstCorrect=false;assert.equal(valid(s),false);});
test('duplicate evidence rejected',()=>{const s=complete(fresh());s.history.push(s.history[0]);assert.equal(valid(s),false);});
function clockRig(){let now=0,id=0;const tasks=new Map();return {clock:new ActiveClock({now:()=>now,set:(fn,ms)=>{tasks.set(++id,{fn,at:now+ms});return id;},clear:id=>tasks.delete(id)}),advance(ms){now+=ms;for(const [id,t]of [...tasks])if(t.at<=now){tasks.delete(id);t.fn();}},count:()=>tasks.size};}
test('active clock pauses with exact remaining time',()=>{let done=0;const r=clockRig();r.clock.sync('1',2000,true,()=>done++);r.advance(700);assert.equal(r.clock.capture(),1300);r.advance(10000);assert.equal(done,0);r.clock.sync('1',1300,true,()=>done++);r.advance(1299);assert.equal(done,0);r.advance(1);assert.equal(done,1);});
test('clock replacing state cancels stale callback',()=>{let value='';const r=clockRig();r.clock.sync('old',100,true,()=>value='old');r.clock.sync('new',200,true,()=>value='new');r.advance(150);assert.equal(value,'');r.advance(50);assert.equal(value,'new');});
test('clock suspended at zero resumes once',()=>{let n=0;const r=clockRig();r.clock.sync('a',0,false,()=>n++);r.advance(100);assert.equal(n,0);r.clock.sync('a',0,true,()=>n++);r.advance(0);assert.equal(n,1);});
