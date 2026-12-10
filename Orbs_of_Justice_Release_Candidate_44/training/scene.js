'use strict';
const $=id=>document.getElementById(id),canvas=$('scene'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true}),TAU=Math.PI*2;
const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
const state={ready:false,digits:'',a:session.factor,b:sessionFactor(),result:'',motion:0,active:2,round:1,solved:0,roundSize:5,roundComplete:false,successUntil:0,entryVersion:0,firstTry:true,firstTryCorrect:0,lastRoundOutcome:null};
const orb={visible:true,x:-.85,y:.265,z:0,radius:.15,travel:null};
const rings=Array.from({length:3},()=>({from:0,to:0,start:0}));
const gaze={yaw:0,pitch:.06};const grip={from:0,to:0,start:0};const release={open:1,phase:"arriving"};let angle=-25*Math.PI/180,blinkNext=4,blinkUntil=0,headPitch=.06,lastTime=0;
let program,loc={},meshes={},digitTexture;
const vs=`#version 300 es
precision highp float;
in vec3 pos,norm;in vec2 tex;in vec3 openPos,openNorm,plusPos,plusNorm,minusPos,minusNorm;uniform mat4 pv,model;uniform float rigged;uniform vec2 poseBlend;
out vec3 N,W,L;out vec2 uv;
void main(){vec3 pp=pos,nn=norm;if(rigged>.5){float k=abs(poseBlend.y);pp=mix(pos,poseBlend.y>=0.?plusPos:minusPos,k);nn=mix(norm,poseBlend.y>=0.?plusNorm:minusNorm,k);pp=mix(pp,openPos,poseBlend.x);nn=mix(nn,openNorm,poseBlend.x);}L=pp;vec4 p=model*vec4(pp,1.);W=p.xyz;N=normalize(transpose(inverse(mat3(model)))*nn);uv=tex;gl_Position=pv*p;}`;
// Hero geometry is never masked by the orb. All solid objects use the same depth buffer.
const fs=`#version 300 es
precision highp float;
in vec3 N,W,L;in vec2 uv;uniform sampler2D image;
uniform float material,power,eyePatch;uniform vec3 eye,tint;out vec4 color;
void main(){
 vec3 n=normalize(N),v=normalize(eye-W),light=normalize(vec3(-.6,1.,1.4));
 float key=max(dot(n,light),0.),fill=max(dot(n,normalize(vec3(1.,.3,.8))),0.);
 float facing=max(dot(n,v),0.),rim=pow(1.-facing,3.);
 float spec=pow(max(dot(reflect(-light,n),v),0.),60.);
 vec4 a=texture(image,material>4.5?vec2(fract(uv.x+power),uv.y):uv);vec3 c=a.rgb*(.66+.38*key+.10*fill)+vec3(.48,.7,.9)*spec*.22+vec3(.14,.26,.32)*rim*.22;
 if(material>.5&&material<1.5){
  float glyph=a.r;
  vec3 base=mix(vec3(.004,.014,.024),vec3(.018,.10,.13),.22+.65*key)*(.48+.52*facing);
  vec3 reflection=reflect(-v,n);
  float strip=exp(-pow((reflection.y-.64)/.095,2.))*smoothstep(-.85,-.3,reflection.x)*(1.-smoothstep(.55,.95,reflection.x));
  float soft=pow(max(dot(n,normalize(vec3(-.4,.65,1.))),0.),38.);
  c=base+vec3(.18,.55,.65)*rim*.50+vec3(.45,.73,.79)*strip*.15+vec3(.38,.72,.8)*soft*.14;
  c=mix(c,vec3(.83,.96,1.)*(.45+.55*pow(facing,1.8)),glyph);
  c+=vec3(.58,.86,.92)*spec*.35+tint*power*(.07+.20*rim);
 }
 if(material>1.5&&material<2.5)c=tint;
 if(material>2.5){
  vec3 refl=reflect(-v,n);
  float softbox=exp(-pow((refl.y-.62)/.14,2.))*(1.-smoothstep(.65,.95,abs(refl.x)));
  float edgeLight=pow(max(dot(n,normalize(vec3(1.,.4,.3))),0.),5.);
  float shade=.26+.55*key+.16*fill;
  c=a.rgb*shade+vec3(.7,.87,.96)*spec*.40+vec3(.32,.60,.70)*rim*.2;
  c+=vec3(.8,.92,1.)*softbox*.19+vec3(.06,.23,.28)*edgeLight*.16;
  if(material>3.5&&material<4.5){
   float fresnel=pow(1.-facing,4.);
   c=a.rgb*(.30+.50*key)+vec3(.025,.11,.15)*facing;
   c+=vec3(.2,.75,.88)*fresnel*.7+vec3(.68,.93,1.)*softbox*.46+vec3(.75,.95,1.)*spec*.65;
   c+=vec3(.10,.35,.43)*pow(max(dot(n,normalize(vec3(-.6,.4,1.))),0.),22.);
   c*=.72+.28*smoothstep(-.9,-.3,n.y);
  }
 }
 if(material>4.5)c=a.rgb*(.65+.35*key)+vec3(.35,.47,.55)*spec*.10;
 float opacity=a.a;
 if(eyePatch>.5){float d=length(vec2((abs(L.x)-.098)/.098,(L.y-.655)/.085));if(L.z<.09||d>=1.)discard;opacity*=1.-smoothstep(.78,1.,d);}
 color=vec4(c,opacity);
}`;
const decode=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
function upload(source){let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);return t;}
const textures=new Map();
function texture(src){if(textures.has(src))return textures.get(src);let promise=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),scale=Math.min(1,2048/im.width,2048/im.height);c.width=Math.round(im.width*scale);c.height=Math.round(im.height*scale);c.getContext('2d').drawImage(im,0,0,c.width,c.height);resolve(upload(c));};im.onerror=()=>reject(Error('Could not load a hero texture.'));im.src=src;});textures.set(src,promise);return promise;}
function mesh(p,n,u,ix,tex){const vao=gl.createVertexArray();gl.bindVertexArray(vao);for(const [name,data,size]of[['pos',p,3],['norm',n,3],['tex',u,2]]){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);const at=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,size,gl.FLOAT,false,0,0);}const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);return{vao,count:ix.length,texture:tex};}
function makeMesh(p,n,u,ix,t){return mesh(new Float32Array(p),new Float32Array(n),new Float32Array(u),new Uint32Array(ix),t)}
function solidTexture(color){let c=document.createElement('canvas');c.width=c.height=2;let ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,2,2);return upload(c)}
function digits(){const c=document.createElement('canvas');c.width=512;c.height=2560;const ctx=c.getContext('2d');ctx.fillStyle='#000';ctx.fillRect(0,0,c.width,c.height);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 200px Arial';ctx.fillStyle='white';for(let d=0;d<10;d++){ctx.save();ctx.translate(256,d*256+128);ctx.scale(1.75,-1);ctx.fillText(String(d),0,0);ctx.restore()}return upload(c)}
function makeBand(band){const p=[],n=[],u=[],ix=[],R=orb.radius,nx=40,ny=240;
 for(let i=0;i<=nx;i++){const x=-R+2*R*(band+i/nx)/3,rr=Math.sqrt(Math.max(0,R*R-x*x));for(let j=0;j<=ny;j++){const t=j/ny*TAU,y=rr*Math.sin(t),z=rr*Math.cos(t);p.push(x,y,z);n.push(x/R,y/R,z/R);u.push(i/nx+(band-1)*.12,j/ny+.05);if(i<nx&&j<ny){let k=i*(ny+1)+j;ix.push(k,k+ny+1,k+1,k+1,k+ny+1,k+ny+2)}}}
 return makeMesh(p,n,u,ix,digitTexture);
}
function makeNeck(){const p=[],n=[],u=[],ix=[];for(let i=0;i<=24;i++)for(let j=0;j<=48;j++){let a=i/24*Math.PI,b=j/48*TAU,v=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];p.push(v[0]*.084,.389+v[1]*.059,-.08+v[2]*.071);{let nn=[v[0]/.084,v[1]/.059,v[2]/.071],length=Math.hypot(...nn);n.push(...nn.map(q=>q/length));}u.push(0,0);if(i<24&&j<48){let k=i*49+j;ix.push(k,k+1,k+49,k+1,k+50,k+49)}}return makeMesh(p,n,u,ix,solidTexture('#171a20'))}
function makeSleeve(){const p=[],n=[],u=[],ix=[];for(let i=0;i<=24;i++)for(let j=0;j<=48;j++){const a=i/24*Math.PI,b=j/48*TAU,v=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];p.push(...v);n.push(...v);u.push(0,0);if(i<24&&j<48){let k=i*49+j;ix.push(k,k+1,k+49,k+1,k+50,k+49)}}return makeMesh(p,n,u,ix,solidTexture('#11151c'))}
function sleevePose(side){const o=release.open,start=[side*.27,.30,-.04],end=[side*(.335+.055*o),.155-.025*o,.25-.10*o],center=start.map((v,i)=>(v+end[i])/2),axis=end.map((v,i)=>v-start[i]),len=Math.hypot(...axis);for(let k=0;k<3;k++)axis[k]/=len;let right=[axis[2],0,-axis[0]],rl=Math.hypot(...right);right=right.map(v=>v/rl);const cross=[axis[1]*right[2]-axis[2]*right[1],axis[2]*right[0]-axis[0]*right[2],axis[0]*right[1]-axis[1]*right[0]],m=I();for(let k=0;k<3;k++){m[k]=right[k]*.055;m[4+k]=axis[k]*(len/2+.015);m[8+k]=cross[k]*.055;m[12+k]=center[k]}return m}
function makeCursor(band){const p=[],n=[],u=[],ix=[],R=orb.radius+.0015,c=(band-1)*orb.radius*2/3*.88;for(let i=0;i<=16;i++)for(let j=0;j<2;j++){const x=c+(i/16-.5)*.042,y=-.041+j*.003,z=Math.sqrt(R*R-x*x-y*y);p.push(x,y,z);n.push(x/R,y/R,z/R);u.push(0,0);if(i<16&&j===0){let k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}return makeMesh(p,n,u,ix,solidTexture('white'))}
function draw(m,model,material=0,power=0,patch=false){gl.uniform1f(loc.rigged,m.rig?1:0);gl.uniform2f(loc.poseBlend,release.open,Math.max(-1,Math.min(1,gripAt(performance.now()/1000)/.087266)));gl.uniformMatrix4fv(loc.model,false,model);gl.uniform1f(loc.material,material);gl.uniform1f(loc.power,power);gl.uniform1f(loc.eyePatch,patch?1:0);gl.bindTexture(gl.TEXTURE_2D,m.texture);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0)}
const ringAt=(r,t)=>r.from+(r.to-r.from)*smooth((t-r.start)/.18);
const gripAt=t=>grip.from+(grip.to-grip.from)*smooth((t-grip.start)/.18);
function wrist(side,rotation){const p=[side*.34,-.055,.03],o=release.open;return mul(transform([side*(.335+.055*o),orb.y+p[1]*.9-.025*o, .25-.10*o],[rotation*(1-o),-side*.20*o,side*.08*o],.9),transform(p.map(v=>-v)))}

