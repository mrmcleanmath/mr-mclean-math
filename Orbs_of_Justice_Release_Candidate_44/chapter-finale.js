/* Adventure's final departure. Owns only the post-Wave-5 presentation. */
(()=>{'use strict';
 const previewMode=new URLSearchParams(location.search).get('endingTester')==='1';
 window.__ENDING_PREVIEW__=previewMode;
 const f={active:false,phase:'idle',time:0,flight:0,deploy:0,height:0,view:null,previousPad:false};
 const complete=stopCombat,restart=startCombat;
 // Borrow the actual first-call UI: same DOM, portrait, CSS, beam and positioning.
 const el=$('commandCall'),box=el.querySelector('.commandStrip'),button=$('commandClose'),svg=$('commandPointer');
 let callRestore=null,finalLine=0,lastNext=-Infinity;
 const finalLines=[['JESSIE','The skies ahead are crawling with Problems. Ready for the flight to Skyreach City?'],['JASPER',"Let's hope they're ready for me!"]];
 function showFinalLine(){const [speaker,text]=finalLines[finalLine];$('commandTag').textContent='MISSION COMPLETE';$('commandTitle').textContent=speaker;$('commandText').textContent=text;button.textContent=finalLine<finalLines.length-1?'NEXT →':'LET’S GO →';commandLayoutDirty=true;window.GameSfx?.play('speech');}
 function prepareCall(){
  finalLine=0;lastNext=-Infinity;
  const nodes=[$('commandTag'),$('commandTitle'),$('commandText'),$('commandContinue'),$('commandAnswer'),button,el.querySelector('.commandHeader span:last-child')];
  callRestore=nodes.map(n=>({n,text:n.textContent,hidden:n.hidden,disabled:n.disabled,cls:n.className}));
  for(const id of ['commandTag','commandTitle','commandText']){$(id).textContent='';$(id).classList.remove('typing');}
  $('commandContinue').hidden=true;$('commandAnswer').hidden=true;button.hidden=false;button.textContent='CLOSE ✕';
  el.querySelector('.commandHeader span:last-child').textContent='JESSIE';
  document.body.classList.remove('command-ringing','command-departing');document.body.classList.add('command-contact');commandLayoutDirty=true;
 }
 function restoreCall(){
  if(callRestore)for(const v of callRestore){v.n.textContent=v.text;v.n.hidden=v.hidden;v.n.disabled=v.disabled;v.n.className=v.cls;}callRestore=null;
  $('commandWrist').hidden=true;$('commandWrist').style.removeProperty('opacity');box.style.opacity='';svg.style.opacity='';
  document.body.classList.remove('command-contact','command-ringing','command-departing');commandLayoutDirty=true;
 }
 el.addEventListener('click',e=>{if(f.active&&e.target.closest('button')){e.preventDefault();e.stopImmediatePropagation();close();}},true);
 function phase(name){f.phase=name;f.time=0;el.dataset.phase=name;}
 function begin(){
  if(f.active||survivalActive)return;
  f.from=arrivals.lastView||chapter1BattlePose(camFocusX,camFocusZ,camYaw,camZoom,cvs.width/cvs.height,phoneMode(),1);
  f.from={eye:[...f.from.eye],aim:[...f.from.aim]};f.yaw=pyaw;f.height=f.flight=f.deploy=0;
  f.x=px;f.z=pz;f.callView=null;f.active=true;phase('pan');
  cancelArrivals();cancelWaveAnnouncement();cancelCameraLocate();resetJump();resetReadyFeet();
  arrivals.poseBlend=1;arrivals.readyScan=0;combat.throwAnim=null;
  combat.selected=null;combat.queue=[];combat.charge=null;combat.rulerOpen=false;
  combat.enemyShots=[];combat.shots=[];combat.clockPickups=[];combat.healthPickups=[];
  pendingJessie.length=0;commandCalls.queue=[];abilityPresentation.capacityPending=abilityPresentation.radioPending=false;
  window.GameSfx?.typing(false);window.GameSfx?.chargeStop();
  scorePopups.length=0;vx=vz=speedNow=smoothRun=leanPitch=leanRoll=chestGaze=headGaze=0;
  keys.clear();joy.x=joy.y=0;setPaused(false);combat.state='finale';
  canvasPointers.clear();pointerOrbit=null;document.body.classList.add('chapter-finale');prepareCall();el.hidden=false;
  box.style.opacity=0;box.style.pointerEvents='none';svg.style.opacity=0;button.disabled=true;
  for(const label of combat.labels.values())label.hidden=true;
 }
 function close(){if(!f.active||f.phase!=='call'||f.time<1||performance.now()-lastNext<350)return;lastNext=performance.now();if(finalLine<finalLines.length-1){finalLine++;showFinalLine();return;}button.disabled=true;button.blur();phase('departure');}

 function reset(){
  if(!f.active)return;f.active=false;f.phase='idle';f.height=f.flight=f.deploy=0;
  el.hidden=true;restoreCall();document.body.classList.remove('chapter-finale');resetJump();arrivals.poseBlend=0;
  window.GameSfx?.rocket(0,false);window.GameSfx?.stopTag('incomingCall');window.GameSfx?.stopTag('hologramOpen');
 }
 stopCombat=function(win,reason,chapterPlayed){if(win&&!survivalActive&&!chapterPlayed){begin();return;}return complete(...arguments);};
 startCombat=function(){if(previewMode&&previewReady)return playPreview();reset();return restart(...arguments);};
 // The call uses the original front-facing Jessie camera distance and elevation.
 function closeView(){
  if(f.phase==='departure'&&f.callView)return f.callView;
  const saved={active:commandCalls.active,view:commandCalls.view,blend:commandCalls.blend};
  commandCalls.active='finale';commandCalls.view=f.from;commandCalls.blend=1;
  const v=commandCameraView(f.from,cvs.width/cvs.height);Object.assign(commandCalls,saved);f.callView=v;return v;
 }
 function aerialView(){return {eye:[Math.sin(f.yaw),42,Math.cos(f.yaw)],aim:[0,0,0]};}
 function view(){
  const near=closeView(),above=aerialView();let v=near,offset=0;
  if(f.phase==='pan'){
   const k=esEase(f.time/1.8);v={eye:esMix(f.from.eye,near.eye,k),aim:esMix(f.from.aim,near.aim,k)};offset*=k;
  }else if(f.phase==='departure'){
   const orbit=esEase((f.time-1.3)/2.1),rise=esEase((f.time-3.8)/3.5);
   const angle=f.yaw+Math.PI*orbit+Math.PI*rise,d=(phoneMode()?3.7:3.3)*(1-rise)+rise;
   const center=esMix([f.x,0,f.z],[0,0,0],rise);
   v={eye:[center[0]+Math.sin(angle)*d,near.eye[1]+(42-near.eye[1])*rise,center[2]+Math.cos(angle)*d],aim:esMix(near.aim,above.aim,rise)};
   // Start the sweep at precisely the call camera, without a distance jump.
   if(f.time<3.8){const radius=(phoneMode()?3.2:innerHeight<500?2.9:2.65)*(1-orbit)+(phoneMode()?3.7:3.3)*orbit;v.eye=[f.x+Math.sin(angle)*radius,near.eye[1],f.z+Math.cos(angle)*radius];}
   offset*=1-esEase((f.time-1.3)/2.1);
  }else if(['flight','freeze','report'].includes(f.phase)){v=above;offset=0;}
  const pv=mul(perspective(Math.PI/4.5,cvs.width/cvs.height,.06,110),lookAt(v.eye,v.aim));
  for(let i=0;i<16;i+=4)pv[i]+=offset*pv[i+3];
  return f.view={...v,pv};
 }
 function projectCall(){
  const source=commandHelmetPoint();if(!source)return;
  const visible=['pan','ring','projection','call'].includes(f.phase)||f.phase==='departure'&&f.time<.35;
  el.hidden=!visible;$('commandWrist').hidden=!visible;
  if(!visible){document.body.classList.remove('command-contact');return;}
  const saved={projectionTime:commandCalls.projectionTime,blend:commandCalls.blend};
  commandCalls.projectionTime=f.phase==='projection'?f.time:['call','departure'].includes(f.phase)?1:0;commandCalls.blend=1;
  positionCommandPanel();Object.assign(commandCalls,saved);
  const fade=f.phase==='departure'?1-esEase(f.time/.35):1;
  box.style.opacity=f.phase==='pan'||f.phase==='ring'?'0':f.phase==='departure'?String(fade):'';
  svg.style.opacity=f.phase==='pan'||f.phase==='ring'?'0':String(fade);
  const beacon=$('commandWrist');beacon.style.left=source[0]+'px';beacon.style.top=source[1]+'px';beacon.style.opacity=f.phase==='pan'?'0':String(fade);
 }
 function tick(dt){
  if(document.hidden||combat.paused||document.body.classList.contains('phone-portrait'))dt=0;
  const pads=Array.from(window.readGamepads?.()||[]),down=pads.some(p=>p&&[0,1,7].some(i=>padButton(p,i)));
  if(down&&!f.previousPad)close();f.previousPad=down;
  if(f.phase!=='report')f.time+=dt;
  if(f.phase==='pan'&&f.time>=1.8){phase('ring');window.GameSfx?.play('incomingCall');}
  else if(f.phase==='ring'&&f.time>=Math.max(1.0,Math.min(2.2,window.GameSfx?.snapshot().durations.incomingCall||1.3))){phase('projection');window.GameSfx?.play('hologramOpen');}
  else if(f.phase==='projection'&&f.time>=.85){phase('call');showFinalLine();button.disabled=false;button.focus({preventScroll:true});}
  else if(f.phase==='departure'){
   f.deploy=esEase((f.time-.45)/.65);
   if(f.time>=7.7){phase('flight');window.GameSfx?.play('powerLaunch');}
  }else if(f.phase==='flight'){
   f.flight=Math.min(3.0,f.time);const u=f.flight/3.0,p=u*u*(3-2*u);
   const camera=aerialView().eye;const target=[camera[0]-.12*Math.sin(f.yaw),camera[1]-3.0,camera[2]-.12*Math.cos(f.yaw)];jump.height=f.height=target[1]*p;px=f.x+(target[0]-f.x)*p;pz=f.z+(target[2]-f.z)*p;
   window.GameSfx?.rocket(2.7+f.flight,dt>0);
   if(f.time>=3.0){phase('freeze');window.GameSfx?.rocket(0,false);}
  }else if(f.phase==='freeze'&&f.time>=1.0){phase('report');complete(true,'shield',true);if(previewMode){$('chapter-restart').textContent='REPLAY ENDING';$('chapter-complete').querySelector('p').textContent='ENDING PREVIEW · Saved progress unchanged';}}
  if(dt>0&&!['freeze','report'].includes(f.phase))elapsed+=dt;
  renderArrivals();projectCall();
 }
 function pose(h,poses){
  const flying=['flight','freeze','report'].includes(f.phase),k=flying?1:f.phase==='departure'?esEase((f.time-6.7)/.7):0;
  // Keep the approved planted stance, then blend only rotations into the original flight pose.
  // No skin-weight edits, joint translations, stretching or independent armor pieces.
  const save=arrivals.poseBlend;arrivals.poseBlend=1;addArrivalReadyPose(h,poses);arrivals.poseBlend=save;
  const {indices,rest}=jumpRig(h),targets=new Map();
  function world(i){return targets.get(i)||(h.parents[i]<0?poses[i].r:qmul(world(h.parents[i]),poses[i].r));}
  function orient(name,q,w=1){const i=indices[name];if(i===undefined)return;targets.set(i,q);poses[i].r=qsl(poses[i].r,qmul(qconj(world(h.parents[i])),q),w);}
  function limb(name,child,dir){const i=indices[name],base=jumpUnit(qrotate(rest[i],h.base[indices[child]].t));orient(name,qmul(jumpArc(base,jumpUnit(dir)),rest[i]),k);}
  const up=f.phase==='departure'?esEase((f.time-4.0)/2.0):flying?1:0;
  const callLook=['pan','ring','projection','call'].includes(f.phase)?(f.phase==='pan'?esEase(f.time/1.8):1):f.phase==='departure'?1-esEase(f.time/.6):0;
  orient('Head',qmul(qaxis([1,0,0],-1.22*up-.48*callLook),rest[indices.Head]));
  if(k>0)for(const [side,sign]of [['L',1],['R',-1]]){
   limb('UpperArm.'+side,'Forearm.'+side,[sign*.68,.66,.20]);
   limb('Forearm.'+side,'Hand.'+side,[sign*.48,.86,.22]);
   const hand=indices['Hand.'+side],fore=indices['Forearm.'+side],axis=jumpUnit([sign*.48,.86,.22]);
   const natural=qmul(world(fore),h.base[hand].r);
   orient('Hand.'+side,qmul(qaxis(axis,sign*Math.PI),natural),k);
   limb('Thigh.'+side,'Shin.'+side,[sign*.12,-1,side==='L'?.15:.04]);
   limb('Shin.'+side,'Foot.'+side,[sign*.06,-1,side==='L'?-.2:.02]);
   orient('Foot.'+side,rest[indices['Foot.'+side]],k);
  }
 }
 // The face stays on its original joined contour. The pack housing is fitted
 // below the neck so it cannot intersect the upward-facing head.
 // Rounded red/white booster shells and hinged fins; rigid meshes preserve their shape.
 let pack=null;
 function mesh(build,wing=false){
  const v=[];const vertex=(p,n,c,e=0)=>v.push(...p,...c,...n,e);
  function tri(a,b,c,col,e=0){const u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]),n=jumpUnit([u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]);for(const p of [a,b,c])vertex(p,n,col,e);}
  function lathe(profile,col){for(let j=0;j<profile.length-1;j++)for(let i=0;i<48;i++){
   const a=i/48*Math.PI*2,b=(i+1)/48*Math.PI*2,[y0,r0]=profile[j],[y1,r1]=profile[j+1];
   const normal=theta=>jumpUnit([Math.cos(theta)*(y1-y0),r0-r1,Math.sin(theta)*(y1-y0)]);
   const points=[[r0*Math.cos(a),y0,r0*Math.sin(a)],[r1*Math.cos(a),y1,r1*Math.sin(a)],[r1*Math.cos(b),y1,r1*Math.sin(b)],[r0*Math.cos(b),y0,r0*Math.sin(b)]];
   for(const id of [0,1,2,0,2,3])vertex(points[id],normal(id<2?a:b),col);
  }}
  function roundedBox(size,col){const cube=BlockBuster.roundedCube();for(const index of cube.indices){const p=cube.position.slice(index*3,index*3+3).map((x,i)=>x*size[i]),n=cube.normal.slice(index*3,index*3+3);vertex(p,n,col);}}
  build({tri,lathe,roundedBox});const data=new Float32Array(v);
  const upload=d=>{const va=gl.createVertexArray();gl.bindVertexArray(va);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);for(const [loc,size,off]of [[0,3,0],[1,3,3],[2,3,6],[3,1,9]]){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,40,off*4);}gl.bindVertexArray(null);return va;};
  // Smooth only the outline hull across coincident hard-surface corners.
  // The colored mesh keeps its original normals, material and geometry.
  const sums=new Map(),key=i=>[0,1,2].map(j=>Math.round(data[i+j]*1e5)).join(',');
  for(let i=0;i<data.length;i+=10){const k=key(i),n=sums.get(k)||[0,0,0];for(let j=0;j<3;j++)n[j]+=data[i+6+j]*(wing&&Math.abs(data[i+8])<.5?-1:1);sums.set(k,n);}
  const hull=new Float32Array(data);for(let i=0;i<hull.length;i+=10){const n=jumpUnit(sums.get(key(i)));for(let j=0;j<3;j++)hull[i+6+j]=n[j];}
  return {va:upload(data),outlineVa:upload(hull),count:data.length/10};
 }
 function initPack(){
  const red=[.88,.013,.028],white=[.95,.96,.96],dark=[.038,.052,.065];
  const pod=mesh(({lathe})=>{lathe([[-.24,.055],[-.21,.085],[-.13,.098],[.10,.098],[.15,.085]],white);lathe([[.145,.085],[.19,.079],[.24,.055],[.28,.018],[.285,0]],red);lathe([[-.27,.064],[-.26,.072],[-.22,.072],[-.21,.055]],dark);lathe([[-.15,.100],[-.12,.101],[-.10,.100]],red);});
  const hub=mesh(({roundedBox})=>roundedBox([.24,.15,.13],red));
  const plate=mesh(({roundedBox})=>roundedBox([.19,.12,.025],white));
  const vent=mesh(({roundedBox})=>roundedBox([.14,.018,.012],[1,.65,.08]));
  const fin=mesh(({tri})=>{
   const points=[[0,0],[.44,-.16],[.52,-.30],[.10,-.18]];
   for(const z of [-.025,.025]){const a=points.map(p=>[...p,z]);if(z<0){tri(a[2],a[1],a[0],red);tri(a[3],a[2],a[0],red);}else{tri(a[0],a[1],a[2],red);tri(a[0],a[2],a[3],red);}}
   for(let i=0;i<4;i++){const a=points[i],b=points[(i+1)%4];tri([...a,-.025],[...b,-.025],[...b,.025],white);tri([...a,-.025],[...b,.025],[...a,.025],white);}
   tri([.07,-.04,-.026],[.42,-.19,-.026],[.13,-.14,-.026],white);
  },true);pack={pod,hub,plate,vent,fin};
 }
 function bodyMatrix(){return quatMat([px,jump.height,pz],qmul(qaxis([0,1,0],pyaw),qaxis([1,0,0],pitch())),[1,1,1]);}
 function drawPack(eye,pv){
  if(!pack)initPack();const root=bodyMatrix();gl.useProgram(pw);gl.uniformMatrix4fv(U(pw,'uPV'),false,pv);gl.uniform3fv(U(pw,'uEye'),eye);gl.uniform3fv(U(pw,'uTint'),[1,1,1]);
  const parts=[],part=(m,p,r=[0,0,0,1],s=[1,1,1])=>parts.push({m,model:mul(root,quatMat(p,r,s))});
  part(pack.hub,[0,.43,-.19]);part(pack.plate,[0,.43,-.269]);
  for(const y of [.39,.43,.47])part(pack.vent,[0,y,-.287]);
  for(const side of [-1,1]){
   const open=f.deploy,hinge=qmul(qaxis([0,1,0],side<0?Math.PI:0),qaxis([0,0,1],-(1-open)*1.15));
   if(open>.001)part(pack.fin,[side*.10,.62,-.22],hinge,[open*.8,.8,.8]);
   part(pack.pod,[side*(.18+.10*open),.60,-.23],qaxis([0,0,1],-side*.12*open),[.82,.82,.82]);
  }
  // Match Jasper's dark silhouette, masking the full assembly to avoid seam lines.
  gl.uniform1f(U(pw,'uOutline'),0);gl.enable(gl.STENCIL_TEST);gl.stencilMask(255);gl.stencilFunc(gl.ALWAYS,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);
  for(const {m,model} of parts){gl.bindVertexArray(m.va);gl.uniformMatrix4fv(U(pw,'uModel'),false,model);gl.drawArrays(gl.TRIANGLES,0,m.count);}
  gl.stencilMask(0);gl.stencilFunc(gl.NOTEQUAL,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.uniform1f(U(pw,'uOutline'),.0085);
  for(const {m,model} of parts){gl.bindVertexArray(m.outlineVa);gl.uniformMatrix4fv(U(pw,'uModel'),false,model);gl.drawArrays(gl.TRIANGLES,0,m.count);}
  gl.uniform1f(U(pw,'uOutline'),0);gl.depthMask(true);gl.stencilMask(255);gl.disable(gl.STENCIL_TEST);gl.bindVertexArray(null);
  if(f.flight>0)drawExhaust(root,pv);
 }
 function drawExhaust(root,pv){
  if(!esParticleProgram)esInitParticles();esParticleData=[];
  const p=(x,y,z)=>[root[0]*x+root[4]*y+root[8]*z+root[12],root[1]*x+root[5]*y+root[9]*z+root[13],root[2]*x+root[6]*y+root[10]*z+root[14]];
  for(const side of [-1,1])for(let i=14;i>=0;i--){const u=i/14,a=p(side*.28,.38-u*.8,-.23);esPuff(...a,.06*(1-u*.7),[1,.32+.65*(1-u),.08+.85*(1-u),.9*(1-u)],2.0);}
  gl.useProgram(esParticleProgram);gl.bindVertexArray(esParticleVA);gl.bindBuffer(gl.ARRAY_BUFFER,esParticleBuffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(esParticleData));gl.uniformMatrix4fv(U(esParticleProgram,'uPV'),false,pv);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,esParticleData.length/9);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);
 }
 function pitch(){return 0;} // Upright ascent: the overhead view must remain genuinely overhead.
 function musicGain(){return ['freeze','report'].includes(f.phase)?0:f.phase==='flight'?Math.max(0,1-f.flight/3.0):1;}
 window.ChapterFinale={get active(){return f.active},pose,pitch,tick,view,drawPack,musicGain,close,reset,snapshot:()=>({phase:f.phase,time:f.time,flight:f.flight,deploy:f.deploy,height:jump.height,hero:[px,pz],view:f.view,dialogue:$('commandText').textContent})};
 window.addEventListener('keydown',e=>{if(!f.active||f.phase==='report')return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(['Enter',' ','Escape'].includes(e.key))close();else if(e.key.startsWith('Arrow')||e.key==='Tab')button.focus({preventScroll:true});},true);
 let previewReady=false,previewPanel=null;
 function playPreview(){
  reset();opening.reader?.destroy();opening.active=false;opening.seen=true;opening.paused=false;
  if(opening.el){opening.el.classList.remove('dedication');opening.el.hidden=true;}if(opening.zoomCanvas)opening.zoomCanvas.hidden=true;
  document.body.classList.remove('comic-active','hero-landing');document.body.classList.add('arena-controls-ready');restart();cancelArrivals();cancelWaveAnnouncement();
  combat.wave=5;combat.spawned=chapterWaveCount(5);combat.enemies=[];combat.fragmentQueue=[];shockReset();
  combat.state='between';px=pz=camFocusX=camFocusZ=0;pyaw=.8;heading=pyaw;camYaw=.8;camZoom=10;
  arrivals.lastView=null;window.GameMusic?.unlock();window.GameSfx?.unlock();window.GameMusic?.beginBattle();
  previewPanel.classList.add('running');previewPanel.querySelector('button').textContent='↻ REPLAY ENDING';begin();
 }
 if(previewMode){
  previewPanel=document.createElement('section');previewPanel.id='endingReview';previewPanel.innerHTML='<div><h1>WAVE 5 ENDING TESTER</h1><p>Preview the ending without playing the five waves.<br>Close Jessie’s blank transmission to continue.</p><button disabled>LOADING…</button><small>This preview does not unlock Survival or change saved scores.</small></div>';document.body.append(previewPanel);
  previewPanel.querySelector('button').onclick=playPreview;
  const ready=()=>{if(!$('loader')||$('loader').style.display!=='none'||!hero){requestAnimationFrame(ready);return;}
   opening.reader?.destroy();opening.active=false;opening.seen=true;if(opening.el){opening.el.classList.remove('dedication');opening.el.hidden=true;}document.body.classList.remove('comic-active','hero-landing');combat.paused=true;window.GameMusic?.stop();
   previewReady=true;previewPanel.querySelector('button').disabled=false;previewPanel.querySelector('button').textContent='PLAY ENDING';
  };requestAnimationFrame(ready);
 }
})();
