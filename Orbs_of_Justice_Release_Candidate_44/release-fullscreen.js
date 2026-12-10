/* One pointer/touch fullscreen control across every player-facing screen. */
(()=>{
 'use strict';
 const phone=window.isPhoneDevice?.()??/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
 const style=document.createElement('style');style.textContent=`
 [data-legacy-fullscreen]{visibility:hidden!important;pointer-events:none!important}
 #screenFullscreen{position:fixed;z-index:2147483000;display:grid!important;place-items:center;box-sizing:border-box;width:36px;height:36px;min-width:36px;min-height:36px;padding:7px!important;margin:0!important;border:1px solid #97d8eb;border-radius:8px;background:linear-gradient(#214b60,#071e30);color:#e0faff;box-shadow:0 2px 6px #0005;cursor:pointer;touch-action:manipulation;opacity:.94}
 #screenFullscreen:hover,#screenFullscreen:focus-visible{border-color:#ffe391;outline:2px solid #ffe391;outline-offset:2px;opacity:1}
 #screenFullscreen svg{width:100%;height:100%;pointer-events:none}
 #screenFullscreen[hidden]{display:none!important}
 #fullscreenNotice{position:fixed;z-index:2147483001;top:56px;right:12px;max-width:230px;padding:10px;border-radius:8px;background:#102e42;color:#fff;font:600 13px system-ui;pointer-events:none}
 `;document.head.append(style);
 const b=document.createElement('button');b.id='screenFullscreen';b.type='button';b.dataset.fullscreen='true';b.tabIndex=-1;
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/></svg>';
 document.body.append(b);let parentFullscreen=false,noticeTimer;
 function active(){try{return !!(document.fullscreenElement||parent.document.fullscreenElement);}catch{return !!document.fullscreenElement||parentFullscreen;}}
 const arenaFull=location.pathname.endsWith('/chapter1.html')?document.getElementById('full'):null;
 function label(){const on=active();for(const control of [b,arenaFull].filter(Boolean)){control.title=on?'Exit fullscreen':'Enter fullscreen';control.setAttribute('aria-label',control.title);control.setAttribute('aria-pressed',String(on));}}
 function unavailable(){let n=document.getElementById('fullscreenNotice');if(!n){n=document.createElement('div');n.id='fullscreenNotice';n.role='status';b.parentElement.append(n);}n.textContent='Fullscreen is unavailable in this browser window.';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.remove(),3500);}
 async function toggle(e){
  e.preventDefault();e.stopPropagation();
  try{
   let host=document;
   if(parent!==window){
    try{if(parent.document.getElementById('game')?.contentWindow===window)host=parent.document;}
    catch{parent.postMessage({type:'orbs-fullscreen-toggle'},'*');return;}
   }
   if(host.fullscreenElement)await host.exitFullscreen();
   else if(host.documentElement.requestFullscreen)await host.documentElement.requestFullscreen({navigationUI:'hide'});
   else{unavailable();return;}
   if(phone&&host.fullscreenElement){try{await window.screen.orientation.lock('landscape');}catch{}}
  }catch{unavailable();}finally{label();}
 }
 b.addEventListener('click',toggle);
 if(arenaFull){delete arenaFull.dataset.legacyFullscreen;arenaFull.onclick=toggle;}
 addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='orbs-fullscreen-state'){parentFullscreen=e.data.active;label();}});
 document.addEventListener('fullscreenchange',label);
 function visible(el){if(!el||el.hidden||el.closest('[hidden]')||!el.getClientRects().length)return false;const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none';}
 function position(){
  // The launch gate needs a control too; once playing, its child page owns it.
  // Keep the original arena control, including during Jessie calls/entrances.
  // Only separate screens and modal dialogs need the shared control.
  const arenaOwnsFullscreen=visible(arenaFull)&&!document.body.classList.contains('comic-active')&&!visible(document.getElementById('loader'))&&!document.querySelector('dialog:modal');
  b.hidden=arenaOwnsFullscreen||(!!document.getElementById('game')&&!!document.getElementById('launch')?.hidden);
  // Retire duplicate legacy controls without changing their surrounding layout.
  document.querySelectorAll('#full,#phone-top button[title="Fullscreen"]').forEach(el=>{if(el===arenaFull)return;el.dataset.legacyFullscreen='true';el.tabIndex=-1;});
  const modal=document.querySelector('dialog:modal'),host=modal||document.body;if(b.parentElement!==host)host.append(b);
  let left=null,top=12,right=12,size=phone?40:36;
  const pause=document.getElementById('pauseButton');
  if(!modal&&visible(pause)){
   const r=pause.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
   if(hit&&(pause===hit||pause.contains(hit))){size=Math.min(phone?34:32,r.height);left=Math.max(8,r.left-size-5);top=r.top;}
  }
  if(left===null&&!modal){
   // Share the existing header row without covering Skip Story or Options.
   const utility=[document.getElementById('comicSkip'),document.getElementById('releaseOptionsButton'),document.querySelector('.back')].find(el=>visible(el)&&el.getBoundingClientRect().top<60);
   if(utility){const r=utility.getBoundingClientRect();right=Math.max(12,innerWidth-r.left+8);size=Math.min(size,r.height);top=r.top+(r.height-size)/2;}
  }
  if(modal){top=10;right=10;size=32;}
  b.style.position=modal?'absolute':'fixed';b.style.width=b.style.minWidth=size+'px';b.style.height=b.style.minHeight=size+'px';
  b.style.left=left===null?'auto':left+'px';b.style.right=left===null?`max(${right}px, env(safe-area-inset-right))`:'auto';b.style.top=modal?top+'px':`max(${top}px, env(safe-area-inset-top))`;
  label();
 }
 position();const timer=setInterval(position,250);addEventListener('resize',position);addEventListener('pagehide',()=>clearInterval(timer),{once:true});
})();
