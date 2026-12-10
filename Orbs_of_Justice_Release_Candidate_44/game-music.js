/* Original stereo samples; battle uses an audio-clock buffer loop, not media-element repeat. */
(()=>{
 const intro=new Audio('audio/comic-music.mp3');intro.preload='auto';intro.loop=true;AudioPreferences.subscribe(v=>intro.muted=!v.music);
 let ctx=null;try{ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:.12});}catch{}
 const gain=ctx?.createGain(),recordGain=ctx?.createGain();if(gain){gain.connect(recordGain);recordGain.connect(window.AudioPreferences.output(ctx,'music'));}
 let buffer=null,source=null,offset=0,startedAt=0,decodeError=null;
 let gainTarget=NaN,introTarget=NaN,sourceStarts=0,gainUpdates=0;
 let userUnlocked=false,contextTransition=null,wantAudio=false;
 function setMusicRunning(wanted){
  wantAudio=!!wanted;if(!ctx||contextTransition)return;
  if((wantAudio&&ctx.state==='running')||(!wantAudio&&ctx.state==='suspended'))return;
  const run=wantAudio;
  contextTransition=(run?ctx.resume():ctx.suspend()).catch(()=>{}).finally(()=>{
   contextTransition=null;
   if(wantAudio!==run)setMusicRunning(wantAudio);
   else if(run&&ctx.state==='running')pump();
  });
 }
 let current=null,battleStarted=false,last=null,blocked=false,pending=false,volume=0,duckStart=-Infinity,duckEnd=-Infinity;
 const ready=new Promise(resolve=>{const script=document.createElement('script');script.src='battle-music-data.js';script.onload=async()=>{try{const encoded=window.BATTLE_MUSIC_DATA;delete window.BATTLE_MUSIC_DATA;const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));if(!ctx)throw Error('Web Audio unavailable');buffer=await ctx.decodeAudioData(bytes.buffer);}catch(e){decodeError=String(e);console.warn('Battle music:',e);}finally{script.remove();resolve();if(last)update(last);}};script.onerror=()=>{decodeError='Unable to load battle music data';script.remove();resolve();};document.head.appendChild(script);});
 function position(){return buffer?(offset+(source?ctx.currentTime-startedAt:0))%buffer.duration:0;}
 function pauseBattle(){if(!source)return;offset=position();const old=source;source=null;old.onended=null;try{old.stop();}catch{}old.disconnect();}
 function select(id){if(id===current)return;clearRecordDuck();intro.pause();intro.currentTime=0;pauseBattle();offset=0;if(ctx&&gain){gain.gain.cancelScheduledValues(ctx.currentTime);gainTarget=NaN;}current=id;blocked=false;if(id)document.dispatchEvent(new CustomEvent('game-music-selected',{detail:id}));}
 function pump(){if(!current||document.hidden||last?.paused)return;
  if(current==='battle'){if(userUnlocked)setMusicRunning(true);if(source||!buffer||ctx.state!=='running')return;source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=buffer.duration;source.connect(gain);startedAt=ctx.currentTime;source.start(0,offset);sourceStarts++;return;}
  if(blocked||pending||!intro.paused)return;pending=true;intro.play()?.then(()=>{if(current!=='intro'||document.hidden||last?.paused)intro.pause();}).catch(()=>{blocked=true;}).finally(()=>{pending=false;});
 }
 function update(s){last=s;let id=null,v=0;
  if(s.intro){if(s.phase==='comic'){id='intro';v=.42*(s.scene===5?1-.3*Math.min(1,s.time/5.5):1);}else if(s.phase==='pagezoom'){id='intro';v=.42*(.7-.15*Math.min(1,s.zoom/2));}else if(s.phase==='landing'&&s.flight<6.2){id='intro';v=.42*.55*Math.max(0,1-s.flight/6.2);}}
  else if(battleStarted&&['playing','between','fastball','finale'].includes(s.state)){id='battle';v=.52*(s.finaleGain??1);}
  select(id);volume=v;if(!id)return;
  if(id==='battle'){if(Math.abs(v-gainTarget)>.0001||!Number.isFinite(gainTarget)){gain.gain.setTargetAtTime(v,ctx.currentTime,.015);gainTarget=v;gainUpdates++;}}else if(v!==introTarget){intro.volume=v;introTarget=v;}
  if(s.paused||document.hidden){intro.pause();setMusicRunning(false);}else pump();
 }
 async function unlock(){userUnlocked=true;blocked=false;if(!document.hidden&&!last?.paused)setMusicRunning(true);await contextTransition;pump();}
 function duckVoice(seconds){
  if(!ctx||!gain||current!=='battle')return;
  const t=ctx.currentTime,base=.52,floor=base*.875;
  // Schedule once on the render thread; frame stalls cannot step this fade.
  const p=gain.gain;
  if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);}
  p.linearRampToValueAtTime(floor,t+.15);
  p.setValueAtTime(floor,t+Math.max(.15,seconds));
  p.linearRampToValueAtTime(base,t+Math.max(.15,seconds)+.45);
 }
 function duckRecord(seconds){if(!ctx||!recordGain||current!=='battle')return;const t=ctx.currentTime,p=recordGain.gain;if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);}p.linearRampToValueAtTime(.18,t+.12);p.setValueAtTime(.18,t+Math.max(.12,seconds));p.linearRampToValueAtTime(1,t+Math.max(.12,seconds)+.55);}
 function clearRecordDuck(){if(recordGain){recordGain.gain.cancelScheduledValues(ctx.currentTime);recordGain.gain.setValueAtTime(1,ctx.currentTime);}}
 function audioStats(){try{return ctx?.playbackStats?.toJSON?.()||null;}catch{return null;}}
 // Device changes or mobile audio interruptions may suspend a context.
 // Resume the existing loop instead of replacing its source or losing position.
 if(ctx)ctx.addEventListener('statechange',()=>{if(userUnlocked&&!document.hidden&&!last?.paused&&current&&['suspended','interrupted'].includes(ctx.state))setMusicRunning(true);});
 document.addEventListener('pointerdown',unlock,true);document.addEventListener('keydown',unlock,true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){intro.pause();setMusicRunning(false);}else if(last)update(last);});
 window.GameMusic={ready,update,duckVoice,duckRecord,beginBattle:()=>{battleStarted=true;},resetBattle:()=>{duckStart=duckEnd=-Infinity;battleStarted=false;if(current==='battle')select(null);},unlock,stop:()=>{duckStart=duckEnd=-Infinity;battleStarted=false;select(null);volume=0;},snapshot:()=>({recordGain:recordGain?.gain.value,sourceStarts,gainUpdates,playbackStats:audioStats(),baseLatency:ctx?.baseLatency,contextState:ctx?.state,sampleRate:ctx?.sampleRate,current,battleStarted,volume,paused:current==='battle'?(!source||!!last?.paused||document.hidden):current==='intro'?intro.paused:true,time:current==='battle'?position():current==='intro'?intro.currentTime:0,loopEngine:'Web Audio buffer',ready:{intro:{ready:intro.readyState,duration:intro.duration,error:intro.error?.message||null},battle:{ready:buffer?4:0,duration:buffer?.duration||0,channels:buffer?.numberOfChannels||0,sampleRate:buffer?.sampleRate||0,error:decodeError}}})};
})();
