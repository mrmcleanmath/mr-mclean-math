(()=>{'use strict';
 const $=id=>document.getElementById(id),deck=document.querySelector('.jessie-deck');if(!deck)return;
 const face=$('survival-jessie-face'),words=$('jessie-words'),topic=$('jessie-topic'),link=$('jessie-link-state');
 document.addEventListener('DOMContentLoaded',()=>{const options=$('releaseOptionsButton');if(options)$('survival-back').before(options);});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let settings=null,typing=0,connection=0,revealTimer=0,version=0,fullText='',connected=false,phase='waiting',queued=null;
 const timeline=[],mark=event=>timeline.push({event,time:performance.now()});
 function expression(name){face.dataset.expression=name;face.setAttribute('aria-label','Jessie, '+({welcome:'welcoming',thinking:'thoughtful',determined:'determined',concerned:'concerned',proud:'proud',explaining:'explaining'}[name]||name));}
 function finish(){cancelAnimationFrame(typing);typing=0;words.textContent=fullText;deck.classList.remove('speaking');SurvivalJessieAudio.typing(false);dispatchEvent(new Event('jessie-message-complete'));}
 function say(title,text,mood='explaining',sound=true){
  if(phase!=='ready'){queued=[title,text,mood,sound];return;}
  version++;finish();fullText=text;topic.textContent=title;expression(mood);link.textContent='LIVE · SURVIVAL';$('jessie-accessible').textContent=title+'. '+text;
  if(sound)SurvivalJessieAudio.play('speech');
  if(reduced||document.hidden||window.releaseOptionsOpen){finish();return;}
  words.textContent='';const started=performance.now(),current=version;deck.classList.add('speaking');SurvivalJessieAudio.typing(true);mark('typing-start');
  function tick(now){if(current!==version)return;if(document.hidden||window.releaseOptionsOpen){finish();return;}const i=Math.min(text.length,Math.floor((now-started)/8));words.textContent=text.slice(0,i);if(i>=text.length){mark('typing-end');finish();}else typing=requestAnimationFrame(tick);}
  typing=requestAnimationFrame(tick);
 }
 function introduce(sound=true){
  const best=Survival.best(settings||{});
  say('SURVIVAL BRIEFING',best.score?'Welcome back, Captain! Endless waves. No final wave. Your best is '+best.score.toLocaleString()+' points. Choose your challenge and let’s beat it!':'Captain, Jessie here! Five health bars. Endless waves. No final wave. Choose your challenge, keep moving, and build your personal best!','welcome',sound);
 }
 function finishPortrait(){
  if(phase!=='portrait'||document.hidden)return;
  clearTimeout(connection);deck.classList.remove('jessie-zipping');phase='greeting';mark('greeting');
  connection=setTimeout(()=>{
   phase='ready';mark('ready');const next=queued;queued=null;if(next)say(...next);else introduce(false);
  },1250);
 }
 function finishOpening(){
  if(phase!=='opening'||document.hidden)return;
  clearTimeout(connection);deck.classList.remove('connecting','portrait-hidden');phase='portrait';mark('portrait');
  // Keep the same welcome frame during the CRT zip, greeting pause and introduction.
  expression('welcome');deck.classList.add('jessie-zipping');
  if(reduced)connection=setTimeout(finishPortrait,0);
 }
 face.addEventListener('animationend',e=>{if(e.target===face&&e.animationName==='jessiePortraitZip')finishPortrait();});
 const projection=deck.querySelector('.jessie-projection');
 projection.addEventListener('animationend',e=>{if(e.target===projection&&e.animationName==='jessieConnect')finishOpening();});
 function connect(){
  if(connected||!settings)return;connected=true;phase='waiting';mark('waiting');
  deck.classList.remove('emitter-lit','jessie-zipping');deck.classList.add('portrait-hidden');expression('welcome');
  revealTimer=setTimeout(()=>{
   SurvivalJessieAudio.connect(()=>{
    if(phase==='leaving')return;
    phase='opening';mark('opening');deck.classList.remove('awaiting-link');deck.classList.add('connecting');link.textContent='LINK ESTABLISHED';
    // Reveal Jessie only after the actual box animation ends (or immediately when motion is disabled).
    if(reduced)connection=setTimeout(finishOpening,0);
   },()=>{
    if(phase==='leaving')return;
    phase='ringing';mark('ringing');deck.classList.add('emitter-lit');link.textContent='INCOMING TRANSMISSION';
   });
  },500);
 }
 window.addEventListener('survival-setup-change',e=>{settings={...e.detail,enemies:[...e.detail.enemies]};if(!connected)connect();});
 const explanations={
  mode:{classic:['CLASSIC SURVIVAL','All four enemy types, original armor, and standard rules. Tougher enemies join as the waves grow. Ready to set your personal best?','determined'],custom:['YOUR CHALLENGE','You’re in command! Pick your enemies and their health. Choose at least one enemy to begin. Their attacks and abilities stay the same.','thinking']},
  operation:{multiply:['MULTIPLICATION','Multiply the two numbers above each enemy. Put the product in your orb, then throw. A correct answer hits the problem!','explaining'],divide:['DIVISION','Divide the first number by the second. Enter the quotient in your orb. Every division problem has a whole-number answer.','thinking'],mixed:['MIXED OPERATIONS','Multiplication and division together! Check the symbol above each enemy before you answer. Stay sharp, Captain!','determined']},
  level:{foundation:['BUILD YOUR FOUNDATION','We’ll use the 2, 3, 4, 5 and 10 tables. A great way to build speed and confidence while the waves keep coming!','welcome'],core:['CORE CHALLENGE','Tables 2 through 12 are in play. A wider range of problems, a new personal best to chase. You’ve got this, Captain!','determined']},
  health:{normal:['ORIGINAL ARMOR','Pow takes one correct hit, Bang Bang two, and KABOOM three. Block Buster takes two. Each keeps its original health.','explaining'],'1':['ONE HIT EACH','Every selected enemy takes one correct hit. Their attacks stay the same, so keep moving while you solve!','welcome'],'2':['TWO HITS EACH','Every selected enemy takes two correct hits. Stay focused on the next problem after your first hit!','thinking'],'3':['THREE HITS EACH','Three correct hits for every selected enemy. That is a tougher defense! Give yourself room to move and solve.','determined']}
 };
 const enemyCopy={light:['POW','Small, quick, and armed with a single-shot cannon. Watch the incoming fire and keep your answers moving!','welcome'],medium:['BANG BANG','An armored double-shot shooter. Keep moving between answers, Captain—those extra shots need extra attention!','thinking'],heavy:['KABOOM','Heavy armor and a three-shot cannon. This is a serious problem! Use your abilities and keep your distance.','determined'],buster:['BLOCK BUSTER','Watch for stomps, shockwaves, and explosive cubes. Jump the shockwaves and stay alert while you solve!','concerned']};
 document.addEventListener('click',e=>{
  if(window.releaseOptionsOpen)return;
  const b=e.target.closest('[data-mode],[data-operation],[data-level],[data-health],[data-enemy]');if(!b||b.disabled)return;
  const enemy=b.dataset.enemy;
  if(enemy){const on=settings.enemies.includes(enemy);if(on)say(...enemyCopy[enemy]);else say('ROSTER UPDATED',Survival.enemies.find(x=>x.id===enemy).name+' is out of this run. '+(settings.enemies.length?'Your other selected enemies are still ready.':'Choose at least one enemy to start your challenge.'),settings.enemies.length?'thinking':'concerned');return;}
  for(const key of ['mode','operation','level','health'])if(b.dataset[key]){say(...explanations[key][b.dataset[key]]);break;}
 });
 $('jessie-replay').onclick=()=>{clearTimeout(revealTimer);clearTimeout(connection);finish();SurvivalJessieAudio.stop();words.textContent='';fullText='';queued=null;expression('welcome');topic.textContent='SURVIVAL BRIEFING';deck.classList.remove('connecting');deck.classList.add('awaiting-link');connected=false;connect();};
 $('survival-back').onclick=async e=>{e.preventDefault();phase='leaving';clearTimeout(revealTimer);clearTimeout(connection);finish();await SurvivalJessieAudio.leave();location.href=$('survival-back').href;};
 $('record-details').addEventListener('toggle',()=>{if($('record-details').open)say('YOUR PERSONAL BEST','Custom records are shared for this operation and level. These details show which enemies and health settings earned each record.','proud');});
 document.addEventListener('release-options-open',finish);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(revealTimer);clearTimeout(connection);finish();SurvivalJessieAudio.stop();}else if(phase!=='ready'&&phase!=='leaving'){connected=false;deck.classList.add('awaiting-link');connect();}});
 addEventListener('pagehide',()=>{phase='leaving';clearTimeout(revealTimer);clearTimeout(connection);finish();SurvivalJessieAudio.stop();});
 window.SurvivalBriefing={finish,snapshot:()=>({topic:topic.textContent,text:fullText,expression:face.dataset.expression,typing:!!typing,phase,timeline:[...timeline],settings})};
})();