function setDigits(){const value=state.digits.padStart(3,'0'),t=performance.now()/1000;let changed=false,sign=1;for(let i=0;i<3;i++){let r=rings[i],current=ringAt(r,t),target=Number(value[i])*TAU/10,delta=((target-current+Math.PI)%TAU+TAU)%TAU-Math.PI;if(Math.abs(delta)>.0001){r.from=current;r.to=current+delta;r.start=t;state.active=i;changed=true;sign=Math.sign(delta)}}if(changed){let current=gripAt(t),step=sign*Math.PI/45;if(Math.abs(current+step)>.122173)step=-step;grip.from=current;grip.to=current+step;grip.start=t;}state.motion=t;$('answer').textContent=value;}
function updateControls(){const blocked=!state.ready||!!orb.travel||!orb.visible||state.roundComplete;for(const b of $('keys').children)b.disabled=blocked;$('submit').disabled=blocked;$('travel').disabled=true;$('toggle').disabled=!state.ready||!!orb.travel;$('toggle').textContent=orb.visible?'Hide orb':'Show orb'}
function updateRound(){ $('travel').textContent='ROUND '+state.round+' · '+state.solved+' / '+state.roundSize; }
function input(key){
 if(briefing.phase!=="practice")return;
 if(!state.ready||orb.travel||!orb.visible||state.roundComplete)return;
 if(key==='Enter'){submit();return}
 if(key==='Backspace')state.digits=state.digits.slice(0,-1);
 else if(/^\d$/.test(key)&&(state.digits.length<3||state.result==='wrong')){if(state.result==='wrong'){state.digits='';for(const ring of rings){ring.from=0;ring.to=0;ring.start=performance.now()/1000;}}state.digits+=key;}else return;
 state.entryVersion++;state.result='';$('feedback').textContent='Type your answer, then press Enter to check.';setDigits();
 if(navigator.vibrate)navigator.vibrate(8);

}
function rejectAnswer(){state.firstTry=false;state.result='wrong';state.motion=performance.now()/1000;$('feedback').textContent='Not quite. Type a new answer, or backspace to edit.';}
function submit(){
 if(!state.ready||orb.travel||!orb.visible||state.roundComplete)return;
 if(!state.digits)return;
 if(Number(state.digits)!==expectedAnswer()){rejectAnswer();return}
 monitorRecord();const t=performance.now()/1000;sessionCorrect();state.solved++;if(state.firstTry)state.firstTryCorrect++;state.successUntil=t+.40;state.result='';state.motion=t;updateRound();
 if(state.solved===state.roundSize){sessionOrb();state.lastRoundOutcome={round:state.round,firstTryCorrect:state.firstTryCorrect,total:state.roundSize,expression:state.firstTryCorrect>=4?'happy':state.firstTryCorrect===3?'focused':'sad'};state.roundComplete=true;$('feedback').textContent='Round '+state.round+' complete! Sending this orb onward…';updateControls();monitorFinishRound(()=>{if(!session.ended)travel()});return;}
 nextProblem();$('feedback').textContent='Correct! Keep going — '+(state.roundSize-state.solved)+' to finish this orb.';
}
function nextProblem(){
 chooseQuestion();
 state.digits='';state.result='';state.firstTry=true;$('answer').textContent='000';$('problem').textContent=questionText();
 const version=++state.entryVersion;
 // Let the accepted ring position settle briefly. New typing takes precedence.
 setTimeout(()=>{if(state.entryVersion===version&&!state.digits)setDigits()},180);
}
function travel(){if(orb.travel||!state.ready)return;orb.visible=true;orb.travel={start:performance.now()/1000,kind:'inspect'};updateControls();}
function advanceOrb(t){if(session.ended)return;
 if(!orb.travel){release.open=0;release.phase='holding';return}
 const e=(t-orb.travel.start)*(orb.travel.intro?(session.mode==='timed'?1.35:1.9):(session.challenge?2.7:1)),far=orb.travel.far||(orb.travel.far=Math.max(1.05,.52*canvas.clientWidth/canvas.clientHeight+.22));
 if(orb.travel.kind==='arrival'){
  release.open=1;orb.z=.32;
  if(e<0){orb.x=-far;release.phase='forward'}else if(e<.65){orb.x=-far;release.phase='waiting'}
  else if(e<2.85){orb.x=-far*(1-smooth((e-.65)/2.2));release.phase='arriving'}
  else if(e<3.4){orb.x=0;orb.z=.32*(1-smooth((e-2.85)/.55));release.phase='settling'}
  else{orb.x=0;orb.z=0;release.open=1-smooth((e-3.4)/.65);release.phase='catching';if(e>=4.05)finishTravel()}
 }else{
  orb.x=0;orb.z=0;release.open=1;
  if(e<.65){release.open=smooth(e/.65);release.phase='releasing'}
  else if(e<1.1){orb.z=.32*smooth((e-.65)/.45);release.phase='clearing'}
  else if(e<3.3){orb.z=.32;orb.x=far*smooth((e-1.1)/2.2);release.phase='departing'}
  else if(e<3.8){orb.z=.32;orb.x=far;release.phase='away'}
  else{orb.travel={start:t,kind:'arrival',far};orb.x=-far;orb.z=.32;release.phase='waiting'}
 }
}
// A sphere rolls one radian per radius travelled. Compose the travel rotation
// outside the independent digit-ring rotations, preserving the answer at rest.
function orbTransform(){return mul(transform([orb.x,orb.y,orb.z+.14],[0,0,-orb.x/orb.radius]),transform([0,0,0],[orb.z/orb.radius,0,0]));}

