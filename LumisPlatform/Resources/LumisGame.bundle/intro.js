/* Lumi living title · local artwork, bounded animation and offline intro music. */
(function () {
  'use strict';
  const star = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="m20 2 5.5 11.7L38 15.5l-9 8.8 2.1 12.4L20 30.9 8.9 36.7 11 24.3l-9-8.8 12.5-1.8Z"/></svg>';
  const play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.7c0-1.3 1.4-2.1 2.5-1.4l12 7.3a1.65 1.65 0 0 1 0 2.8l-12 7.3C8.4 21.4 7 20.6 7 19.3Z"/></svg>';
  function createMusic(root, canPlay) {
    // This file is mastered at a comfortable level: iOS does not consistently
    // honor per-element volume. No extra audio context or narration player.
    const audio=document.createElement('audio');
    audio.src='intro/grab-your-boots.mp3';audio.preload='auto';audio.loop=true;
    audio.hidden=true;audio.setAttribute('aria-hidden','true');
    audio.setAttribute('playsinline','');audio.dataset.introMusic='true';
    let disposed=false,pending=false,attempt=0,retryTimer=0,retries=0;
    let previousWanted=false,blocked=false,status='paused',lastError=null;
    const wants=()=>!disposed&&canPlay();
    function clearRetry(){if(retryTimer)clearTimeout(retryTimer);retryTimer=0;}
    function pause(){clearRetry();attempt++;pending=false;audio.muted=true;audio.pause();if(!disposed)status='paused';}
    function retry(){
      if(!wants()||blocked||audio.error||pending||retryTimer||retries>=3)return;
      const delay=[160,500,1200][retries++];
      retryTimer=setTimeout(()=>{retryTimer=0;start();},delay);
    }
    function start(){
      if(!wants()||blocked||audio.error||pending||retryTimer||!audio.paused)return;
      pending=true;status='starting';audio.muted=false;
      const request=++attempt;
      function failed(cause){
        if(request!==attempt||disposed)return;
        pending=false;
        if(!wants()){pause();return;}
        if(audio.error){error();return;}
        lastError=cause?.name||'PlaybackError';
        blocked=lastError==='NotAllowedError';
        status=blocked?'blocked':'waiting';retry();
      }
      try{
        Promise.resolve(audio.play()).then(()=>{
          // A late play promise must never resurrect music after Start/pause.
          if(request!==attempt||!wants()){if(!wants())audio.pause();return;}
          pending=false;lastError=null;status=audio.paused?'waiting':'playing';
          if(audio.paused)retry();
        },failed);
      }catch(error){failed(error);}
    }
    function sync(){
      const wanted=wants();
      if(wanted&&!previousWanted){blocked=false;retries=0;}
      previousWanted=wanted;
      if(!wanted){pause();return;}
      audio.muted=false;start();
    }
    function playing(){
      if(!wants()){pause();return;}
      clearRetry();retries=0;lastError=null;status='playing';
    }
    function paused(){if(wants()){if(audio.error){error();return;}status='waiting';retry();}}
    function ended(){if(wants()){try{audio.currentTime=0;}catch(_){}start();}}
    function error(){lastError='MediaError:'+String(audio.error?.code||0);status='unavailable';clearRetry();}
    function ready(){if(wants()&&!blocked)start();}
    function gesture(event){
      // Preserve the existing synchronous Start -> movie handoff. A browser
      // that blocks autoplay can unlock music on a tap elsewhere on the title.
      if(event.target.closest?.('[data-action="start-intro"]')||!wants())return;
      clearRetry();blocked=false;retries=0;start();
    }
    const handlers={playing,pause:paused,ended,error,canplay:ready};
    for(const [name,handler]of Object.entries(handlers))audio.addEventListener(name,handler);
    root.addEventListener('pointerup',gesture);root.append(audio);
    return {
      sync,
      dispose(){
        if(disposed)return;disposed=true;pause();status='disposed';
        root.removeEventListener('pointerup',gesture);
        for(const [name,handler]of Object.entries(handlers))audio.removeEventListener(name,handler);
        audio.removeAttribute('src');audio.load();audio.remove();
      },
      snapshot(){return {status,paused:audio.paused,pending,loop:audio.loop,
        currentTime:Number.isFinite(audio.currentTime)?audio.currentTime:0,
        duration:Number.isFinite(audio.duration)?audio.duration:null,lastError};}
    };
  }
  function view() {
    return `<section class="living-intro" aria-label="Lumi: The Star Quest" data-active="false" data-reduced="true">
      <div class="intro-world" aria-hidden="true">
        <img class="intro-kingdom" src="intro/kingdom.webp" alt="" fetchpriority="high" decoding="async" draggable="false">
        <div class="intro-sunlight"></div>
        <canvas class="intro-atmosphere"></canvas>
        <div class="intro-cloud intro-cloud-back"></div><div class="intro-cloud intro-cloud-front"></div>
      </div>
      <div class="intro-vignette" aria-hidden="true"></div>
      <div class="intro-composition">
        <h1 class="intro-accessible-title">Lumi: The Star Quest</h1>
        <div class="intro-logo-wrap" aria-hidden="true"><img class="intro-logo" src="intro/logo.webp" alt="" fetchpriority="high" decoding="async" draggable="false"><span class="intro-logo-fallback" hidden>Lumi<small>The Star Quest</small></span></div>
        <div class="intro-heroes-wrap" aria-hidden="true"><img class="intro-heroes" src="intro/heroes.webp" alt="" decoding="async" draggable="false"></div>
        <div class="intro-start-wrap"><button class="intro-start" type="button" data-action="start-intro" aria-label="Start adventure"><span class="intro-button-star" aria-hidden="true">${star}</span><span class="intro-start-content">${play}<span>Start</span></span></button></div>
      </div>
    </section>`;
  }
  function mount(root, options = {}) {
    if (!root) return {setState(){}, dispose(){}, snapshot(){return {mounted:false};}};
    const canvas=root.querySelector('canvas'), context=canvas?.getContext('2d', {alpha:true});
    let enabled=!!options.active, reduced=!!options.reduced, sound=options.sound!==false, disposed=false;
    const music=createMusic(root,()=>!disposed&&enabled&&sound&&!document.hidden);
    let frame=0, last=0, elapsed=0, draws=0, width=0, height=0, ratio=1;
    const imageListeners=[];
    const lights=[
      [.182,.178,6,0], [.118,.518,5,1.7], [.635,.431,7,3.2],
      [.881,.328,6,4.1], [.884,.610,7,2.6], [.856,.092,3,5.5]
    ];
    // Coordinates follow the actual waterfall lips in the supplied kingdom.
    // Short flowing highlights stay inside the painted water, rather than
    // drawing long streaks across the islands or clouds.
    const streams=[
      [.121,.338,.385,8], [.235,.346,.423,8], [.200,.450,.510,7],
      [.138,.669,.741,8], [.546,.568,.624,8], [.635,.571,.626,13],
      [.626,.649,.788,11], [.891,.402,.448,10],
      [.741,.792,.852,6], [.817,.813,.878,7], [.864,.817,.936,14]
    ];
    // Fixed seeds keep the title calm and deterministic; particles never accept input.
    const motes=Array.from({length:24},(_,i)=>({x:(i*.61803398875)%1,y:(i*.41421356237)%1,
      size:2+(i%4)*.4,speed:42+(i%5)*8,phase:i*1.73}));
    function point(x,y) {
      const scale=Math.max(width/1672,height/941),w=1672*scale,h=941*scale;
      return [x*w+(width-w)/2,y*h+(height-h)*.46,scale];
    }
    function resize() {
      if(disposed||!canvas)return;
      // Use the untransformed world size so the painted highlights track the
      // image exactly while the parent camera pans and zooms.
      width=Math.max(1,canvas.clientWidth);height=Math.max(1,canvas.clientHeight);
      ratio=Math.min(window.devicePixelRatio||1,1.5);
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
      if(context){context.setTransform(ratio,0,0,ratio,0,0);draw();}
    }
    function glow(x,y,r,alpha,color='255,222,139') {
      const g=context.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,`rgba(${color},${alpha})`);g.addColorStop(.25,`rgba(${color},${alpha*.6})`);g.addColorStop(1,`rgba(${color},0)`);
      context.fillStyle=g;context.fillRect(x-r,y-r,r*2,r*2);
    }
    function draw() {
      if(!context)return;
      context.clearRect(0,0,width,height);
      if(reduced)return;
      const t=elapsed/1000;
      for(const [u,v,r,phase] of lights){
        const [x,y,s]=point(u,v),pulse=.42+.25*Math.sin(t*1.05+phase);
        glow(x,y,(r*4.3+Math.sin(t*1.05+phase)*3)*s,pulse);
        context.save();context.translate(x,y);context.rotate(.12*Math.sin(t*.2+phase));
        context.strokeStyle=`rgba(255,249,214,${pulse*.8})`;context.lineWidth=.7;
        context.beginPath();context.moveTo(-r*s,0);context.lineTo(r*s,0);context.moveTo(0,-r*s*1.6);context.lineTo(0,r*s*1.6);context.stroke();context.restore();
      }
      for(let i=0;i<streams.length;i++){
        const [u,start,end,spread]=streams[i];
        const [x,y,s]=point(u,start),[,bottom]=point(u,end),length=bottom-y;
        for(let lane=0;lane<3;lane++){
          const offset=(lane-1)*spread*s*.36;
          for(let drop=0;drop<3;drop++){
            const progress=((t*(80+lane*18)/Math.max(1,length/s))+drop/3+i*.173+lane*.217)%1;
            const py=y+length*progress,tail=Math.min(length*.26,18*s);
            const alpha=Math.sin(progress*Math.PI)*(.43+lane*.08);
            const gradient=context.createLinearGradient(x,py-tail,x,py);
            gradient.addColorStop(0,'rgba(216,253,255,0)');
            gradient.addColorStop(1,`rgba(237,255,255,${alpha})`);
            context.strokeStyle=gradient;context.lineWidth=Math.max(1,2.7*s);
            context.beginPath();context.moveTo(x+offset,Math.max(y,py-tail));
            context.quadraticCurveTo(x+offset+Math.sin(progress*6+i)*s,py-tail*.4,x+offset,py);context.stroke();
          }
        }
      }
      for(const m of motes){
        const s=Math.max(.55,Math.min(width/1672,height/941));
        const x=(m.x*(width+40)+t*m.speed*s)%(width+40)-20;
        const y=(.23+m.y*.70)*height+Math.sin(t*.7+m.phase)*22*s;
        const edge=Math.min(1,Math.max(0,(x+10)/30),Math.max(0,(width+10-x)/30));
        const alpha=(.36+.22*(.5+.5*Math.sin(t*.9+m.phase)))*edge;
        glow(x,y,m.size*5.8*s,alpha);context.fillStyle=`rgba(255,246,208,${alpha+.22*edge})`;
        context.beginPath();context.arc(x,y,m.size*.8*s,0,Math.PI*2);context.fill();
      }
      // Two small star trails make the golden routes visibly alive from launch.
      // Their fades occur at the route ends, so neither loops with a hard jump.
      const routes=[{a:[.13,.56],b:[.31,.34],c:[.62,.43],duration:8,phase:2.1},
        {a:[.67,.61],b:[.77,.73],c:[.91,.79],duration:10,phase:5.7}];
      for(const route of routes){
        const u=((t+route.phase)/route.duration)%1,fade=Math.sin(u*Math.PI);
        function at(q){const inv=1-q;return point(inv*inv*route.a[0]+2*inv*q*route.b[0]+q*q*route.c[0],inv*inv*route.a[1]+2*inv*q*route.b[1]+q*q*route.c[1]);}
        for(let k=8;k>=1;k--){const q=u-k*.008;if(q<0)continue;const [x,y,s]=at(q);glow(x,y,(6-k*.4)*s,.42*fade*(1-k/10));}
        const [x,y,s]=at(u);glow(x,y,19*s,.65*fade);
        context.strokeStyle=`rgba(255,251,219,${.95*fade})`;context.lineWidth=1.4*s;
        context.beginPath();context.moveTo(x-4*s,y);context.lineTo(x+4*s,y);context.moveTo(x,y-6*s);context.lineTo(x,y+6*s);context.stroke();
      }
      draws++;
    }
    function tick(now) {
      frame=0;
      if(disposed||!enabled||reduced||document.hidden||!context)return;
      if(!last)last=now;
      const dt=now-last;
      if(dt>=32){elapsed+=Math.min(dt,80);last=now;draw();}
      frame=requestAnimationFrame(tick);
    }
    function reconcile() {
      music.sync();
      const running=enabled&&!reduced&&!document.hidden;
      root.dataset.active=String(enabled&&!document.hidden);root.dataset.reduced=String(reduced);
      root.dataset.animating=String(running);
      if(frame){cancelAnimationFrame(frame);frame=0;}last=0;
      if(reduced&&context)context.clearRect(0,0,width,height);
      else if(context)draw();
      if(running&&context)frame=requestAnimationFrame(tick);
    }
    function setState(next={}) {
      if(disposed)return;
      if(typeof next.active==='boolean')enabled=next.active;
      if(typeof next.reduced==='boolean')reduced=next.reduced;
      if(typeof next.sound==='boolean')sound=next.sound;
      reconcile();
    }
    function imageFailure(event) {
      const img=event.currentTarget;img.hidden=true;
      if(img.classList.contains('intro-logo'))root.querySelector('.intro-logo-fallback').hidden=false;
      root.dataset.assetError='true';
    }
    root.querySelectorAll('img').forEach(img=>{
      img.addEventListener('error',imageFailure);imageListeners.push(img);
      if(img.complete&&img.naturalWidth===0)imageFailure({currentTarget:img});
    });
    const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
    observer?.observe(root);window.addEventListener('resize',resize);document.addEventListener('visibilitychange',reconcile);
    resize();reconcile();
    return {
      setState,
      dispose(){if(disposed)return;disposed=true;music.dispose();if(frame)cancelAnimationFrame(frame);frame=0;observer?.disconnect();window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',reconcile);imageListeners.forEach(img=>img.removeEventListener('error',imageFailure));if(context)context.clearRect(0,0,width,height);},
      snapshot(){return {mounted:!disposed,active:enabled,reduced,animating:!!frame,draws,elapsed:Math.round(elapsed),motionProfile:'bold-5.1.2',music:music.snapshot(),pauseReason:disposed?'disposed':!enabled?'inactive':document.hidden?'hidden':reduced?'motion-preference':null,assetError:root.dataset.assetError==='true'};}
    };
  }
  window.STAR_CUP_INTRO=Object.freeze({view,mount,version:'living-intro-5.1.3'});
})();
