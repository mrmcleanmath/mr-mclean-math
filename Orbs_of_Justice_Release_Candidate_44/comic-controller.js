(()=>{
 let previous=new Set(),inputMode=window.isPhoneDevice?.()?'touch':'keyboard';
 window.setComicHintInput=mode=>{inputMode=mode;};
 document.addEventListener('pointerdown',e=>{if(opening.active&&opening.phase==='comic')inputMode=e.pointerType==='touch'?'touch':'keyboard';},true);
 function poll(){
  const current=new Set();let next=false,skip=false,pause=false;
  for(const p of Array.from(window.readGamepads()||[])){
   if(!p||p.connected===false)continue;
   for(const i of [0,1,2,7,9])if(padButton(p,i)){
    const key=p.index+':'+i;current.add(key);
    if(!previous.has(key)){inputMode='pad';if(i===0||i===7)next=true;else if(i===1)skip=true;else pause=true;}
   }
  }
  if(opening.active&&opening.phase==='comic'){
   if(skip)beginOpeningLanding();else if(pause)$('comicPause')?.click();else if(next)advanceOpening();
   const footer=opening.el?.querySelector('footer');
   if(footer){
    let hint=$('comicPadHint');
    if(!hint){hint=document.createElement('small');hint.id='comicPadHint';hint.style.cssText='font:700 11px system-ui;color:#b9eaff;display:block';footer.prepend(hint);}
    const text=inputMode==='pad'?'X / R2: Next · ○: Skip story · □ / Options: Auto story':inputMode==='touch'?'Tap Next / Back · Skip Story to skip':'Enter / Space / →: Next · ←: Back · Esc: Skip story';
    if(hint.textContent!==text)hint.textContent=text;
   }
  }
  previous=current;requestAnimationFrame(poll);
 }
 requestAnimationFrame(poll);
})();
