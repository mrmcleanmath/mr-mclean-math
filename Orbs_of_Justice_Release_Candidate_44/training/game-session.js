// Integration only: use the Major's chosen table and pace with the approved v10 rig.
const trainingQuery=new URLSearchParams(location.search);
const chosenFactor=Number(trainingQuery.get('factor'));
const session={factor:Number.isInteger(chosenFactor)&&chosenFactor>=2&&chosenFactor<=12?chosenFactor:2,mode:trainingQuery.get('mode')==='timed'?'timed':'untimed',elapsed:0,ended:false,bag:[],facts:0,first:0,correct:0,orbs:0};
session.selected=new Set();session.factorBag=[];session.bags={};session.stats={};
function shuffleBag(b){for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function nextTable(){if(!session.factorBag.length)session.factorBag=shuffleBag([...session.selected]);return session.factorBag.pop()}
function sessionFactor(a=session.factor){if(!session.bags[a]?.length)session.bags[a]=shuffleBag(Array.from({length:11},(_,i)=>i+2));return session.bags[a].pop()}
function readProgress(){try{const p=JSON.parse(localStorage.getItem('cc.orbforge.progress.v1')||'{}');return {mastered:p.mastered||{},totalForged:Number(p.totalForged)||0,bests:p.bests||{}}}catch{return {mastered:{},totalForged:0,bests:{}}}}
function saveProgress(p){try{localStorage.setItem('cc.orbforge.progress.v1',JSON.stringify(p))}catch{}}
function sessionCorrect(){session.correct++;const a=state.op==='divide'?'divide:'+state.a:state.a,s=session.stats[a]||(session.stats[a]={facts:0,first:0});s.facts++;if(state.firstTry)s.first++;if(s.facts===11){const p=readProgress();p.bests[a]=Math.max(p.bests[a]||0,s.first);if(s.first>=10)p.mastered[a]=true;saveProgress(p);s.facts=0;s.first=0;}}
function sessionOrb(){session.orbs++;const p=readProgress();p.totalForged++;saveProgress(p)}
function sessionTick(dt){
 if(session.ended||briefing.phase!=="practice")return;
 if(state.ready&&!orb.travel&&!state.roundComplete&&orb.visible){session.elapsed+=dt;if(session.mode==='timed'&&session.elapsed>=(session.duration||90)){document.getElementById("session-clock").textContent="0:00";finishSession();return}}
 document.getElementById('session-clock').textContent=session.mode==='timed'?formatTime(Math.max(0,Math.ceil((session.duration||90)-session.elapsed))):'Untimed';
}
function finishSession(){
 if(session.ended)return;if(session.challenge&&typeof survival!=='undefined'&&survival.lives<=0)window.GameSfx?.play('lose');session.ended=true;state.ready=false;updateControls();
 const panel=document.getElementById('session-report');panel.hidden=false;
 document.getElementById('session-summary').textContent=(session.operation==='mixed'?'Mixed':session.operation==='divide'?'Division':'Multiplication')+' · Tables '+[...session.selected].sort((a,b)=>a-b).map(n=>(session.operation==='divide'?'÷':'×')+n).join(', ')+' · '+session.correct+' correct answers · '+session.orbs+' orbs tested.';
 document.getElementById('session-title').textContent=session.mode==='timed'&&session.elapsed>=(session.duration||90)?'Time’s up!':'Training complete';
 document.getElementById('session-return').href='orb-training.html?'+new URLSearchParams({factors:[...session.selected].join(','),mode:session.mode});
 document.getElementById('session-return').focus();
}
document.getElementById('training-back').href='orb-training.html?'+new URLSearchParams({factors:[...session.selected].join(','),mode:session.mode});
document.getElementById('finish-session').onclick=finishSession;
document.getElementById('replay-session').onclick=()=>location.reload();
