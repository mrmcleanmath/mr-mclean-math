// Continuous practice: one test unit per session, no five-question interruptions.
function practicePool(){if(session.reviewFacts?.length)return shuffleBag(session.reviewFacts.map(q=>({...q})));const ops=session.operation==='mixed'?['multiply','divide']:[session.operation||'multiply'];return shuffleBag([...session.selected].flatMap(a=>ops.flatMap(op=>Array.from({length:12},(_,i)=>({a,b:i+1,op})))))}
function factKey(q){return q.op+':'+q.a+':'+q.b}
function scheduleTimedRetry(q){
 const key=factKey(q);
 // Keep one upcoming copy of this fact, three questions ahead.
 session.queue=session.queue.filter(item=>factKey(item)!==key);
 if(session.queue.length<3){
  const queued=new Set(session.queue.map(factKey));
  session.queue.push(...practicePool().filter(item=>factKey(item)!==key&&!queued.has(factKey(item))));
 }
 session.queue.splice(3,0,{...q});
}
function preparePractice(){session.queue=practicePool();session.total=session.queue.length;session.completed=new Set();session.missed=new Map();session.attempts=0;session.firstCorrect=0;session.pending=false;session.clockStart=null;session.finishedSet=false;}
chooseQuestion=function(){if(!session.queue?.length)session.queue=practicePool();const q=session.queue.shift();Object.assign(state,q);};
const startWithOperations=startInspection;
startInspection=async function(){if(!state.ready||!session.operation||!session.selected.size||!['opening','briefing'].includes(briefing.phase))return;preparePractice();await startWithOperations();};
startButton.onclick=()=>startInspection();
paceRemarks.timed='90 seconds, Cadet! Keep answering until the clock stops. No inspection breaks. Press Enter to check each answer!';
paceRemarks.untimed='No clock, Cadet! Test every selected fact. Missed ones return for another attempt. Finish when every fact is correct!';
for(const line of briefingLines){if(/five|5 |round/i.test(line[1]))line[1]='Choose your mission: 90 seconds without breaks, or an untimed set where missed facts return until you solve them.';}
const divisionTips={2:'Think of half the total.',3:'How many groups of three fit?',4:'Halve it, then halve again.',5:'Count the groups of five.',6:'Use the six-times fact you know.',7:'Ask: seven times what makes this total?',8:'Halve the total three times.',9:'Think backwards through your nines.',10:'Find how many tens make the total.',11:'Use the matching eleven-times fact.',12:'Ask: twelve times what makes the total?'};
tableComment=function(n){const key=(session.operation||'multiply')+':'+n,count=speech.counts[key]||0;speech.counts[key]=count+1;const lines=session.operation==='divide'?[
'Dividing by '+n+'! '+divisionTips[n]+' You’ve got this, Cadet!',
'Division by '+n+' again! Check your answer by multiplying it by '+n+'.',
'Back to dividing by '+n+'? Good choice. Equal groups, clear thinking, accurate answers!'
]:session.operation==='mixed'?[
'Times '+n+' AND divide by '+n+'! Watch the sign, Cadet. These operations undo each other!',
'Mixed '+n+'s! If '+n+' × 4 = '+(n*4)+', then '+(n*4)+' ÷ '+n+' = 4. Same fact, two directions!',
'Multiplication and division with '+n+'! Build the total, then split it into equal groups. Stay sharp!'
]:tableRemarks[n];sayBroadcast(lines[count%lines.length],['cheerful','thinking-up','potential'][count%3],true);};
allButton.onclick=()=>{const all=session.selected.size===11;session.selected=all?new Set():new Set(Array.from({length:11},(_,i)=>i+2));lastFactorClick=null;refreshChoices();if(!all&&briefing.phase==='briefing')sayBroadcast(session.operation==='divide'?'ALL the division tables! Every divisor from 2 to 12. That’s a bold assignment, Cadet!':session.operation==='mixed'?'ALL tables, BOTH operations! Multiplication and division from 2 to 12. Now THAT is a full mission!':'ALL the multiplication tables! From twos to twelves. Let’s put those skills to the test, Cadet!','shocked',true);};
const originalInput=input;input=function(key){if(session.ended||session.pending)return;if(session.mode==='timed'&&session.clockStart!==null&&performance.now()-session.clockStart>=(session.duration||90)*1000){session.elapsed=(session.duration||90);finishSession();return;}originalInput(key);};
submit=function(){if(!state.ready||session.ended||session.pending||orb.travel||!orb.visible||!state.digits)return;session.attempts++;const q={a:state.a,b:state.b,op:state.op},key=factKey(q),correct=Number(state.digits)===expectedAnswer();
 if(!correct){const prior=session.missed.get(key);session.missed.set(key,{text:questionText(),answer:expectedAnswer(),count:(prior?.count||0)+1});rejectAnswer();if(session.mode==='timed')scheduleTimedRetry(q);else session.queue.push(q);session.pending=true;const run=session.runId;$('feedback').textContent='Not quite — this fact will return. Keep going!';setTimeout(()=>{if(run!==session.runId||session.ended)return;session.pending=false;nextProblem();inspection.signature='';},650);return;}
 session.correct++;if(!session.missed.has(key))session.firstCorrect++;session.completed.add(key);state.solved++;state.successUntil=performance.now()/1000+.4;state.motion=performance.now()/1000;state.result='';monitorRecord();
 if(session.mode!=='timed'&&!session.queue.length){session.finishedSet=true;finishSession();return;}
 nextProblem();$('feedback').textContent='Correct! Keep going.';
};
updateRound=function(){$('travel').textContent=session.mode==='timed'?session.correct+' CORRECT':(session.completed?.size||0)+' / '+(session.total||0)+' FACTS';};
sessionTick=function(){if(session.ended||briefing.phase!=='practice'||orb.travel||!orb.visible)return;if(session.clockStart===null)session.clockStart=performance.now();session.elapsed=(performance.now()-session.clockStart)/1000;timer.textContent=session.mode==='timed'?formatTime(Math.max(0,Math.ceil((session.duration||90)-session.elapsed))):'UNTIMED';if(session.mode==='timed'&&session.elapsed>=(session.duration||90))finishSession();};
monitorRecord=function(){inspection.rows.push(questionText()+' = '+Number(state.digits)+'  OK');$('monitor-log').textContent=inspection.rows.slice(-3).join('\n');};
const syncInspection=monitorSync;monitorSync=function(){syncInspection();$('monitor-count').textContent=session.mode==='timed'?session.correct+' CORRECT':(session.completed?.size||0)+' / '+(session.total||0)+' FACTS';if(session.pending)$('monitor-notice').textContent='RETRY LATER · KEEP GOING';};
finishSession=function(){if(session.ended)return;session.ended=true;state.ready=false;session.pending=false;updateControls();if(session.mode==='timed'&&session.elapsed>=(session.duration||90))timer.textContent='0:00';$('session-title').textContent=session.finishedSet?'All selected facts complete!':session.mode==='timed'&&session.elapsed>=(session.duration||90)?'Time’s up!':'Practice stopped';const accuracy=session.attempts?Math.round(session.correct/session.attempts*100):0;$('session-summary').textContent=(session.operation==='mixed'?'Mixed operations':session.operation==='divide'?'Division':'Multiplication')+' · '+session.correct+' correct / '+session.attempts+' attempts · '+accuracy+'% accuracy'+(session.mode==='timed'?'':' · '+(session.completed?.size||0)+' / '+session.total+' facts completed');let detail=$('practice-review');if(!detail){detail=document.createElement('p');detail.id='practice-review';$('session-summary').after(detail);}detail.textContent=session.missed?.size?'Facts to keep practising: '+[...session.missed.values()].map(x=>x.text+' = '+x.answer+' (missed '+x.count+')').join('; '):'No missed answers.';detail.style.cssText='max-height:25vh;overflow:auto;line-height:1.5';$('session-report').hidden=false;$('session-return').focus();};
finishButton.onclick=()=>finishSession();
$('submit').onclick=()=>input('Enter');
briefingLines[2][1]='Type your answer, then press Enter. A missed fact glows red and returns later for another attempt.';
briefingLines[3][1]='Watch the monitor for your progress. The results will show which facts need more practice. Ready, Cadet?';

// Focused review retains the exact fact and operation, not the whole table.
const missedPracticeButton=document.createElement('button');
missedPracticeButton.id='practice-missed';missedPracticeButton.textContent='Practice missed questions';missedPracticeButton.hidden=true;
$('replay-session').after(missedPracticeButton);
missedPracticeButton.style.cssText='margin:8px;max-width:100%;white-space:normal';
const finishWithResults=finishSession;
finishSession=function(){finishWithResults();missedPracticeButton.hidden=!session.missed?.size;};
const resetWithScene=resetTraining;
resetTraining=function(replay=false){if(!replay)session.reviewFacts=null;resetWithScene(replay);};
missedPracticeButton.onclick=()=>{
 if(!session.ended||!session.missed?.size)return;
 const facts=[...session.missed.keys()].map(key=>{const [op,a,b]=key.split(':');return {op,a:Number(a),b:Number(b)}});
 const operation=session.operation;
 resetTraining(false);
 session.reviewFacts=facts;session.operation=operation;session.mode='untimed';
 showOperationStage();refreshChoices();startInspection();
};
// Keep each results action together when the phone layout wraps.
$('session-return').style.display='inline-block';
$('session-return').style.whiteSpace='nowrap';
