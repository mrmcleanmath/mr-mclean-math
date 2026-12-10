/* Original Jessie clips, sequenced by the end of the ringing sound. */
(()=>{'use strict';
 const AC=window.AudioContext||window.webkitAudioContext,ctx=AC?new AC():null,buffers={},voices=new Set(),events=[],timeline=[];
 const mark=(event,extra={})=>timeline.push({event,time:performance.now(),...extra});
 const output=ctx?AudioPreferences.output(ctx,'sfx'):null,limiter=ctx?.createDynamicsCompressor();if(limiter){limiter.threshold.value=-1;limiter.knee.value=3;limiter.ratio.value=20;limiter.attack.value=.001;limiter.release.value=.08;limiter.connect(output);}
 let loop=null,wantsConnection=false,sequence=0;
 const music=new Audio(window.SURVIVAL_JESSIE_MUSIC);music.loop=true;music.preload='auto';let leaving=false,leavePromise=null;
 const musicGain=ctx?.createGain();if(ctx){musicGain.gain.value=.4;ctx.createMediaElementSource(music).connect(musicGain);musicGain.connect(AudioPreferences.output(ctx,'music'));}
 async function startMusic(){if(!ctx||ctx.state!=='running'||!wantsConnection||leaving||document.hidden)return;try{await music.play();}catch{}}
 const ready=ctx?Promise.all(Object.entries(SURVIVAL_JESSIE_SOUNDS).map(async([id,a])=>{const bytes=Uint8Array.from(atob(a.data.split(',')[1]),c=>c.charCodeAt(0));let b=await ctx.decodeAudioData(bytes.buffer);if(a.trimEnd){const n=Math.min(b.length,Math.round(a.trimEnd*b.sampleRate)),cut=ctx.createBuffer(b.numberOfChannels,n,b.sampleRate);for(let c=0;c<b.numberOfChannels;c++)cut.copyToChannel(b.getChannelData(c).subarray(0,n),c);b=cut;}buffers[id]=b;})).catch(()=>{}):Promise.resolve();
 const loops={};function loopSample(id){if(loops[id])return loops[id];const b=buffers[id],fade=Math.min(Math.round(b.sampleRate*.03),Math.floor(b.length/4)),n=b.length-fade,out=ctx.createBuffer(b.numberOfChannels,n,b.sampleRate);for(let c=0;c<b.numberOfChannels;c++){const src=b.getChannelData(c),dst=out.getChannelData(c);dst.set(src.subarray(fade));for(let i=0;i<fade;i++){const t=i/fade;dst[n-fade+i]=src[b.length-fade+i]*(1-t)+src[i]*t;}}return loops[id]=out;}
 function play(id,repeating=false){
  if(!ctx||ctx.state!=='running'||!AudioPreferences.get('sfx')||document.hidden||!buffers[id])return null;
  for(const old of voices)if(old.id===id&&!repeating){try{old.s.stop()}catch{}}
  const a=SURVIVAL_JESSIE_SOUNDS[id],s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=repeating?loopSample(id):buffers[id];s.loop=repeating;s.playbackRate.value=a.rate;g.gain.value=a.gain;s.connect(g);g.connect(limiter);
  let resolve;const v={s,g,id,done:new Promise(r=>resolve=r)};voices.add(v);s.onended=()=>{voices.delete(v);s.disconnect();g.disconnect();mark(id+':end');resolve();};s.start();events.push(id);mark(id+':start');return v;
 }
 function typing(on){if(!on){if(loop){try{loop.s.stop()}catch{}loop=null;}return;}if(!loop)loop=play('typing',true);}
 async function unlock(){if(!ctx||leaving)return;try{await ctx.resume();await ready;void startMusic();}catch{}}
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 async function connect(onOpen,onRing){
  const token=++sequence;wantsConnection=true;await ready;
  if(leaving||token!==sequence)return;
  if(ctx){try{await Promise.race([ctx.resume(),wait(80)]);}catch{}}
  if(leaving||token!==sequence)return;void startMusic();mark('ring');
  const ringing=play('incomingCall');onRing?.();
  // Muted/autoplay-blocked visits keep the same visual cadence, without a late ring on the next click.
  if(ringing)await ringing.done;else await wait(1000*(buffers.incomingCall?.duration||1.2)/(SURVIVAL_JESSIE_SOUNDS.incomingCall.rate||1));
  if(leaving||token!==sequence)return;
  play('hologramOpen');mark('projection');onOpen?.();
 }
 function stop(){sequence++;typing(false);music.pause();for(const v of voices){try{v.s.stop()}catch{}}}
 function leave(){if(leavePromise)return leavePromise;leaving=true;sequence++;typing(false);if(ctx&&musicGain){musicGain.gain.cancelScheduledValues(ctx.currentTime);musicGain.gain.setValueAtTime(musicGain.gain.value,ctx.currentTime);musicGain.gain.linearRampToValueAtTime(0,ctx.currentTime+.3);}leavePromise=new Promise(resolve=>setTimeout(()=>{stop();resolve();},320));return leavePromise;}
 document.addEventListener('pointerdown',unlock,true);document.addEventListener('keydown',unlock,true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(wantsConnection&&!leaving)void unlock();});
 window.SurvivalJessieAudio={play,typing,connect,stop,leave,ready,snapshot:()=>({state:ctx?.state,events:[...events],timeline:[...timeline],active:[...voices].map(v=>v.id),ready:Object.keys(buffers),music:{playing:!music.paused,loop:music.loop,time:music.currentTime,duration:music.duration,level:musicGain?.gain.value,leaving}})};
})();
