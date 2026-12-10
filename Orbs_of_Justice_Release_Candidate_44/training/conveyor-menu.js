// Move the existing controls intact so keyboard/controller handlers are retained.
const conveyorMenuHost=document.querySelector('.viewport');
conveyorMenuHost.appendChild(choices);choices.classList.add('conveyor-controls');
const conveyorStartBase=startInspection;
startInspection=async function(){const valid=state.ready&&['opening','briefing'].includes(briefing.phase)&&(fairCourse.enabled||session.operation&&session.selected.size);if(valid)choices.classList.add('panel-departing');await conveyorStartBase();};startButton.onclick=()=>startInspection();
const conveyorResetBase=resetTraining;resetTraining=function(replay=false){choices.classList.remove('panel-departing');conveyorResetBase(replay);};
const conveyorMenuCSS=document.createElement('style');conveyorMenuCSS.textContent=`
main{grid-template-columns:minmax(0,1fr) minmax(0,1.12fr)!important;gap:18px}
.viewport .conveyor-controls{position:absolute;inset:auto 12px 12px!important;z-index:22;max-width:none;padding:12px 14px!important;border:2px solid #7bafbf;border-radius:12px;background:linear-gradient(145deg,#254b60f7,#0a2237fb 60%,#051624);box-shadow:inset 0 2px 1px #c6f4ff77,inset 0 -5px #020d17,0 7px 14px #0009;transform:translateY(0);transform-origin:center bottom}
.conveyor-controls:before{content:'';position:absolute;left:14px;right:14px;top:-5px;height:3px;background:linear-gradient(90deg,transparent,#75e5ee,transparent);border-radius:5px;pointer-events:none}
.viewport .conveyor-controls.panel-departing{animation:conveyor-panel-out .6s cubic-bezier(.6,0,.8,.4) both;pointer-events:none}
@keyframes conveyor-panel-out{0%{transform:translateY(0);opacity:1}100%{transform:translateY(calc(100% + 25px));opacity:.3}}
.viewport .conveyor-controls .fair-mode-picker button{font-size:12px;padding:8px 4px}.viewport .conveyor-controls .operation-buttons button{font-size:11px}.viewport .conveyor-controls .operation-buttons b{font-size:14px}.viewport .conveyor-controls .table-options button{font-size:12px;padding:6px 0}.viewport .conveyor-controls .challenge-how{font-size:13px!important}.viewport .conveyor-controls .challenge-route{font-size:11px!important}
@media(max-height:600px) and (orientation:landscape){.viewport .conveyor-controls{inset:auto 7px 7px!important;padding:7px 9px!important}.viewport .conveyor-controls .fair-mode-picker button{font-size:10px;padding:4px}.viewport .conveyor-controls .operation-buttons button{font-size:10px;padding:3px}.viewport .conveyor-controls .table-options button{font-size:10px;padding:3px}.viewport .conveyor-controls .challenge-how{font-size:11px!important}}
@media(max-width:650px) and (orientation:portrait){.terminal-station,.terminal-station:has(.broadcast-options:not([hidden])){margin-top:12px!important;transform:none!important;width:100%!important}.viewport{height:560px!important;min-height:560px!important;max-height:none!important}.viewport .conveyor-controls{inset:auto 8px 8px!important;padding:9px!important}.viewport .conveyor-controls .table-options button{font-size:11px}.viewport .conveyor-controls .operation-buttons button{font-size:10px}.viewport .conveyor-controls .fair-mode-picker button{font-size:11px}}
@media(prefers-reduced-motion:reduce){.viewport .conveyor-controls.panel-departing{animation-duration:.1s}}
`;document.head.appendChild(conveyorMenuCSS);
briefingLines[0][1]='Welcome to Orb Inspection, Cadet! Use the control panel to choose Free Practice or Challenge, then press Start beneath my monitor.';
