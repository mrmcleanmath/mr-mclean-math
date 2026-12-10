/* Integration hooks only. Adventure continues through the original code paths. */
let survivalReport=null,survivalResult=null,survivalPreviewEnemy=null,survivalPreviewLast=0;
function hideSurvivalReport(){if(survivalReport)survivalReport.hidden=true;survivalResult=null;}
let survivalRecordScore=0,survivalRecordPlayed=false;
function prepareSurvivalRun(){
 survivalRecordScore=Survival.best(survivalSettings).score||0;survivalRecordPlayed=false;window.SurvivalRecordUI?.reset();
 survivalWaveCache=null;arrivals.busterIntroduced=true;busterBrief.shown=true;
 tactical.doubleUnlocked=true;tactical.doubleBriefFinished=true;combat.chainLevel=1;
 for(const id of Object.keys(COMMAND_COPY))commandCalls.seen.add(id);
 superOrb.unlocked=true;superOrb.capacity=1;superOrb.progress=0;fastBall.stock=0;
 syncAbilityLocks();fastUI();
}
function finishSurvivalRun(){
 survivalResult=Survival.record(survivalSettings,combat.wave,combat.points);
 if(!survivalReport){survivalReport=document.createElement('section');survivalReport.id='survival-report';survivalReport.setAttribute('role','dialog');survivalReport.setAttribute('aria-modal','true');survivalReport.setAttribute('aria-labelledby','survival-result-title');document.body.append(survivalReport);}
 const r=survivalResult,mode=survivalSettings.mode==='classic'?'CLASSIC':'CUSTOM',level=survivalSettings.level.toUpperCase();
 // Preserve the existing controls before replacing a previous run's report.
 const restart=$('defeatRestart'),menu=$('defeatMenu');
 restart.remove();menu.remove();
 survivalReport.innerHTML='<div class="survival-report-card"><div class="survival-kicker">'+mode+' · '+level+' · '+survivalSettings.operation.toUpperCase()+'</div><h2 id="survival-result-title">SURVIVAL MODE <span>GAME OVER</span></h2><div class="survival-record-badge">'+(r.newBest?'★ NEW PERSONAL BEST!':'ANOTHER RUN. ANOTHER CHANCE.')+'</div><div class="survival-result-grid"><article>WAVE REACHED<strong>'+combat.wave+'</strong></article><article>TOTAL POINTS<strong>'+combat.points.toLocaleString()+'</strong></article><article>PREVIOUS BEST WAVE<strong>'+r.previous.wave+'</strong></article><article>PREVIOUS BEST SCORE<strong>'+r.previous.score.toLocaleString()+'</strong></article></div><p class="survival-result-settings"></p><p class="survival-save-note"></p><nav></nav></div>';
 survivalReport.querySelector('.survival-result-settings').textContent=survivalSettings.mode==='custom'?Survival.settingsText(survivalSettings):'Same encounter rules. A new personal challenge.';
 survivalReport.querySelector('.survival-save-note').textContent=r.saved?'Records saved on this device.':'Browser storage is unavailable. This record could not be saved permanently.';
 restart.disabled=menu.disabled=combat.state==='lost'&&!defeat.reportReady;
 restart.textContent='PLAY AGAIN';menu.textContent='RETURN TO MENU';
 restart.onclick=()=>startCombat();menu.onclick=()=>location.href='survival.html?'+new URLSearchParams({level:survivalSettings.level,operation:survivalSettings.operation,graphics:survivalArgs.get('graphics')||'auto'});
 survivalReport.querySelector('nav').append(restart,menu);survivalReport.hidden=true;
}
function tickSurvivalPresentation(){
 window.SurvivalRecordUI?.update(survivalRecordScore,combat.points);
 if(!survivalPreview&&!survivalRecordPlayed&&combat.points>survivalRecordScore&&['playing','between','fastball'].includes(combat.state)){survivalRecordPlayed=true;if(AudioPreferences.get('sfx')){const seconds=GameSfx.snapshot().durations.survivalRecord||4;GameMusic.duckRecord(seconds);GameSfx.play('survivalRecord');}window.SurvivalRecordUI?.celebrate(combat.points);}

 if(survivalResult&&combat.state==='lost'&&defeat.reportReady&&survivalReport.hidden){survivalReport.hidden=false;$('defeatRestart').focus({preventScroll:true});}
 const milestone=document.getElementById('survival-milestone');if(milestone)milestone.hidden=!(waveAnnouncement.active&&waveAnnouncement.mode==='start'&&combat.wave%5===0);
}
// Keep familiar abilities; omit tutorial calls on repeat runs.
(()=>{
 const queue=queueCommandCall;queueCommandCall=function(id){if(survivalActive){commandCalls.seen.add(id);return;}return queue(id);};
 const radio=openReadyRadio;openReadyRadio=function(){if(survivalActive){abilityPresentation.radioPending=false;abilityPresentation.radioTime=0;return;}return radio();};
 const held=showHeldJessie;showHeldJessie=function(title,text){if(survivalActive){announce(title,2.2);return;}return held(title,text);};
 const stop=stopCombat;stopCombat=function(...args){const result=stop(...args);if(!survivalActive&&!survivalPreview&&combat.state==='won'&&!window.__ENDING_PREVIEW__){
  const first=!Survival.unlocked(),saved=Survival.unlock(),panel=$('chapter-complete');
  if(panel){let unlock=panel.querySelector('.survival-unlock');if(!unlock){unlock=document.createElement('div');unlock.className='survival-unlock';panel.querySelector('p').after(unlock);}
   unlock.innerHTML='<strong>★ SURVIVAL MODE '+(first?'UNLOCKED!':'AVAILABLE!')+'</strong><p>Return to Chapter 1 to survive endless waves and beat your personal best.</p>';
   if(!saved)unlock.querySelector('p').textContent+=' Browser storage is unavailable; the unlock cannot be saved permanently.';
  }
 }return result;};
 if(survivalActive){const banner=document.createElement('div');banner.id='survival-milestone';banner.hidden=true;banner.textContent='★ MILESTONE ENCOUNTER ★';document.body.append(banner);}
})();
function setSurvivalPreview(id){
 const spec=Survival.enemies.find(e=>e.id===id)||Survival.enemies[0];
 survivalPreviewEnemy=makeEnemy({type:spec.id==='buster'?'buster':'basic',n:spec.n,kind:spec.id},0,0);
 survivalPreviewEnemy.facingYaw=0;survivalPreviewEnemy.heldFacingYaw=0;survivalPreviewEnemy.windupUntil=1e20;
 combat.enemies=[survivalPreviewEnemy];
}
function startSurvivalPreview(){
 document.body.append(cvs);document.body.classList.add('survival-preview');opening.seen=true;opening.active=false;combat.state='intro';combat.paused=true;combat.wave=1;px=0;pz=10;
 for(const el of document.body.children)if(el!==cvs)el.style.setProperty('display','none','important');
 setSurvivalPreview(survivalArgs.get('survivalPreview'));
 if(survivalArgs.get('survivalPreview')==='roster'){window.rosterPreviewActors=Survival.enemies.map(spec=>{setSurvivalPreview(spec.id);return survivalPreviewEnemy;});}parent.postMessage({type:'survival-preview-ready'},'*');
}
let rosterHighlighted=null,rosterAngles=[.18,.18,.18,.18],rosterLastTime=0;
addEventListener('message',e=>{if(!survivalPreview||e.source!==parent||e.data?.type!=='survival-roster-highlight')return;rosterHighlighted=Survival.enemies.some(x=>x.id===e.data.id)?e.data.id:null;});
function drawSurvivalPreview(ts){
 if(document.hidden)return;
 if(ts-survivalPreviewLast<32)return;survivalPreviewLast=ts;
 if(survivalArgs.get('survivalPreview')==='roster'&&window.rosterPreviewActors){resize();const actors=window.rosterPreviewActors,dt=rosterLastTime?Math.min(.1,(ts-rosterLastTime)/1000):0;rosterLastTime=ts;gl.enable(gl.SCISSOR_TEST);actors.forEach((actor,i)=>{const w=Math.floor(cvs.width/4),x=i*w;gl.viewport(x,0,w,cvs.height);gl.scissor(x,0,w,cvs.height);if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&Survival.enemies[i].id===rosterHighlighted)rosterAngles[i]+=dt*.85;const angle=rosterAngles[i];const b=actor.type==='buster',radius=b?2.15:2.3;const eye=[Math.sin(angle)*radius,b?1.8:1.3,Math.cos(angle)*radius],aim=[0,b?.8:.65,0],pv=mul(perspective(Math.PI/4.5,w/cvs.height,.08,110),lookAt(eye,aim));combat.enemies=[actor];worldEye=eye;combat.time=elapsed=ts/1000;gl.clearColor(.022,.065,.105,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);drawEnemies(eye,pv);drawBlockBusters(eye,pv);drawLightShooters(eye,pv);});gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,cvs.width,cvs.height);return;}
 resize();const angle=matchMedia('(prefers-reduced-motion: reduce)').matches?.18:ts*.00020;
 const b=survivalPreviewEnemy?.type==='buster',radius=b?3.8:2.4;
 const eye=[Math.sin(angle)*radius,b?1.9:1.3,Math.cos(angle)*radius],aim=[0,b?.9:.65,0];
 const pv=mul(perspective(Math.PI/4.5,cvs.width/cvs.height,.08,110),lookAt(eye,aim));
 worldEye=eye;combat.time=ts/1000;elapsed=ts/1000;
 gl.clearColor(.022,.065,.105,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
 drawEnemies(eye,pv);drawBlockBusters(eye,pv);drawLightShooters(eye,pv);
}
addEventListener('message',e=>{if(!survivalPreview||e.source!==parent||e.data?.type!=='survival-preview-select')return;if(Survival.enemies.some(x=>x.id===e.data.id)&&lightShooterReady)setSurvivalPreview(e.data.id);});
