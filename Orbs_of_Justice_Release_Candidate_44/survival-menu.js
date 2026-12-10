(()=>{'use strict';
 const q=new URLSearchParams(location.search),$=id=>document.getElementById(id),settings=Survival.config({level:q.get('level'),operation:q.get('operation')});
 settings.enemies=[];
 let preview=null,previewTimer=0,highlight='light';
 function rotatePreview(id){preview?.contentWindow?.postMessage({type:'survival-roster-highlight',id},'*');}
 function refreshRotation(){const b=document.querySelector('[data-enemy]:hover')||document.activeElement?.closest?.('[data-enemy]');rotatePreview(b?.dataset.enemy||null);}
 $('survival-back').href='index.html'+location.search;
 const unlocked=Survival.unlocked();$('locked-message').hidden=unlocked;$('survival-setup').hidden=!unlocked;
 function inspect(id){highlight=id;const e=Survival.enemies.find(x=>x.id===id);$('preview-name').textContent=e.name;$('preview-description').textContent=e.description+' Original health: '+e.hp+' HP.';}
 function previewMode(){
  clearTimeout(previewTimer);
  if(settings.mode!=='custom'){if(preview){preview.remove();preview=null;}$('enemy-grid').classList.remove('models-ready');return;}
  if(preview)return;
  previewTimer=setTimeout(()=>{
   const briefing=window.SurvivalBriefing?.snapshot();
   if(settings.mode!=='custom'||preview||document.hidden||window.releaseOptionsOpen)return;
   if(briefing&&(briefing.typing||briefing.phase!=='ready'))return;
   preview=document.createElement('iframe');preview.id='roster-live';preview.title='Rotating enemy roster';preview.tabIndex=-1;preview.setAttribute('aria-hidden','true');preview.src='chapter1.html?survivalPreview=roster&graphics=performance';$('enemy-grid').append(preview);
  },180);
 }
 addEventListener('jessie-message-complete',previewMode);
 document.addEventListener('release-options-close',previewMode);
 addEventListener('visibilitychange',()=>{if(!document.hidden)previewMode();});
 addEventListener('pagehide',()=>clearTimeout(previewTimer));
 addEventListener('message',e=>{if(e.source!==preview?.contentWindow||e.data?.type!=='survival-preview-ready')return;$('enemy-grid').classList.add('models-ready');refreshRotation();});
 for(const e of Survival.enemies){const b=document.createElement('button');b.className='enemy-card';b.dataset.enemy=e.id;b.setAttribute('aria-label',e.name+', include in survival');b.innerHTML='<img src="survival-'+e.id+'.png" alt=""><span class="check" aria-hidden="true"></span><strong>'+e.name+'</strong>';b.onfocus=()=>{inspect(e.id);rotatePreview(e.id);};b.onblur=refreshRotation;b.onpointerenter=()=>{inspect(e.id);rotatePreview(e.id);};b.onpointerleave=()=>{rotatePreview(document.activeElement?.closest?.('[data-enemy]')?.dataset.enemy||null);};b.onclick=()=>{inspect(e.id);b.focus({preventScroll:true});rotatePreview(e.id);settings.enemies=settings.enemies.includes(e.id)?settings.enemies.filter(id=>id!==e.id):[...settings.enemies,e.id];sync();};$('enemy-grid').append(b);}
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{settings.mode=b.dataset.mode;sync();});
 document.querySelectorAll('[data-operation]').forEach(b=>b.onclick=()=>{settings.operation=b.dataset.operation;sync();});
 document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{settings.level=b.dataset.level;sync();});
 document.querySelectorAll('[data-health]').forEach(b=>b.onclick=()=>{settings.health=b.dataset.health==='normal'?'normal':Number(b.dataset.health);sync();});
 function sync(){const custom=settings.mode==='custom';document.body.classList.toggle('custom-setup',custom);$('custom-settings').hidden=!custom;$('enemy-preview-panel').hidden=true;$('classic-description').hidden=custom;
  for(const group of ['mode','level','health','operation'])document.querySelectorAll('[data-'+group+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[group]===String(settings[group]))));
  document.querySelectorAll('[data-enemy]').forEach(b=>{const on=settings.enemies.includes(b.dataset.enemy);b.setAttribute('aria-pressed',String(on));b.querySelector('.check').textContent=on?'✓':'';});
  $('level-description').textContent=({multiply:'Multiplication',divide:'Division',mixed:'Multiplication and division'}[settings.operation])+(settings.level==='foundation'?' · tables 2, 3, 4, 5 and 10.':' · tables 2 through 12.');
  const best=Survival.best(settings);$('record-wave').textContent=best.wave||'—';$('record-score').textContent=best.score?best.score.toLocaleString():'—';$('record-context').textContent=(custom?'Custom':'Classic')+' · '+(settings.level==='core'?'Core':'Foundation')+' · '+({multiply:'Multiply',divide:'Divide',mixed:'Mixed'}[settings.operation])+' · Saved on this device';
  $('record-details').hidden=!custom||!(best.wave||best.score);$('record-wave-settings').textContent=best.waveSettings?'Best wave: '+Survival.settingsText(best.waveSettings):'';$('record-score-settings').textContent=best.scoreSettings?'Best score: '+Survival.settingsText(best.scoreSettings):'';
  $('survival-start').disabled=custom&&!settings.enemies.length;$('setup-error').textContent=custom&&!settings.enemies.length?'Select at least one enemy to start.':!Survival.storageOK?'Browser storage unavailable. Records may not persist.':'';
  previewMode();inspect(highlight);
  dispatchEvent(new CustomEvent("survival-setup-change",{detail:{...settings,enemies:[...settings.enemies]}}));
 }
 $('survival-start').onclick=async()=>{const s=Survival.config(settings);if(!Survival.unlocked()||!s.enemies.length)return;window.SurvivalBriefing?.finish();await window.SurvivalJessieAudio?.leave();location.href='chapter1.html?'+new URLSearchParams({survival:s.mode,level:s.level,operation:s.operation,enemies:s.enemies.join(','),health:s.health,graphics:q.get('graphics')||'auto'});};
 if(unlocked)sync();
 window.survivalMenuNeighbor=(current,key)=>{if(!['ArrowLeft','ArrowRight'].includes(key))return null;const row=current.closest('.mode-row,.choice-row,#enemy-grid');if(!row)return null;const buttons=[...row.querySelectorAll('button')].filter(b=>!b.disabled),i=buttons.indexOf(current);return buttons[(i+(key==='ArrowRight'?1:buttons.length-1))%buttons.length];};
 // Circle/Escape returns to the existing chapter selector without changing settings there.
 addEventListener('keydown',e=>{if(e.key==='Escape')$('survival-back').click();});
 let circle=false;function backPad(){const pressed=Array.from(window.readGamepads()||[]).some(p=>p?.connected&&p.buttons?.[1]?.pressed);if(pressed&&!circle)$('survival-back').click();circle=pressed;requestAnimationFrame(backPad);}requestAnimationFrame(backPad);
})();
