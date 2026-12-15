/* Lanternwood Grade 2: short worked examples in the existing storybook world.
   Pure content/render API. The game owns navigation, exact recorded narration and saves. */
(function(root){
  'use strict';
  const esc=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const worlds=new Set(['echo','cloud','cave','shore','peak','fortress']);
  function content(){return root.STAR_CUP_CONTENT||{worlds:[]};}
  function cardFor(q,index,worldId){
    const t=q.teaching;
    if(!t||!t.example||!Array.isArray(t.steps)||t.steps.length<2||t.steps.length>3){
      throw new Error('Missing complete Grade 2 teaching example: '+q.id);
    }
    return {id:'teach-'+q.id,lessonId:q.id,lessonIndex:index,sourceId:q.id+'-teaching',
      worldId:worlds.has(worldId)?worldId:String(q.id).split('-')[0],title:t.title,
      caption:t.takeaway,voice:t.voice,example:t.example,steps:t.steps.slice(),
      subject:q.subject,standard:(q.standard||[]).slice()};
  }
  function session(world,lessonIndex){
    if(typeof world==='string')world=content().worlds.find(w=>w.id===world);
    if(typeof world==='number')world=content().worlds[world];
    if(!world||!Array.isArray(world.lessons))return {id:'',cards:[]};
    const requested=Number(lessonIndex),i=Number.isFinite(requested)?Math.max(0,Math.floor(requested)):0;
    const q=world.lessons[i];
    return q?{id:q.id,cards:[cardFor(q,i,world.id)]}:{id:'',cards:[]};
  }
  function companion(card){
    const world=worlds.has(card.worldId)?card.worldId:'echo';
    return '<aside class="teach-diorama" aria-hidden="true" style="--teach-world:url(storyplay/'+world+'-2.jpg)"><img class="teach-heroes" src="intro/heroes.webp" alt="" width="1536" height="1024" draggable="false"><span class="teach-companion-label">Lumi &amp; Thunk</span></aside>';
  }
  function diagrams(card){
    const activities=root.STAR_CUP_ACTIVITIES;
    if(!activities||typeof activities.renderModel!=='function')throw new Error('Grade 2 activity demonstrations are unavailable.');
    const demo=typeof activities.demo==='function'?activities.demo(card.example):null;
    // Both states come from the same authored transfer example. Never substitute a different problem.
    if(demo&&typeof demo.before==='string'&&typeof demo.after==='string')return demo;
    return {before:'<div class="teach-example-question">'+esc(card.example.prompt)+'</div>',after:activities.renderModel(card.example)};
  }
  function render(card){
    const model=diagrams(card),steps=card.steps,activity=card.example.activity;
    const handAngles=activity.mode==='clock'?' style="--teach-hour-from:'+(-((activity.hour%12)*30+activity.minute*.5))+'deg;--teach-hour-minute-offset:'+(-activity.minute*.5)+'deg;--teach-minute-from:'+(-activity.minute*6)+'deg"':'';
    const description=[card.voice,...steps,card.caption].filter(Boolean).join(' ');
    return '<section class="teaching-demo grade2-teaching" data-teaching="'+esc(card.lessonId)+'" data-steps="'+steps.length+'" data-mode="'+esc(activity.mode)+'"'+handAngles+' aria-label="'+esc(card.title)+'">'+
      '<header class="teach-heading"><span class="teach-kicker">'+esc(card.subject)+' · Watch with Lumi</span><h2>'+esc(card.title)+'</h2></header>'+
      '<div class="teach-stage">'+companion(card)+'<div class="teach-worked" role="img" aria-label="'+esc(description)+'">'+
      '<div class="teach-state-stack" aria-hidden="true"><div class="teach-state teach-state-start">'+model.before+'</div><div class="teach-state teach-state-finish">'+model.after+'</div></div>'+
      '<ol class="teach-steps" aria-hidden="true">'+steps.map((step,i)=>'<li class="teach-step teach-step-'+i+'"><span class="teach-step-number">'+(i+1)+'</span><span>'+esc(step)+'</span></li>').join('')+'</ol></div></div>'+
      '<p class="teach-caption"><span aria-hidden="true" class="teach-takeaway-mark">✦</span>'+esc(card.caption)+'</p></section>';
  }
  function mount(host,card,options){
    host.innerHTML=render(card);
    const node=host.firstElementChild;
    // Motion stays live through html.reduced/html.paused and the OS preference.
    // No timer can gate navigation, score an answer, or outlive this card.
    return ()=>{if(node&&node.parentNode===host)node.remove();};
  }
  function diagnostics(){
    return content().worlds.flatMap(w=>w.lessons.map((q,i)=>{
      const c=cardFor(q,i,w.id);
      return {lesson:q.id,source:c.sourceId,title:c.title,voice:c.voice,
        voiceSource:'authored-grade2',authoredVoiceMatched:c.voice===q.teaching.voice,
        voiceVerified:false,visual:c.example.activity.mode,stepCount:c.steps.length,
        standard:c.standard,exampleId:c.example.id,
        differentExample:JSON.stringify(c.example.activity)!==JSON.stringify(q.activity),
        art:'intro/heroes.webp',backdrop:'storyplay/'+w.id+'-2.jpg'};
    }));
  }
  root.STAR_CUP_TEACHING={session,render,mount,diagnostics};
})(typeof window!=='undefined'?window:globalThis);


