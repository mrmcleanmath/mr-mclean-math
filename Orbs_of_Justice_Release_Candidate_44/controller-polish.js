// Independent UI input remains available while cinematics suspend gameplay input.
(()=>{
 const resume=$('resumeBattle'),quit=document.createElement('button');quit.id='pauseMainMenu';quit.textContent='MAIN MENU';resume.after(quit);quit.onclick=()=>{confirm.hidden=false;no.focus();};
 const confirm=document.createElement('section');confirm.id='pause-menu-confirm';confirm.hidden=true;confirm.setAttribute('role','dialog');confirm.setAttribute('aria-modal','true');confirm.setAttribute('aria-labelledby','pause-return-title');confirm.innerHTML='<div><h2 id="pause-return-title">Return to main menu?</h2><nav><button id="pause-return-yes">YES</button><button id="pause-return-no">NO</button></nav></div>';document.body.appendChild(confirm);
 const yes=$('pause-return-yes'),no=$('pause-return-no');const cancel=()=>{confirm.hidden=true;quit.focus();};yes.onclick=()=>location.href='index.html';no.onclick=cancel;
 const activeChoices=()=>confirm.hidden?choices:[yes,no];
 const move=()=>{const list=activeChoices();(document.activeElement===list[0]?list[1]:list[0]).focus();};
 const activate=()=>{const list=activeChoices();(list.includes(document.activeElement)?document.activeElement:list[0]).click();};
 window.addEventListener('keydown',e=>{if(confirm.hidden)return;if(!['Escape','p','P','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' ','Tab'].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(['Escape','p','P'].includes(e.key))cancel();else if(e.key==='Enter'||e.key===' ')activate();else move();},true);
 const choices=[resume,quit],originalPause=setPaused;setPaused=function(value){originalPause(value);if(!combat.paused)confirm.hidden=true;if(combat.paused&&value)resume.focus();};
 let previous=new Set(),directionHeld=false;
 function tick(){
  const now=new Set();let options=false,select=false,direction=false,circle=false;
  for(const p of Array.from(window.readGamepads()||[])){if(!p||p.connected===false)continue;
   for(const i of [0,1,7,9])if(padButton(p,i)){const key=p.index+':'+i;now.add(key);if(!previous.has(key)){if(i===9)options=true;else if(i===1)circle=true;else select=true;}}
   direction ||= [12,13,14,15].some(i=>padButton(p,i))||Math.abs(p.axes?.[0]||0)>.55||Math.abs(p.axes?.[1]||0)>.55;
  }
  if(window.releaseOptionsOpen){previous=now;directionHeld=direction;requestAnimationFrame(tick);return;}
  const available=!commandCalls.active&&!heldJessie&&!busterBrief.active&&!abilityPresentation.capacityOpen;
  if(circle&&!confirm.hidden)cancel();
  else if(options&&available&&!(opening.active&&opening.phase==='comic')){if(!confirm.hidden)cancel();else togglePause();}
  else if(combat.paused&&available){if(direction&&!directionHeld)move();if(select)activate();}
  previous=now;directionHeld=direction;requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
 document.addEventListener('keydown',e=>{if(!combat.paused||heldJessie||busterBrief.active||commandCalls.active)return;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.key==='Enter'||e.key===' ')(choices.includes(document.activeElement)?document.activeElement:resume).click();else(document.activeElement===resume?quit:resume).focus();},true);
 const css=document.createElement('style');css.textContent='#pause-menu-confirm[hidden]{display:none}#pause-menu-confirm{position:fixed;inset:0;z-index:40000;background:#031426aa;display:grid;place-items:center}#pause-menu-confirm>div{padding:28px;width:min(460px,88vw);background:linear-gradient(145deg,#1c5274,#071d36);border:2px solid #89eaff;border-radius:16px;box-shadow:0 12px 45px #0009;text-align:center;color:#edfbff}#pause-menu-confirm h2{font:900 24px system-ui;margin:0 0 24px}#pause-menu-confirm nav{display:flex;gap:18px}#pause-menu-confirm button{flex:1;background:linear-gradient(#fff6ab,#ffcc34,#eaa425);color:#241c0a;border:2px solid #fff1a9;border-radius:8px;padding:13px;font:900 17px system-ui;cursor:pointer}#pause-menu-confirm button:focus{outline:3px solid white;outline-offset:4px}#pauseMainMenu{display:block;margin:16px auto 0;background:linear-gradient(#fff3a2,#ffc536);color:#291e08;border:2px solid #fff2a9;border-radius:9px;padding:13px 25px;font:900 16px system-ui;box-shadow:0 4px 0 #966015;cursor:pointer}#pauseOverlay button:focus,#commandClose:focus,#commandContinue:focus{outline:3px solid #fff082!important;outline-offset:4px;box-shadow:0 0 20px #ffe05a99!important}';document.head.appendChild(css);
 function alignHud(){const h=$('heroHealthPanel'),stats=document.querySelector('.runStats');if(!h||!stats||document.body.classList.contains('chain-focus-active'))return;const top=h.getBoundingClientRect().top+'px';if(stats.style.top!==top)stats.style.setProperty('top',top,'important');}
 new ResizeObserver(alignHud).observe($('heroHealthPanel'));new MutationObserver(alignHud).observe($('heroHealthPanel'),{attributes:true,attributeFilter:['style']});window.addEventListener('resize',alignHud);requestAnimationFrame(alignHud);
 // Cancel outgoing camera owners before resetting; initialize the next wave only
 // after its camera origin and ready stance are established.
 $('reset').onclick=()=>{
  setPaused(false);if(heldJessie){heldJessie.queue=[];closeHeldJessie();}
  resetCommandCalls();cancelArrivals();cancelWaveAnnouncement();resetFastBall();resetCameraGuidance();
  if(chainFocus.active)chainClose('reset');
  opening.active=false;opening.seen=true;opening.starting=false;if(opening.el)opening.el.hidden=true;
  document.body.classList.remove('hero-landing','comic-active');
  px=pz=pyaw=heading=vx=vz=speedNow=leanPitch=leanRoll=camFocusX=camFocusZ=0;
  smoothRun=0;heroBackpedaling=false;chestGaze=headGaze=lookDelta=0;timeIdle=timeRun=0;motionLabel='STILL';camYaw=.52;camZoom=10.7;camHeight=12.1;
  resetJump();startCombat();last=performance.now();
 };
})();
