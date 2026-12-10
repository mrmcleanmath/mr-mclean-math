/* Adventure pacing only. Survival retains its own decks, spawning and stomp rules. */
(()=>{'use strict';
 let party=false,prelude=false,lastStomper=-1,said=new Set();
 const chats=AdventureDialogue.scenes;
 chats.partyPrelude={tag:'WAVE 5 · ONE MORE THING',lines:[
  ['Jasper','cheeky','Those Block Busters? Piece of cake.'],
  ['Jessie','mischievous','Was that before or after “CALL ME ALL THE TIME!”?'],
  ['Jasper','delighted',"That was before. I've got them figured out now."]
 ]};
 const reactions=[
  [['Jasper','cheeky',"Is that all you've got?"]],
  [['Jasper','cheeky','You brought a friend. Good. He looked lonely.']],
  [['Jasper','surprised','Three? ...Still got this.']],
  [['Jasper','alarmed','Jessie?']],
  [['Jessie','mischievous','Piece of cake, Captain?'],['Jasper','embarrassed',"...That's a lot of cake."]]
 ];
 reactions.forEach((lines,i)=>chats['partyDrop'+i]={tag:'BLOCK PARTY · ARRIVAL '+(i+1),lines});
 const title=document.createElement('div');title.id='blockPartyTitle';title.hidden=true;
 title.innerHTML='<small>FIVE TIMES THE TROUBLE</small><strong>BLOCK PARTY</strong>';document.body.append(title);
 const start=startWave;startWave=function(w){party=false;prelude=false;lastStomper=-1;said.clear();title.hidden=true;start(w);};
 function stage(){
  const groups=chapterWave(combat.wave)?.groups||[];let end=0;
  for(let i=0;i<groups.length;i++){end+=groups[i];if(combat.killed<end)return i;}
  return Math.max(0,groups.length-1);
 }
 function activeCap(){const cfg=chapterWave(combat.wave);return survivalActive?cfg.cap:cfg.stageCaps?.[stage()]??cfg.cap;}
 window.AdventurePacing={activeCap,canSpawn(){
  if(survivalActive)return true;
  // The solo story encounter is gated by AdventureDialogue.blockSpawn. Later
  // mixed encounters retain just one Block Buster at a time; shooters replenish.
  const next=chapterWave(combat.wave)?.deck[combat.spawned];
  return !(combat.wave===4&&next?.[0]==='buster'&&combat.enemies.some(e=>e.type==='buster'));
 },snapshot:()=>({stage:stage(),activeCap:activeCap()})};
 const hit=resolveShot;
 resolveShot=function(...args){const killed=combat.killed;const result=hit(...args);
  if(!survivalActive&&combat.wave<5&&combat.killed>killed)combat.spawnTimer=Math.min(combat.spawnTimer,({light:1.6,moderate:.8,aggressive:.25})[adventureIntensity]);
  return result;
 };
 // Bring each reinforcement group in together, with the original short footfall
 // stagger, instead of waiting the full spawn gap between individual enemies.
 let burstIndex=null;
 const reinforce=queueReinforcement;
 queueReinforcement=function(e){
  reinforce(e);
  if(burstIndex===null)return;
  const delay=burstIndex++*.12;
  e.start+=delay;e.finish+=delay;
  reinforcements.events[reinforcements.events.length-1].time+=delay;
  updateArrivalPoses([e],reinforcements.time);
 };
 const spawn=addEnemy;
 addEnemy=function(){
  if(survivalActive||combat.wave===5||arrivals.batching)return spawn();
  let added=false;burstIndex=0;
  try{while(spawn())added=true;}finally{burstIndex=null;}
  return added;
 };
 const initial=initialArrivals;
 initialArrivals=function(){
  if(!survivalActive&&combat.wave===5){
   if(!prelude){
    if(AdventureDialogue.pending()||heldJessie)return;
    px=pz=camFocusX=camFocusZ=0;resetReadyFeet();
    if(AdventureDialogue.openScripted('partyPrelude'))prelude=true;
    return;
   }
   if(AdventureDialogue.pending())return;
  }
  initial();
 };
 const yaw0=.35,spacing=Math.PI*2/5;
 window.BlockParty={spawnPosition(){if(survivalActive||combat.wave!==5)return null;const a=yaw0-combat.spawned*spacing;return {x:Math.sin(a)*6.5,z:Math.cos(a)*6.5};},snapshot:()=>({active:party,prelude,time:arrivals.time,said:[...said],title:!title.hidden})};
 const begin=startArrivals;
 startArrivals=function(actors){
  begin(actors);
  if(survivalActive||combat.wave!==5||!actors.every(e=>e.kind==='block-party'))return;
  party=true;arrivals.lead=null;ES.events=[];cancelWaveAnnouncement();
  actors.forEach((e,i)=>{
   e.start=1.5+i*4.4;e.finish=e.start+4;e.cinematicLead=true;e.watchIntro=false;
   e.entryYaw=Math.atan2(-e.end[0],-e.end[1]);e.entryStepScale=1;
   e.entryOrigin=[e.end[0]-Math.sin(e.entryYaw)*.88,e.end[1]-Math.cos(e.entryYaw)*.88];
   for(const [t,p]of [[.52,1.5],[1.59,.8],[2.17,1]])ES.events.push({time:e.start+t,power:p,type:'buster',x:e.end[0],z:e.end[1]});
  });
  arrivals.duration=25.2;updateArrivalPoses();
 };
 const tick=tickArrivals;
 tickArrivals=function(dt){
  tick(dt);
  if(!party)return;
  if(!arrivals.active||combat.state!=='playing'){party=false;title.hidden=true;return;}
  if(!combat.paused){
   for(let i=0;i<5;i++)if(arrivals.time>=1.5+i*4.4+2.55&&!said.has(i)){
    if(AdventureDialogue.openScripted('partyDrop'+i))said.add(i);break;
   }
  }
  title.hidden=arrivals.time<21.8||arrivals.time>24.6;
 };
 const finish=finishArrivals;
 finishArrivals=function(){const was=party,actors=arrivals.actors.slice();finish();if(was){actors.forEach((e,i)=>e.shootCooldown=2.2+i*.35);party=false;title.hidden=true;}};
 const cancel=cancelArrivals;
 cancelArrivals=function(){party=false;title.hidden=true;cancel();};
 const face=faceOpeningArrivals;
 function focusYaw(){const t=arrivals.time;let i=Math.min(4,Math.max(0,Math.floor((t-.8)/4.4)));const u=esEase((t-(.8+i*4.4))/.7);return yaw0-(Math.max(0,i-1)+(i?u:0))*spacing;}
 faceOpeningArrivals=function(dt){return party?face(dt,focusYaw()):face(dt);};
 const view=arrivalView;
 arrivalView=function(){
  if(!party||!arrivals.active)return view();
  const a=focusYaw(),s=Math.sin(a),c=Math.cos(a),wide=esEase((arrivals.time-21.4)/1.4);
  const eye=esMix([-s*3.1,1.6,-c*3.1],[-s*14,12,-c*14],wide);
  const aim=esMix([s*3.8,1.1,c*3.8],[0,.2,0],wide),leave=esEase((arrivals.time-24.4)/.8);
  const base=chapter1BattlePose(camFocusX,camFocusZ,camYaw,camZoom,cvs.width/cvs.height,phoneMode(),1);
  const finalEye=esMix(eye,base.eye,leave),finalAim=esMix(aim,base.aim,leave);
  const pv=mul(perspective(.82+(Math.PI/4.5-.82)*leave,cvs.width/cvs.height,.08,110),lookAt(finalEye,finalAim));
  // Keep the drop and Jasper clear of the left-hand dialogue on landscape phones.
  const shift=phoneMode()?.46*(1-wide)*(1-leave):0;
  for(let i=0;i<16;i+=4)pv[i]+=shift*pv[i+3];
  return {eye:finalEye,aim:finalAim,pv};
 };
 // Fair rotation among eligible stompers, using the existing shared shockwave gate.
 const stomp=shockStartStomp;
 shockStartStomp=function(e){
  if(survivalActive||e.kind!=='block-party')return stomp(e);
  const eligible=combat.enemies.filter(b=>b.kind==='block-party'&&!enemyIsStunned(b)&&b.shootCooldown<=0&&Math.hypot(b.x-px,b.z-pz)<7.2).sort((a,b)=>a.id-b.id);
  const next=eligible.find(b=>b.id>lastStomper)||eligible[0];if(next!==e)return false;
  const result=stomp(e);if(result)lastStomper=e.id;return result;
 };
})();
