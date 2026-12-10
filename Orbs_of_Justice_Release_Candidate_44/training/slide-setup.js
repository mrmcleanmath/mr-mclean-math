/* Desktop-only sliding setup drawer, based on the pre-redesign Practice page. */
(()=>{
choices.classList.add('slide-setup','drawer-closed');
briefingLines[0][1]='Welcome to Orb Inspection, Cadet! Choose Free Practice or Challenge below the hero. Pick your settings, then press Start inside the panel.';
const heading=document.createElement('h2');heading.className='training-path-heading';heading.textContent='CHOOSE YOUR TRAINING';modePicker.prepend(heading);
const table=choices.querySelector('.table-options');table.append(allButton);
const actions=document.createElement('div');actions.className='drawer-actions';actions.innerHTML='<button type="button" class="drawer-close">Close ↓</button><button type="button" class="drawer-done">DONE ✓</button>';choices.append(actions);
const done=startButton,close=actions.querySelector('.drawer-close');actions.querySelector('.drawer-done').replaceWith(startButton);
session.duration=90;
const pace=choices.querySelector('.pace-options');
pace.innerHTML='<button data-pace="untimed">Untimed</button>'+[30,60,90].map(n=>'<button data-pace="timed" data-seconds="'+n+'">'+n+' seconds</button>').join('');
const refreshBase=refreshChoices;
refreshChoices=function(){refreshBase();pace.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pace===session.mode&&(session.mode==='untimed'||Number(b.dataset.seconds)===session.duration))));};
pace.querySelectorAll('button').forEach(b=>b.onclick=()=>{session.mode=b.dataset.pace;if(b.dataset.seconds)session.duration=Number(b.dataset.seconds);refreshChoices();if(briefing.phase==='briefing')sayBroadcast(session.mode==='timed'?session.duration+' seconds, Cadet! Keep answering until time runs out. Press Enter to check each answer.':paceRemarks.untimed,'cheerful',true);});
window.practiceSetupLook={active:false,x:0};
function aimAtControl(e){const b=e.target.closest('button');if(!b)return;const r=choices.getBoundingClientRect(),br=b.getBoundingClientRect();window.practiceSetupLook.x=Math.max(-1,Math.min(1,((br.left+br.width/2-r.left)/r.width-.5)*2));}
choices.addEventListener('pointerover',aimAtControl);choices.addEventListener('focusin',aimAtControl);choices.addEventListener('click',aimAtControl);
function active(){return ['opening','briefing'].includes(briefing.phase);}
function sync(){choices.classList.toggle("challenge-drawer",fairCourse.enabled);actions.hidden=false;done.disabled=!fairCourse.enabled&&(!session.operation||!session.selected.size);const shut=choices.classList.contains('drawer-closed');window.practiceSetupLook.active=!shut;heading.textContent=shut?'CHOOSE YOUR TRAINING':fairCourse.enabled?'CHALLENGE':'FREE PRACTICE';refreshChoices();for(const child of choices.children){if(child!==modePicker)child.inert=shut;}modePicker.querySelectorAll('button').forEach(b=>b.setAttribute('aria-expanded',String(!shut&&((b.dataset.trainingPath==='challenge')===fairCourse.enabled))));}
function open(){if(!active())return;choices.classList.remove('drawer-closed');sync();(fairCourse.enabled?done:choices.querySelector('[data-operation]'))?.focus({preventScroll:true});}
function shut(focus=true){choices.classList.add('drawer-closed');sync();if(focus){modePicker.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});}}
modePicker.querySelectorAll('button').forEach(b=>b.addEventListener('click',open));
choices.querySelectorAll('[data-operation],[data-table],[data-pace],.select-all').forEach(b=>b.addEventListener('click',sync));
done.onclick=()=>startInspection();close.onclick=()=>shut();
const resetBase=resetTraining;resetTraining=function(replay=false){resetBase(replay);if(!replay)shut(false);};
// Enter activates the focused drawer control instead of advancing the briefing.
window.addEventListener('keydown',e=>{if(!active()||!document.getElementById('practice-menu-confirm').hidden)return;if(e.key==='Escape'&&!choices.classList.contains('drawer-closed')){e.preventDefault();e.stopImmediatePropagation();shut();return;}if(e.key==='Enter'&&document.activeElement?.matches('.slide-setup button,#inspection-start')){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)document.activeElement.click();}},true);
const css=document.createElement('style');css.textContent=`
.viewport .slide-setup{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:8px!important;inset:auto 12px 12px!important;padding:12px!important;max-height:calc(100% - 24px);overflow-y:auto;scrollbar-width:thin;transform:translateY(0)!important;transition:transform .42s cubic-bezier(.22,.8,.25,1),box-shadow .3s!important;will-change:transform}
.viewport .slide-setup[hidden]{display:none!important}
.viewport .slide-setup.drawer-closed{transform:translateY(calc(100% - 68px))!important;overflow:hidden!important}
.viewport .slide-setup.drawer-closed>:not(.fair-mode-picker){visibility:hidden!important;pointer-events:none!important}
.viewport .slide-setup .fair-mode-picker{grid-column:1!important;grid-row:1!important;height:44px!important;margin:0 0 0!important;padding:0!important;border:0!important;gap:10px!important}
.viewport .slide-setup .operation-panel{grid-area:2/1!important;margin:0!important}
.viewport .slide-setup>.choice-title{grid-area:3/1!important;margin:0!important}
.viewport .slide-setup .table-options{grid-area:4/1!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:6px!important}
.viewport .slide-setup .pace-options{grid-area:5/1!important;flex-direction:row!important;gap:8px!important;padding:8px 0 0!important;margin:0!important;border-left:0!important;border-top:1px solid #6cbdcf44}
.viewport .slide-setup .pace-options button{flex:1;width:auto!important}
.viewport .slide-setup #fair-course-card{grid-area:2/1/6/2!important}
.viewport .slide-setup button{min-height:44px!important;font-size:clamp(12px,1vw,17px)!important;padding:6px!important}
.viewport .slide-setup .table-options button{font-size:clamp(16px,1.3vw,21px)!important}
.viewport .slide-setup .table-options .select-all{position:static!important;float:none!important;width:auto!important;margin:0!important;font-size:11px!important;white-space:normal!important;line-height:1.1!important}
.viewport .slide-setup .operation-buttons b{font-size:1.1em!important}
.viewport .slide-setup .drawer-actions{grid-area:6/1!important;display:flex;justify-content:space-between;gap:10px;border-top:1px solid #6cbdcf44;padding-top:8px}
.drawer-actions button{border:1px solid #74bbd1;border-radius:8px;background:linear-gradient(#2c566d,#10283c);color:#e8faff;font-weight:900;min-width:100px}
.drawer-actions .drawer-done{background:linear-gradient(#fff0a8,#eeb63c);border-color:#fff0ac;color:#30260e}.drawer-actions button:disabled{opacity:.45}
.viewport .slide-setup.panel-departing{animation:none!important;transform:translateY(calc(100% + 24px))!important;pointer-events:none!important}
@media(prefers-reduced-motion:reduce){.viewport .slide-setup{transition:none!important}}
`;
css.textContent+=`
.viewport .slide-setup{border-color:#72e3f5;background:linear-gradient(145deg,#13354bfa,#041326fc 80%);box-shadow:inset 0 2px 0 #d9ffff88,inset 0 -4px 0 #03101e,0 0 15px #1bbfe344,0 8px 18px #0008}
.viewport .slide-setup.drawer-closed{transform:translateY(calc(100% - 132px))!important}
.viewport .slide-setup .fair-mode-picker{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:28px 68px;gap:12px!important;height:108px!important}
.training-path-heading{grid-column:1/-1;margin:0!important;align-self:center;color:#e8fbff;font:950 italic clamp(15px,1.5vw,25px)/1.1 system-ui;letter-spacing:.045em;text-shadow:0 0 12px #42d4ff77}
.viewport .slide-setup .fair-mode-picker button{height:68px!important;min-height:68px!important;padding:10px!important;border:2px solid #fff4ad!important;border-radius:10px 3px 10px 3px!important;color:#2c1b07!important;background:linear-gradient(165deg,#fff7ac 0%,#ffe95b 17%,#ffc525 48%,#efa200 51%,#ffdb42 93%,#b86a08 100%)!important;font:950 italic clamp(15px,1.6vw,27px)/1 system-ui!important;letter-spacing:0!important;box-shadow:inset 0 2px 0 #fff,0 4px 0 #92500a!important;transition:filter .15s,box-shadow .15s!important}
.viewport .slide-setup .fair-mode-picker button:hover,.viewport .slide-setup .fair-mode-picker button:focus-visible{filter:brightness(1.12);box-shadow:inset 0 2px 0 white,0 4px 0 #92500a,0 0 18px #ffdb6088!important}
.viewport .slide-setup:not(.drawer-closed) .fair-mode-picker button[aria-pressed=true]{outline:2px solid #79ecff;outline-offset:3px}
@media(max-height:650px){.viewport .slide-setup.drawer-closed{transform:translateY(calc(100% - 116px))!important}.viewport .slide-setup .fair-mode-picker{height:92px!important;grid-template-rows:24px 56px}.viewport .slide-setup .fair-mode-picker button{height:56px!important;min-height:56px!important}.training-path-heading{font-size:16px}}
`;css.textContent+=`
/* Keep the bold invitation collapsed; compact controls once it opens. */
.viewport .slide-setup:not(.drawer-closed){gap:5px!important;padding:10px!important}
.viewport .slide-setup:not(.drawer-closed) .fair-mode-picker{height:60px!important;grid-template-rows:18px 36px!important;gap:6px!important}
.viewport .slide-setup:not(.drawer-closed) .training-path-heading{font-size:15px!important}
.viewport .slide-setup:not(.drawer-closed) .fair-mode-picker button{height:36px!important;min-height:36px!important;font-size:16px!important;padding:5px!important}
.viewport .slide-setup:not(.drawer-closed) button{min-height:36px!important;padding:4px 6px!important}
.viewport .slide-setup:not(.drawer-closed) .operation-buttons button{font-size:13px!important}
.viewport .slide-setup:not(.drawer-closed) .table-options button{font-size:17px!important}
.viewport .slide-setup:not(.drawer-closed) .table-options .select-all{font-size:10px!important}
.viewport .slide-setup:not(.drawer-closed) .table-options{gap:5px!important}
.viewport .slide-setup:not(.drawer-closed) .pace-options{padding-top:5px!important}
.viewport .slide-setup:not(.drawer-closed) .drawer-actions{padding-top:5px!important;align-items:center}
.viewport .slide-setup .drawer-actions #inspection-start{position:static!important;inset:auto!important;margin:0!important;transform:none!important;width:auto!important;flex:0 1 62%;min-height:42px!important;letter-spacing:.06em;font-size:18px!important;box-shadow:inset 0 2px #ffffe2,inset 0 -3px #ad6819,0 3px #57360f!important}
.viewport .slide-setup .drawer-actions #inspection-start[hidden]{display:none!important}
`;css.textContent+='.viewport .slide-setup:not(.drawer-closed) .training-path-heading{display:none!important}.viewport .slide-setup:not(.drawer-closed) .fair-mode-picker{height:36px!important;grid-template-rows:36px!important}';css.textContent+=`
/* A single raised title replaces the mode chooser while the drawer is open. */
.viewport .slide-setup:not(.drawer-closed){overflow:visible!important;margin-top:25px!important}
.viewport .slide-setup:not(.drawer-closed) .fair-mode-picker{height:16px!important;display:block!important;position:relative}
.viewport .slide-setup:not(.drawer-closed) .fair-mode-picker button{display:none!important}
.viewport .slide-setup:not(.drawer-closed) .training-path-heading{display:grid!important;place-items:center;position:absolute;left:25%;width:50%;height:38px;top:-35px;font-size:18px!important;isolation:isolate}
.viewport .slide-setup:not(.drawer-closed) .training-path-heading:before{content:'';position:absolute;inset:0;background:#79e6f5;clip-path:polygon(10% 0,90% 0,100% 100%,0 100%);z-index:-2}
.viewport .slide-setup:not(.drawer-closed) .training-path-heading:after{content:'';position:absolute;inset:2px 3px -1px;background:linear-gradient(#1b4358,#102b40);clip-path:polygon(10% 0,90% 0,100% 100%,0 100%);z-index:-1}
.viewport .slide-setup .choice-title{display:none!important}
.viewport .slide-setup .pace-options{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px!important}
.viewport .slide-setup .pace-options button{min-width:0!important;font-size:13px!important}
`;css.textContent+=`
/* Give desktop controls breathing room without changing the hero or monitor. */
.viewport .slide-setup:not(.drawer-closed){gap:8px!important;padding:12px!important}
.viewport .slide-setup:not(.drawer-closed) button{min-height:42px!important;padding:6px 8px!important}
.viewport .slide-setup:not(.drawer-closed) .operation-buttons button{font-size:15px!important}
.viewport .slide-setup:not(.drawer-closed) .table-options{gap:7px!important}
.viewport .slide-setup:not(.drawer-closed) .pace-options button{font-size:14px!important}
/* Layout display rules must never reveal hidden Free Practice controls. */
.viewport .slide-setup .pace-options[hidden],
.viewport .slide-setup .operation-panel[hidden],
.viewport .slide-setup .table-options[hidden],
.viewport .slide-setup #fair-course-card[hidden]{display:none!important}
.viewport .slide-setup.challenge-drawer .pace-options,
.viewport .slide-setup.challenge-drawer .operation-panel,
.viewport .slide-setup.challenge-drawer .table-options{display:none!important}
.viewport .slide-setup.challenge-drawer #fair-course-card{grid-area:2/1!important;padding:6px 8px 14px!important}
.viewport .slide-setup.challenge-drawer .drawer-actions{grid-area:3/1!important}
.viewport .slide-setup .challenge-how{font-size:16px!important;line-height:1.55!important}
.viewport .slide-setup .challenge-route{font-size:14px!important;line-height:1.5!important}
`;css.textContent+=`
/* Bevelled frame and a joined, opaque title cap. */
.viewport .slide-setup{border:3px solid #6aa9bc!important;box-shadow:inset 0 2px 0 #d9faff99,inset 0 -4px 0 #020d18,0 2px 0 #d5faff88,0 6px 0 #03121f,0 9px 16px #0009!important;background:linear-gradient(145deg,#173b50,#071b2d 80%)!important}
.viewport .slide-setup:not(.drawer-closed) .training-path-heading{top:-46px!important;height:36px!important;filter:drop-shadow(0 -2px 1px #02131c99)}
.viewport .slide-setup:not(.drawer-closed) .training-path-heading:before{background:linear-gradient(#d5f7ff,#6aa9bc 35%,#42788c)!important;clip-path:polygon(10% 0,90% 0,100% 100%,0 100%)!important}
.viewport .slide-setup:not(.drawer-closed) .training-path-heading:after{inset:4px 6px -3px!important;background:linear-gradient(#345c70,#173b50)!important}
`;css.textContent+=`
.viewport .slide-setup.conveyor-controls:before{display:none!important}
.viewport .slide-setup:not(.drawer-closed) .training-path-heading{filter:none!important}
.viewport .slide-setup:not(.drawer-closed) .training-path-heading:after{bottom:-6px!important}
`;document.head.append(css);sync();
})();
