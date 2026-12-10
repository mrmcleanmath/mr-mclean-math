(()=>{
 if(!survivalActive||survivalPreview)return;
 const dialog=document.createElement('dialog');dialog.id='survivalQuitDialog';dialog.setAttribute('aria-labelledby','survivalQuitTitle');dialog.innerHTML='<h2 id="survivalQuitTitle">Finish this run?</h2><p>Your current wave and score will be saved in your results.</p><nav><button data-stay>KEEP PLAYING</button><button class="confirm" data-end>VIEW RESULTS</button></nav>';document.body.append(dialog);
 let wasPaused=false,finished=false;
 function open(){if(!['playing','between'].includes(combat.state)||dialog.open)return;wasPaused=combat.paused;finished=false;setPaused(true);dialog.showModal();dialog.querySelector('[data-stay]').focus();}
 dialog.querySelector('[data-stay]').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{if(!finished)setPaused(wasPaused);});
 dialog.querySelector('[data-end]').onclick=()=>{
  if(finished||!['playing','between'].includes(combat.state))return;finished=true;
  cancelArrivals();cancelWaveAnnouncement();if(chainFocus.active)chainClose('quit');chainCinematicEnd();resetFastBall();resetCommandCalls();
  combat.state='results';combat.paused=true;combat.selected=null;combat.shots=[];combat.enemyShots=[];combat.queue=[];chainFocus.picks=[];shockReset();keys.clear();joy.x=joy.y=0;vx=vz=speedNow=0;
  GameSfx?.stop();GameMusic?.stop();$('battleModal').classList.add('hidden');if($('pauseOverlay'))$('pauseOverlay').hidden=true;
  if(!$('defeatRestart')){const holder=document.createElement('div');holder.hidden=true;holder.innerHTML='<button id="defeatRestart">PLAY AGAIN</button><button id="defeatMenu">MAIN MENU</button>';document.body.append(holder);}
  finishSurvivalRun();survivalReport.querySelector('#survival-result-title').innerHTML='SURVIVAL MODE <span>RUN COMPLETE</span>';survivalReport.hidden=false;dialog.close();$('defeatRestart').focus();
 };
 for(const id of ['phone39Menu','pcCameraMenu']){const bar=$(id);if(!bar)continue;const button=document.createElement('button');button.className='survival-quit-button';button.textContent='QUIT & RESULTS';button.onclick=open;bar.append(button);}
 window.__SURVIVAL_QUIT__={open};
})();