/* Grade 2 game integration. */
/* Offline game presentation. Optional checkpoint delivery belongs to the native host. */
(function () {
  'use strict';
  const C = window.STAR_CUP_CONTENT, E = window.STAR_CUP_ENGINE;
  const app = document.getElementById('app');
  const KEY = 'lumis-star-cup:grade2:focus:v1', OLD_KEY = 'lumis-star-cup:grade2:v1';
  const TESTER = window.STAR_CUP_TESTER_MODE?.enabled === true;
  const bootstrap = window.__lumisBootstrap || {};
  const native = !!window.webkit?.messageHandlers?.lumis;
  const snapshot = Object.assign({}, bootstrap.snapshot || {});
  let storageError = '', corruptRaw = null, blockSave = false;
  let state, screen = 'home', showingModel = false, misses = 0, draft = null;
  let locked = false, generation = 0, beat = 0, timers = [], active = bootstrap.active !== false;
  let systemReduce = !!bootstrap.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sequence = 0, saves = Promise.resolve(), overlay = null, resumeFocus = null;
  let gateExpected = 0, audioContext, currentSpeech = '', saveFailed = false, transitionPending = null;
  const chimeNodes=new Set();
  let activityCleanup=null,fitCleanup=null,currentCinema=null,introController=null;
  const rewardFilmsSeen=new Set();
  const teachingSeen=new Set(), sideFilmsSeen=new Set();
  let teachingSession=null,teachingCleanup=null,sideFilm=null;
  let studyTime=0,studyStart=null,storyOfferTimer=null,modelPlayback=0;
  const STORY_OFFER_MS=120000;
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
  const clone = v => JSON.parse(JSON.stringify(v));
  const $ = (sel) => app.querySelector(sel);
  const speakerSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
  const pauseSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
  const soundIcon = () => state.settings.sound ? speakerSVG : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Zm5 4 5 6m0-6-5 6"/></svg>';
  function bridge(message) {
    if (!native) return Promise.resolve(null);
    try { return Promise.resolve(window.webkit.messageHandlers.lumis.postMessage(message)); }
    catch (e) { return Promise.reject(e); }
  }
  // Only native code can enroll a journey, persist a checkpoint or send a count.
  // Posting bridge messages synchronously preserves the order of closely spaced game events.
  const hasPlayCounts=native&&!TESTER&&typeof bootstrap.playCounts?.configured==='boolean';
  let countsConfigured=hasPlayCounts&&bootstrap.playCounts.configured;
  let countsEnabled=countsConfigured&&bootstrap.playCounts.enabled===true;
  let countsKnown=hasPlayCounts,changingCounts=false,requestedSharing=false,consentGeneration=0;
  function markCount(metric){
    if(!hasPlayCounts||!countsConfigured||!(changingCounts?requestedSharing:countsEnabled)||!active||overlay||blockSave)return;
    bridge({type:'countsMark',metric}).catch(()=>{});
  }
  function questionMetric(suffix){
    return currentWorld().id+'.q'+(state.lesson+1)+'.'+suffix;
  }
  function countVisibleScreen(){
    if(!hasPlayCounts||!active||overlay||locked||transitionPending)return;
    const w=currentWorld().id;
    if(screen==='teaching'){markCount(questionMetric('teach'));return;}
    if(screen==='lesson'){
      if(state.phase!=='lesson'||app.dataset.lesson!==mainLesson().id)return;
      if(showingModel){markCount(questionMetric('demo'));return;}
      markCount(questionMetric('start'));
      // The receiving ledger accepts the follow-on count only if it saw both
      // the previous puzzle's demonstration and this puzzle's start in this run.
      const index=state.world*4+state.lesson-1;
      if(index>=0)markCount(C.worlds[Math.floor(index/4)].id+'.q'+(index%4+1)+'.next_after_demo');
    }else if(screen==='arrival')markCount(w+'.arrival');
    else if(screen==='interlude')markCount(w+'.midfilm');
    else if(screen==='reward')markCount(w+(currentCinema?'.rewardfilm':'.reward'));
    else if(screen==='storybreak'&&sideFilm)markCount(w+(sideFilm.id.endsWith('-2')?'.break1':'.break2'));
  }
  function publishPresentation() {
    const nativeScreen=overlay==='parents'?'parents':overlay?(['lesson','teaching'].includes(screen)?'mission':'home'):({intro:'home',lesson:'mission',teaching:'mission',arrival:'map',interlude:'opening',storybreak:'opening',transition:'opening',fortress:'finale',epilogue:'finale',finished:'finale'}[screen]||screen);
    return bridge({type:'presentation',screen:nativeScreen,paused:!active||!!overlay}).catch(()=>{});
  }
  function readSaved(key) {
    if (native) return snapshot[key] ?? null;
    try { return localStorage.getItem(key); }
    catch (_) { storageError = 'Saving is unavailable. A grown-up can export your place before closing.'; return null; }
  }
  // An upgrade reads the old route once. Only the focused route receives new writes.
  const hasFocusSave=!TESTER && (readSaved(KEY)!==null || readSaved(KEY+':previous')!==null);
  const sourceKey=hasFocusSave?KEY:OLD_KEY;
  const raw=TESTER?null:readSaved(sourceKey), previous=TESTER?null:readSaved(sourceKey+':previous');
  const loaded=E.hydrate(raw);
  state=loaded.state;
  if(loaded.recovered || (raw===null && previous!==null)){
    const backup=E.hydrate(previous);
    if(previous!==null && !backup.recovered){
      state=backup.state;
      storageError='Your last safe place was recovered.';
    }else{
      corruptRaw=raw??previous;blockSave=true;
      storageError='A grown-up can help recover your saved adventure.';
    }
  }
  // The welcome screen is presentation only: it never advances or writes progress.
  // Returning saved adventures retain the existing home/resume flow.
  if(TESTER || (!blockSave && state.phase==='opening' && state.history.length===0))screen='intro';
  function save() {
    // Tester journeys are deliberately ephemeral. The native vault and browser
    // saves keep the pre-test adventure exactly as it was, including its backup.
    if (TESTER) { saveFailed = false; return Promise.resolve(true); }
    if (blockSave) return Promise.resolve(false);
    const text = JSON.stringify(state), old = snapshot[KEY] || readSaved(KEY);
    if (old && !E.hydrate(old).recovered) snapshot[KEY + ':previous'] = old;
    snapshot[KEY] = text;
    const sent = clone(snapshot), seq = ++sequence;
    if (!native) {
      try {
        if (sent[KEY + ':previous']) localStorage.setItem(KEY + ':previous', sent[KEY + ':previous']);
        localStorage.setItem(KEY, text); saveFailed = false;
      } catch (_) { saveFailed = true; storageError = 'Your place is only open here. Ask a grown-up to export before closing.'; showStorageError(); }
      return Promise.resolve(!saveFailed);
    }
    saves = saves.catch(() => {}).then(() => bridge({type:'save',snapshot:sent,sequence:seq})).then(() => {
      saveFailed = false; return true;
    }).catch(() => {
      saveFailed = true; storageError = 'Saving paused. Ask a grown-up to export your place before closing.'; showStorageError(); return false;
    });
    return saves;
  }
  function showStorageError() {
    app.querySelector('.storage-alert')?.remove();
    if (!storageError) return;
    const el = document.createElement('div'); el.className='storage-alert'; el.setAttribute('role','status');
    el.textContent = storageError; app.append(el);
  }
  function timer(fn, delay) { const id=setTimeout(fn,delay);timers.push(id);return id; }
  function clearTimers() { timers.forEach(clearTimeout); timers=[]; }
  function motionOff() { return systemReduce || !state.settings.motion; }
  // The tester edition explicitly previews the full movie flow. Decorative
  // animation still respects Reduce Motion; it cannot hide story videos here.
  function filmMotionOff() { return !TESTER && motionOff(); }
  function syncPreferences() {
    document.documentElement.classList.toggle('reduced',motionOff());
    document.documentElement.classList.toggle('paused',!active || !!overlay);
    introController?.setState({active:active&&!overlay,reduced:motionOff(),sound:state.settings.sound});
    const v=$('video'); if(v) { const reduced=currentCinema?filmMotionOff():motionOff();v.muted=!state.settings.sound; v.style.opacity=reduced||v.error||v.dataset.failed?'0':'1'; if(reduced) v.pause(); }
  }
  const narrator = window.STAR_CUP_NARRATOR.create({
    enabled:()=>state.settings.sound,
    active:()=>active && !overlay,
    duck:(speaking)=>{const film=$('video');if(film)film.volume=speaking?.25:.75;}
  });
  function speak(text,onEnd) {
    currentSpeech=text;
    document.getElementById('announcer').textContent=text;
    return narrator.speak(text,onEnd);
  }
  function stopSpeech() { narrator.stop(); }
  function chime() {
    if(!state.settings.sound || !active)return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      audioContext.resume();
      [523.25,659.25,783.99].forEach((f,i)=>{
        const o=audioContext.createOscillator(),g=audioContext.createGain(),t=audioContext.currentTime+i*.085;
        o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.055,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.45);
        o.connect(g);g.connect(audioContext.destination);chimeNodes.add(o);
        o.onended=()=>{chimeNodes.delete(o);o.disconnect();g.disconnect();};
        o.start(t);o.stop(t+.48);
      });
    } catch (_) {}
  }
  function stopChime(){for(const o of chimeNodes){try{o.stop();}catch(_){}}chimeNodes.clear();audioContext?.suspend();}
  function currentWorld(){return C.worlds[state.world];}
  function mainLesson(){return currentWorld().lessons[state.lesson];}
  function resetPuzzle(){misses=0;draft=null;showingModel=false;}
  function stopStudyClock(){
    if(studyStart!==null){studyTime+=Math.max(0,performance.now()-studyStart);studyStart=null;}
    clearTimeout(storyOfferTimer);storyOfferTimer=null;
  }
  function halfFilmID(){return currentWorld().id+(state.lesson<2?'-2':'-6');}
  function storyButton(){return '<button class="focus-story-break" data-action="story-break" hidden>Watch story <span aria-hidden="true">▶</span></button>';}
  function startStudyClock(){
    stopStudyClock();
    if(!active || overlay || locked || !['lesson','teaching'].includes(screen))return;
    studyStart=performance.now();
    const button=$('[data-action="story-break"]');
    if(!button || showingModel || sideFilmsSeen.has(halfFilmID()))return;
    const reveal=()=>{if(button.isConnected)button.hidden=false;};
    if(studyTime>=STORY_OFFER_MS)reveal();
    else storyOfferTimer=setTimeout(reveal,STORY_OFFER_MS-studyTime);
  }
  function playSideFilm(id,returnScreen){
    if(!active || overlay || sideFilmsSeen.has(id))return;
    sideFilmsSeen.add(id);
    sideFilm={id,returnScreen};
    screen='storybreak';render(false);
  }
  function requestStoryBreak(){
    if(locked || showingModel || !['lesson','teaching'].includes(screen) || overlay || !active)return;
    stopStudyClock();
    if(studyTime>=STORY_OFFER_MS && !sideFilmsSeen.has(halfFilmID()))playSideFilm(halfFilmID(),screen);
    else startStudyClock();
  }
  function stars(){return `<div class="star-track" aria-label="${Math.min(state.completed.length,5)} of 5 Race Stars lit">${[0,1,2,3,4].map(i=>`<span class="star-symbol ${state.completed.length>i?'lit':''}" aria-hidden="true">★</span>`).join('')}</div>`;}
  function sparkles(){return motionOff()?'':`<div class="sparkles" aria-hidden="true">${Array.from({length:11},(_,i)=>`<i style="--x:${8+i*8}%;--y:${20+(i*29)%70}%;--delay:-${i*.72}s"></i>`).join('')}</div>`;}
  function background(name,kind=''){const src=['lesson-scene','arrival-scene'].includes(kind)?`storyplay/${currentWorld().id}-2.jpg`:`art/${({home:'sc01',echo:'sc07',cloud:'sc09',cave:'sc11',shore:'sc13',peak:'sc15',fortress:'sc17',finale:'sc20'})[name]||name}.jpg`;return `<div class="scene ${kind}" style="background-image:url('${esc(src)}')"></div>${sparkles()}`;}
  function soundButton(){return `<button class="icon-button" data-action="sound" aria-label="${state.settings.sound?'Turn sound off':'Turn sound on'}" aria-pressed="${state.settings.sound}">${soundIcon()}</button>`;}
  function nextButton(label='Let’s go!'){return `<button class="primary" data-action="continue">${esc(label)}<span class="arrow" aria-hidden="true">→</span></button>`;}
  function topbar(label='Lumi vs Grumble',child=false){return `<header class="topbar"><div class="wordmark">${esc(label)}</div><div class="top-actions">${soundButton()}${child?`<button class="icon-button" data-action="pause" aria-label="Pause adventure">${pauseSVG}</button>`:'<button class="adult-link" data-action="parents">Grown-ups</button>'}</div></header>`;}
  function rootAttributes(){app.dataset.screen=screen;app.dataset.world=currentWorld().id;app.dataset.lesson=mainLesson().id;app.dataset.guide=-1;}
  function render(narrate=true) {
    stopStudyClock();modelPlayback++;
    fitCleanup?.();fitCleanup=null;
    teachingCleanup?.();teachingCleanup=null;
    introController?.dispose();introController=null;
    activityCleanup?.();activityCleanup=null;currentCinema=null;
    delete app.dataset.interlude;
    generation++; clearTimers(); stopSpeech(); currentSpeech=''; locked=false; transitionPending=null;
    const previousVideo=$('video');
    if(previousVideo){previousVideo.pause();previousVideo.removeAttribute('src');previousVideo.querySelectorAll('source').forEach(source=>source.removeAttribute('src'));previousVideo.load();}
    if(screen==='lesson' && !showingModel && state.lesson%2===0 && !teachingSeen.has(mainLesson().id)){
      teachingSession=window.STAR_CUP_TEACHING.session(currentWorld(),state.lesson);
      screen='teaching';
    }
    rootAttributes(); syncPreferences();
    const view={intro:()=>window.STAR_CUP_INTRO.view(),home:homeView,arrival:arrivalView,interlude:storyplayView,storybreak:storyplayView,teaching:teachingView,lesson:lessonView,reward:rewardView,opening:storyplayView,transition:storyplayView,fortress:storyplayView,finale:storyplayView,epilogue:storyplayView,finished:finishedView}[screen];
    if(!view) throw new Error('Unknown adventure screen.');
    app.innerHTML=view();
    if(screen==='intro'){
      introController=window.STAR_CUP_INTRO.mount($('.living-intro'),{active:active&&!overlay,reduced:motionOff(),sound:state.settings.sound});
      if(hasPlayCounts && !$('[data-action="parents"]')){
        const parentButton=document.createElement('button');
        parentButton.className='adult-link';parentButton.dataset.action='parents';parentButton.textContent='Grown-ups';
        parentButton.style.cssText='position:absolute;top:max(8px,env(safe-area-inset-top,0px),var(--ios-top,0px));left:max(12px,env(safe-area-inset-left,0px),var(--ios-left,0px));z-index:6;min-height:44px;';
        app.append(parentButton);
      }
    }
    syncPreferences();
    publishPresentation();
    countVisibleScreen();
    if(screen==='teaching'){
      const card=teachingSession.cards[0];
      teachingCleanup=window.STAR_CUP_TEACHING.mount($('.teaching-body'),card,{reduceMotion:motionOff()});
      $('.teaching-title')?.focus({preventScroll:true});
      if(narrate)speak(card.voice);
    }
    else if(currentCinema) startStoryplay();
    else if(screen==='lesson'){
      const q=mainLesson();
      if(showingModel){
        $('.focus-model-title')?.focus({preventScroll:true});
        playWorkedSolution();
      }else{
        activityCleanup=window.STAR_CUP_ACTIVITIES.mount($('.activity-host'),q,{
          resumeDraft:draft,
          onDraft:value=>{draft=value;},
          onAnswer:id=>{
            if(!active||overlay)return 'retry';
            return answer(id);
          }
        });
        if(misses)showHint(q);
        else if(narrate)speak(q.spoken);
      }
    }
    else if(screen==='arrival') speak(`${currentWorld().name}. ${currentWorld().subtitle}. Let's go!`);
    else if(screen==='reward') {chime();speak(state.world<5?currentWorld().finishLine:'You did it! Let’s bring the games back.');}
    if(screen==='lesson'||screen==='teaching')fitCleanup=window.STAR_CUP_ACTIVITIES.mountFit($('.g2-fit'));
    startStudyClock();
    if(storageError && (screen==='home'||saveFailed))showStorageError();
  }
  function homeView(){
    const progressed=state.phase!=='opening';
    return `${background('home')}<div class="screen home">${topbar()}<div class="hero-copy"><div class="eyebrow">THE STAR CUP · KINGDOM GAMES</div><h1>Lumi <em>vs</em><span>Grumble</span></h1><p>Grumble took the trophy.<br>Let’s bring the games back!</p>${nextButton(progressed?'Keep going!':'Let’s play!')}${progressed?`<p class="resume-note">Your place is saved · ${esc(state.phase==='finished'?'Adventure complete':currentWorld().name)}</p>`:''}</div><div class="home-insignia" aria-hidden="true">★</div><p class="hero-footer">FIVE RACE STARS · ONE BIG ADVENTURE</p></div>`;
  }
  function arrivalView(){return `${background(currentWorld().art,'arrival-scene')}<div class="screen arrival">${topbar('The adventure continues',true)}<div class="hero-copy"><div class="route-label">${state.world<5?`Course ${state.world+1} of 5`:'The final adventure'}</div><div class="journey-strip" aria-label="World ${state.world+1} of 6">${C.worlds.map((w,i)=>`<i class="journey-dot ${i<state.world?'lit':''} ${i===state.world?'current':''}"></i>`).join('')}</div><h1>${esc(currentWorld().name)}</h1><p>${esc(currentWorld().subtitle)}.</p>${nextButton('Let’s go!')}<p class="subtitle">I’ll help you, every step.</p></div><div class="course-seal" aria-hidden="true">${state.world<5?state.world+1:'★'}</div></div>`;}
  function lessonView(){
    const w=currentWorld(),q=mainLesson();
    const progress=w.lessons.map((_,i)=>`<i class="${i<state.lesson?'done':i===state.lesson?'now':''}"></i>`).join('');
    const help=showingModel?'':'<button class="help-button" data-action="help">Show me</button>';
    const model=showingModel?window.STAR_CUP_ACTIVITIES.demo(q):null;
    const body=showingModel?`
      <div class="g2-fit" role="region" aria-label="Worked solution">
        <div class="g2-fit-body g2-guide-body focus-solution">
          <div class="visual-area focus-model-visual">
            <div class="teach-state-stack">
              <div class="teach-state teach-state-start" aria-hidden="true">${model.before}</div>
              <div class="teach-state teach-state-finish">${model.after}</div>
            </div>
          </div>
          <div class="model-panel"><ol class="focus-worked-steps">${q.workedSteps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol></div>
        </div>
      </div>
      <footer class="g2-model-footer"><button class="primary" data-action="model-next">On we go <span aria-hidden="true">→</span></button></footer>`:
      `<div class="activity-host">${window.STAR_CUP_ACTIVITIES.render(q)}</div>`;
    return `${background(w.art,'lesson-scene')}<div class="screen lesson">
      <header class="topbar">
        <div><div class="lesson-label">${esc(w.name)}</div><div class="lesson-progress" aria-label="Puzzle ${state.lesson+1} of ${w.lessons.length}">${progress}</div></div>
        <div class="top-actions">${storyButton()}${stars()}<button class="icon-button" data-action="pause" aria-label="Pause adventure">${pauseSVG}</button></div>
      </header>
      <div class="lesson-layout">
        <aside class="companion"><div class="speech">${showingModel?'Watch my turn.':'You and me. Let’s do this!'}</div><div class="companion-portrait"><img src="art/sc19.jpg" alt="Lumi is here to help"><span>LUMI</span></div></aside>
        <section class="learning-board grade2-lesson-board focus-enter" aria-label="Learning together">
          <div class="board-top">
            <div class="g2-question-copy"><span class="skill-label">${showingModel?'Lumi’s turn':esc(w.focus)} · ${state.lesson+1} of 4</span><h2 class="question${showingModel?' focus-model-title':''}" tabindex="-1">${esc(q.prompt)}</h2></div>
            <div class="g2-board-tools">${help}<button class="listen" data-action="replay" aria-label="Listen again">${speakerSVG}<span>Listen</span></button></div>
          </div>
          ${body}
        </section>
      </div>
    </div>`;
  }
  function teachingView(){
    const card=teachingSession.cards[0];
    return `${background(currentWorld().art,'lesson-scene')}<div class="screen teaching-screen">
      <header class="topbar"><div class="lesson-label">${esc(currentWorld().name)}</div>
        <div class="top-actions">${storyButton()}<button class="teaching-skip" data-action="teaching-skip">Skip to play <span aria-hidden="true">→</span></button>${soundButton()}<button class="icon-button" data-action="pause" aria-label="Pause adventure">${pauseSVG}</button></div>
      </header>
      <div class="teaching-layout"><section class="teaching-board" aria-labelledby="teaching-title">
        <header class="teaching-header"><div><div class="teaching-kicker">Watch Lumi · ${esc(card.subject)}</div><h1 id="teaching-title" class="teaching-title" tabindex="-1">${esc(card.title)}</h1></div><button class="listen" data-action="teaching-replay" aria-label="Replay this example">${speakerSVG}<span>Replay</span></button></header>
        <div class="g2-fit" role="region" aria-label="Teaching example"><div class="g2-fit-body teaching-body"></div></div>
        <footer class="teaching-footer"><span></span><button class="primary" data-action="teaching-next">My turn <span aria-hidden="true">→</span></button></footer>
      </section></div></div>`;
  }
  function finishTeaching(){
    if(screen!=='teaching'||!active||overlay||!teachingSession)return;
    teachingSeen.add(mainLesson().id);teachingSession=null;
    screen='lesson';render();
  }
  function showExample(){
    if(screen!=='lesson'||locked||showingModel||overlay||!active)return;
    teachingSession=window.STAR_CUP_TEACHING.session(currentWorld(),state.lesson);
    screen='teaching';render();
  }
  function cinemaID(){
    if(screen==='opening')return 'opening';
    if(screen==='finale')return 'ending';
    if(screen==='epilogue')return 'epilogue';
    if(screen==='fortress')return 'fortress-gate';
    if(screen==='transition')return currentWorld().id+'-travel';
    if(screen==='storybreak')return sideFilm.id;
    if(screen==='interlude')return currentWorld().id+'-4';
    if(screen==='reward')return currentWorld().id+'-reward';
    return null;
  }
  function storyplayView(){
    const clip=window.STAR_CUP_STORYPLAY.scene(cinemaID());
    if(!clip)throw new Error('Missing story clip.');
    const beatNumber=(screen==='interlude'||screen==='storybreak')?Number(clip.id.split('-').pop()):null;
    const oldInterlude=beatNumber?window.STAR_CUP_INTERLUDES.find(x=>x.worldIndex===state.world&&x.afterMainProblem===beatNumber):null;
    const voiceCues=clip.embeddedAudio?[]:oldInterlude?[{at:0,text:oldInterlude.caption}]:clip.id==='ending'?[{at:0,text:'You did it!'},{at:5.8,text:'The trophy is home. The Kingdom Games are back!'}]:[];
    currentCinema={id:clip.id,clip,run:generation,failed:false,blocked:false,ended:false,started:false,playPending:false,playConfirmed:false,playAttempt:0,attemptStartTime:0,lastEvent:'created',failureReason:null,voiceCues,voiceIndex:0,voiceDone:true,voicePlaying:false,voiceLine:''};
    const caption=clip.captions[0].text;
    if(clip.supplied)return `<div class="storyplay-supplied-backdrop"></div><div class="scene storyplay-still storyplay-supplied-still" style="background-image:url('${esc(clip.poster)}')"></div><video class="film-video storyplay-video storyplay-supplied-video" playsinline webkit-playsinline preload="auto" poster="${esc(clip.poster)}" ${!state.settings.sound?'muted':''} aria-label="${esc(clip.title)}"><source src="${esc(clip.src)}" type="video/mp4"></video><div class="screen storyplay-shell storyplay-supplied-shell ${filmMotionOff()?'storyplay-reduced':''}"><header class="topbar"><div class="wordmark">${esc(clip.title)}</div><div class="top-actions">${soundButton()}<button class="icon-button" data-action="pause" aria-label="Pause story">${pauseSVG}</button></div></header><div class="storyplay-bottom"><div class="storyplay-caption"><h1 id="cinema-caption">${esc(caption)}</h1><div class="storyplay-timeline" role="progressbar" aria-label="Story progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><div class="storyplay-state" role="status"></div></div><button class="primary" data-action="cinema-next">${filmMotionOff()?'Keep going':'Play story'} <span aria-hidden="true">→</span></button></div></div>`;
    return `<div class="scene storyplay-still" style="background-image:url('${esc(clip.poster)}')"></div><video class="film-video storyplay-video" playsinline webkit-playsinline preload="auto" poster="${esc(clip.poster)}" ${!state.settings.sound?'muted':''} aria-label="${esc(clip.title)}"><source src="${esc(clip.src)}" type="video/mp4"></video><div class="storyplay-shade"></div><div class="screen storyplay-shell ${filmMotionOff()?'storyplay-reduced':''}"><header class="topbar"><div class="wordmark">${esc(clip.title)}</div><div class="top-actions">${soundButton()}<button class="icon-button" data-action="pause" aria-label="Pause story">${pauseSVG}</button></div></header><div class="storyplay-bottom"><div class="storyplay-caption"><div class="eyebrow">LUMI & THUNK · THE STAR CUP</div><h1 id="cinema-caption">${esc(caption)}</h1><div class="storyplay-timeline" role="progressbar" aria-label="Story progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><div class="storyplay-state" role="status"></div></div><button class="primary" data-action="cinema-next">${filmMotionOff()?'Keep going':'Play story'} <span aria-hidden="true">→</span></button></div></div>`;
  }
  function startStoryplay(){
    const c=currentCinema,v=$('.storyplay-video');if(!c||!v)return;
    stopSpeech();currentSpeech='';studyTime=0;
    document.getElementById('announcer').textContent=c.clip.captions[0].text;
    const valid=()=>currentCinema===c&&c.run===generation&&v.isConnected;
    const failed=(reason='media-error')=>{if(!valid())return;c.failed=true;c.blocked=false;c.playPending=false;c.playConfirmed=false;c.playAttempt++;c.lastEvent='failed';c.failureReason=reason;c.voicePlaying=false;stopSpeech();v.pause();v.style.opacity='0';$('.storyplay-state').textContent=TESTER?'The movie couldn’t start. Tap Retry video.':'The story picture is here. Keep going when you’re ready.';cinemaButton();};
    c.onFailure=failed;
    // A resolved play promise is only a request acknowledgement. WebKit can
    // still be suspended by the native host; wait for real playback evidence.
    const playing=()=>{
      if(!valid()||!active||overlay||c.failed||v.paused)return;
      if(!c.started){
        if(screen==='interlude')markCount(currentWorld().id+'.midplay');
        if(screen==='reward')markCount(currentWorld().id+'.rewardplay');
      }
      c.started=true;c.playConfirmed=true;c.playPending=false;c.blocked=false;c.lastEvent='playing';c.failureReason=null;
      $('.storyplay-state').textContent='';advanceCinemaVoice(c,v.currentTime);playCinemaVoice(c);cinemaButton();
    };
    c.onPlaying=playing;
    v.addEventListener('playing',playing);
    v.addEventListener('error',()=>failed('media-error-'+(v.error?.code??'unknown')));
    v.querySelector('source')?.addEventListener('error',()=>failed('source-unavailable'));
    v.addEventListener('timeupdate',()=>{
      if(!valid())return;
      if(v.currentTime>c.attemptStartTime+.01)playing();
      const caption=c.clip.captions.filter(b=>b.at<=v.currentTime).at(-1)||c.clip.captions[0];
      $('#cinema-caption').textContent=caption.text;
      advanceCinemaVoice(c,v.currentTime);
      const percent=Math.min(100,Math.max(0,v.currentTime/(Number.isFinite(v.duration)&&v.duration>0?v.duration:c.clip.duration)*100));
      $('.storyplay-timeline i').style.width=percent+'%';$('.storyplay-timeline').setAttribute('aria-valuenow',String(Math.round(percent)));
    });
    v.addEventListener('ended',()=>{if(!valid()||!c.started)return;c.lastEvent='ended';c.ended=true;if(active&&!overlay&&!filmMotionOff()&&c.voiceDone)finishCinema(c);});
    v.addEventListener('loadeddata',()=>{if(valid())resumeCinema();},{once:true});
    // Request playback immediately: iOS may defer preload until play() is called.
    // Waiting for loadeddata before play can leave a valid local movie idle.
    resumeCinema();
  }
  function playCinemaVoice(c){
    if(currentCinema!==c||c.run!==generation||!active||overlay||c.voicePlaying||c.voiceDone)return;
    if(!state.settings.sound){c.voiceDone=true;return;}
    c.voicePlaying=true;
    speak(c.voiceLine,()=>{
      if(currentCinema!==c||c.run!==generation)return;
      c.voiceDone=true;c.voicePlaying=false;currentSpeech='';
      if(c.ended&&active&&!overlay&&!filmMotionOff())finishCinema(c);
    });
  }
  function advanceCinemaVoice(c,time){
    if(currentCinema!==c||!c.started||filmMotionOff()||!active||overlay)return;
    const cue=c.voiceCues[c.voiceIndex];if(!cue||cue.at>time)return;
    c.voiceIndex++;c.voiceLine=cue.text;c.voiceDone=!state.settings.sound;c.voicePlaying=false;
    playCinemaVoice(c);
  }
  function cinemaButton(){
    const c=currentCinema,b=$('[data-action="cinema-next"]');if(!c||!b)return;
    const waiting=!c.failed&&!c.blocked&&!c.started&&!filmMotionOff();
    b.innerHTML=(TESTER&&c.failed?'Retry video':c.blocked&&!c.failed&&!filmMotionOff()?'Play story':c.failed||filmMotionOff()?'Keep going':waiting?'Starting story…':'Skip story')+' <span aria-hidden="true">→</span>';
    b.setAttribute('aria-busy',String(waiting));
  }
  function resumeCinema(){
    const c=currentCinema,v=$('.storyplay-video');if(!c||!v||!active||overlay)return;
    $('.storyplay-shell')?.classList.toggle('storyplay-reduced',filmMotionOff());
    v.muted=!state.settings.sound;v.volume=.78;
    if(filmMotionOff()||c.failed){v.pause();cinemaButton();return;}
    if(c.ended){if(c.voiceDone)finishCinema(c);else playCinemaVoice(c);return;}
    if(c.playPending)return;
    if(c.started&&!v.paused){advanceCinemaVoice(c,v.currentTime);playCinemaVoice(c);return;}
    const run=c.run,attempt=++c.playAttempt;
    const valid=()=>currentCinema===c&&generation===run&&c.playAttempt===attempt;
    c.playPending=true;c.playConfirmed=false;c.blocked=false;c.attemptStartTime=v.currentTime;c.lastEvent='play-requested';c.failureReason=null;v.style.opacity='1';cinemaButton();
    // readyState can already be 4 while a native suspension keeps play pending.
    // Every active attempt must actually start, or expose a retry on this film.
    timer(()=>{if(valid()&&active&&!overlay&&!c.playConfirmed&&!c.blocked&&!c.failed)c.onFailure('playback-start-timeout');},10000);
    const rejected=error=>{
      if(!valid())return;c.playPending=false;
      if(!active||overlay)return;
      if(c.playConfirmed&&!v.paused)return;
      if(error?.name==='NotSupportedError'){c.onFailure('unsupported-media');return;}
      // A current AbortError can be WebKit finishing an asynchronous native
      // suspension. Only stale/background aborts are ignorable; offer recovery.
      c.blocked=true;c.lastEvent='play-rejected';c.failureReason=error?.name||'play-rejected';$('.storyplay-state').textContent='Tap Play story to begin.';cinemaButton();
    };
    try{Promise.resolve(v.play()).then(()=>{if(valid()){
      c.playPending=false;
      if(v.currentTime>c.attemptStartTime+.01)c.onPlaying();
      cinemaButton();
    }},rejected);}catch(error){rejected(error);}
  }
  function cinemaNext(){
    const c=currentCinema;if(!c||!active||overlay)return;
    if(TESTER&&c.failed){render(false);return;}
    if((c.blocked||!c.started)&&!c.failed&&!filmMotionOff()){resumeCinema();return;}
    finishCinema(c);
  }
  function finishCinema(c){
    if(currentCinema!==c||c.run!==generation||!active||overlay)return;
    if(TESTER&&(c.failed||!c.started))return;
    currentCinema=null;
    if(screen==='storybreak'){
      screen=sideFilm.returnScreen;sideFilm=null;render();return;
    }
    if(screen==='reward'){rewardFilmsSeen.add(state.world);render(false);return;}
    // The tag is presentation only. Save completion before it, and never advance
    // the learning engine twice when replaying or skipping either ending clip.
    if(screen==='epilogue'){screen='finished';render(false);return;}
    if(screen==='finale'){
      if(state.phase!=='finished'){state=E.advance(state);save();markCount('finished');}
      screen='epilogue';render(false);return;
    }
    state=E.advance(state);save();screen=state.phase;resetPuzzle();beat=0;render();
  }
  function rewardView(){if(!rewardFilmsSeen.has(state.world))return storyplayView();return `${background(currentWorld().art)}<div class="screen reward">${topbar('Look what you did!',true)}<div class="eyebrow">${state.world<5?'A little learning. A big light.':'All the way, together.'}</div><div class="reward-star" aria-hidden="true">★</div><h1>${state.world<5?'You lit a Race Star!':'The Great Star is ready!'}</h1><p>${esc(state.world<5?currentWorld().finishLine:'Lumi raced. You learned. Now bring the trophy home!')}</p><div class="reward-stars">${stars()}</div>${nextButton(state.world<4?'On we go!':state.world===4?'To the fortress!':'Bring back the games!')}</div>`;}
  function finishedView(){return `${background('finale')}<div class="screen finished">${topbar()}<div class="hero-copy"><div class="eyebrow">The Kingdom Games are back</div><h1>The games<span>are back!</span></h1><p>Five Race Stars. One whole trophy.<br>So much you learned along the way.</p><div class="journey-strip">${stars()}</div><button class="primary" data-action="replay-finale">Watch our ending <span class="arrow" aria-hidden="true">↻</span></button><p class="resume-note">${TESTER?'Test walkthrough complete. A new launch starts at the opening.':'Your adventure is saved. A grown-up can start a new one.'}</p></div></div>`;}
  function go(){
    if(locked||overlay||!active)return;
    if(currentCinema){cinemaNext();return;}
    locked=true;
    if(screen==='home'){
      if(blockSave){locked=false;openGate();return;}
      screen=state.phase;beat=0;render();return;
    }
    if(screen==='lesson'||screen==='teaching'||screen==='finished'){locked=false;return;}
    state=E.advance(state);save();screen=state.phase;beat=0;resetPuzzle();render();
  }
  function startIntro(){
    if(screen!=='intro'||locked||overlay||!active)return;
    locked=true;
    if(state.phase==='opening' && state.history.length===0)markCount('opening');
    // Keep this synchronous inside the Start gesture, so the existing opening
    // movie can request playback immediately on iPhone and Safari.
    screen=state.phase;beat=0;render();
  }
  function showHint(q){
    const brief=$('.g2-brief');if(!brief)return;
    let hint=brief.querySelector('.focus-hint');
    if(!hint){hint=document.createElement('p');hint.className='focus-hint';hint.setAttribute('role','status');brief.append(hint);}
    brief.classList.add('has-focus-hint');
    hint.textContent=q.hint;speak(q.hintVoice);
  }
  function answer(id){
    if(locked||overlay||screen!=='lesson'||showingModel||!active)return;
    const q=mainLesson();
    if(!q.options.some(o=>o.id===id))return;
    if(id!==q.answer){
      misses++;
      if(misses===1){showHint(q);markCount(questionMetric('hint'));return 'retry';}
      showingModel=true;render();return;
    }
    locked=true;
    const next=recordPuzzle(q,'solved');
    chime();bridge({type:'haptic',kind:'success'}).catch(()=>{});
    const board=$('.learning-board'),toast=document.createElement('div');toast.className='lesson-toast';
    [...board.children].forEach(el=>el.inert=true);
    toast.setAttribute('role','region');toast.setAttribute('aria-label','Puzzle complete');
    toast.innerHTML=`<div class="success-orb" aria-hidden="true">✓</div><p>${esc(q.success)}</p><button class="primary toast-next" data-action="toast-next">On we go <span aria-hidden="true">→</span></button>`;
    board.append(toast);toast.querySelector('button').focus({preventScroll:true});
    transitionPending=next;
    const acknowledgedAt=performance.now();
    speak(q.success,()=>timer(finishSuccess,Math.max(0,1100-(performance.now()-acknowledgedAt))));
  }
  function recordPuzzle(q,outcome){
    stopStudyClock();
    const sideID=halfFilmID();
    const completedMetric=questionMetric(outcome);
    state=E.completeLesson(state,q.id,outcome);save();markCount(completedMetric);
    const playExtra=state.phase==='lesson' && studyTime>=STORY_OFFER_MS && !sideFilmsSeen.has(sideID);
    return ()=>{
      resetPuzzle();screen=state.phase;
      if(playExtra)playSideFilm(sideID,screen);
      else render();
    };
  }
  function finishSuccess(){if(active&&!overlay){const next=transitionPending;transitionPending=null;next?.();}}
  function playWorkedSolution(){
    if(!showingModel||screen!=='lesson'||!active||overlay)return;
    const run=++modelPlayback,started=performance.now(),q=mainLesson();
    const readTime=Math.max(7000,Math.min(16500,q.workedSteps.join(' ').split(/\s+/).length*430));
    speak(q.model,()=>timer(()=>{
      if(run===modelPlayback && active && !overlay)modelNext();
    },Math.max(0,readTime-(performance.now()-started))));
  }
  function modelNext(){
    if(!showingModel||screen!=='lesson'||locked||overlay||!active)return;
    locked=true;modelPlayback++;
    const next=recordPuzzle(mainLesson(),'guided');next();
  }
  function pauseMedia(){stopStudyClock();modelPlayback++;introController?.setState({active:false,reduced:motionOff(),sound:state.settings.sound});if(currentCinema){currentCinema.voicePlaying=false;currentCinema.playPending=false;currentCinema.playConfirmed=false;currentCinema.lastEvent='paused';currentCinema.playAttempt++;}stopSpeech();$('video')?.pause();stopChime();}
  function resumeMedia(){
    if(!active||overlay)return;
    countVisibleScreen();
    startStudyClock();
    if(screen==='intro'){introController?.setState({active:!overlay,reduced:motionOff(),sound:state.settings.sound});return;}
    if(currentCinema){resumeCinema();return;}
    if(transitionPending){speak(currentSpeech,finishSuccess);return;}
    if(showingModel){playWorkedSolution();return;}
    if(state.settings.sound)audioContext?.resume();
    if(currentSpeech)speak(currentSpeech);
  }
  function showModal(html,kind){
    resumeFocus=document.activeElement;overlay=kind;pauseMedia();syncPreferences();
    app.querySelector('.modal-backdrop')?.remove();
    const d=document.createElement('div');d.className='modal-backdrop';d.innerHTML=`<section class="modal" role="dialog" aria-modal="true" aria-labelledby="dialog-title">${html}</section>`;app.append(d);
    d.querySelector('input,button')?.focus();
    publishPresentation();
  }
  function closeModal(){
    app.querySelector('.modal-backdrop')?.remove();overlay=null;syncPreferences();
    publishPresentation();
    resumeFocus?.isConnected&&resumeFocus.focus();resumeMedia();
  }
  function openPause(){showModal(`<div class="close-row"><div><h2 id="dialog-title">A little breather.</h2><p>We’ll wait right here.</p></div></div><div class="parent-actions">${`<button class="primary" data-action="close">Keep going <span aria-hidden="true">→</span></button>`}</div><button class="quiet" data-action="parents">Grown-ups</button>`,'pause');}
  function openGate(){
    const a=7+Math.floor(Math.random()*5),b=6+Math.floor(Math.random()*4);gateExpected=a*b;
    showModal(`<div class="close-row"><div><h2 id="dialog-title">For grown-ups</h2><p>Enter the answer to continue.</p></div><button class="close" data-action="close" aria-label="Close grown-up check">×</button></div><div class="gate-row"><label for="gate-answer" id="gate-question" class="word-tile">${a} × ${b}</label><input id="gate-answer" inputmode="numeric" pattern="[0-9]*" aria-label="Answer to grown-up check" autocomplete="off" maxlength="3"><button class="secondary" data-action="unlock-parents">Open</button></div><p class="gate-error" role="status"></p>`,'gate');
  }
  function voiceStatus(){
    const d=narrator.diagnostics();
    const stored=window.STAR_CUP_VOICES?.status==='ready';
    return `${stored?'ElevenLabs story voices · stored on this device':'ElevenLabs recordings missing · installation incomplete'}<br>${esc(d.lastPlayback)}${d.lastFailure?`<br>Audio issue: ${esc(d.lastFailure)}`:''}<br>${TESTER?'Tester walkthrough':'Grade 2 · Focused adventure'} 6.2.0 · ${d.nativePlayback?'Native iOS audio enabled':'Browser audio'}`;
  }
  function sharingControl(){
    if(!hasPlayCounts)return '';
    const enabledLabel=countsKnown?(countsEnabled?'On':'Off'):'Unavailable';
    return `<button class="setting" role="switch" aria-checked="${countsEnabled}" data-action="counts-setting" ${changingCounts||!countsConfigured||!countsKnown?'disabled':''}>Share play counts <b>${changingCounts?'Saving…':enabledLabel}</b></button>${countsConfigured?'':'<p class="parent-message">Play-count sharing is unavailable in this build.</p>'}`;
  }
  function sharingNotice(){
    if(overlay!=='parents'||changingCounts||!countsConfigured)return;
    if(countsEnabled){setSharing(false);return;}
    showModal(`<div class="close-row"><h2 id="dialog-title">Share play counts?</h2></div>
      <p>Help us see where adventures pause. For the first seven days of each new adventure, Lanternwood can send counts when a puzzle, hint, demonstration or film is reached.</p>
      <p>The report groups adventures by their starting week. Shared counts leave out names, device IDs, answers and saved games. Play works offline. Queued counts can be sent when a connection returns.</p>
      <p>You can turn sharing off here at any time. Turning it off clears unsent counts. Counts already added to the group totals stay there.</p>
      <div class="parent-actions"><button class="secondary" data-action="counts-cancel">Keep off</button><button class="primary" data-action="counts-enable">Turn on sharing</button></div>`,'parents');
  }
  function setSharing(enabled){
    if(!hasPlayCounts||!countsConfigured||changingCounts||overlay!=='parents')return;
    changingCounts=true;requestedSharing=enabled;
    const decision=++consentGeneration;
    // Post while the parent-gated dialog is still visible for native authorization.
    const response=bridge({type:'countsConsent',enabled});
    parents();
    response.then(result=>{
      if(decision!==consentGeneration)return;
      if(typeof result?.enabled!=='boolean'||typeof result?.configured!=='boolean')throw new Error('Invalid sharing reply.');
      countsKnown=true;countsConfigured=result.configured;countsEnabled=result.enabled;changingCounts=false;
      if(overlay==='parents' && $('.modal [data-action="counts-setting"]'))parents(
        countsEnabled?'Sharing is on for new adventures.':'Sharing is off. Unsent counts have been cleared.');
    }).catch(()=>{
      if(decision!==consentGeneration)return;
      changingCounts=false;countsKnown=false;countsEnabled=false;
      if(overlay==='parents' && $('.modal [data-action="counts-setting"]'))parents('Could not confirm sharing. Reopen Grown-ups to check the setting.');
    });
  }
  function refreshSharing(){
    if(!hasPlayCounts||changingCounts)return;
    const version=consentGeneration;
    bridge({type:'countsStatus'}).then(result=>{
      if(!result||version!==consentGeneration||changingCounts)return;
      const configured=result.configured===true, enabled=configured&&result.enabled===true;
      if(countsKnown&&countsConfigured===configured&&countsEnabled===enabled)return;
      countsKnown=true;countsConfigured=configured;countsEnabled=enabled;
      if(overlay==='parents' && $('.modal [data-action="counts-setting"]'))parents();
    }).catch(()=>{});
  }
  function parents(message=''){
    const results=Object.values(state.outcomes);
    const count=outcome=>results.filter(v=>v===outcome).length;

    showModal(`<div class="close-row"><div><h2 id="dialog-title">Learning, together.</h2><p>Grade 2 math and reading practice in a story adventure.</p></div><button class="close" data-action="close" aria-label="Close grown-ups">×</button></div><div class="parent-grid"><div class="parent-stat"><strong>${state.history.length} / 24</strong><span>Journey checkpoints</span></div><div class="parent-stat"><strong>${Math.min(state.completed.length,5)} / 5</strong><span>Race Stars lit</span></div></div><p>${count('solved')} completed by the player · ${count('guided')} shown by Lumi${count('carried')?' · '+count('carried')+' carried from the earlier adventure':''}</p><div class="parent-progress">${C.worlds.map(w=>`<div>${esc(w.name)}<strong>${state.history.filter(id=>id.startsWith(w.id+'-')).length} / 4</strong></div>`).join('')}</div><p class="voice-status">${voiceStatus()}</p><button class="setting" data-action="sound">Narration & sound <b>${state.settings.sound?'On':'Off'}</b></button><button class="setting" data-action="motion">${TESTER?'Background motion':'Motion & films'} <b>${motionOff()?'Reduced':'On'}</b></button>${sharingControl()}<div class="parent-actions">${TESTER?'':'<button class="secondary" data-action="export">Export progress</button><button class="secondary" data-action="import">Restore backup</button>'}<button class="quiet" data-action="restart">${TESTER?'Restart test from opening':'New adventure'}</button></div><p>Each world practices one skill across four puzzles. Lumi shows an example before each pair. After one miss, a hint helps the player revise their answer. After two, Lumi shows the solution and the journey continues. A story plays halfway through the world and at the finish. During a longer stretch of play, Watch story offers a break and returns the child to the same puzzle.</p>${systemReduce?`<p class="parent-message">${TESTER?'Reduce Motion applies to background effects. Story movies remain on for this test walkthrough.':'Your device’s Reduce Motion setting is on. Story captions and posters stay available.'}</p>`:''}<p class="parent-message" role="status">${esc(message||storageError||(TESTER?'Test session only. Each new launch starts at the opening. Your usual saved adventure is unchanged.':'Your saved adventure stays on this device.'))}</p><input type="file" accept="application/json,.json" id="restore-file" hidden>`,'parents');
  }
  function exportProgress(){
    const obj={format:'lumi-grade2-backup',version:1,progress:state};
    if(corruptRaw)obj.unreadablePreviousSave=corruptRaw;
    const text=JSON.stringify(obj,null,2);
    if(native){bridge({type:'export',text}).then(()=>{}).catch(()=>parents('Export did not open. Your progress is unchanged.'));return;}
    const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='Lumi-Grade2-progress.json';a.click();timer(()=>URL.revokeObjectURL(url),1000);
  }
  let pendingRestore=null;
  function readImport(text){
    try{const v=JSON.parse(text);if(v.format!=='lumi-grade2-backup'||v.version!==1||!v.progress||typeof v.progress!=='object')throw new Error();
      const restored=E.hydrate(v.progress);if(restored.recovered)throw new Error();pendingRestore=restored.state;
      showModal(`<h2 id="dialog-title">Restore this place?</h2><p>This backup has ${pendingRestore.history.length} story checkpoints. Your current place will be kept as the previous save.</p><div class="parent-actions"><button class="secondary" data-action="cancel-restore">Keep current place</button><button class="primary" data-action="confirm-restore">Restore backup</button></div>`,'parents');
    }catch(_){parents('That file is not a valid Grade 2 backup. Your place is unchanged.');}
  }
  function importProgress(){
    if(native){bridge({type:'import'}).then(r=>{if(r?.text)readImport(r.text);}).catch(()=>parents('The backup could not be opened. Your place is unchanged.'));}
    else $('#restore-file')?.click();
  }
  function replaceJourney(next,landing){
    if(hasPlayCounts)bridge({type:'countsReset',restored:landing==='home'}).catch(()=>{});
    // Dismiss directly so the previous puzzle cannot resume a late answer or movie.
    app.querySelector('.modal-backdrop')?.remove();overlay=null;resumeFocus=null;
    stopStudyClock();studyTime=0;rewardFilmsSeen.clear();sideFilmsSeen.clear();sideFilm=null;
    teachingSeen.clear();teachingSession=null;resetPuzzle();
    blockSave=false;corruptRaw=null;storageError='';state=next;save();screen=landing;render();
  }
  function restartPrompt(){showModal(`<h2 id="dialog-title">${TESTER?'Restart this test?':'Start a new adventure?'}</h2><p>${TESTER?'The opening movie will play again. Your usual saved adventure stays unchanged.':'Export first if you want to keep this journey. The new adventure starts at the festival.'}</p><div class="parent-actions"><button class="secondary" data-action="cancel-restore">Keep this adventure</button><button class="primary" data-action="confirm-restart">Start new</button></div>`,'parents');}
  function toggleSound(){state=E.setSettings(state,{sound:!state.settings.sound});save();if(!state.settings.sound){stopSpeech();stopChime();if(currentCinema){currentCinema.voicePlaying=false;currentCinema.voiceDone=true;}if(transitionPending)timer(finishSuccess,1600);}syncPreferences();if(currentCinema)resumeCinema();if(overlay==='parents'){parents();return;}app.querySelectorAll('[data-action="sound"]').forEach(b=>{b.innerHTML=soundIcon();b.setAttribute('aria-label',state.settings.sound?'Turn sound off':'Turn sound on');b.setAttribute('aria-pressed',state.settings.sound);});if(showingModel&&!overlay)playWorkedSolution();else if(state.settings.sound&&currentSpeech&&!currentCinema&&!overlay)speak(currentSpeech,transitionPending?finishSuccess:undefined);}
  app.addEventListener('click',event=>{
    const b=event.target.closest('button');if(!b||b.disabled)return;
    if(overlay&&!b.closest('.modal'))return;
    if(!b.isConnected||!active)return;
    const action=b.dataset.action;
    if(action==='start-intro')startIntro();
    else if(action==='teaching-skip')finishTeaching();
    else if(action==='teaching-next')finishTeaching();
    else if(action==='teaching-replay'&&screen==='teaching'&&active&&!overlay)render();
    else if(action==='story-break')requestStoryBreak();
    else if(action==='cinema-next')cinemaNext();
    else if(action==='continue')go();
    else if(action==='toast-next')finishSuccess();
    else if(action==='sound')toggleSound();
    else if(action==='pause')openPause();
    else if(action==='close')closeModal();
    else if(action==='replay'&&!locked&&active&&!overlay&&screen==='lesson'){
      if(showingModel)render();
      else speak(misses?mainLesson().hintVoice:mainLesson().spoken);
    }
    else if(action==='help')showExample();
    else if(action==='model-next')modelNext();
    else if(action==='counts-setting')sharingNotice();
    else if(action==='counts-cancel'&&overlay==='parents')parents();
    else if(action==='counts-enable'&&overlay==='parents')setSharing(true);
    else if(action==='parents')openGate();
    else if(action==='unlock-parents'){
      if(Number($('#gate-answer').value)===gateExpected){parents();refreshSharing();}
      else {$('.gate-error').textContent='Try that grown-up check again.';$('#gate-answer').value='';$('#gate-answer').focus();}
    }
    else if(action==='motion'){state=E.setSettings(state,{motion:!state.settings.motion});save();syncPreferences();parents();}
    else if(action==='export')exportProgress();
    else if(action==='import')importProgress();
    else if(action==='restart')restartPrompt();
    else if(action==='cancel-restore'){pendingRestore=null;parents();}
    else if(action==='confirm-restore'&&pendingRestore){const restored=pendingRestore;pendingRestore=null;replaceJourney(restored,'home');}
    else if(action==='confirm-restart')replaceJourney(E.setSettings(E.create(),state.settings),'intro');
    else if(action==='replay-finale'){screen='finale';beat=0;render();}
  });
  app.addEventListener('change',async event=>{
    if(event.target.id!=='restore-file')return;const f=event.target.files[0];if(!f)return;
    if(f.size>2000000){parents('That file is too large. Choose a Star Cup progress backup.');return;}
    try{readImport(await f.text());}catch(_){parents('The file could not be read. Your place is unchanged.');}
  });
  app.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&overlay){e.preventDefault();closeModal();return;}
    if(e.key==='Enter'&&overlay==='gate'&&e.target.id==='gate-answer')$('[data-action="unlock-parents"]').click();
    if(e.key==='Tab'&&overlay){
      const list=[...app.querySelectorAll('.modal button:not(:disabled),.modal input:not([hidden])')];const first=list[0],last=list[list.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
    }
  });
  window.LumisNative={lifecycle(run,reduce){active=!!run;systemReduce=!!reduce;syncPreferences();publishPresentation();if(!active)pauseMedia();else if(!overlay)resumeMedia();}};
  document.addEventListener('visibilitychange',()=>{if(native)return;active=!document.hidden;syncPreferences();if(!active)pauseMedia();else if(!overlay)resumeMedia();});
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',e=>{systemReduce=e.matches;syncPreferences();if(active&&!overlay)resumeMedia();});
  window.addEventListener('pagehide',()=>{introController?.setState({active:false,reduced:motionOff(),sound:state.settings.sound});stopSpeech();});
  window.addEventListener('pageshow',()=>{if(screen==='intro'){if(!native)active=!document.hidden;syncPreferences();}});
  // Read-only diagnostic snapshot; production progression has no skip/unlock API.
  window.StarCup=Object.freeze({snapshot:()=>clone({testerMode:TESTER,active,state,screen,guide:-1,misses,storyBeat:beat,storyShot:null,teaching:screen==='teaching'&&teachingSession?{session:teachingSession.id,index:0,count:teachingSession.cards.length,card:teachingSession.cards[0].id,lessonId:teachingSession.cards[0].lessonId}:null,intro:introController?.snapshot()??null,cinema:currentCinema?{id:currentCinema.id,failed:currentCinema.failed,ended:currentCinema.ended,blocked:currentCinema.blocked,started:currentCinema.started,playPending:currentCinema.playPending,lastEvent:currentCinema.lastEvent,failureReason:currentCinema.failureReason,paused:$('.storyplay-video')?.paused??true,networkState:$('.storyplay-video')?.networkState??0,reduced:filmMotionOff(),readyState:$('.storyplay-video')?.readyState??0,currentTime:$('.storyplay-video')?.currentTime??0,errorCode:$('.storyplay-video')?.error?.code??null}:null,activity:screen==='lesson'&&!showingModel?window.STAR_CUP_ACTIVITIES.descriptor(mainLesson()):null,locked,showingModel,saveFailed,overlay,narrationMode:narrator.mode(),narrationDiagnostics:narrator.diagnostics()}),version:'play-counts-6.2.0'});
  render();bridge({type:'ready'}).catch(()=>{});
})();
