/* Loaded only through the explicit tester query; normal Adventure is unchanged. */
(()=>{'use strict';
 const args=new URLSearchParams(location.search);if(!args.has('waveTester'))return;
 const wave=Math.max(1,Math.min(5,Number(args.get('waveTester'))||1));
 window.__ENDING_PREVIEW__=true;
 const timer=setInterval(()=>{
  if(typeof hero==='undefined'||!hero||!blockBusterReady||$('loader')?.style.display!=='none')return;
  clearInterval(timer);opening.reader?.destroy();opening.active=false;opening.seen=true;opening.paused=false;
  if(opening.el){opening.el.classList.remove('dedication');opening.el.hidden=true;}if(opening.zoomCanvas)opening.zoomCanvas.hidden=true;
  document.body.classList.remove('comic-active','hero-landing');document.body.classList.add('arena-controls-ready');
  startCombat();cancelArrivals();cancelWaveAnnouncement();startWave(wave);
  if(wave>1){tactical.doubleUnlocked=tactical.doubleBriefFinished=true;combat.chainLevel=1;commandCalls.seen.add('double');commandCalls.seen.add('super');superOrb.unlocked=true;superOrb.capacity=2;fastBall.stock=2;superOrbSyncCapacity();}
  pendingJessie.length=0;commandCalls.queue=[];abilityPresentation.capacityPending=abilityPresentation.radioPending=false;
  updateCombatUI();fastUI();syncAbilityLocks();
 },100);
})();
