/* Jasper + Jessie: shared Adventure conversations. Uses the established side notification
   pause, typing, dismissal and keyboard/controller controls. */
(()=>{'use strict';
 const chats={
  jasperWave1:{tag:'WAVE 1 COMPLETE',lines:[
   ['Jessie','welcome',"Nice job, Jasper! You're really putting those dodgeball skills to good use!"],
   ['Jasper','delighted','This is TOO much fun!',{mood:'curious',text:'Wait... you know I love dodgeball?'}],
   ['Jessie','enthusiastic',"Of course, silly! I'm your Mission Support Guide! It's my job to know all things Jasper!"],
   ['Jasper','surprised','No way!'],
   ['Jessie','mischievous',"Yes way! For example, I know your mom's nickname for you is —"],
   ['Jasper','embarrassed','OKAY! OKAY! I GET IT!']
  ]},
  jasperWave3:{tag:'WAVE 3 COMPLETE',lines:[
   ['Jessie','thinking',"So, Jasper, I read that you've always dreamed of becoming a Calculator. How does it feel now that you actually are one?"],
   ['Jasper','delighted',"UNREAL!! But I've gotta say...",{mood:'relieved',text:'these Problems are really starting to push my buttons.'}],
   ['Jessie','deadpan','...'],
   ['Jasper','cheeky','You know... a little CALCULATOR humor?'],
   ['Jessie','awkward','Ohhh... Ha! Ha ha!']
  ]},
  jasperBuster:{tag:'TACTICAL ALERT',lines:[
   ['Jessie','explaining','Jasper! When Block Buster stomps, a shockwave spreads across the ground. JUMP over the expanding ring before it reaches you!'],
   ['Jasper','cheeky',"Umm, Jessie... you know, you don't have to call and explain EVERYTHING. I can handle myself. I'm a Calculator, after all!"],
   ['Jessie','mischievous','Oh, okay, Mr. “CALCULATOR.” Suit yourself!']
  ]},
  jasperMinis:{tag:'A LITTLE HELP, PLEASE!',lines:[
   ['Jasper','alarmed',"JESSIE! Why didn't you warn me that thing explodes into creepy little versions of itself?!"],
   ['Jessie','mischievous',"But you're a CALCULATOR, right? You don't need me calling to explain everything!"],
   ['Jasper','embarrassed','I WAS WRONG! CALL ME ALL THE TIME! THAT WAS TERRIFYING!'],
   ['Jessie','proud','Aye aye, Captain!']
  ]}
 };
 // Personal name only; the two ability helmet calls retain their behavior.
 for(const lines of Object.values(COMMAND_LINES))for(let i=0;i<lines.length;i++)lines[i]=lines[i].replaceAll('Captain Calculation','Jasper');
 for(const c of Object.values(COMMAND_COPY))c.text=c.text.replaceAll('Captain Calculation','Jasper');
 const jasperMoods=['delighted','surprised','embarrassed','cheeky','alarmed','relieved'],jessieMoods=['welcome','thinking','determined','concerned','proud','explaining'],comedyMoods=['mischievous','deadpan','awkward'];
 for(const file of ['dialogue-jasper-matched.png','dialogue-jessie-cutouts.png','dialogue-comedy-cutouts.png','dialogue-extra-cutouts.png','dialogue-curious-matched.png']){const i=new Image();i.src=file;}
 let chaseSeen=false,introDefeated=false,completed=[],seen=new Set(),waiting=[],active=null,lastTick=performance.now();
 const originalClose=closeHeldJessie;
 function pending(){return !survivalActive&&(!!active||waiting.length>0);}
 function queue(id){if(survivalActive||!chats[id]||seen.has(id)||!['playing','between'].includes(combat.state))return false;seen.add(id);waiting.push(id);return true;}
 function typing(on){window.GameSfx?.typing(on);}
 // Next changes expression and starts fresh text. Keep the approved portraits and timing.
 function beat(){const row=chats[active.id].lines[active.index];return active.beat&&row[3]?[row[0],row[3].mood,row[3].text]:[row[0],row[1],row[2]];}
 function fullParagraph(){const row=chats[active.id].lines[active.index];return row[2]+(row[3]?' '+row[3].text:'');}
 function more(){return !active.beat&&!!chats[active.id].lines[active.index][3]||active.index<chats[active.id].lines.length-1;}
 function paint(){
  if(!active)return;
  const {panel,id,index}=active,chat=chats[id],[speaker,mood,text]=beat();
  const j=speaker==='Jasper',extra=!j&&comedyMoods.includes(mood),n=(j?jasperMoods:extra?comedyMoods:jessieMoods).indexOf(mood),art=panel.querySelector('.adventure-face');
  art.style.backgroundImage='url("'+(j?'dialogue-jasper-matched.png':extra?'dialogue-comedy-cutouts.png':'dialogue-jessie-cutouts.png')+'")';
  art.style.backgroundSize=extra?'300% 100%':'300% 200%';art.style.backgroundPosition=(n%3*50)+'% '+(extra?0:Math.floor(n/3)*100)+'%';
  if(mood==='curious'||mood==='enthusiastic'){art.style.backgroundImage='url("'+(mood==='curious'?'dialogue-curious-matched.png':'dialogue-extra-cutouts.png')+'")';art.style.backgroundSize='200% 100%';art.style.backgroundPosition=(mood==='curious'?'0%':'100%')+' 0%';}
  art.setAttribute('aria-label',speaker+', '+mood);panel.dataset.speaker=speaker.toLowerCase();panel.dataset.mood=mood;panel.querySelector('.commandPortrait').dataset.speaker=speaker.toUpperCase();
  panel.querySelector('.busterJessieTitle').textContent=speaker.toUpperCase();panel.querySelector('.busterJessieTag').textContent=chat.tag+' · '+(index+1)+' / '+chat.lines.length;
  panel.setAttribute('aria-label',speaker+': '+text);const words=panel.querySelector('.busterJessieText');words.style.minHeight='0px';words.textContent=fullParagraph();words.style.minHeight=words.getBoundingClientRect().height+'px';words.textContent=text.slice(0,Math.floor(active.typed));
  panel.querySelector('.dialogue-back').disabled=!active.index&&!active.beat;
  panel.querySelector('.dialogue-next').disabled=active.typed>=text.length&&!more();panel.querySelector('.dialogue-skip').textContent=more()?'SKIP CHAT':'CLOSE';
  panel.querySelector('.dialogue-next').textContent=active.typed<text.length?'SHOW LINE ▸':'NEXT →';
 }
 function previous(){
  if(!active||!window.JessieInputGuard.ready()||(!active.index&&!active.beat))return;
  if(active.beat)active.beat=0;else{active.index--;active.beat=chats[active.id].lines[active.index][3]?1:0;}
  active.typed=beat()[2].length;active.lastAdvance=performance.now();typing(false);window.JessieInputGuard.arm(300);paint();
  if(active.panel.querySelector('.dialogue-back').disabled)active.panel.querySelector('.dialogue-next').focus({preventScroll:true});
 }
 function activateFocused(){if(!active)return;const b=document.activeElement;if(b===active.panel.querySelector('.dialogue-skip'))closeChat();else if(b===active.panel.querySelector('.dialogue-back'))previous();else advance();}
 function closeChat(){
  if(!active||!window.JessieInputGuard.ready())return;
  const old=active;active=null;typing(false);completed.push(old.id);
  if(old.kind==='buster'){
   old.panel.innerHTML=old.restore;old.panel.classList.remove('adventure-conversation');delete old.panel.dataset.speaker;delete old.panel.dataset.mood;
   finishWarning();
  }else originalClose();
  if(!heldJessie&&old.focus?.isConnected)old.focus.focus({preventScroll:true});
 }
 function advance(){
  if(!active||!window.JessieInputGuard.ready())return;const now=performance.now();if(now-active.lastAdvance<300)return;active.lastAdvance=now;
  const text=beat()[2];
  if(active.typed<text.length){active.typed=text.length;typing(false);paint();return;}
  if(more()){if(!active.beat&&chats[active.id].lines[active.index][3]){active.beat=1;active.typed=0;}else{active.index++;active.beat=0;active.typed=0;}window.JessieInputGuard.arm(300);window.GameSfx?.play('speech');paint();}
 }
 // Existing held-message keyboard/controller routes already call this function.
 closeHeldJessie=function(){if(active){activateFocused();}else originalClose();};
 function decorate(id,panel,kind,focus){
  const restore=kind==='buster'?panel.innerHTML:null;
  panel.classList.add('adventure-conversation');panel.setAttribute('aria-modal','true');
  panel.querySelector('.commandHeader').innerHTML='<span class="commandSignal">JASPER ↔ JESSIE</span><span>MISSION SUPPORT</span>';
  panel.querySelector('.commandPortrait').innerHTML='<div class="adventure-face" role="img"></div>';
  const prior=panel.querySelector('button'),next=document.createElement('button');next.type='button';next.className='dialogue-next';if(kind==='buster')next.id='busterJessieDismiss';prior.replaceWith(next);next.onclick=advance;
  const nav=document.createElement('nav');nav.className='dialogue-actions';next.before(nav);const back=document.createElement('button');back.type='button';back.className='dialogue-back';back.textContent='← BACK';back.onclick=previous;nav.append(back,next);
  const skip=document.createElement('button');skip.className='dialogue-skip';skip.type='button';skip.textContent='SKIP CHAT';skip.onclick=closeChat;nav.append(skip);
  directionHeld=true;active={id,index:0,beat:0,typed:0,panel,kind,restore,focus,lastAdvance:-Infinity};paint();next.focus({preventScroll:true});requestAnimationFrame(()=>{if(active?.panel===panel)next.focus({preventScroll:true});});return true;
 }
 function open(id){
  const focus=document.activeElement;showHeldJessie(chats[id].tag,chats[id].lines[0][2]);if(!heldJessie)return false;
  return decorate(id,heldJessie.panel,'held',focus);
 }
 function controls(direction){if(!active)return;const buttons=[...active.panel.querySelectorAll('button:not(:disabled)')],i=buttons.indexOf(document.activeElement);buttons[Math.max(0,Math.min(buttons.length-1,i<0?buttons.indexOf(active.panel.querySelector('.dialogue-next')):i+direction))].focus({preventScroll:true});}
 window.addEventListener('keydown',e=>{if(!active)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Tab'].includes(e.key))controls(e.shiftKey||['ArrowLeft','ArrowUp'].includes(e.key)?-1:1);else if(e.key==='Escape')closeChat();else if(e.key==='Enter'||e.key===' '){activateFocused();}},true);
 let directionHeld=false;
 function tick(now){
  const dt=Math.min(.05,Math.max(0,(now-lastTick)/1000));lastTick=now;
  if(active){
   if(active.kind==='buster'?!busterBrief.active:heldJessie?.panel!==active.panel){active=null;typing(false);}
   else {
    const suspended=document.hidden||document.body.classList.contains('phone-portrait')||window.releaseOptionsOpen,text=beat()[2];
    if(!suspended){active.typed=Math.min(text.length,active.typed+dt*55);if(active.panel.dataset.mood!==beat()[1])paint();const words=active.panel.querySelector('.busterJessieText'),visible=text.slice(0,Math.floor(active.typed));if(words.textContent!==visible)words.textContent=visible;active.panel.querySelector('.dialogue-next').disabled=active.typed>=text.length&&!more();active.panel.querySelector('.dialogue-next').textContent=active.typed<text.length?'SHOW LINE ▸':'NEXT →';}
    typing(!suspended&&active.typed<text.length);
    const pad=Array.from(window.readGamepads()||[]).find(p=>p&&([12,13,14,15].some(i=>padButton(p,i))||Math.abs(p.axes?.[0]||0)>.55||Math.abs(p.axes?.[1]||0)>.55));const direction=pad?(padButton(pad,14)||padButton(pad,12)||(pad.axes?.[0]||0)<-.55||(pad.axes?.[1]||0)<-.55?-1:1):0;if(direction&&!directionHeld&&!suspended)controls(direction);directionHeld=!!direction;
   }
  }else if(waiting.length&&!document.hidden&&!document.body.classList.contains('phone-portrait')&&!window.releaseOptionsOpen&&!waveAnnouncement.active&&!shock.minis.length&&!pendingJessie.length&&!commandCalls.queue.length&&jessieCanSpeak()){
   if(open(waiting[0]))waiting.shift();
  }
  requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
 const announceWave=beginWaveAnnouncement;beginWaveAnnouncement=function(w,cleared=false,chapter=false){announceWave(w,cleared,chapter);if(!survivalActive&&cleared&&!chapter){if(w===1)queue('jasperWave1');if(w===3)queue('jasperWave3');}};
 const finishWarning=finishBusterBrief;
 finishBusterBrief=function(){if(active?.kind==='buster'){activateFocused();return;}finishWarning();};
 const beginWarning=beginBusterBrief;beginBusterBrief=function(...args){const focus=document.activeElement;beginWarning(...args);if(!survivalActive&&!seen.has('jasperBuster')){seen.add('jasperBuster');decorate('jasperBuster',busterBrief.panel,'buster',focus);}};
 const spawnMinis=shockSpawnMinis;shockSpawnMinis=function(e){if(!survivalActive&&e.introBuster)introDefeated=true;return spawnMinis(e);};
 const updateMinis=shockUpdate;shockUpdate=function(dt){if(!survivalActive&&!combat.paused&&combat.state==='playing'&&dt>0&&shock.minis.some(m=>m.mode==='chase'||m.mode==='fuse'))chaseSeen=true;updateMinis(dt);if(!survivalActive&&(chaseSeen||introDefeated)&&combat.state==='playing'&&!shock.minis.length)queue('jasperMinis');};
 const reset=resetCommandCalls;resetCommandCalls=function(){if(active){if(active.kind==='buster'){active.panel.innerHTML=active.restore;active.panel.classList.remove('adventure-conversation');active.panel.hidden=true;}else{active.panel.remove();if(heldJessie?.panel===active.panel){combat.paused=heldJessie.paused;heldJessie=null;}}active=null;typing(false);document.body.classList.remove('jessie-held');}chaseSeen=false;introDefeated=false;completed=[];seen.clear();waiting=[];directionHeld=false;reset();};
 window.AdventureDialogue={queue,openScripted(id){if(survivalActive||active||heldJessie||!chats[id]||seen.has(id))return false;window.__scriptedArrivalChat=true;let ok;try{ok=open(id);}finally{window.__scriptedArrivalChat=false;}if(!ok)return false;seen.add(id);return true;},pending,blockSpawn:()=>!survivalActive&&combat.wave===4&&combat.spawned>0&&!completed.includes('jasperMinis'),snapshot:()=>({active:active?.id||null,kind:active?.kind||null,line:active?.index??0,beat:active?.beat??0,text:active?beat()[2]:'',introDefeated,typed:active?.typed||0,queue:waiting.slice(),chaseSeen,completed:completed.slice(),speaker:active?.panel.dataset.speaker||null,expression:active?.panel.querySelector('.adventure-face').getAttribute('aria-label')||null,paused:combat.paused}),scenes:chats};
})();

