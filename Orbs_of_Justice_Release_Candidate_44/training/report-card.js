
(()=>{
const report=document.getElementById('session-report'),card=report.firstElementChild;
const title=document.getElementById('session-title'),summary=document.getElementById('session-summary');
const head=document.createElement('div');head.className='report-head';
const heading=document.createElement('div');heading.innerHTML='<div class="report-kicker">ORB INSPECTION / RUN REPORT</div>';
heading.append(title);
const mode=document.createElement('div');mode.className='report-mode';heading.append(mode);
const score=document.createElement('div');score.className='report-score';head.append(heading,score);card.prepend(head);
const stats=document.createElement('div');stats.className='report-stats';head.after(stats);
const vault=document.createElement('div');vault.className='report-vault';stats.after(vault);
const actions=document.createElement('div');actions.className='report-actions';
actions.append(document.getElementById('replay-session'),document.getElementById('session-return'));card.append(actions);
function render(){
 if(report.hidden)return;
 const challengeMode=typeof fairCourse!=='undefined'&&fairCourse.enabled;
 const correct=Number(session.correct)||0,attempts=Number(session.attempts)||0,orbs=Number(session.orbs)||0;
 const accuracy=attempts?Math.round(correct/attempts*100):0;
 title.textContent='Orb Inspection Report';
 score.classList.toggle('is-accuracy',!challengeMode);
 mode.textContent=challengeMode?'CHALLENGE · '+fairStageName():((session.operation==='mixed'?'Mixed operations':session.operation==='divide'?'Division':'Multiplication')+' · '+(session.mode==='timed'?'Timed practice':'Untimed practice'));
 score.innerHTML='<small>'+(challengeMode?'ORBS EARNED':'ANSWER ACCURACY')+'</small><strong>'+(challengeMode?orbs:attempts?accuracy+'%':'—')+'</strong>';
 const elapsed=Math.max(0,Math.floor(session.elapsed||0)),time=Math.floor(elapsed/60)+':'+String(elapsed%60).padStart(2,'0');
 const values=challengeMode?[['Correct answers',correct],['Accuracy',attempts?accuracy+'%':'—'],['Stage reached',fairStageName()],['Time',time]]:[['Correct answers',correct],['Attempts',attempts],['Facts completed',session.completed?.size||0],['Time',time]];
 stats.replaceChildren(...values.map(([label,value])=>{const e=document.createElement('div');e.className='report-stat'+(label==='Accuracy'?' is-accuracy':'');const a=document.createElement('small'),b=document.createElement('strong');a.textContent=label;b.textContent=value;if(String(value).length>8)b.style.fontSize='18px';e.append(a,b);return e}));
 vault.innerHTML='<div class="report-vault-title"><span>MISSION-READY ORBS</span><span>'+orbs+' EARNED</span></div><div class="report-orbs"></div>';
 const lane=vault.lastElementChild;
 for(let i=0;i<Math.min(orbs,10);i++){const e=document.createElement('div');e.className='report-orb';e.textContent='000';e.setAttribute('aria-label','Earned orb '+(i+1));lane.append(e)}
 if(orbs>10){const e=document.createElement('span');e.className='report-extra';e.textContent='+'+(orbs-10)+' more';lane.append(e)}
 if(!orbs){const e=document.createElement('span');e.className='report-empty';e.textContent=challengeMode?'Your next shipment starts with one orb. Ready to try again?':'Keep practising. Every correct answer builds confidence.';lane.append(e)}
}
new MutationObserver(render).observe(report,{attributes:true,attributeFilter:['hidden']});
})();