function finishTravel(){if(orb.travel?.intro){angle=0;$('angle').value=0;$('angleValue').textContent='Front';$('angle').disabled=false;$('resetView').disabled=false;}orb.x=0;orb.z=0;orb.travel=null;release.open=0;release.phase='holding';if(state.roundComplete){state.round++;state.solved=0;state.firstTryCorrect=0;state.roundComplete=false;nextProblem();$('feedback').textContent='New orb, new round. Type to begin.';}updateRound();updateControls()}

function frame(ms){const t=ms/1000,dt=Math.min(.05,t-lastTime||1/60);lastTime=t;sessionTick(dt);monitorSync();
 if(orb.travel?.intro){const elapsed=t-orb.travel.start;angle=-25*Math.PI/180*(1-smooth((elapsed-.25)/(session.mode==='timed'?2.75:1.88)));$('angle').value=angle*180/Math.PI;$('angleValue').textContent=Math.abs(angle)<.0001?'Front':Math.round(angle*180/Math.PI)+'°';}
 if(['practice','countdown'].includes(briefing.phase))advanceOrb(t);window.__tester.cameraAngle=angle*180/Math.PI;
 const rect=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
 const halfY=canvas.clientHeight<450?.73:.63,halfX=Math.max(.46,halfY*w/h),projection=I();projection[0]=1/halfX;projection[5]=1/halfY;projection[10]=-2/9.9;projection[14]=-10.1/9.9;
 const eye=[Math.sin(angle)*4,.86,Math.cos(angle)*4];gl.uniformMatrix4fv(loc.pv,false,mul(projection,lookAt(eye,[0,.48,0])));gl.uniform3fv(loc.eye,eye);
 const color=state.result==='wrong'?[1,.07,.035]:t<state.successUntil?[.1,1,.55]:[.12,.7,1];gl.uniform3fv(loc.tint,color);
 const breathe=Math.sin(t*1.65)*.0022,elapsed=t-state.motion,glance=smooth(((elapsed%11)-5)/.8)*(1-smooth(((elapsed%11)-8)/1));
 const setupLook=window.practiceSetupLook;const watchingSetup=setupLook?.active&&['opening','briefing'].includes(briefing.phase);
 const tracking=!!orb.travel&&release.phase!=='forward';const follow=window.practiceEntranceLook!==undefined?window.practiceEntranceLook:watchingSetup?(-.20+setupLook.x*.20):briefing.phase==='debrief'?.68:(!['practice','countdown'].includes(briefing.phase)||(state.roundComplete&&!orb.travel))?.52:tracking?Math.max(-.58,Math.min(.58,Math.atan2(orb.x,.70))):0;
 gaze.yaw+=(follow-gaze.yaw)*(1-Math.exp(-dt*6));
 const target=watchingSetup?.32:briefing.phase==='debrief'?-.025:(!['practice','countdown'].includes(briefing.phase)||(state.roundComplete&&!orb.travel))?.06:release.phase==='forward'?.06:tracking?.28:.18-.10*glance;headPitch+=(target-headPitch)*(1-Math.exp(-dt*5));
 let shake=state.result==='wrong'?Math.sin(elapsed*7)*.055*Math.max(0,1-elapsed/2.5):Math.sin(t*.53)*.009;
 drawDepot();gl.uniform3fv(loc.tint,color);
 drawHero(t,release.open,gripAt(t)/.087266,mul(projection,lookAt(eye,[0,.48,0])),eye);
 gl.useProgram(program);draw(meshes.neckSeal,transform());drawConveyor();
 gl.uniform3fv(loc.tint,color);
 if(orb.visible){const power=state.result?.65:Math.max(0,(state.successUntil-t)/.40)*.85;for(let i=0;i<3;i++)draw(meshes['band'+i],mul(orbTransform(),transform([0,0,0],[ringAt(rings[i],t),0,0])),1,power);
  if(!orb.travel&&!state.result&&Math.floor(t*2)%2===0){gl.uniform3fv(loc.tint,[1,.83,.24]);draw(meshes['cursor'+state.active],transform([orb.x,orb.y,orb.z+.14]),2);}
 }
 $('status').textContent=!orb.visible?'Orb hidden · the suit stays complete':orb.travel?({forward:'Ready for the first orb',waiting:'Ready to receive the next orb',releasing:'Releasing the orb…',clearing:'Hands clear · moving the orb',departing:'Orb rolling out',away:'Hands waiting open',returning:'Orb returning',arriving:'Orb rolling in',settling:'Orb settling into position',catching:'Catching the orb…'}[release.phase]||'Orb in motion'):'Type to turn each digit ring';
 window.__tester.lastGLerror=gl.getError();requestAnimationFrame(frame);
}

