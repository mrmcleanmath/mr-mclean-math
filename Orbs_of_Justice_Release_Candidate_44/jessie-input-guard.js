/* Prevent battle confirmations from dismissing a newly arrived Jessie side message. */
(()=>{'use strict';
 let until=0,blockedKeys=new Set(),padReleased=true;const downKeys=new Set();
 const confirm=k=>['Enter',' ','Escape'].includes(k);
 const padDown=()=>Array.from(window.readGamepads()||[]).some(p=>p&&(padButton(p,0)||padButton(p,7)));
 function arm(delay=650){until=performance.now()+delay;blockedKeys=new Set([...downKeys].filter(confirm));padReleased=!padDown();}
 function ready(){return performance.now()>=until&&!blockedKeys.size&&padReleased;}
 window.addEventListener('keydown',e=>downKeys.add(e.key),true);
 window.addEventListener('keyup',e=>{downKeys.delete(e.key);blockedKeys.delete(e.key);},true);
 window.addEventListener('blur',()=>{downKeys.clear();blockedKeys.clear();});
 function poll(){if(!padDown())padReleased=true;requestAnimationFrame(poll);}requestAnimationFrame(poll);
 const show=showHeldJessie;showHeldJessie=function(...args){const before=heldJessie;show(...args);if(heldJessie&&heldJessie!==before){arm();heldJessie.panel.querySelector('button').onclick=()=>closeHeldJessie();}};
 const close=closeHeldJessie;closeHeldJessie=function(){if(ready())return close();};
 const begin=beginBusterBrief;beginBusterBrief=function(...args){begin(...args);arm();busterBrief.panel.querySelector('button').onclick=()=>finishBusterBrief();};
 const finish=finishBusterBrief;finishBusterBrief=function(){if(!busterBrief.active||ready())return finish();};
 const reset=resetCommandCalls;resetCommandCalls=function(...args){until=0;blockedKeys.clear();padReleased=true;if(heldJessie){heldJessie.queue=[];close();}return reset(...args);};
 window.JessieInputGuard={arm,ready};
})();
