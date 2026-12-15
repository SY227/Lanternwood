/* Lanternwood Grade 2 manipulatives. Offline, deterministic and without time pressure. */
(function (root) {
  'use strict';
  const VERSION='grade2-6.0.0';
  const MODES=['tiles','sort','place','regroup','balance','clock','coins','measure','array','graph','share','evidence'];
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const copy=v=>JSON.parse(JSON.stringify(v));
  const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  const range=(n,start=0)=>Array.from({length:n},(_,i)=>i+start);
  const sum=xs=>xs.reduce((a,b)=>a+b,0);
  const placeName=p=>p===100?'Hundreds':p===10?'Tens':'Ones';
  const pluralPlace=p=>p===100?'hundreds':p===10?'tens':'ones';
  const coinNames={1:'Penny',5:'Nickel',10:'Dime',25:'Quarter'};
  const numeric=q=>q.activity.target;
  function descriptor(q){if(!q||!q.activity||!MODES.includes(q.activity.mode))throw new Error('Unknown Grade 2 activity: '+(q&&q.id));return q.activity;}
  function createState(q){const d=descriptor(q);return {slots:range((d.slots||[]).length).map(()=>null),activeSlot:0,assignments:{},activeItem:null,digits:{},activePlace:(d.places||[])[0]||null,tradeCount:0,hour:null,minute:null,coins:[],selection:null,rows:null,cols:null,bars:{},activeBar:0,shares:[],evidence:null};}
  function regroupSteps(q){
    const d=descriptor(q),places=d.places||[100,10,1];
    if(d.mode!=='regroup')return [];
    const left=places.map(p=>Math.floor(d.a/p)%10),right=places.map(p=>Math.floor(d.b/p)%10);
    const work=d.op==='+'?left.map((n,i)=>n+right[i]):left.slice(),steps=[];
    if(d.op==='+'){
      for(let i=places.length-1;i>0;i--)while(work[i]>=10){const before=work.slice();work[i]-=10;work[i-1]++;steps.push({from:places[i],to:places[i-1],kind:'combine',before,after:work.slice(),label:'Trade 10 '+pluralPlace(places[i])+' for 1 '+(places[i-1]===100?'hundred':'ten')});}
    }else{
      for(let i=places.length-1;i>0;i--){if(work[i]>=right[i])continue;let j=i-1;while(j>=0&&work[j]===0)j--;if(j<0)throw new Error('Regrouping requires a nonnegative result.');for(;j<i;j++){const before=work.slice();work[j]--;work[j+1]+=10;steps.push({from:places[j],to:places[j+1],kind:'split',before,after:work.slice(),label:'Trade 1 '+(places[j]===100?'hundred':'ten')+' for 10 '+pluralPlace(places[j+1])});}}
    }
    return steps;
  }
  function reduce(q,state,action){
    const d=descriptor(q),s=copy(state),a=action||{};
    if(a.type==='reset')return createState(q);
    if(d.mode==='tiles'){
      if(a.type==='slot'&&int(a.index,0,s.slots.length-1)){s.activeSlot=a.index;if(s.slots[a.index]!==null)s.slots[a.index]=null;}
      if(a.type==='tile'&&d.tiles.some(t=>t.id===a.id)){
        let i=Number.isInteger(a.index)?a.index:s.activeSlot;
        if(!int(i,0,s.slots.length-1))return state;
        if(!d.reuse){const old=s.slots.indexOf(a.id);if(old!==-1&&old!==i)s.slots[old]=s.slots[i];}
        s.slots[i]=a.id;const next=s.slots.indexOf(null);s.activeSlot=next===-1?i:next;
      }
    }else if(d.mode==='sort'){
      if(a.type==='item'&&d.items.some(x=>x.id===a.id)){if(s.assignments[a.id]!==undefined){delete s.assignments[a.id];}s.activeItem=a.id;}
      if(a.type==='bin'&&d.bins.some(x=>x.id===a.id)){const item=a.item||s.activeItem;if(d.items.some(x=>x.id===item)){s.assignments[item]=a.id;s.activeItem=null;}}
    }else if(d.mode==='place'||d.mode==='regroup'){
      if(a.type==='place'&&d.places.includes(a.place))s.activePlace=a.place;
      if(a.type==='digit'&&int(a.value,0,9)&&d.places.includes(a.place??s.activePlace)){const p=a.place??s.activePlace;s.digits[p]=a.value;const next=d.places.find(x=>s.digits[x]===undefined);s.activePlace=next===undefined?p:next;}
      if(d.mode==='regroup'&&a.type==='trade')s.tradeCount=Math.min(s.tradeCount+1,regroupSteps(q).length);
    }else if(d.mode==='balance'){
      if(a.type==='piece'&&d.choices.includes(a.value))s.selection=a.value;
    }else if(d.mode==='clock'){
      if(a.type==='hour'&&int(a.value,1,12))s.hour=a.value;
      if(a.type==='minute'&&int(a.value,0,55)&&a.value%5===0)s.minute=a.value;
    }else if(d.mode==='coins'){
      if(a.type==='coin'&&d.denominations.includes(a.value)&&s.coins.length<150&&sum(s.coins)+a.value<=150)s.coins.push(a.value);
      if(a.type==='return-coin'&&int(a.index,0,s.coins.length-1))s.coins.splice(a.index,1);
    }else if(d.mode==='measure'){
      if(a.type==='measure'&&int(a.value,0,12))s.selection=a.value;
    }else if(d.mode==='array'){
      if((a.type==='rows'||a.type==='cols')&&int(a.value,1,5))s[a.type]=a.value;
    }else if(d.mode==='graph'){
      if(a.type==='bar-focus'&&int(a.index,0,d.categories.length-1))s.activeBar=a.index;
      if(a.type==='bar'&&int(a.index,0,d.categories.length-1)&&int(a.value,0,d.max)){s.bars[a.index]=a.value;const next=d.categories.findIndex((_,i)=>s.bars[i]===undefined);s.activeBar=next===-1?a.index:next;}
    }else if(d.mode==='share'){
      if(a.type==='share'&&int(a.index,0,d.parts-1)){const i=s.shares.indexOf(a.index);if(i===-1)s.shares.push(a.index);else s.shares.splice(i,1);}
    }else if(d.mode==='evidence'){
      if(a.type==='evidence'&&int(a.index,0,d.passage.length-1))s.evidence=a.index;
    }
    return s;
  }
  function isComplete(q,s){const d=descriptor(q);switch(d.mode){
    case 'tiles':return s.slots.length===d.solution.length&&s.slots.every(x=>x!==null);
    case 'sort':return d.items.every(x=>d.bins.some(b=>b.id===s.assignments[x.id]));
    case 'place':return d.places.every(p=>s.digits[p]!==undefined);
    case 'regroup':return d.places.every(p=>s.digits[p]!==undefined)&&s.tradeCount===regroupSteps(q).length;
    case 'balance':case 'measure':return s.selection!==null;
    case 'clock':return s.hour!==null&&s.minute!==null;
    case 'coins':return s.coins.length>0;
    case 'array':return s.rows!==null&&s.cols!==null;
    case 'graph':return d.categories.every((_,i)=>s.bars[i]!==undefined);
    case 'share':return s.shares.length>0;
    case 'evidence':return s.evidence!==null;
    default:return false;
  }}
  function evaluate(q,s){if(!isComplete(q,s))return false;const d=descriptor(q);switch(d.mode){
    case 'tiles':return d.solution.every((id,i)=>s.slots[i]===id);
    case 'sort':return d.items.every(x=>s.assignments[x.id]===x.bin);
    case 'place':case 'regroup':return sum(d.places.map(p=>p*s.digits[p]))===numeric(q);
    case 'balance':return d.fixed+s.selection===d.total;
    case 'clock':return s.hour===d.hour&&s.minute===d.minute;
    case 'coins':return sum(s.coins)===d.cents;
    case 'measure':return s.selection===(d.ask==='difference'?Math.abs(d.length-d.secondLength):d.length);
    case 'array':return s.rows===d.rows&&s.cols===d.cols;
    case 'graph':return d.categories.every((c,i)=>s.bars[i]===c.count);
    case 'share':return s.shares.length===d.filled;
    case 'evidence':return s.evidence===d.correct;
    default:return false;
  }}
  // Selecting a slot, column, or card to edit does not change the submitted answer.
  function answerKey(d,s){
    let answer;
    switch(d.mode){
      case 'tiles': answer=s.slots; break;
      case 'sort': answer=d.items.map(item=>s.assignments[item.id]); break;
      case 'place': case 'regroup': answer=d.places.map(p=>s.digits[p]); break;
      case 'clock': answer=[s.hour,s.minute]; break;
      case 'coins': answer=sum(s.coins); break;
      case 'array': answer=[s.rows,s.cols]; break;
      case 'graph': answer=d.categories.map((_,i)=>s.bars[i]); break;
      case 'share': answer=s.shares.length; break;
      case 'evidence': answer=s.evidence; break;
      default: answer=s.selection;
    }
    return JSON.stringify(answer);
  }
  function solutionActions(q){const d=descriptor(q),a=[];switch(d.mode){
    case 'tiles':d.solution.forEach((id,index)=>a.push({type:'tile',id,index}));break;
    case 'sort':d.items.forEach(x=>a.push({type:'bin',id:x.bin,item:x.id}));break;
    case 'place':case 'regroup':if(d.mode==='regroup')regroupSteps(q).forEach(()=>a.push({type:'trade'}));d.places.forEach(p=>a.push({type:'digit',place:p,value:Math.floor(d.target/p)%10}));break;
    case 'balance':a.push({type:'piece',value:d.total-d.fixed});break;
    case 'clock':a.push({type:'hour',value:d.hour},{type:'minute',value:d.minute});break;
    case 'coins':{let n=d.cents;d.denominations.slice().sort((x,y)=>y-x).forEach(v=>{while(n>=v){a.push({type:'coin',value:v});n-=v;}});if(n)throw new Error('Coin amount cannot be made.');break;}
    case 'measure':a.push({type:'measure',value:d.ask==='difference'?Math.abs(d.length-d.secondLength):d.length});break;
    case 'array':a.push({type:'rows',value:d.rows},{type:'cols',value:d.cols});break;
    case 'graph':d.categories.forEach((c,index)=>a.push({type:'bar',index,value:c.count}));break;
    case 'share':range(d.filled).forEach(index=>a.push({type:'share',index}));break;
    case 'evidence':a.push({type:'evidence',index:d.correct});break;
  }return a;}
  function solvedState(q){return solutionActions(q).reduce((s,a)=>reduce(q,s,a),createState(q));}
  const attrs=o=>Object.entries(o||{}).map(([k,v])=>' '+esc(k)+'="'+esc(v)+'"').join('');
  function btn(html,action,extra={},cls=''){return '<button type="button" class="g2-button '+cls+'"'+attrs({'data-g2':action,...extra})+'>'+html+'</button>';}
  function selected(on){return on?' g2-selected':'';}
  function blockIcon(p){
    let shape='';
    if(p===100){shape='<rect x="3" y="3" width="42" height="42" rx="3" fill="#80b7a7" stroke="#356d66"/>'+range(9,1).map(i=>'<path d="M'+(3+i*4.2)+' 3v42M3 '+(3+i*4.2)+'h42" stroke="#427e72" stroke-width=".6"/>').join('');}
    else if(p===10){shape='<rect x="18" y="3" width="12" height="42" rx="2" fill="#edc968" stroke="#9b792d"/>'+range(9,1).map(i=>'<path d="M18 '+(3+i*4.2)+'h12" stroke="#a28238" stroke-width=".65"/>').join('');}
    else shape='<rect x="16" y="16" width="16" height="16" rx="3" fill="#a4cbd8" stroke="#487d92" stroke-width="1.8"/>';
    return '<svg class="g2-block g2-block-'+p+'" viewBox="'+(p===10?'15 0 18 48':p===1?'14 14 20 20':'0 0 48 48')+'" aria-hidden="true">'+shape+'</svg>';
  }
  function blockGroup(count,p){return '<span class="g2-blocks" aria-hidden="true">'+range(Math.max(0,Math.min(20,count))).map(()=>blockIcon(p)).join('')+(count===0?'<span class="g2-zero">0</span>':'')+'</span>';}
  function baseTen(value,places=[100,10,1]){return '<div class="g2-base-model" role="img" aria-label="'+esc(value)+' shown in base ten">'+places.map(p=>{const n=Math.floor(value/p)%10;return '<div class="g2-base-column"><small>'+placeName(p)+'</small>'+blockGroup(n,p)+'<b>'+n+'</b></div>';}).join('')+'</div>';}
  function shapeSVG(name){const points={triangle:'24,4 45,43 3,43',square:'5,5 43,5 43,43 5,43',rectangle:'2,11 46,11 46,37 2,37',pentagon:'24,2 46,19 37,45 11,45 2,19',hexagon:'13,3 35,3 47,24 35,45 13,45 1,24'};return '<svg class="g2-shape" viewBox="0 0 48 48" role="img" aria-label="'+esc(({triangle:'A shape with 3 straight sides and 3 corners',square:'A shape with 4 equal sides and 4 square corners',rectangle:'A shape with 4 sides, 4 square corners, and equal opposite sides',pentagon:'A shape with 5 straight sides and 5 corners',hexagon:'A shape with 6 straight sides and 6 corners'})[name]||'A four-sided shape')+'"><polygon points="'+(points[name]||points.square)+'" fill="#f1ce74" stroke="#678b77" stroke-width="2"/></svg>';}
  function partitions(parts,filled=0){return '<span class="g2-partition-model" style="--parts:'+parts+'" role="img" aria-label="'+filled+' of '+parts+' equal parts shaded">'+range(parts).map(i=>'<i class="'+(i<filled?'is-shaded':'')+'"></i>').join('')+'</span>';}
  function cue(d){const c=d.cue;if(!c)return '';if(c.kind==='base-ten')return baseTen(c.value);if(c.kind==='equation')return '<div class="g2-equation">'+esc(c.a)+' '+(c.op==='-'?'−':'+')+' '+esc(c.b)+'</div>';if(c.kind==='shape')return '<div class="g2-cue">'+shapeSVG(c.shape)+(c.label?'<span>'+esc(c.label)+'</span>':'')+'</div>';if(c.kind==='partitions')return partitions(c.parts);if(c.kind==='diagram')return '<div class="g2-diagram" role="img" aria-label="'+esc(c.labels.join(' then '))+'">'+c.labels.map((s,i)=>'<span class="g2-diagram-node">'+esc(s)+'</span>'+(i<c.labels.length-1?'<span class="g2-diagram-arrow" aria-hidden="true">→</span>':'')).join('')+'</div>';return '';}
  function clockSVG(hour,minute,label){const h=hour??12,m=minute??0,ha=((h%12)*30+m*.5)*Math.PI/180,ma=m*6*Math.PI/180;const hand=(angle,len,cls)=>'<line class="'+cls+'" x1="90" y1="90" x2="'+(90+Math.sin(angle)*len).toFixed(2)+'" y2="'+(90-Math.cos(angle)*len).toFixed(2)+'"/>';return '<svg class="g2-clock" viewBox="0 0 180 180" role="img" aria-label="'+esc(label||'Clock at '+h+':'+String(m).padStart(2,'0'))+'"><circle cx="90" cy="90" r="85" fill="#fffdf0" stroke="#bba66b" stroke-width="4"/>'+range(60).map(i=>{const a=i*Math.PI/30,r=i%5?79:73;return '<line x1="'+(90+Math.sin(a)*r).toFixed(2)+'" y1="'+(90-Math.cos(a)*r).toFixed(2)+'" x2="'+(90+Math.sin(a)*82).toFixed(2)+'" y2="'+(90-Math.cos(a)*82).toFixed(2)+'" stroke="#789086" stroke-width="'+(i%5?1:2)+'"/>';}).join('')+range(12,1).map(i=>{const a=i*Math.PI/6;return '<text x="'+(90+Math.sin(a)*61).toFixed(2)+'" y="'+(90-Math.cos(a)*61+5).toFixed(2)+'" text-anchor="middle" font-size="16" fill="#315d57" font-weight="800">'+i+'</text>';}).join('')+hand(ha,40,'g2-hour-hand')+hand(ma,61,'g2-minute-hand')+'<circle cx="90" cy="90" r="5" fill="#315d57"/></svg>';}
  function rulerSVG(d,worked=false){
    const start=23,step=25,paired=d.secondLength!==undefined;
    const y=paired?88:54, x=n=>start+n*step;
    const alt=paired?`Both strips start at zero. Their endpoints are ${d.length} and ${d.secondLength} ${d.unit}.`:
      `The strip starts at zero and ends at ${d.length} ${d.unit}.`;
    function strip(length,top,fill,stroke){
      return `<path d="M${x(length)} ${top+17}V${y}" stroke="${stroke}" stroke-dasharray="3 3"/>
        <rect x="${start}" y="${top}" width="${step*length}" height="17" rx="3" fill="${fill}" stroke="${stroke}"/>`;
    }
    const left=x(Math.min(d.length,d.secondLength)),right=x(Math.max(d.length,d.secondLength));
    const comparison=paired&&worked?`<path d="M${left} 72v5H${right}v-5" fill="none" stroke="#846128" stroke-width="3"/>`:'';
    return `<svg class="g2-ruler" viewBox="0 0 360 ${y+40}" role="img" aria-label="${esc(alt)}">
      <path d="M${start} 4V${y+8}" stroke="#759e88" stroke-dasharray="3 3"/>
      ${strip(d.length,8,'#91c9ae','#4c8c73')}
      ${paired?strip(d.secondLength,40,'#e7c367','#9a7c38'):''}${comparison}
      <rect x="${start-5}" y="${y}" width="310" height="30" rx="4" fill="#f6e4a5" stroke="#b8a262"/>
      ${range(13).map(i=>`<path d="M${x(i)} ${y}v8" stroke="#526d5e"/><text x="${x(i)}" y="${y+23}" text-anchor="middle" font-size="11" fill="#315c50">${i}</text>`).join('')}
      <text x="355" y="${y+22}" text-anchor="end" font-size="11" fill="#315c50">${esc(d.unit)}</text>
    </svg>`;
  }
  function arrayDiagram(rows,cols){const r=rows||1,c=cols||1;return '<div class="g2-array-picture" style="--cols:'+c+'" role="img" aria-label="'+r+' rows of '+c+' lanterns">'+range(r*c).map(()=>'<span class="g2-array-lantern" aria-hidden="true">✦</span>').join('')+'</div>';}
  function coinFace(n){return '<span class="g2-coin g2-coin-'+n+'" aria-hidden="true"><b>'+n+'</b><small>¢</small></span>';}
  function passage(d,interactive=false,s){if(!d.passage)return '';return '<div class="g2-passage"'+(interactive?' role="group" aria-label="Find a sentence"':'')+'>'+d.passage.map((p,i)=>interactive?btn('<span class="g2-sentence-number">'+(i+1)+'</span><span>'+esc(p)+'</span>','evidence',{'data-index':i,'aria-pressed':String(s.evidence===i)},'g2-evidence'+selected(s.evidence===i)):'<p>'+esc(p)+'</p>').join('')+'</div>';}
  function bridgeStrip(d,chosen,interactive=false){
    const missing=d.total-d.fixed, capacity=d.fixed+Math.max(missing,...d.choices);
    const unit=330/capacity, x=n=>5+n*unit;
    const segment=(start,length,top,fill,stroke,dashed=false)=>
      `<rect x="${x(start)}" y="${top}" width="${length*unit}" height="18" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="1.6" ${dashed?'stroke-dasharray="3 2"':''}/>`;
    const divisions=(start,length,top,stroke)=>range(Math.max(0,length-1),1).map(i=>
      `<path d="M${x(start+i)} ${top+1}v16" stroke="${stroke}" stroke-width="1.2"/>`).join('');
    const label=chosen===null?'The empty part is divided into equal spaces.':`The new piece has ${chosen} spaces. The two pieces reach ${d.fixed+chosen}.`;
    // The upper track stays empty so a child can compare the gap with any piece tried below it.
    const piece=chosen===null?'':segment(d.fixed,chosen,44,'#eed88f','#987d36')+
      divisions(d.fixed,chosen,44,'#a68844')+
      `<text x="${x(d.fixed+chosen/2)}" y="78" fill="#694e20" font-size="15" font-weight="800" text-anchor="middle">${chosen}</text>`;
    return `<svg class="g2-bridge-strip" ${interactive?'data-drop="bridge"':''} viewBox="0 0 340 81" width="100%" height="83" style="display:block;max-width:460px;margin:auto" role="img" aria-label="Whole bridge, ${d.total} spaces. ${d.fixed} spaces are fixed. ${label}">
      ${segment(0,d.fixed,20,'#b9d8b6','#668d70')}${divisions(0,d.fixed,20,'#779e7f')}
      ${segment(d.fixed,missing,20,'#fff7dc','#ab9857',true)}${divisions(d.fixed,missing,20,'#bca76a')}
      <g fill="#264b45" font-size="16" text-anchor="middle" font-weight="800"><text x="${x(d.fixed/2)}" y="15">${d.fixed}</text><text x="${x(d.fixed+missing/2)}" y="15">${chosen===missing?missing:'?'}</text></g>
      ${piece}<path d="M${x(d.total)} 39v26" stroke="#385b47" stroke-width="2" stroke-dasharray="3 2"/>
    </svg>`;
  }
  function renderBody(q,s){
    const d=descriptor(q), lead=cue(d)+(d.mode!=='evidence'?passage(d):'');
    let html=lead;
    if(d.mode==='tiles'){
      const tile=id=>d.tiles.find(t=>t.id===id),slot=i=>{const t=tile(s.slots[i]);return btn('<small>'+esc(d.slots[i].label)+'</small><span>'+esc(t?t.text:'＋')+'</span>','slot',{'data-index':i,'data-drop':'slot',...(t?{'data-drag':'placed-tile','data-id':t.id}:{}),'aria-label':d.slots[i].label+(t?', '+t.text+'. Tap to change.':', empty'),'aria-pressed':String(s.activeSlot===i)},'g2-slot'+selected(s.activeSlot===i)+(t?' g2-filled':''));};
      let index=0;
      const slots=d.template?d.template.map(t=>t===null?slot(index++):'<span class="g2-fixed">'+esc(t)+'</span>').join(''):d.slots.map((_,i)=>slot(i)).join('');
      const pieces=d.tiles.map(t=>btn(esc(t.text),'tile',{'data-id':t.id,'data-drag':'tile','aria-label':'Piece '+t.text},'g2-tile'+(!d.reuse&&s.slots.includes(t.id)?' g2-used':''))).join('');
      const board=`<div class="g2-tile-work">
        <div class="g2-slots g2-layout-${esc(d.layout||'word')}">${slots}</div>
        <div class="g2-bank g2-tile-bank" role="group" aria-label="Pieces to use">${pieces}</div>
        <p class="g2-microhint">${s.slots.every(id=>id!==null)?'Tap a filled space to change its piece.':'Tap a piece to fill the glowing space.'}</p>
      </div>`;
      html=lead?`<div class="g2-tiles-with-clue"><div class="g2-tile-clue">${lead}</div>${board}</div>`:board;
    }else if(d.mode==='sort'){
      const bins=d.bins.map(b=>{
        const heading=btn('<strong>'+esc(b.label)+'</strong>'+(b.example?'<small>'+esc(b.example)+'</small>':''),'bin',
          {'data-id':b.id,'data-drop':'bin','aria-label':'Put selected word in '+b.label},'g2-bin-target');
        const cards=d.items.filter(x=>s.assignments[x.id]===b.id).map(x=>btn((x.shape?shapeSVG(x.shape):'')+esc(x.text),'item',
          {'data-id':x.id,'data-drag':'item','aria-label':x.text+', in '+b.label+'; tap to move'},'g2-sort-item')).join('');
        return `<div class="g2-sort-bin" data-drop="bin" data-id="${esc(b.id)}"><div class="g2-sort-heading">${heading}</div><div class="g2-sorted-items">${cards}</div></div>`;
      }).join('');
      const items=d.items.filter(x=>s.assignments[x.id]===undefined).map(x=>btn((x.shape?shapeSVG(x.shape):'')+esc(x.text),'item',
        {'data-id':x.id,'data-drag':'item','aria-pressed':String(s.activeItem===x.id)},'g2-sort-item'+selected(s.activeItem===x.id))).join('');
      html+=`<div class="g2-sort-workspace">
        <div class="g2-sort-bins">${bins}</div>
        <div class="g2-sort-choices">
          <div class="g2-bank" aria-label="Items to sort">${items}</div>
          <p class="g2-microhint">${s.activeItem?'Now tap the matching basket.':'Choose a card, then its basket. You can also drag.'}</p>
        </div>
      </div>`;
    }else if(d.mode==='place'||d.mode==='regroup'){
      let model='';
      if(d.mode==='place')html+='<div class="g2-task-number">Build <strong>'+d.target+'</strong></div>';
      else{
        const steps=regroupSteps(q),step=steps[s.tradeCount],initial=d.places.map(p=>d.op==='+'?Math.floor(d.a/p)%10+Math.floor(d.b/p)%10:Math.floor(d.a/p)%10),work=s.tradeCount?steps[s.tradeCount-1].after:initial;
        const blocks=d.places.map((p,i)=>`<div><small>${placeName(p)}</small>${blockGroup(work[i],p)}<b>${work[i]}</b></div>`).join('');
        const trade=step?btn('<span aria-hidden="true">⇄</span> '+esc(step.label),'trade',{},'g2-trade-button'):
          `<p class="g2-trade-done">${steps.length?'Trade complete. ':''}${d.op==='-'?'Now subtract in each column.':'Now write the total.'}</p>`;
        model=`<div class="g2-regroup-model">
          <div class="g2-equation">${d.a} ${d.op==='-'?'−':'+'} ${d.b} = ?</div>
          <div class="g2-trade-model" aria-label="Working blocks">${blocks}</div>
          ${trade}
        </div>`;
      }
      const slots=d.places.map(p=>btn('<small>'+placeName(p)+'</small><strong>'+esc(s.digits[p]??'＋')+'</strong>'+(d.mode==='place'?blockGroup(s.digits[p]??0,p):''),'place',
        {'data-place':p,'data-drop':'place','aria-label':placeName(p)+', '+(s.digits[p]===undefined?'empty':s.digits[p]),'aria-pressed':String(s.activePlace===p)},'g2-place-slot'+selected(s.activePlace===p))).join('');
      const digits=range(10).map(n=>btn(String(n),'digit',{'data-value':n,'data-drag':'digit'},'g2-digit')).join('');
      const controls=`<div class="g2-place-controls">
        <div class="g2-place-slots">${slots}</div>
        <div class="g2-bank g2-digit-bank" role="group" aria-label="Digits for ${placeName(s.activePlace)}">${digits}</div>
        <p class="g2-microhint">Choose a digit for the glowing column. Zero fills an empty place.</p>
      </div>`;
      html+=model?`<div class="g2-regroup-workspace">${model}${controls}</div>`:controls;
    }else if(d.mode==='balance'){
      const chosen=s.selection,total=d.total;
      const pieces=d.choices.map(n=>btn(`<span class="g2-length-piece" style="--units:${n}"></span><strong>${n}</strong>`,
        'piece',{'data-value':n,'data-drag':'piece','aria-pressed':String(chosen===n)},'g2-bridge-piece'+selected(chosen===n))).join('');
      html+=`<div class="g2-bridge-workspace">
        <div class="g2-bridge-model">
          <div class="g2-bridge-goal">Whole bridge <strong>${total}</strong></div>
          ${bridgeStrip(d,chosen,true)}
          <div class="g2-equation g2-small-equation">${d.fixed} + ${chosen??'?'} = ${chosen===null?'?':d.fixed+chosen}</div>
        </div>
        <div class="g2-bank">${pieces}</div>
      </div>`;
    }else if(d.mode==='clock'){
      const time=(s.hour??'—')+':'+(s.minute===null?'—':String(s.minute).padStart(2,'0'));
      html+='<div class="g2-clock-workspace"><div class="g2-clock-face">'+clockSVG(s.hour,s.minute,(s.hour===null||s.minute===null?'Choose both clock hands':undefined))+'<output class="g2-digital">'+time+' <small>'+esc(d.period)+'</small></output></div><div class="g2-clock-banks"><div><h3><i class="g2-hand-key hour"></i> Short hand · hour</h3><div class="g2-bank g2-clock-bank">'+range(12,1).map(n=>btn(String(n),'hour',{'data-value':n,'aria-pressed':String(s.hour===n)},selected(s.hour===n))).join('')+'</div></div><div><h3><i class="g2-hand-key minute"></i> Long hand · minutes</h3><div class="g2-bank g2-clock-bank">'+range(12).map(n=>btn(String(n*5).padStart(2,'0'),'minute',{'data-value':n*5,'aria-pressed':String(s.minute===n*5)},selected(s.minute===n*5))).join('')+'</div></div></div></div>';
    }else if(d.mode==='coins'){
      const stacks=d.denominations.map(n=>{
        const index=s.coins.lastIndexOf(n);
        if(index<0)return '';
        const count=s.coins.filter(coin=>coin===n).length;
        return btn(`${coinFace(n)}<span class="g2-coin-count" aria-hidden="true">×${count}</span>`,'return-coin',
          {'data-index':index,'data-value':n,'aria-label':`${count} ${n} cent ${count===1?'coin':'coins'}. Tap to return one.`},'g2-purse-coin');
      }).join('');
      const coins=d.denominations.map(n=>btn(coinFace(n)+'<span>'+coinNames[n]+'</span>','coin',
        {'data-value':n,'data-drag':'coin','aria-label':'Add '+n+' cent coin'},'g2-coin-choice')).join('');
      html+=`<div class="g2-money-workspace">
        <div class="g2-money-purse">
          <div class="g2-money-goal">Pay exactly <strong>${d.cents}¢</strong></div>
          <div class="g2-purse" data-drop="purse" role="group" aria-label="Your coins. Tap a stack to return one coin.">${stacks||'<span>Tap or drop coins here</span>'}</div>
          <output class="g2-money-total" aria-live="polite">${sum(s.coins)}¢ in your purse</output>
        </div>
        <div class="g2-money-choices">
          <div class="g2-bank g2-coin-bank">${coins}</div>
          <p class="g2-microhint">Different coin combinations can make the same amount.</p>
        </div>
      </div>`;
    }else if(d.mode==='measure'){
      const difference=d.ask==='difference';
      const choices=range(13).map(n=>btn(String(n),'measure',{'data-value':n,'aria-pressed':String(s.selection===n)},'g2-digit'+selected(s.selection===n))).join('');
      html+=`<div class="g2-measure-workspace">
        <div class="g2-measure-model">${rulerSVG(d)}<p class="g2-microhint">${difference?'Find the space between the two endpoints.':'Start at zero. Find the mark under the end.'}</p></div>
        <div class="g2-measure-controls">
          <div class="g2-bank g2-measure-bank" aria-label="Choose ${difference?'the difference':'a length'} in ${esc(d.unit)}">${choices}</div>
          <output class="g2-readout">${s.selection===null?'Choose a number':s.selection+' '+esc(d.unit)}</output>
        </div>
      </div>`;
    }else if(d.mode==='array'){
      html+='<div class="g2-array-workspace">'+arrayDiagram(s.rows,s.cols)+'<div class="g2-array-controls"><h3>Rows ↓</h3><div class="g2-bank">'+range(5,1).map(n=>btn(String(n),'rows',{'data-value':n,'aria-pressed':String(s.rows===n)},'g2-digit'+selected(s.rows===n))).join('')+'</div><h3>In each row →</h3><div class="g2-bank">'+range(5,1).map(n=>btn(String(n),'cols',{'data-value':n,'aria-pressed':String(s.cols===n)},'g2-digit'+selected(s.cols===n))).join('')+'</div></div></div><output class="g2-readout">'+(s.rows!==null&&s.cols!==null?range(s.rows).map(()=>s.cols).join(' + ')+' = '+s.rows*s.cols:'Choose both row numbers')+'</output>';
    }else if(d.mode==='graph'){
      const axis=range(d.max+1).reverse().map(n=>`<span style="--tick:${n}">${n}</span>`).join('');
      const columns=d.categories.map((c,index)=>{
        const value=s.bars[index];
        const units=range(d.max,1).reverse().map(n=>{
          const filled=(value??0)>=n;
          return `<span class="g2-graph-step${filled?' is-full':''}">${d.kind==='lineplot'&&filled?'×':''}</span>`;
        }).join('');
        return `<div class="g2-graph-column">
          <div class="g2-graph-steps" role="img" aria-label="${esc(c.label)}: ${value??'not set'}"><div class="g2-graph-units">${units}</div></div>
          ${btn(esc(c.label),'bar-focus',{'data-index':index,'aria-pressed':String(s.activeBar===index)},'g2-category'+selected(s.activeBar===index))}
        </div>`;
      }).join('');
      const key=d.categories.map(c=>`<span><b>${esc(c.label)}</b> ${c.count}</span>`).join('');
      const label=esc(d.categories[s.activeBar].label);
      const numbers=range(d.max+1).map(n=>btn(String(n),'bar',{'data-index':s.activeBar,'data-value':n,'aria-pressed':String(s.bars[s.activeBar]===n)},'g2-digit'+selected(s.bars[s.activeBar]===n))).join('');
      html+=`<div class="g2-graph-workspace">
        <div class="g2-graph" data-kind="${esc(d.kind)}" style="--columns:${d.categories.length};--levels:${d.max}">
          <div class="g2-axis" aria-hidden="true">${axis}</div>${columns}
        </div>
        <div class="g2-graph-controls">
          <div class="g2-graph-key" role="group" aria-label="Data to show">${key}</div>
          <div class="g2-bank g2-graph-bank" aria-label="Set ${label}">${numbers}</div>
          <p class="g2-microhint">Choose a number for <strong>${label}</strong>. ${d.kind==='lineplot'?'Each × means one measurement.':'Each step means one.'}</p>
        </div>
      </div>`;
    }else if(d.mode==='share'){
      html+='<div class="g2-share-whole" style="--parts:'+d.parts+'" role="group" aria-label="One whole with '+d.parts+' equal shares">'+range(d.parts).map(i=>btn('<span aria-hidden="true">'+(s.shares.includes(i)?'✦':'')+'</span>','share',{'data-index':i,'aria-label':'Equal part '+(i+1),'aria-pressed':String(s.shares.includes(i))},'g2-share-part'+selected(s.shares.includes(i)))).join('')+'</div><output class="g2-readout">'+s.shares.length+' of '+d.parts+' equal parts shaded</output><p class="g2-microhint">Every piece is the same size. Tap again to clear a piece.</p>';
    }else if(d.mode==='evidence')html+=passage(d,true,s)+'<p class="g2-microhint">Tap the sentence that gives the clue.</p>';
    return html;
  }
  function completionText(q,s){const d=descriptor(q);if(isComplete(q,s))return 'Ready to check.';if(d.mode==='regroup'&&s.tradeCount<regroupSteps(q).length)return 'Make the trade, then fill the result.';if(d.mode==='tiles')return 'Fill every glowing space.';if(d.mode==='sort')return 'Put every card in a basket.';if(d.mode==='place'||d.mode==='regroup')return 'Fill every place, including zero.';if(d.mode==='clock')return 'Choose the hour and the minutes.';if(d.mode==='graph')return 'Set each column, including zero.';if(d.mode==='array')return 'Choose rows and how many in each row.';return 'Make your choice, then Check.';}
  function render(q){
    const d=descriptor(q), state=createState(q);
    return `<div class="activity-board g2-board" data-activity="${esc(q.id)}" data-mode="${d.mode}">
      <div class="g2-fit" role="region" aria-label="Puzzle workspace">
        <div class="g2-fit-body g2-puzzle-body">
          <div class="g2-brief">
            <div class="g2-instruction"><span aria-hidden="true">✦</span> ${esc(d.instruction)}</div>
            ${d.context?`<p class="g2-context">${esc(d.context)}</p>`:''}
          </div>
          <div class="g2-work">${renderBody(q,state)}</div>
        </div>
      </div>
      <footer class="g2-footer">
        ${btn('Reset','reset',{},'g2-reset')}
        <p class="g2-status" role="status" aria-live="polite">${esc(completionText(q,state))}</p>
        ${btn('Check <span aria-hidden="true">→</span>','check',isComplete(q,state)?{}:{disabled:'disabled'},'g2-check')}
      </footer>
    </div>`;
  }
  function staticGraph(d){return '<div class="g2-graph g2-static-graph" data-kind="'+esc(d.kind)+'" style="--columns:'+d.categories.length+';--levels:'+d.max+'" role="img" aria-label="'+esc((d.kind==='lineplot'?'Line plot. Each X is one measurement. ':'Bar graph. Each step is one. ')+d.categories.map(c=>c.label+': '+c.count).join('; '))+'"><div class="g2-axis" aria-hidden="true">'+range(d.max+1).reverse().map(n=>'<span style="--tick:'+n+'">'+n+'</span>').join('')+'</div>'+d.categories.map(c=>'<div class="g2-graph-column"><div class="g2-graph-units">'+range(d.max,1).reverse().map(n=>'<span class="g2-graph-step'+(n>0&&c.count>=n?' is-full':'')+'">'+(d.kind==='lineplot'&&n>0&&c.count>=n?'×':'')+'</span>').join('')+'</div><span class="g2-model-category">'+esc(c.label)+'</span></div>').join('')+'</div>';}
  function modelDiagram(q,after){const d=descriptor(q),s=after?solvedState(q):createState(q);let h='';
    switch(d.mode){
      case 'tiles':{
        const chosen=d.solution.map(id=>d.tiles.find(t=>t.id===id).text);
        h=cue(d)+(d.passage?'<p class="g2-model-context">'+esc(d.passage.join(' '))+'</p>':'');
        if(d.template){let i=0;h+='<div class="g2-model-tiles'+(after?' is-joined':'')+'">'+d.template.map(t=>t===null?(after?'<b>'+esc(chosen[i++])+'</b>':'<span class="g2-model-gap">?</span>'):'<span>'+esc(t)+'</span>').join('')+'</div>';if(!after)h+='<div class="g2-model-tiles g2-model-piece-bank">'+chosen.map(t=>'<b>'+esc(t)+'</b>').join('')+'</div>';}
        else{const items=after?chosen:d.tiles.filter(t=>d.solution.includes(t.id)).map(t=>t.text);h+='<div class="g2-model-tiles'+(after?' is-joined':'')+'">'+items.map(t=>'<b>'+esc(t)+'</b>').join(after&&d.layout==='sequence'?'<span>→</span>':'')+'</div>';}
        break;
      }
      case 'sort':h='<div class="g2-model-sort">'+(after?d.bins.map(b=>'<div><strong>'+esc(b.label)+'</strong><span>'+d.items.filter(x=>x.bin===b.id).map(x=>esc(x.text)).join(' · ')+'</span></div>').join(''):d.items.map(x=>'<b>'+esc(x.text)+'</b>').join(''))+'</div>';break;
      case 'place':h=after?baseTen(d.target,d.places):'<div class="g2-model-number">'+d.target+'</div><p>Hundreds · Tens · Ones</p>';break;
      case 'regroup':{const steps=regroupSteps(q),raw=d.places.map(p=>d.op==='+'?Math.floor(d.a/p)%10+Math.floor(d.b/p)%10:Math.floor(d.a/p)%10);h='<div class="g2-equation">'+d.a+' '+(d.op==='-'?'−':'+')+' '+d.b+' = '+(after?d.target:'?')+'</div>';if(!after)h+='<div class="g2-model-trade-counts">'+raw.map((n,i)=>'<span>'+n+' '+pluralPlace(d.places[i])+'</span>').join('')+'</div>';else h+=baseTen(d.target,d.places);h+='<p>'+esc(steps.length?steps.map(t=>t.label).join('. '):'Combine the values in each place.')+'</p>';break;}
      case 'balance':h='<div class="g2-bridge-goal">Whole bridge '+d.total+'</div>'+bridgeStrip(d,after?d.total-d.fixed:null)+'<div class="g2-equation">'+d.fixed+' + '+(after?d.total-d.fixed:'?')+' = '+d.total+'</div>';break;
      case 'clock':h=clockSVG(after?d.hour:12,after?d.minute:0)+'<strong class="g2-digital">'+(after?d.hour+':'+String(d.minute).padStart(2,'0'):'Set '+d.hour+':'+String(d.minute).padStart(2,'0'))+' '+esc(d.period)+'</strong>';break;
      case 'coins':h='<div class="g2-model-coins">'+(after?s.coins:d.denominations).map(n=>coinFace(n)).join('')+'</div><strong class="g2-digital">'+(after?s.coins.join(' + ')+' = ':'Make ')+d.cents+'¢</strong>';break;
      case 'measure':h=rulerSVG(d,after)+(after?'<strong class="g2-digital">'+(d.ask==='difference'?Math.max(d.length,d.secondLength)+' − '+Math.min(d.length,d.secondLength)+' = '+Math.abs(d.length-d.secondLength):d.length)+' '+esc(d.unit)+'</strong>':'<p>Line up the start with zero.</p>');break;
      case 'array':h=arrayDiagram(after?d.rows:1,d.cols)+'<strong class="g2-digital">'+(after?range(d.rows).map(()=>d.cols).join(' + ')+' = '+d.rows*d.cols:d.rows+' rows of '+d.cols)+'</strong>';break;
      case 'graph':h=after?staticGraph(d):'<div class="g2-graph-key">'+d.categories.map(c=>'<span>'+esc(c.label)+': '+c.count+'</span>').join('')+'</div>';break;
      case 'share':h=partitions(d.parts,after?d.filled:0)+'<strong class="g2-digital">'+(after?d.filled+' of ':'')+d.parts+' equal parts</strong>';break;
      case 'evidence':h=cue(d)+'<div class="g2-model-evidence">'+d.passage.map((p,i)=>'<p class="'+(after&&i===d.correct?'g2-highlight':'')+'">'+esc(p)+'</p>').join('')+'</div>';break;
    }
    return '<div class="g2-model g2-model-'+d.mode+'">'+h+'</div>';
  }
  function renderModel(q){return modelDiagram(q,true);}
  function demo(q){return {before:modelDiagram(q,false),after:modelDiagram(q,true)};}
  function mountFit(viewport){
    const body=viewport?.firstElementChild;
    if(!body)return ()=>{};
    const win=viewport.ownerDocument.defaultView||root;
    function fit(){
      const width=Math.max(body.offsetWidth,body.scrollWidth);
      const height=Math.max(body.offsetHeight,body.scrollHeight);
      const availableWidth=viewport.clientWidth, availableHeight=viewport.clientHeight;
      if(!(width>0&&height>0&&availableWidth>2&&availableHeight>2))return;
      const scale=Math.min(1,(availableWidth-2)/width,(availableHeight-2)/height);
      body.style.left=((availableWidth-width*scale)/2)+'px';
      body.style.top=((availableHeight-height*scale)/2)+'px';
      body.style.transform=scale===1?'':'scale('+scale+')';
    }
    // Scaling changes the painted box. The two measured layout boxes stay stable.
    const observer=typeof win.ResizeObserver==='function'?new win.ResizeObserver(fit):null;
    observer?.observe(viewport);
    observer?.observe(body);
    win.addEventListener('resize',fit);
    fit();
    return ()=>{
      observer?.disconnect();
      win.removeEventListener('resize',fit);
    };
  }
  function mount(container,q,callbacks={}){
    const board=container.matches?.('.g2-board')?container:container.querySelector('.g2-board');if(!board)return ()=>{};
    const work=board.querySelector('.g2-work');
    const check=board.querySelector('.g2-check'), status=board.querySelector('.g2-status');
    const draft=callbacks.resumeDraft?.questionID===q.id?callbacks.resumeDraft:null;
    let state=draft?.state?copy(draft.state):createState(q);
    let lastRejected=draft?.lastRejected??null;
    let disposed=false,done=false,drag=null,suppressUntil=0;
    const d=descriptor(q),doc=board.ownerDocument,win=doc.defaultView||root;
    const now=()=>win.performance?.now?.()??Date.now();
    const paused=()=>doc.documentElement?.classList?.contains('paused');
    function keyFor(el){if(!el)return null;const name=el.dataset?.g2;const keys=name==='return-coin'?['g2','value']:name==='slot'?['g2','index']:['g2','id','index','value','place'];return keys.map(k=>el.dataset?.[k]??'').join('|');}
    function publishDraft(){callbacks.onDraft?.({questionID:q.id,state:copy(state),lastRejected});}
    function redraw(message){
      const focused=doc.activeElement, key=work.contains(focused)?keyFor(focused):null;
      work.innerHTML=renderBody(q,state);
      const unchanged=lastRejected!==null&&answerKey(d,state)===lastRejected;
      check.disabled=unchanged||!isComplete(q,state);
      const feedback=message||(unchanged?'Change your answer, then check again.':completionText(q,state));
      if(status.textContent!==feedback)status.textContent=feedback;
      if(key){
        let button=Array.from(work.querySelectorAll('button')).find(el=>keyFor(el)===key);
        if(!button&&focused.dataset.g2==='return-coin'){
          button=work.querySelector('[data-g2="coin"][data-value="'+focused.dataset.value+'"]');
        }
        if(button&&!button.disabled)button.focus({preventScroll:true});
      }
    }
    function dispatch(a){
      if(disposed||done||paused())return;
      const before=lastRejected===null?null:answerKey(d,state);
      state=reduce(q,state,a);
      if(before!==null&&answerKey(d,state)!==before)lastRejected=null;
      publishDraft();
      redraw();
    }
    function finish(){
      if(disposed||done||paused()||check.disabled||!isComplete(q,state))return;
      const correct=evaluate(q,state);
      const id=correct?q.answer:q.options.find(o=>o.id!==q.answer)?.id;
      if(id===undefined)return;
      const checkHadFocus=doc.activeElement===check;
      done=true;
      const response=callbacks.onAnswer?.(id);
      if(disposed)return;
      if(!correct&&response==='retry'){
        lastRejected=answerKey(d,state);
        done=false;
        publishDraft();
        redraw();
        if(checkHadFocus)work.querySelector('button')?.focus({preventScroll:true});
        return;
      }
      board.classList.add('activity-complete');
      board.querySelectorAll('button').forEach(b=>b.disabled=true);
    }
    function eventAction(b){const name=b.dataset.g2,a={type:name};if(b.dataset.id!==undefined)a.id=b.dataset.id;for(const k of ['index','value','place'])if(b.dataset[k]!==undefined)a[k]=Number(b.dataset[k]);return a;}
    function click(e){
      if(disposed||done||paused()||(now()<suppressUntil&&e.detail!==0))return;
      const b=e.target.closest?.('[data-g2]');
      if(!b){
        const bin=e.target.closest?.('.g2-sort-bin');
        if(bin&&board.contains(bin)&&state.activeItem)dispatch({type:'bin',id:bin.dataset.id});
        return;
      }
      if(!board.contains(b)||b.disabled)return;
      e.preventDefault();
      if(b.dataset.g2==='check')finish();else dispatch(eventAction(b));
    }
    function clearDrag(){board.classList.remove('g2-dragging');board.querySelectorAll('.g2-drop-over').forEach(x=>x.classList.remove('g2-drop-over'));doc.querySelector('.g2-drag-ghost[data-owner="'+q.id+'"]')?.remove();}
    function targetAt(e){let el=doc.elementFromPoint?.(e.clientX,e.clientY);return el?.closest?.('[data-drop]');}
    function down(e){
      if(disposed||done||paused()||e.isPrimary===false||e.button!==undefined&&e.button!==0||drag)return;
      suppressUntil=0;
      const b=e.target.closest?.('[data-drag]');
      if(!b||!board.contains(b)||b.disabled)return;
      const action=b.dataset.drag==='placed-tile'?{type:'tile',id:b.dataset.id}:eventAction(b);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,action,text:b.textContent,moved:false};
    }
    function move(e){
      if(!drag||e.pointerId!==drag.id)return;
      if(paused()){cancel();return;}
      if(!drag.moved){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
        drag.moved=true;
        // Keep a simple tap targeted at the child's button. Capture only once the drag begins.
        try{board.setPointerCapture(e.pointerId);}catch(_){}
      }
      e.preventDefault();
      board.classList.add('g2-dragging');
      let ghost=doc.querySelector('.g2-drag-ghost[data-owner="'+q.id+'"]');
      if(!ghost){
        ghost=doc.createElement('div');ghost.className='g2-drag-ghost';
        ghost.dataset.owner=q.id;ghost.textContent=drag.text;doc.body.append(ghost);
      }
      ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
      board.querySelectorAll('.g2-drop-over').forEach(x=>x.classList.remove('g2-drop-over'));
      const end=targetAt(e);
      if(end&&board.contains(end))end.classList.add('g2-drop-over');
    }
    function up(e){
      if(!drag||e.pointerId!==drag.id)return;
      const held=drag;
      drag=null;
      if(!held.moved)return;
      try{board.releasePointerCapture(e.pointerId);}catch(_){}
      clearDrag();suppressUntil=now()+450;
      if(disposed||done||paused())return;
      const end=targetAt(e);
      if(end&&board.contains(end)){
        const a=held.action,t=end.dataset.drop;
        if(a.type==='tile'&&t==='slot'){dispatch({...a,index:Number(end.dataset.index)});return;}
        if(a.type==='item'&&t==='bin'){dispatch({type:'bin',id:end.dataset.id,item:a.id});return;}
        if(a.type==='digit'&&t==='place'){dispatch({...a,place:Number(end.dataset.place)});return;}
        if(a.type==='piece'&&t==='bridge'||a.type==='coin'&&t==='purse'){dispatch(a);return;}
      }
      redraw('Drop inside a space, or tap a piece.');
    }
    function cancel(e){
      if(!drag||e?.pointerId!==undefined&&e.pointerId!==drag.id)return;
      const held=drag;
      drag=null;
      if(held.moved){try{board.releasePointerCapture(held.id);}catch(_){}}
      suppressUntil=now()+450;clearDrag();
    }
    function captureLost(e){if(e.target===board)cancel(e);}
    function hidden(){if(doc.hidden)cancel();}
    board.addEventListener('click',click);board.addEventListener('pointerdown',down);board.addEventListener('lostpointercapture',captureLost);win.addEventListener('pointermove',move,{passive:false});win.addEventListener('pointerup',up);win.addEventListener('pointercancel',cancel);win.addEventListener('blur',cancel);doc.addEventListener('visibilitychange',hidden);
    const observer=typeof win.MutationObserver==='function'?new win.MutationObserver(()=>{if(paused())cancel();}):null;observer?.observe(doc.documentElement,{attributes:true,attributeFilter:['class']});
    redraw();return ()=>{if(disposed)return;cancel();disposed=true;observer?.disconnect();board.removeEventListener('click',click);board.removeEventListener('pointerdown',down);board.removeEventListener('lostpointercapture',captureLost);win.removeEventListener('pointermove',move);win.removeEventListener('pointerup',up);win.removeEventListener('pointercancel',cancel);win.removeEventListener('blur',cancel);doc.removeEventListener('visibilitychange',hidden);clearDrag();};
  }
  const api=Object.freeze({version:VERSION,descriptor,render,mount,mountFit,renderModel,demo,createState,reduce,evaluate,isComplete,solutionActions,regroupSteps,clockSVG});
  root.STAR_CUP_ACTIVITIES=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
