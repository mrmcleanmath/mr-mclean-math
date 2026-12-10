/* Chapter 1 Survival: shared rules and versioned, device-local records. */
(()=>{'use strict';
 const KEY='cc-survival-v1',UNLOCK='cc-chapter1-complete-v1';
 const enemies=[{id:'light',name:'Pow',hp:1,n:20,description:'Agile single-shot cannon.'},{id:'medium',name:'Bang Bang',hp:2,n:30,description:'Armored double-shot cannon.'},{id:'heavy',name:'KABOOM',hp:3,n:40,description:'Heavy three-shot cannon.'},{id:'buster',name:'Block Buster',hp:2,n:30,description:'Stomps, shockwaves and explosive cubes.'}];
 let memory={},storageOK=true;
 function read(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch{storageOK=false;return memory[key]??fallback;}}
 function write(key,value){memory[key]=value;try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{storageOK=false;return false;}}
 function normalize(s={}){return {mode:s.mode==='custom'?'custom':'classic',level:s.level==='core'?'core':'foundation',operation:['multiply','divide','mixed'].includes(s.operation)?s.operation:'multiply',enemies:enemies.map(e=>e.id).filter(id=>!Array.isArray(s.enemies)||s.enemies.includes(id)),health:[1,2,3].includes(Number(s.health))?Number(s.health):'normal'};}
 function config(s){s=normalize(s);if(s.mode==='classic'){s.enemies=enemies.map(e=>e.id);s.health='normal';}return s;}
 function wave(number,settings){const s=config(settings),w=Math.max(1,Math.floor(number)),milestone=w%5===0;
  let pool=s.enemies;if(!pool.length)throw Error('Select at least one enemy.');
  if(s.mode==='classic')pool=w<3?['light']:w<4?['light','medium']:w<5?['light','medium','heavy']:pool;
  const count=Math.min(32,4+Math.floor((w-1)*.9)+(milestone?2:0)),cap=Math.min(4,2+Math.floor((w-1)/3));
  const deck=[];
  for(let i=0;i<count;i++){
   // Fixed encounter composition: the same challenge for each Classic player.
   let id=pool[(i+w-1)%pool.length];
   if(milestone&&pool.includes('buster')&&i===0)id='buster';
   if(s.mode==='classic'&&w>=8&&i%4===3)id=w>=12?'heavy':'medium';
   const e=enemies.find(e=>e.id===id);deck.push([id==='buster'?'buster':'basic',e.n,id]);
  }
  return {title:milestone?'MILESTONE WAVE':'SURVIVAL',hint:'SURVIVE · SOLVE · REPEAT',cap,gap:Math.max(1.9,2.85-(w-1)*.045),deck};
 }
 function recordKey(s){return s.mode+':'+s.level+(s.operation==='multiply'?'':':'+s.operation);}
 function best(s){s=config(s);const v=read(KEY,{});return v[recordKey(s)]||{wave:0,score:0};}
 function record(s,wave,score){s=config(s);const previous=best(s),all=read(KEY,{}),next={...previous};
  const newWave=wave>previous.wave,newScore=score>previous.score;
  if(newWave){next.wave=wave;next.waveSettings=s;}if(newScore){next.score=score;next.scoreSettings=s;}
  next.lastPlayed=new Date().toISOString();all[recordKey(s)]=next;const saved=write(KEY,all);
  return {previous,current:next,newBest:newWave||newScore,newWave,newScore,saved};
 }
 window.Survival={enemies,config,wave,best,record,unlocked:()=>!!read(UNLOCK,false),unlock:()=>write(UNLOCK,true),get storageOK(){return storageOK;},settingsText:s=>{s=config(s);return s.enemies.map(id=>enemies.find(e=>e.id===id).name).join(', ')+' · '+(s.health==='normal'?'Original HP':s.health+' HP');}};
})();
