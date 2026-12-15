/* The supplied opening continues through six worlds to a complete homecoming. */
(function(root){
  'use strict';
  const worlds=['echo','cloud','cave','shore','peak','fortress'];
  const names=['Echo Woods','Cloudtop','Crystal Caves','Sunset Shores','Starlight Peaks','Grumble’s Fortress'];
  const beats={
    echo:['A golden trail leads into the woods.','Lumi and Thunk cross together.','The forest Race Star is close!'],
    cloud:['Up, up, to the cloud paths!','One small step. Then another.','A Race Star shines above the clouds.'],
    cave:['Follow the crystal light.','Together, they find the way.','The next Race Star lights the cave.'],
    shore:['The sunset shore is waiting.','Thunk steadies the way for Lumi.','A Race Star glows beside the sea.'],
    peak:['A little higher, together.','A helping hand makes the climb easier.','The fifth Race Star is within reach.'],
    fortress:['Five Race Stars light the final path.','The fortress doors swing open.','Grumble sees how far they have come.']
  };
  const scenes={};
  function add(id,title,captions,duration){scenes[id]={id,title,src:'storyplay/'+id+'.mp4',poster:'storyplay/'+id+'.jpg',captions,duration};}
  add('opening','The Star Cup',[{at:0,text:'Welcome to the Kingdom Games.'},{at:7,text:'Grumble has taken the Star Cup.'},{at:20,text:'Lumi and Thunk need your help.'},{at:29,text:'Five Race Stars will open the way.'},{at:37,text:'Let’s bring the games back!'}],42.47);
  worlds.forEach((world,i)=>{
    [2,4,6].forEach((after,j)=>add(world+'-'+after,names[i],[{at:0,text:beats[world][j]}],3.6));
    add(world+'-reward','Look what you did!',[{at:0,text:i<5?'Together, you reached another Race Star!':'The Great Star is ready. Let’s bring the Cup home!'}],3.5);
    if(i<5)add(world+'-travel','The journey continues',[{at:0,text:'Onward to '+names[i+1]+'.'}],3.2);
  });
  add('fortress-gate','Five stars. One final challenge.',[{at:0,text:'Five Race Stars light the locks.'},{at:2,text:'Let’s take the final steps together.'}],4);
  add('ending','The games are back!',[{at:0,text:'Grumble returns the whole Star Cup.'},{at:3.8,text:'Everyone is welcome at the Kingdom Games.'},{at:7.6,text:'Lumi learned. You helped. Together, you did it!'}],11.4);
  // Full user-supplied chapter films replace the short reward illustrations.
  // The comic race boards belong to Grumble's story, never to the child's score.
  const supplied=[
    ['echo-reward','echo-finish','Echo Woods · A fair finish','First Race Star earned. Next: Cloudtop.',17.166667],
    ['cloud-reward','cloud-finish','Cloudtop · Flying rules','Second Race Star earned. Next: Crystal Caves.',22.25],
    ['cave-reward','cave-finish','Crystal Caves · A very big trophy','Third Race Star earned. Next: Sunset Shores.',16.166667],
    ['shore-reward','shore-finish','Sunset Shores · That’s not a rule','Fourth Race Star earned. Next: Starlight Peaks.',18.166667],
    ['peak-reward','peak-finish','Starlight Peaks · Grumble’s crown','Five Race Stars earned. The fortress awaits.',21.208333],
    ['ending','restoration','The Great Star shines again','You learned. Together, you brought the games back.',26.25],
    ['epilogue','rematch','One more thing…','Grumble has another rule. Thunk has the last word.',17.166667]
  ];
  supplied.forEach(([id,file,title,caption,duration])=>{
    scenes[id]={id,title,src:'story-films/'+file+'.mp4',poster:'story-films/'+file+'.jpg',
      captions:[{at:0,text:caption}],duration,supplied:true,embeddedAudio:true};
  });
  root.STAR_CUP_STORYPLAY=Object.freeze({version:'story-puzzles-5.2.0',scene:id=>scenes[id]||null,ids:Object.keys(scenes)});
})(typeof window==='undefined'?globalThis:window);
