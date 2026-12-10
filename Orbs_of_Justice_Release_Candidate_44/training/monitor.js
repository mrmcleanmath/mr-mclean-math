const inspection={round:0,rows:[],typing:false,token:0,signature:''};
function monitorRecord(){inspection.rows.push(questionText()+' = '+Number(state.digits)+'  OK');document.getElementById('monitor-log').textContent=inspection.rows.join('\n');}
async function monitorFinishRound(done){
 const token=++inspection.token;inspection.typing=true;document.getElementById('monitor-live').hidden=true;const log=document.getElementById('monitor-log'),verdict=document.getElementById('monitor-verdict');log.textContent='';verdict.textContent='';
 document.getElementById('monitor-state').textContent='COMPILING INSPECTION REPORT';
 const delay=ms=>new Promise(r=>setTimeout(r,ms));
 for(const ch of inspection.rows.join('\n')){if(token!==inspection.token||session.ended)return;log.textContent+=ch;await delay(13);}
 await delay(180);document.getElementById('terminal-cursor').hidden=true;
 for(const ch of 'Orb has passed inspection'){if(token!==inspection.token||session.ended)return;verdict.textContent+=ch;await delay(22);}
 verdict.classList.add('passed');document.getElementById('monitor-state').textContent='CLEARED FOR DISPATCH';await delay(750);inspection.typing=false;if(!session.ended&&token===inspection.token)done();
}
function monitorSync(){
 const question=document.getElementById('problem');
 if(question){const cleared=state.roundComplete||session.ended||!!orb.travel;question.style.visibility=cleared?'hidden':'';question.setAttribute('aria-hidden',String(cleared));}
 if(typeof speech!=='undefined'&&typeof briefing!=='undefined'&&briefing.phase==='briefing'&&!speech.comment){
  const last=briefing.line===briefingLines.length-1&&speech.index===speech.pages.length-1;
  const next=document.getElementById('broadcast-next');if(next)next.textContent=last?(speech.typing?'FINISH READING':'REPLAY BRIEFING ↻'):'Next ↵';
 }

 if(inspection.round!==state.round){inspection.round=state.round;inspection.rows=[];inspection.typing=false;inspection.token++;document.getElementById('monitor-log').textContent='';document.getElementById('monitor-verdict').textContent='';document.getElementById('monitor-verdict').classList.remove('passed');document.getElementById('terminal-cursor').hidden=false;document.getElementById('monitor-live').hidden=false;}
 const signature=[state.round,state.solved,state.digits,state.result,state.ready,!!orb.travel,state.roundComplete,session.ended].join('|');if(signature===inspection.signature)return;inspection.signature=signature;
 const field=document.getElementById('monitor-entry'),blocked=!state.ready||!!orb.travel||state.roundComplete||session.ended;field.disabled=blocked;document.getElementById('monitor-delete').disabled=blocked;field.value=state.digits;
 document.getElementById('monitor-orb').textContent='UNIT '+String(state.round).padStart(3,'0');document.getElementById('monitor-count').textContent=String(Math.min(5,state.solved+1)).padStart(2,'0')+' / 05';
 document.getElementById('monitor-notice').textContent=state.result==='wrong'?'RETRY REQUIRED · TYPE A NEW ANSWER':orb.travel?'CONVEYOR TRANSFER IN PROGRESS':state.digits?'PRESS ENTER TO RUN CHECK':'TYPE ANSWER TO BEGIN';
 if(!inspection.typing&&!state.roundComplete)document.getElementById('monitor-state').textContent=orb.travel?'RECEIVING TEST UNIT':'INSPECTION IN PROGRESS';
 document.querySelector('.answer-label').classList.toggle('inactive',blocked);
}
const monitorField=document.getElementById('monitor-entry');
monitorField.addEventListener('keydown',e=>{if(['Enter','Backspace'].includes(e.key)||/^\d$/.test(e.key)){e.preventDefault();e.stopPropagation();if(!e.repeat){input(e.key);monitorSync();}}});
monitorField.addEventListener('beforeinput',e=>{if(e.inputType==='deleteContentBackward'){e.preventDefault();input('Backspace');monitorSync();}else if(e.data&&/^\d+$/.test(e.data)){e.preventDefault();for(const d of e.data)input(d);monitorSync();}});
monitorField.addEventListener('input',()=>{const value=monitorField.value.replace(/\D/g,'').slice(-3);if(!state.ready||orb.travel||state.roundComplete){monitorField.value=state.digits;return;}state.digits='';state.result='';for(const d of value)input(d);if(!value)setDigits();monitorSync();});
document.getElementById('monitor-delete').onclick=()=>{input('Backspace');monitorSync();};
