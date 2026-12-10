(()=>{
 let column=2;
 const next=nextProblem;nextProblem=function(){column=2;next();state.active=2;};
 function active(){return briefing.phase==='practice'&&!session.ended;}
 function action(key){
  if(!active()||!state.ready||session.pending||orb.travel||!orb.visible||state.roundComplete)return;
  if(session.mode==='timed'&&!session.challenge&&session.clockStart!==null&&performance.now()-session.clockStart>=(session.duration||90)*1000){session.elapsed=(session.duration||90);finishSession();return;}
  if(key==='Enter'){input('Enter');monitorSync();return;}
  if(key==='ArrowLeft'||key==='ArrowRight'){column=Math.max(0,Math.min(2,column+(key==='ArrowLeft'?-1:1)));state.active=column;return;}
  if(key!=='ArrowUp'&&key!=='ArrowDown')return;
  const digits=(state.result==='wrong'?'000':state.digits.padStart(3,'0')).split('');
  digits[column]=String((Number(digits[column])+(key==='ArrowUp'?1:9))%10);
  state.digits=digits.join('');state.entryVersion++;state.result='';setDigits();state.active=column;monitorSync();
 }
 window.__practiceController={active,action};
})();