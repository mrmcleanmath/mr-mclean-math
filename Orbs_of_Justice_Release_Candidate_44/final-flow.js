// Acknowledged Jessie notices and clearer Super Orb feedback.
let heldJessie=null,heldPad=false;
const pendingJessie=[];
function jessieCanSpeak(){return !combat.paused&&!heldJessie&&!commandCalls.active&&!busterBrief.active&&!opening.active&&!arrivalBlocked()&&!arrivals.active&&!reinforcements.actors.length&&!chainFocus.active&&!chainCinematic.active&&!superCinematicActive()&&!fastBall.flights.length&&!combat.shots.length&&!commandDefeatEffectsActive()&&['playing','between'].includes(combat.state);}
function flushJessie(){if(pendingJessie.length&&jessieCanSpeak()){const next=pendingJessie.shift();showHeldJessie(next.title,next.text);}}
const resetCallsBeforeJessieQueue=resetCommandCalls;resetCommandCalls=function(){pendingJessie.length=0;return resetCallsBeforeJessieQueue();};
function showHeldJessie(title,text){
 if(heldJessie){heldJessie.queue.push({title,text});return;}
 if(!jessieCanSpeak()){pendingJessie.push({title,text});return;}
 installBusterBrief();const panel=busterBrief.panel.cloneNode(true);panel.id='heldJessie';panel.hidden=false;panel.setAttribute('aria-label','Jessie: '+title);panel.querySelector('.busterJessieTag').textContent='ABILITY UPDATE';panel.querySelector('.busterJessieTitle').textContent=title;panel.querySelector('.busterJessieText').textContent=text;const button=panel.querySelector('button');button.removeAttribute('id');button.textContent='OKAY · ENTER / ✕';button.onclick=closeHeldJessie;
 window.GameSfx?.play('incomingCall');window.GameSfx?.play('speech');heldJessie={panel,paused:combat.paused,queue:[]};combat.paused=true;keys.clear();stopMultiplierHold();joy.x=joy.y=0;gamepadState.x=gamepadState.y=0;document.body.appendChild(panel);document.body.classList.add('jessie-held');button.focus();
}
function closeHeldJessie(){if(!heldJessie)return;const old=heldJessie;old.panel.remove();heldJessie=null;combat.paused=old.paused;document.body.classList.remove('jessie-held');keys.clear();joy.x=joy.y=0;last=performance.now();if(old.queue.length){const next=old.queue.shift();showHeldJessie(next.title,next.text);if(heldJessie)heldJessie.queue=old.queue;else pendingJessie.push(...old.queue);}fastUI();}
function noticeFreeze(ts){if(!heldJessie&&!busterBrief.active)return false;last=ts;document.body.classList.add('jessie-held');const pads=window.readGamepads()||[];const down=Array.from(pads).some(p=>padButton(p,0)||padButton(p,7));if(down&&!heldPad){if(heldJessie)closeHeldJessie();else finishBusterBrief();}heldPad=down;requestAnimationFrame(frame);return true;}
const originalBusterFinish=finishBusterBrief;finishBusterBrief=function(){originalBusterFinish();document.body.classList.remove('jessie-held');last=performance.now();};
// The existing listener captured the original function, so bind this button afresh.
const originalBusterBegin=beginBusterBrief;beginBusterBrief=function(){originalBusterBegin();busterBrief.remaining=Infinity;busterBrief.panel.querySelector('button').onclick=finishBusterBrief;document.body.classList.add('jessie-held');};
openReadyRadio=function(){abilityPresentation.radioPending=false;abilityPresentation.radioTime=0;showHeldJessie('SUPER ORB READY','Your Super Orb is fully charged! Select it, choose an enemy, solve the problem, and send that problem flying!');};
const originalAbilityTick=tickAbilityPresentation;tickAbilityPresentation=function(dt){flushJessie();if(heldJessie)return;if(abilityPresentation.capacityPending&&!commandCalls.active&&!opening.active&&!busterBrief.active&&!heldJessie){abilityPresentation.capacityPending=false;showHeldJessie('SUPER ORB CAPACITY ×2','Your Super Orb capacity has expanded! You can now store two Super Throws. Keep solving problems to charge them.');return;}originalAbilityTick(dt);};
const originalQueueCall=queueCommandCall;queueCommandCall=function(id){if(id==='double'||id==='super')return originalQueueCall(id);if(COMMAND_COPY[id]&&!commandCalls.seen.has(id)){commandCalls.seen.add(id);showHeldJessie(COMMAND_COPY[id].title,COMMAND_COPY[id].text);}};
document.addEventListener('keydown',e=>{if(!heldJessie&&!busterBrief.active)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&['Enter',' ','Escape'].includes(e.key)){if(heldJessie)closeHeldJessie();else finishBusterBrief();}},true);
const closeCall=document.createElement('button');closeCall.id='commandClose';closeCall.textContent='CLOSE ✕';$('commandContinue').after(closeCall);closeCall.onclick=()=>{
 if(!commandCalls.active||commandCalls.leaving)return;
 if(commandCalls.active==='double'){tactical.doubleUnlocked=true;combat.chainLevel=Math.max(1,combat.chainLevel);}else if(commandCalls.active==='super'&&!superOrb.unlocked){superOrb.unlocked=true;superOrb.capacity=1;superOrb.progress=0;fastBall.stock=0;superOrbSyncCapacity();}
 if(abilityPresentation.reveal){const id=abilityPresentation.reveal.id;$(id==='double'?'chainWeapon':'fastWeapon').classList.remove('ability-opening');abilityPresentation.reveal=null;}
 updateCombatUI();fastUI();syncAbilityLocks();commandCalls.leaving=true;document.body.classList.add('command-departing');
};
let superCancelUntil=0;const originalArmFast=armFastBall;armFastBall=function(){const was=fastBall.armed,result=originalArmFast();if(result){superCancelUntil=was?performance.now()+1200:0;fastUI();if(was)setTimeout(()=>fastUI(),1250);}return result;};$('fastWeapon').onclick=armFastBall;
const originalFastUI=fastUI;fastUI=function(){originalFastUI();const b=$('fastWeapon');let label=b.querySelector('.orbSelectionLabel');if(!label){label=document.createElement('span');label.className='orbSelectionLabel';label.setAttribute('aria-live','polite');b.appendChild(label);}const selected=fastBall.armed,canceled=!selected&&performance.now()<superCancelUntil;label.textContent=selected?'SUPER ORB\nSELECTED':canceled?'SUPER ORB\nCANCELED':'';label.hidden=!selected&&!canceled;b.classList.toggle('super-selected',selected);b.classList.toggle('super-feedback',selected||canceled);};
// Keep shield positioning independent of the centered score container.
document.body.appendChild($('heroHealthPanel'));


// Align the top HUD with the desktop utility buttons; keep a small phone inset.
(()=>{function alignHud(){const pause=$('pauseButton'),r=pause?.getBoundingClientRect();const top=r&&r.top<innerHeight/3?Math.max(12,r.top):12;for(const el of [$('heroHealthPanel'),document.querySelector('.combatStats')])el?.style.setProperty('top',top+'px','important');}window.addEventListener('resize',alignHud);const b=document.querySelector('.topbar .buttons');if(b)new ResizeObserver(alignHud).observe(b);requestAnimationFrame(alignHud);})();
