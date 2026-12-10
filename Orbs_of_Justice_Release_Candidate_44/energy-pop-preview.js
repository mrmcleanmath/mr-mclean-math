(()=>{
 if(!new URLSearchParams(location.search).has('energy-preview'))return;
 window.energySmokeStyle='mushroom';
 let tier=1,speed=1,age=0,ready=false,last=0;
 const style=document.createElement('style');style.textContent='body.energy-preview .topbar,body.energy-preview .combatStats,body.energy-preview .runStats,body.energy-preview #heroHealthPanel,body.energy-preview .battleBar,body.energy-preview #jumpTouch,body.energy-preview #joy,body.energy-preview #enemyLabels{display:none!important}#pop-preview-controls{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:99999;background:linear-gradient(#16435d,#071c31);border:2px solid #82e6ff;border-radius:14px;padding:14px;color:white;text-align:center;width:min(620px,92vw);font:700 15px system-ui}#pop-preview-controls button{background:linear-gradient(#fff2a2,#efb32f);border:1px solid #fff0bd;color:#221b0d;border-radius:7px;padding:9px 14px;margin:5px;cursor:pointer;font-weight:900}#pop-preview-controls button[aria-pressed=true]{outline:3px solid #80f6ff}#pop-preview-controls p{margin:4px;font-size:12px;color:#b4d9e8}';document.head.appendChild(style);
 const panel=document.createElement('section');panel.id='pop-preview-controls';panel.innerHTML='<strong>SMOKE COMPARISON · PREVIEW</strong><div><button data-smoke="plume" aria-pressed="false">CURRENT PLUME</button><button data-smoke="mushroom" aria-pressed="true">MUSHROOM CLOUD</button></div><div><button data-tier="1">LIGHT</button><button data-tier="2">MEDIUM</button><button data-tier="3">HEAVY</button><button id="pop-replay">↻ REPLAY</button><button id="pop-slow" aria-pressed="false">SLOW MOTION</button></div><p>Fall → energy pop → fading cubes · Enter to replay · No gameplay changes</p>';document.body.appendChild(panel);
 function replay(){if(!ready)return;age=0;shooterSmoke.length=0;combat.time=100;const e={...makeEnemy({n:2},0,-.4),maxHp:tier,hp:0,deathHoldX:true,seatedDefeat:true,damageStart:100,damageUntil:102.1,hitGlow:0,heldFacingYaw:0,facingYaw:0};dyingLightShooters=tier===1?[e]:[];dyingMediumShooters=tier===2?[e]:[];dyingHeavyShooters=tier===3?[e]:[];panel.querySelectorAll('[data-tier]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.tier===tier)));}
 panel.querySelectorAll('[data-smoke]').forEach(b=>b.onclick=()=>{window.energySmokeStyle=b.dataset.smoke;panel.querySelectorAll('[data-smoke]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));replay();});
 panel.querySelectorAll('[data-tier]').forEach(b=>b.onclick=()=>{tier=+b.dataset.tier;replay()});$('pop-replay').onclick=replay;$('pop-slow').onclick=()=>{speed=speed===1?.3:1;$('pop-slow').setAttribute('aria-pressed',String(speed!==1));};
 document.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)replay();}},true);
 function tick(ts){
  if(!ready&&$('loader')?.style.display==='none'){
   $('reset').click();cancelArrivals();cancelWaveAnnouncement();arrivals.pending=false;arrivals.awaitInput=false;combat.paused=true;combat.enemies=[];combat.enemyShots=[];combat.shots=[];reinforcements.actors=[];document.body.classList.add('energy-preview');document.querySelector('.runStats').style.setProperty('display','none','important');drawHero=()=>{};px=0;pz=2.5;camYaw=0;camZoom=4.8;camFocusX=0;camFocusZ=0;ready=true;replay();
  }
  if(ready){age+=Math.min(.045,(ts-last)/1000||0)*speed;combat.time=100+age;camFocusX=0;camFocusZ=0;if(age>2.1){dyingLightShooters=[];dyingMediumShooters=[];dyingHeavyShooters=[];}}
  last=ts;requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
})();
