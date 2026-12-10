/* Shared persistent audio preferences; approved track/effect levels stay intact. */
(()=>{
 const key='ooj-audio-settings-v1',listeners=new Set(),gates=[];let values={music:true,sfx:true};
 function read(){try{const v=JSON.parse(localStorage.getItem(key)||'{}');values={music:v.music!==false,sfx:v.sfx!==false};}catch{}}
 read();
 function notify(){for(const {node,kind,ctx} of gates){node.gain.cancelScheduledValues(ctx.currentTime);node.gain.setTargetAtTime(values[kind]?1:0,ctx.currentTime,.015);}for(const fn of listeners)fn({...values});}
 window.AudioPreferences={get:kind=>values[kind]!==false,set(kind,on){if(!['music','sfx'].includes(kind))return;values[kind]=!!on;try{localStorage.setItem(key,JSON.stringify(values));}catch{}notify();},subscribe(fn){listeners.add(fn);fn({...values});return()=>listeners.delete(fn);},output(ctx,kind){if(!ctx)return null;const node=ctx.createGain();node.gain.value=values[kind]?1:0;node.connect(ctx.destination);gates.push({node,kind,ctx});return node;},snapshot:()=>({...values,outputs:gates.map(g=>({kind:g.kind,value:g.node.gain.value}))})};
 addEventListener('storage',e=>{if(e.key===key){read();notify();}});
 // Keep keyboard input inside audio Options instead of activating menu/game shortcuts behind it.
 document.addEventListener('keydown',e=>{const d=document.querySelector('#releaseOptions[open]');if(!d)return;e.stopImmediatePropagation();const items=[...d.querySelectorAll('input,button')];if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();const step=e.key==='ArrowDown'?1:-1;items[(items.indexOf(document.activeElement)+step+items.length)%items.length].focus();}else if(e.key==='Enter'&&document.activeElement?.matches('input[data-audio]')){e.preventDefault();document.activeElement.click();}},true);
 function controls(parent,before){const group=document.createElement('fieldset');group.className='release-audio-options';group.innerHTML='<legend>AUDIO</legend><label><span>Music</span><input type="checkbox" data-audio="music"></label><label><span>Sound effects</span><input type="checkbox" data-audio="sfx"></label>';parent.insertBefore(group,before||null);for(const input of group.querySelectorAll('input'))input.onchange=()=>AudioPreferences.set(input.dataset.audio,input.checked);AudioPreferences.subscribe(v=>group.querySelectorAll('input').forEach(i=>i.checked=v[i.dataset.audio]));}
 function mount(){const phone=document.getElementById('phone39Options'),pc=document.getElementById('pcCameraOptions');let found=false;
  for(const d of [phone,pc])if(d){controls(d,d.querySelector('#phone39OptionsClose,#pcCameraDone'));found=true;}
  if(found)return;
  const button=document.createElement('button');button.id='releaseOptionsButton';button.textContent='OPTIONS';button.setAttribute('aria-haspopup','dialog');
  const dialog=document.createElement('dialog');dialog.id='releaseOptions';dialog.setAttribute('aria-labelledby','releaseOptionsTitle');dialog.innerHTML='<h2 id="releaseOptionsTitle">OPTIONS</h2><button class="release-options-done">DONE</button>';document.body.append(button,dialog);controls(dialog,dialog.querySelector('button'));
  button.onclick=()=>{window.releaseOptionsOpen=true;document.dispatchEvent(new Event('release-options-open'));dialog.showModal();dialog.querySelector('input').focus();};dialog.querySelector('button').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{window.releaseOptionsOpen=false;document.dispatchEvent(new Event('release-options-close'));button.focus();});
 }
 document.addEventListener('DOMContentLoaded',mount);
})();
