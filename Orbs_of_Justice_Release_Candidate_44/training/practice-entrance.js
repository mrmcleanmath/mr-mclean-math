/* Practice-only audio and staged TV entrance. Shared by desktop and phone. */
(()=>{
'use strict';
const AC=window.AudioContext||window.webkitAudioContext;
const ctx=AC?new AC():null,buffers={},events=[];let current=null,wanted=null,sequence=0,stopped=false,suppressTV=false,suppressSpeech=false;
const practiceSfxOutput=AudioPreferences.output(ctx,'sfx'),practiceMusicOutput=AudioPreferences.output(ctx,'music');
let typingVoice=null,journeyNotBefore=0;
const effectLimiter=ctx?.createDynamicsCompressor();if(effectLimiter){effectLimiter.threshold.value=-1;effectLimiter.knee.value=3;effectLimiter.ratio.value=20;effectLimiter.attack.value=.001;effectLimiter.release.value=.08;effectLimiter.connect(practiceSfxOutput);}
const audioGate=document.createElement('div');audioGate.id='practice-audio-gate';audioGate.hidden=true;audioGate.innerHTML='<button type="button">TURN ON MONITOR</button><small>Click or press Enter to begin</small>';(document.getElementById('phone-major')||screen).append(audioGate);audioGate.querySelector('button').onclick=()=>unlock();
const log=(event)=>{events.push({event,time:performance.now()});if(events.length>80)events.shift();};
const ready=ctx?Promise.all(Object.entries(window.PRACTICE_AUDIO_ASSETS).map(async([key,value])=>{const bytes=Uint8Array.from(atob(value),c=>c.charCodeAt(0));buffers[key]=await ctx.decodeAudioData(bytes.buffer);})).catch(e=>{console.warn('Practice audio unavailable',e);log('audio-error');}):Promise.resolve();
function fadeOut(seconds=.9){if(!current)return;const voice=current;current=null;const now=ctx.currentTime;voice.gain.gain.cancelScheduledValues(now);voice.gain.gain.setValueAtTime(voice.gain.gain.value,now);voice.gain.gain.linearRampToValueAtTime(0,now+seconds);voice.source.stop(now+seconds+.02);log('fade-'+voice.key);}
function playMusic(key){wanted=key;if(!ctx||ctx.state!=='running'||!buffers[key]||document.hidden)return;if(current?.key===key)return;fadeOut(.5);const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffers[key];source.loop=true;source.connect(gain);gain.connect(practiceMusicOutput);gain.gain.setValueAtTime(.42,ctx.currentTime);source.onended=()=>{source.disconnect();gain.disconnect();};source.start();current={source,gain,key};log('music-'+key);}
function silence(){wanted=null;fadeOut();}
function tv(){if(suppressTV||!ctx||ctx.state!=='running'||!buffers.tv||document.hidden)return;const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffers.tv;gain.gain.value=.65;source.connect(gain);gain.connect(practiceSfxOutput);source.onended=()=>{source.disconnect();gain.disconnect();};source.start();log('tv');}
function effect(id){if(!ctx||ctx.state!=='running'||!buffers[id]||document.hidden)return;const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffers[id];gain.gain.value=id==='countdownA'||id==='countdownB'?.35:.65;source.connect(gain);gain.connect(effectLimiter);source.onended=()=>{source.disconnect();gain.disconnect();};source.start();log('effect-'+id);}
function typing(on){if(!on){if(typingVoice){const v=typingVoice;typingVoice=null;v.gain.gain.setTargetAtTime(0,ctx.currentTime,.008);v.source.stop(ctx.currentTime+.035);log('typing-stop');}return;}if(suppressSpeech||broadcast.hidden||broadcast.classList.contains('entrance-staged')||!broadcast.classList.contains('broadcast-ready')||typingVoice||!ctx||ctx.state!=='running'||!buffers.typing||document.hidden)return;const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffers.typing;source.loop=true;gain.gain.value=2.5;source.connect(gain);gain.connect(effectLimiter);source.onended=()=>{source.disconnect();gain.disconnect();};source.start();typingVoice={source,gain};log('typing-start');}
document.addEventListener('click',e=>{const el=e.target.closest('button,a[href],input[type=checkbox],input[type=radio]');if(el?.matches('#submit,[data-key=ENTER]'))return;if(el?.matches('[data-key]')&&/^(\d|⌫)$/.test(el.dataset.key))return;if(!el||el.disabled||el.closest('[inert]')||el.closest('#practice-audio-gate,#phone-entry')||el.getAttribute('aria-disabled')==='true')return;effect(el.matches('[data-training-path],#inspection-start')?'confirm':'button');},true);
async function unlock(){if(!ctx||stopped)return;try{await ctx.resume();await ready;if(wanted)playMusic(wanted);}catch{}}
window.addEventListener('pointerdown',unlock,{passive:true});window.addEventListener('keydown',unlock);window.addEventListener('gamepadconnected',unlock);
const previousPlay=window.GameSfx?.play;if(window.GameSfx)window.GameSfx.typing=typing;
if(window.GameSfx)window.GameSfx.play=function(id,...args){if(id==='tv')tv();else if(id==='speech'&&(suppressSpeech||broadcast.hidden||broadcast.classList.contains('entrance-staged')||!broadcast.classList.contains('broadcast-ready')))return;else previousPlay?.call(this,id,...args);};
const style=document.createElement('style');style.textContent=`
#practice-audio-gate{position:absolute;inset:0;z-index:90;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#020b10;color:#b8e4ed;text-align:center;padding:18px}#practice-audio-gate[hidden]{display:none}#practice-audio-gate button{padding:14px 22px;border:2px solid #fff1ad;border-radius:8px;color:#33280c;background:linear-gradient(#fff0a0,#eab331);font:900 clamp(14px,1.3vw,22px) system-ui;cursor:pointer}#practice-audio-gate small{font:600 13px system-ui}

#major-broadcast.entrance-wait{opacity:0!important;animation:none!important;pointer-events:none}
#major-broadcast.entrance-staged .broadcast-bubble{visibility:hidden!important}

#major-broadcast.entrance-staged.tv-on{animation-duration:.9s!important}
@keyframes major-materialize{from{opacity:0;filter:brightness(1.7)}to{opacity:1;filter:brightness(1)}}
@media(prefers-reduced-motion:reduce){#major-broadcast.entrance-staged.tv-on,#major-broadcast.entrance-staged.entrance-major #broadcast-portrait{animation-duration:.1s!important}}
#practice-countdown.countdown-go{color:#c7ff9a;text-shadow:0 0 18px #76ed7f88}
@media(prefers-reduced-motion:reduce){#major-broadcast #broadcast-portrait{animation:none!important}#major-broadcast #broadcast-portrait::after{display:none!important}}
/* Keep the LIVE label outside the monitor squash/stretch. */
#major-broadcast.tv-on,#major-broadcast.tv-off{animation:none!important;transform:none!important;filter:none!important;opacity:1}
#major-broadcast.entrance-staged:not(.entrance-major) .broadcast-body{visibility:hidden}
#major-broadcast.tv-on .broadcast-body{animation:tv-close .9s ease-out reverse both;transform-origin:center}
#major-broadcast.tv-off .broadcast-body{animation:tv-close .65s ease-in forwards;transform-origin:center}
#major-broadcast.label-arriving .broadcast-label{animation:major-label-in .30s ease-out both}
#major-broadcast.tv-off .broadcast-label{animation:major-label-out .18s .47s ease-in both}
@keyframes major-label-in{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:translateY(0)}}
@keyframes major-label-out{to{opacity:0}}
@media(prefers-reduced-motion:reduce){#major-broadcast.tv-on .broadcast-body,#major-broadcast.tv-off .broadcast-body,#major-broadcast.label-arriving .broadcast-label,#major-broadcast.tv-off .broadcast-label{animation-duration:.1s}}

.tv-flash.power-on{animation:tv-line .9s ease-out reverse both!important}
#broadcast-portrait{background-color:transparent!important}
@media(prefers-reduced-motion:reduce){#major-broadcast.tv-on,.tv-flash.power-on{animation-duration:.1s!important}}
`;document.head.append(style);
const delay=ms=>new Promise(r=>setTimeout(r,ms));
function cleanEntrance(){sequence++;audioGate.hidden=true;choices.inert=false;startButton.inert=false;broadcast.classList.remove('entrance-wait','entrance-staged','entrance-major','label-arriving');window.practiceEntranceLook=undefined;}
async function enter(){typing(false);const token=++sequence;briefing.phase='powerup';window.practiceEntranceLook=0;choices.inert=true;startButton.inert=true;clearTimeout(speech.timer);speech.token++;speech.typing=false;broadcast.hidden=false;display.hidden=true;broadcast.classList.remove('tv-on','tv-off','broadcast-ready','entrance-major');broadcast.classList.add('entrance-wait','entrance-staged');flash.classList.remove('play','power-on');log('entrance-wait');
 await ready;
 while(!state.ready||document.hidden||(document.getElementById("phone-entry")&&!document.getElementById("phone-entry").hidden)){await delay(80);if(token!==sequence||stopped)return;}
 if(token!==sequence||stopped)return;
 // Never run the opening silently behind a browser autoplay restriction.
 while(ctx&&ctx.state!=='running'){audioGate.hidden=false;await delay(60);if(token!==sequence||stopped)return;}
 audioGate.hidden=true;
 window.practiceEntranceLook=.65;log('hero-look-right');await delay(850);if(token!==sequence)return;
 $('broadcast-portrait').dataset.expression=briefingLines[0][0];broadcast.classList.remove('entrance-wait');broadcast.classList.add('label-arriving');log('label-appears');
 await delay(matchMedia('(prefers-reduced-motion: reduce)').matches?100:300);if(token!==sequence||stopped)return;
 broadcast.classList.add('tv-on','entrance-major');flash.classList.add('power-on');tv();log('tv-on');
 await delay(matchMedia('(prefers-reduced-motion: reduce)').matches?30:190);if(token!==sequence)return;
 playMusic('march');log('major-appears');await delay(760);if(token!==sequence)return;
 broadcast.classList.remove('tv-on');await delay(250);if(token!==sequence)return;
 cleanEntrance();briefing.phase='briefing';broadcast.classList.add('broadcast-ready');showBriefingLine();log('speech-appears');
}
// Keep practice and its clock paused until the visible GO beat has finished.
runCountdown=function(){display.hidden=true;countdown.hidden=false;countdown.classList.remove('countdown-go');const run=session.runId;let elapsed=0,previous=performance.now(),beat=-1;
 function tick(now){if(run!==session.runId||session.ended||briefing.phase!=='countdown')return;const dt=Math.min(.1,Math.max(0,(now-previous)/1000));previous=now;if(!document.hidden&&!window.releaseOptionsOpen)elapsed+=dt;
 if(elapsed>=3.65){countdown.hidden=true;countdown.classList.remove('countdown-go');display.hidden=false;advanceOrb(now/1000);briefing.phase='practice';log('countdown-finished');return;}
 const next=Math.min(3,Math.floor(elapsed));if(next!==beat){beat=next;countdown.textContent=beat===3?'GO!':String(3-beat);countdown.classList.toggle('countdown-go',beat===3);if(beat===3)journeyNotBefore=performance.now()+1000;effect(beat===3?'countdownB':'countdownA');log('countdown-'+countdown.textContent);}
 requestAnimationFrame(tick);
 }tick(previous);
};
// Sound only accepted digit changes, including keyboard, keypad and controller.
const inputBase=input;input=function(key){const version=state.entryVersion;const result=inputBase(key);if((/^\d$/.test(key)||key==='Backspace')&&state.entryVersion!==version)effect('digit');return result;};
if(window.__practiceController){const actionBase=window.__practiceController.action;window.__practiceController.action=function(key){const version=state.entryVersion;const result=actionBase(key);if((key==='ArrowUp'||key==='ArrowDown')&&state.entryVersion!==version)effect('digit');return result;};}
const submitBase=submit;submit=function(){const attempts=session.attempts||0,correct=session.correct||0;const result=submitBase();if(session.attempts>attempts)effect(session.correct>correct?'confirm':'incorrect');return result;};
const startBase=startInspection;
startInspection=async function(...args){if(briefing.phase==='powerup')return;const valid=state.ready&&['opening','briefing'].includes(briefing.phase)&&(fairCourse.enabled||session.operation&&session.selected.size);if(valid){journeyNotBefore=0;cleanEntrance();typing(false);silence();log('start');}return startBase(...args);};
startButton.onclick=()=>startInspection();
const resetBase=resetTraining;
resetTraining=function(replay=false){cleanEntrance();if(wanted!=='march')silence();suppressTV=!replay;suppressSpeech=true;typing(false);try{resetBase(replay);}finally{suppressTV=false;suppressSpeech=false;}if(!replay){if(fairCourse.free)fairCourse.free.selected=[];if(!fairCourse.enabled){session.selected.clear();refreshChoices();}enter();}};
let lastPhase=briefing.phase;
const watcher=setInterval(()=>{if(stopped)return;const phase=briefing.phase;if(phase==='practice'&&!session.ended&&(session.mode==='untimed'||!orb.travel?.intro)){if(!journeyNotBefore)journeyNotBefore=performance.now()+(session.mode==='untimed'?0:1000);if(wanted!=='journey'&&performance.now()>=journeyNotBefore)playMusic('journey');}else if(phase==='debrief'&&lastPhase!=='debrief'){playMusic('march');}lastPhase=phase;if(ctx?.state==='running'&&wanted&&!current)playMusic(wanted);},80);
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){typing(false);ctx.suspend();}else unlock();});
window.addEventListener('pagehide',()=>{stopped=true;sequence++;clearInterval(watcher);wanted=null;typing(false);fadeOut(.01);ctx?.close();});
window.__PRACTICE_AUDIO__={events,ready,unlock,snapshot:()=>({state:ctx?.state,wanted,playing:current?.key,typing:!!typingVoice,gate:!audioGate.hidden,phase:briefing.phase,durations:Object.fromEntries(Object.entries(buffers).map(([k,b])=>[k,b.duration]))})};
enter();unlock();
})();
