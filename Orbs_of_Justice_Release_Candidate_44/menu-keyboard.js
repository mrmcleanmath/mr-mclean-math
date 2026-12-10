(()=>{
 const selector='#training-back,.menu-panel button,.home-graphics select,.wrap a[href],.wrap button,.wrap summary,.broadcast-options button,#inspection-start,#factor-buttons button,[data-mode],#start-training,#major-view-results,#session-report button,#session-report a,#practice-menu-confirm button';
 const homeUtility=el=>!!document.getElementById('homeGraphics')&&!!el?.matches('.home-graphics select,#homeGraphics,#full,button[title*="fullscreen" i],button[aria-label*="fullscreen" i],button[data-fullscreen]');
 const pointerOnly=()=>document.querySelectorAll('select,button').forEach(el=>{if(homeUtility(el))el.tabIndex=-1;});
 pointerOnly();document.addEventListener('DOMContentLoaded',pointerOnly);
 const visible=el=>!homeUtility(el)&&!el.disabled&&!el.closest('[hidden]')&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden';
 const mainMenu=()=>Array.from(document.querySelectorAll('#training-back')).filter(visible);
 const options=()=>{const confirm=document.getElementById('practice-menu-confirm');if(confirm&&!confirm.hidden)return Array.from(confirm.querySelectorAll('button')); const report=document.getElementById('session-report');if(report&&visible(report))return Array.from(report.querySelectorAll('button,a[href]')).filter(visible).concat(mainMenu());const results=document.getElementById('major-view-results');if(results&&visible(results))return [results,...mainMenu()];const setup=document.querySelector('.broadcast-options');if(setup&&!visible(setup))return mainMenu();return Array.from(document.querySelectorAll(selector)).filter(visible);};
 const focus=el=>{document.querySelectorAll('.keyboard-choice').forEach(b=>b.classList.remove('keyboard-choice'));el?.classList.add('keyboard-choice');el?.focus({preventScroll:true});};
 const menuKey=e=>{
 const current=document.activeElement;
 if(homeUtility(current)&&['ArrowLeft','ArrowRight','Escape'].includes(e.key)){
  e.preventDefault();e.stopImmediatePropagation();focus(options()[0]);return;
 }
 if(current?.tagName==='SELECT'){if(e.key==='Enter')e.stopImmediatePropagation();return;}
 if(e.key==='Enter'&&current?.matches(selector)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)current.click();return;}
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
 const list=options();if(!list.length)return;e.preventDefault();e.stopImmediatePropagation();
 // Give the top navigation a predictable route independent of screen geometry.
 if(list.includes(document.getElementById('training-back'))){
  if(e.key==='ArrowUp'&&current?.matches('[data-operation]')){focus(document.getElementById('training-back'));return;}
  if(current?.id==='training-back'&&e.key==='ArrowDown'){focus(list.find(el=>el.matches('[data-operation][aria-pressed="true"]'))||list.find(el=>el.matches('[data-operation]'))||list.find(el=>el!==current));return;}
 }
 if(!list.includes(current)){focus(list.find(x=>x.id==='start'||x.id==='play-ch1')||list[0]);return;}
  const neighbor=window.survivalMenuNeighbor?.(current,e.key);if(neighbor&&list.includes(neighbor)){focus(neighbor);return;}
 if(document.getElementById('session-report')&&!document.getElementById('session-report').hidden&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){focus(list[(list.indexOf(current)+(e.key==='ArrowRight'?1:list.length-1))%list.length]);return;}
 const r=current.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,horizontal=e.key==='ArrowLeft'||e.key==='ArrowRight',sign=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
 const scored=list.filter(el=>el!==current).map(el=>{const q=el.getBoundingClientRect(),dx=q.left+q.width/2-x,dy=q.top+q.height/2-y;return {el,along:(horizontal?dx:dy)*sign,across:Math.abs(horizontal?dy:dx)}}).filter(p=>p.along>3).sort((a,b)=>(a.along+a.across*3)-(b.along+b.across*3));
 focus(scored[0]?.el||list[(list.indexOf(current)+(sign>0?1:list.length-1))%list.length]);
 };document.addEventListener('keydown',menuKey,true);
 document.addEventListener('click',e=>{if(!e.target.closest(selector)||homeUtility(e.target))return;requestAnimationFrame(()=>{const current=document.activeElement;if(!visible(current)||current===document.body){const first=options().find(el=>el.matches('[data-group]'))||options()[0];focus(first);}else if(e.detail===0){focus(current);}});});
 document.addEventListener('pointerdown',()=>document.querySelectorAll('.keyboard-choice').forEach(b=>b.classList.remove('keyboard-choice')));

 // Standard Gamepad mapping: PlayStation Cross/X is button 0.
 let padSeen=false,heldConfirm=false,heldFinish=false,lastDirection='',nextRepeat=0;
 function controller(now){
  const pad=Array.from(window.readGamepads()||[]).find(p=>p?.connected&&p.mapping==='standard');
  if(!pad||document.hidden||(!options().length&&!window.__practiceController?.active())){heldConfirm=false;heldFinish=false;lastDirection='';requestAnimationFrame(controller);return;}
  const pressed=i=>!!pad.buttons[i]?.pressed;
  if(window.releaseOptionsOpen){heldConfirm=pressed(0)||pressed(7);heldFinish=pressed(1);lastDirection='';requestAnimationFrame(controller);return;}
  if(!padSeen){padSeen=true;heldConfirm=pressed(0)||pressed(7);heldFinish=pressed(1);requestAnimationFrame(controller);return;}
  const finish=pressed(1);if(finish&&!heldFinish&&window.__practiceController?.active()&&!window.releaseOptionsOpen){const b=document.getElementById('finish-session');if(b&&!b.disabled&&!b.hidden)b.click();}heldFinish=finish;
  let direction=pressed(14)?'ArrowLeft':pressed(15)?'ArrowRight':pressed(12)?'ArrowUp':pressed(13)?'ArrowDown':'';
  if(!direction){const x=pad.axes[0]||0,y=pad.axes[1]||0;if(Math.max(Math.abs(x),Math.abs(y))>.55)direction=Math.abs(x)>Math.abs(y)?(x<0?'ArrowLeft':'ArrowRight'):(y<0?'ArrowUp':'ArrowDown');}
  if(direction&&(direction!==lastDirection||now>=nextRepeat)){
   const current=document.activeElement;
   if(window.__practiceController?.active()){window.__practiceController.action(direction);}
   else if(current?.tagName==='SELECT'){
    if(direction==='ArrowUp'||direction==='ArrowDown'){current.selectedIndex=Math.max(0,Math.min(current.options.length-1,current.selectedIndex+(direction==='ArrowDown'?1:-1)));current.dispatchEvent(new Event('change',{bubbles:true}));}
    else{const list=options(),i=list.indexOf(current);focus(list[(i+(direction==='ArrowRight'?1:list.length-1))%list.length]);}
   }else menuKey({key:direction,preventDefault(){},stopImmediatePropagation(){}});
   nextRepeat=now+(direction!==lastDirection?350:150);
  }
  lastDirection=direction;
  const confirm=pressed(0)||pressed(7);
  if(confirm&&!heldConfirm){if(window.__practiceController?.active()){window.__practiceController.action('Enter');}else{let target=document.activeElement;if(!options().includes(target)){target=options().find(b=>b.id==='start'||b.id==='play-ch1')||options()[0];focus(target);}if(target?.tagName!=='SELECT')target?.click();}}
  heldConfirm=confirm;requestAnimationFrame(controller);
 }
 requestAnimationFrame(controller);
 const style=document.createElement('style');style.textContent='.keyboard-choice{outline:3px solid #fff3a1!important;outline-offset:4px!important;filter:brightness(1.2)!important;box-shadow:0 0 18px #ffdc6888!important}';document.head.appendChild(style);
})();