async function loadRigBody(){const a=window.RIG_BODY;const m=mesh(decode(a.hold.pos,Float32Array),decode(a.hold.normal,Float32Array),decode(a.uv,Float32Array),decode(a.ix,Uint32Array),await texture(a.image));gl.bindVertexArray(m.vao);for(const [key,attribute] of [['open','open'],['turnPlus','plus'],['turnMinus','minus']])for(const [property,suffix] of [['pos','Pos'],['normal','Norm']]){const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,decode(a[key][property],Float32Array),gl.STATIC_DRAW);const at=gl.getAttribLocation(program,attribute+suffix);gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,3,gl.FLOAT,false,0,0)}m.rig=true;meshes.rigBody=m;window.RIG_BODY=null;}
function makeBox(x,y,z,c,color){const p=[],n=[],u=[],ix=[];for(const [axis,sign] of [[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){let base=p.length/3,other=[0,1,2].filter(i=>i!==axis),sizes=[x,y,z];for(const [a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const v=c.slice(),nn=[0,0,0];v[axis]+=sizes[axis]*sign;v[other[0]]+=a*sizes[other[0]];v[other[1]]+=b*sizes[other[1]];nn[axis]=sign;p.push(...v);n.push(...nn);u.push(0,0)}ix.push(base,base+1,base+2,base,base+2,base+3)}return makeMesh(p,n,u,ix,solidTexture(color));}

async function boot(){try{if(!gl)throw Error('This tester needs WebGL 2. Please open it in Chrome.');program=compile(vs,fs);for(const name of ['pv','model','eye','material','power','eyePatch','tint','rigged','poseBlend'])loc[name]=gl.getUniformLocation(program,name);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);await loadHero();loadEyelids();meshes.neckSeal=makeNeckSeal();buildDepot();buildConveyor();meshes.desk=makeBox(1.65,.025,.50,[0,.085,.65],'#102433');meshes.beltLine=makeBox(.002,.001,.38,[0,.111,.65],'#48d6df');digitTexture=digits();for(let i=0;i<3;i++){meshes['band'+i]=makeBand(i);meshes['cursor'+i]=makeCursor(i)}$('angle').value=-25;$('angleValue').textContent='-25°';$('angle').disabled=true;$('resetView').disabled=true;$('problem').textContent=questionText();state.ready=true;orb.visible=false;orb.travel=null;release.open=1;release.phase='waiting';blinkNext=performance.now()/1000+4;updateRound();$('loading').hidden=true;$('loading').style.display='none';updateControls();requestAnimationFrame(frame)}catch(e){$('loading').textContent=e.message;console.error(e)}}
for(const key of ['1','2','3','4','5','6','7','8','9','0','⌫']){const b=document.createElement('button');b.textContent=key;b.disabled=true;b.setAttribute('aria-label',key==='⌫'?'Backspace':key);if(key==='0')b.className='zero';b.onclick=()=>input(key==='⌫'?'Backspace':key);$('keys').append(b)}
$('submit').onclick=submit;$('travel').onclick=travel;$('toggle').onclick=()=>{orb.visible=!orb.visible;updateControls()};$('angle').oninput=e=>{angle=Number(e.target.value)*Math.PI/180;$('angleValue').textContent=e.target.value==='0'?'Front':e.target.value+'°'};$('resetView').onclick=()=>{$('angle').value=0;angle=0;$('angleValue').textContent='Front'};
window.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(/^\d$/.test(e.key)||['Backspace','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)input(e.key)}});
window.__tester={startThinkingTap,requestBlink,state,orb,rings,grip,release,gaze,wrist,advanceOrb,orbTransform,input,submit,travel,setDigits,nextProblem,ringAt,gripAt,meshes,lastGLerror:0};boot();







function makeNeckSeal(){const p=[],n=[],uv=[],ix=[];for(let i=0;i<=12;i++)for(let j=0;j<=64;j++){const t=i/12,a=j/64*TAU,r=.060-.004*Math.cos(t*Math.PI*2);p.push(r*Math.cos(a),.405+t*.045,-.055+r*Math.sin(a));n.push(Math.cos(a),0,Math.sin(a));uv.push(0,0);if(i<12&&j<64){let k=i*65+j;ix.push(k,k+1,k+65,k+1,k+66,k+65)}}return makeMesh(p,n,uv,ix,solidTexture('#151a20'));}
