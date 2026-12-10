// Operation selection and session resets reuse the already loaded scene/assets.
session.operation=null;session.opBag=[];session.runId=0;
function expectedAnswer(){return state.op==='divide'?state.b:state.a*state.b}
function questionText(){return state.op==='divide'?(state.a*state.b)+' ÷ '+state.a:state.a+' × '+state.b}
function chooseQuestion(){state.a=nextTable();if(session.operation==='mixed'){if(!session.opBag.length)session.opBag=shuffleBag(['multiply','divide']);state.op=session.opBag.pop()}else state.op=session.operation||'multiply';state.b=sessionFactor(state.op+':'+state.a)}
function formatTime(seconds){return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')}
const operationPanel=document.createElement('div');operationPanel.className='operation-panel';operationPanel.innerHTML='<div class="choice-title">CHOOSE YOUR OPERATION</div><div class="operation-buttons"><button data-operation="multiply"><b>×</b> Multiply</button><button data-operation="divide"><b>÷</b> Divide</button><button data-operation="mixed"><b>× ÷</b> Mixed</button></div>';
choices.prepend(operationPanel);
const factorParts=[...choices.children].filter(x=>x!==operationPanel);
function showOperationStage(){factorParts.forEach(x=>x.hidden=false);operationPanel.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.operation===session.operation));startButton.disabled=!session.operation||!session.selected.size;choices.querySelectorAll('[data-table]').forEach(b=>b.textContent=(session.operation==='divide'?'÷':'×')+b.dataset.table)}
operationPanel.querySelectorAll('button').forEach(b=>b.onclick=()=>{session.operation=b.dataset.operation;showOperationStage();refreshChoices();if(briefing.phase==='briefing')sayBroadcast(session.operation==='divide'?'Division duty! Pick the numbers you want to divide by, Cadet. Every answer will be a whole number.':session.operation==='mixed'?'Mixed operations! Multiplication AND division. Keep your eyes on the sign, Cadet!':'Multiplication duty! Choose your tables, Cadet. You can select more than one.','pointing',true)});
briefingLines[0][1]='Welcome to Orb Inspection, Cadet! Choose Multiply, Divide or Mixed above, then select your tables.';
const timer=document.getElementById('session-clock');document.querySelector('.terminal-station').appendChild(timer);timer.classList.add('large-timer');timer.hidden=true;
const originalStart=startInspection;startInspection=async function(){if(!state.ready||!session.operation||!session.selected.size||!["opening","briefing"].includes(briefing.phase))return;session.runId++;session.opBag=[];timer.hidden=false;timer.textContent=session.mode==='timed'?formatTime(session.duration||90):'UNTIMED';await originalStart()};
startButton.onclick=()=>startInspection();
function resetTraining(replay=false){
 session.runId++;session.ended=true;inspection.token++;clearTimeout(speech.timer);speech.token++;speech.typing=false;window.GameSfx?.typing(false);
 document.getElementById('session-report').hidden=true;countdown.hidden=true;finishButton.hidden=true;timer.hidden=true;
 Object.assign(session,{elapsed:0,correct:0,orbs:0,facts:0,first:0,factorBag:[],bags:{},stats:{},opBag:[]});
 Object.assign(state,{ready:true,digits:'',result:'',round:1,solved:0,roundComplete:false,firstTry:true,firstTryCorrect:0,successUntil:0});state.entryVersion++;
 orb.visible=false;orb.travel=null;orb.x=-.85;release.open=1;release.phase='waiting';angle=-25*Math.PI/180;setDigits();
 inspection.round=0;inspection.rows=[];inspection.typing=false;inspection.signature='';monitorSync();
 session.ended=false;briefing.phase='briefing';briefing.line=0;lastFactorClick=null;
 window.GameSfx?.play('tv');broadcast.hidden=false;broadcast.classList.remove('tv-off','tv-on');broadcast.classList.add('broadcast-ready');flash.classList.remove('play','power-on');display.hidden=true;
 choices.hidden=false;choices.querySelectorAll('button').forEach(b=>b.disabled=false);startButton.hidden=false;
 if(!replay)session.operation=null;showOperationStage();refreshChoices();updateControls();
 if(replay)startInspection();else sayBroadcast('Ready for another assignment? Choose your operation, then your tables, Cadet!','cheerful');
}
document.getElementById('replay-session').onclick=()=>resetTraining(true);
document.getElementById('session-return').onclick=e=>{e.preventDefault();resetTraining(false)};
showOperationStage();
