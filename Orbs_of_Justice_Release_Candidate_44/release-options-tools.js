/* Local controls guide and an explicit, game-only progress reset. */
(()=>{'use strict';
 const selectors='#releaseOptions,#pcCameraOptions,#phone39Options';
 const dialog=()=>[...document.querySelectorAll(selectors)].find(d=>d.open);
 const visible=e=>!e.disabled&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
 const choices=d=>[...d.querySelectorAll('button,input,summary')].filter(e=>e.id!=='screenFullscreen'&&visible(e));
 const keys=['cc-survival-v1','cc-chapter1-complete-v1','cc.orbforge.progress.v1','CannonChains-v20HQ-seen-instructions','ooj-audio-settings-v1','cc-ch1-graphics-v1','cc-maths-settings-v1','cc-pc-camera-view-v1','phoneCloseView','CannonChains-v20HQ-orb-input','CannonChains-v20EY-SelectedSky'];
 const computer=[
 ['Arena & Survival',[
 ['Move','W A S D or arrow keys'],['Jump','Space or + (number pad)'],['Target an enemy','Click the enemy'],['Next target','J · Right Shift · /'],['Previous target','F · Left Shift'],['Cancel target','− (minus)'],['Enter an answer','Number keys or number pad'],['Erase / clear answer','Backspace / Delete'],['Throw / confirm / Ready','Enter'],['Cycle attack modes','Tab · R · *'],['Multi Throw on / off','C or its button'],['Super Orb','Cycle attack modes, or click the orb'],['Rotate camera','Drag the arena, or Q / E'],['Zoom','Mouse wheel or camera zoom buttons'],['Pause / resume','P or Esc']]],
 ['Practice', [['Enter answer','Number keys or number pad'],['Submit','Enter'],['Erase','Backspace'],['Finish session','Click Finish']]],
 ['Menus, Jessie & comic',[['Choose / confirm','Arrow keys / Enter'],['Comic next / back','Enter, Space or → / ←'],['Skip comic','Esc']]]
 ];
 const controller=[
 ['Arena & Survival',[
 ['Move','Left stick'],['Rotate camera','Right stick'],['Jump','□ Square'],['Next / previous target','R1 / L1'],['Cancel target or active ability','○ Circle'],['Choose digit column','D-pad ← / →'],['Change digit','D-pad ↑ / ↓'],['Throw / confirm / Ready','✕ Cross or R2'],['Cycle attack modes','L2'],['Activate Multi Throw','L3 (press left stick)'],['Activate Super Orb','R3 (press right stick)'],['Auto View / Close-up','△ Triangle'],['Pause / resume','Options']]],
 ['Practice',[['Choose digit / change digit','D-pad ← → / ↑ ↓'],['Submit','✕ Cross or R2'],['Finish session','○ Circle']]],
 ['Menus, Jessie & comic',[['Choose','D-pad or left stick'],['Confirm / continue','✕ Cross or R2'],['Skip comic','○ Circle'],['Comic auto on / off','□ Square or Options']]]
 ];
 function tables(data){return data.map(([title,rows])=>'<h3>'+title+'</h3><table><tbody>'+rows.map(([action,binding])=>'<tr><th scope="row">'+action+'</th><td>'+binding+'</td></tr>').join('')+'</tbody></table>').join('');}
 function page(d,name){d.dataset.optionsPage=name;for(const el of d.querySelectorAll(':scope > .options-page'))el.hidden=el.dataset.page!==name;d.scrollTop=0;choices(d)[0]?.focus();}
 function back(d){if(d.dataset.optionsPage!=='main'){const from=d.dataset.optionsPage;page(d,'main');d.querySelector(from==='controls'?'[data-show-controls]':'[data-show-reset]')?.focus();}else d.close();}
 // Registered before gameplay handlers, so reading the guide cannot move/fire the hero.
 window.addEventListener('keydown',e=>{const d=dialog();if(!d)return;e.stopImmediatePropagation();
  if(e.key==='Escape'){e.preventDefault();back(d);return;}
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const list=choices(d),i=list.indexOf(document.activeElement),step=['ArrowDown','ArrowRight'].includes(e.key)?1:-1;const next=list[(i+step+list.length)%list.length];next?.focus();next?.scrollIntoView({block:'nearest'});}
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat&&choices(d).includes(document.activeElement))document.activeElement.click();}
 },true);
 function mount(){for(const d of document.querySelectorAll(selectors)){
  if(d.dataset.toolsMounted)return;d.dataset.toolsMounted='true';d.dataset.optionsPage='main';d.classList.add('options-tools');
  const main=document.createElement('div');main.className='options-page';main.dataset.page='main';main.append(...d.childNodes);d.append(main);
  const links=document.createElement('div');links.className='options-tools-links';links.innerHTML='<button data-show-controls>CONTROLS</button><button data-show-reset>CLEAR GAME PROGRESS</button>';main.insertBefore(links,main.querySelector('#phone39OptionsClose,#pcCameraDone,.release-options-done'));
  const guide=document.createElement('section');guide.className='options-page options-guide';guide.dataset.page='controls';guide.hidden=true;guide.innerHTML='<h2>CONTROLS</h2><div class="control-tabs" role="tablist" aria-label="Control device"><button id="guide-keyboard-tab" role="tab" data-controls="computer" aria-controls="guide-computer">COMPUTER</button><button id="guide-controller-tab" role="tab" data-controls="controller" aria-controls="guide-controller">CONTROLLER</button></div><div id="guide-computer" role="tabpanel" aria-labelledby="guide-keyboard-tab">'+tables(computer)+'</div><div id="guide-controller" role="tabpanel" aria-labelledby="guide-controller-tab" hidden><p class="guide-note">PlayStation buttons · Right stick scrolls this guide</p>'+tables(controller)+'</div><button class="options-back" data-options-back>BACK TO OPTIONS</button>';
  const reset=document.createElement('section');reset.className='options-page options-reset';reset.dataset.page='reset';reset.hidden=true;reset.innerHTML='<h2>CLEAR GAME PROGRESS?</h2><p>This resets your Survival unlock, all best scores, Practice achievements and game settings on this browser.</p><p>Your current run will end and you’ll return to the main menu. Other games and your browsing history are not affected.</p><p><strong>This cannot be undone.</strong></p><p class="reset-error" role="alert" hidden></p><button class="options-back" data-options-back>KEEP MY PROGRESS</button><button class="options-delete" data-delete-progress>DELETE GAME PROGRESS</button>';
  d.append(guide,reset);
  function tab(name){for(const b of guide.querySelectorAll('[data-controls]')){const active=b.dataset.controls===name;b.setAttribute('aria-selected',String(active));guide.querySelector('#guide-'+b.dataset.controls).hidden=!active;}}
  for(const b of guide.querySelectorAll('[data-controls]'))b.onclick=()=>tab(b.dataset.controls);
  tab('computer');links.querySelector('[data-show-controls]').onclick=()=>{page(d,'controls');};links.querySelector('[data-show-reset]').onclick=()=>page(d,'reset');
  for(const b of d.querySelectorAll('[data-options-back]'))b.onclick=()=>back(d);
  reset.querySelector('[data-delete-progress]').onclick=()=>{const error=reset.querySelector('.reset-error');try{for(const key of keys)localStorage.removeItem(key);location.replace('index.html');}catch{error.hidden=false;error.textContent='This browser could not clear the saved progress. Please try again.';}};
  const sync=()=>{window.releaseOptionsOpen=!!dialog();if(!d.open){page(d,'main');}};new MutationObserver(sync).observe(d,{attributes:true,attributeFilter:['open']});
 }
 }
 document.addEventListener('DOMContentLoaded',mount);
 let held=new Set(),lastDirection='',repeatAt=0;
 function poll(now){const p=Array.from(window.readGamepads?.()||[]).find(p=>p?.connected!==false&&p),pressed=i=>!!p?.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.55),down=new Set([0,1,7,9].filter(pressed)),d=dialog();
  if(d&&!document.hidden){if(Math.abs(p?.axes?.[3]||0)>.2)d.scrollTop+=p.axes[3]*12;const tap=i=>down.has(i)&&!held.has(i);if(tap(1)||tap(9))back(d);else if(tap(0)||tap(7)){const list=choices(d);(list.includes(document.activeElement)?document.activeElement:list[0])?.click();}
   let direction=pressed(12)||p?.axes?.[1]<-.55?'up':pressed(13)||p?.axes?.[1]>.55?'down':pressed(14)||p?.axes?.[0]<-.55?'up':pressed(15)||p?.axes?.[0]>.55?'down':'';
   if(direction&&(direction!==lastDirection||now>=repeatAt)){const list=choices(d),i=list.indexOf(document.activeElement),step=direction==='down'?1:-1,next=list[(i+step+list.length)%list.length];next?.focus();next?.scrollIntoView({block:'nearest'});repeatAt=now+(direction===lastDirection?170:350);}lastDirection=direction;
  }else lastDirection='';held=down;requestAnimationFrame(poll);
 }
 requestAnimationFrame(poll);
})();
