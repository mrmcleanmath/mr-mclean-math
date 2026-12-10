// Small, ordered lifts use the existing authored finger-opening poses.
// Returning to the original grip is the contact; fingers never curl beyond it.
const thinking={start:-100,next:0,side:'L',values:[0,0,0,0],last:0};
function startThinkingTap(){thinking.start=performance.now()/1000;thinking.next=thinking.start+7+Math.random()*3;thinking.side=thinking.side==='L'?'R':'L'}
function applyThinkingTap(poses,t,opening){
 const eligible=opening<.001&&!orb.travel&&orb.visible&&!state.result&&t-state.motion>2.5;
 if(eligible&&t>thinking.next)startThinkingTap();
 const dt=Math.min(.05,Math.max(0,t-thinking.last));thinking.last=t;
 const released=poseSample('OrbForge_ReleaseHands',1),order=['Pinky','Ring','Middle','Index'];
 let active=null;
 for(let k=0;k<4;k++){
  const phase=(t-thinking.start-k*.46)/.42;
  const pulse=eligible&&phase>0&&phase<1?Math.sin(Math.PI*phase)**2:0;
  thinking.values[k]+=(pulse*.80-thinking.values[k])*(1-Math.exp(-dt*35));
  const i=heroData.nodes.findIndex(n=>n.name===thinking.side+'_'+order[k]);
  if(i>=0)poses[i].rotation=qslerp(poses[i].rotation,released[i].rotation,thinking.values[k]);
  if(thinking.values[k]>.035)active=order[k];
 }
 window.__tester.thinkingTap={side:thinking.side,active,weights:thinking.values.slice(),eligible};
}
function wrongAnswerShake(t){
 const elapsed=t-state.motion;
 if(state.result!=='wrong'||elapsed<0||elapsed>1.8)return 0;
 return Math.sin(elapsed*9)*Math.sin(Math.PI*elapsed/1.8)*.13;
}
