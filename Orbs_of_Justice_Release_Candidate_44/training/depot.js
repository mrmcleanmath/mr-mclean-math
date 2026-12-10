// Actual world-space shelves: rendered through the hero's exact view/projection.
const depotParts=[];
function buildDepot(){
 const box=(size,at,color,glow)=>depotParts.push({mesh:depotBox(size,at,color),matrix:transform(),glow});
 box([3,1.6,.025],[0,.6,-1.75],'#243e51');
 for(let x=-2.4;x<=2.4;x+=.6){box([.006,1.5,.018],[x,.6,-1.7],'#7495a6');box([.016,.22,.02],[x,1.18,-1.65],'#81e5ed',[.36,.78,.85]);}
 box([3,.03,1],[0,-.18,-.65],'#405865');
 for(const side of [-1,1]){
  const x=side*.65,z=-.85;
  box([.27,.57,.035],[x,.47,z-.18],'#112d40');
  for(const dx of [-.27,.27]){box([.035,.59,.23],[x+dx,.47,z],'#a3bac4');box([.008,.53,.012],[x+dx,.47,z+.24],'#b1e9ef');}
  box([.28,.055,.24],[x,1.04,z],'#bf263d');
  box([.19,.012,.009],[x,1.047,z+.25],'#ffd582',[1,.65,.21]);
  for(const y of [-.06,.28,.62,.96]){
   box([.27,.028,.24],[x,y,z],'#869fae');box([.245,.004,.19],[x,y+.031,z],'#253f4c');box([.26,.005,.009],[x,y+.02,z+.245],'#d3e4ea');
   box([.25,.009,.008],[x,y-.008,z+.25],'#66ebef',[.22,.74,.8]);
   box([.035,.014,.01],[x+.21,y+.01,z+.26],'#eabe67');
  }
  for(const y of [.07,.41,.75])for(const dx of [-.17,0,.17]){
   const pos=[x+dx,y,z+.035];
   depotParts.push({mesh:depotSphere(),matrix:transform(pos,[0,0,0],.073),glass:true});
   box([.061,.012,.07],[pos[0],y-.073,pos[2]],'#162b3c');depotParts.push({mesh:depotCradle(),matrix:transform([pos[0],y-.067,pos[2]])});
  }
 }
}
let depotBall;
function depotSphere(){
 if(depotBall)return depotBall;
 const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');const grad=ctx.createLinearGradient(0,0,0,256);grad.addColorStop(0,'#062635');grad.addColorStop(.45,'#0b4656');grad.addColorStop(1,'#021018');ctx.fillStyle=grad;ctx.fillRect(0,0,512,256);
 ctx.strokeStyle='#328496';ctx.lineWidth=1.5;for(let x=0;x<512;x+=128){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,256);ctx.stroke();}for(const y of [64,128,192]){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(512,y);ctx.stroke();}
 ctx.fillStyle='#d6fbff';ctx.font='bold 41px Arial';ctx.textAlign='center';ctx.textBaseline='middle';for(let x=64;x<512;x+=128){ctx.fillText('0',x,128);ctx.save();ctx.globalAlpha=.32;ctx.font='bold 27px Arial';ctx.fillText('9',x,78);ctx.fillText('1',x,178);ctx.restore();}
 const p=[],n=[],uv=[],ix=[];for(let i=0;i<=24;i++)for(let j=0;j<=40;j++){const a=i/24*Math.PI,b=j/40*TAU,v=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];p.push(...v);n.push(...v);uv.push(j/40,i/24);if(i<24&&j<40){let k=i*41+j;ix.push(k,k+1,k+41,k+1,k+42,k+41);}}
 depotBall=makeMesh(p,n,uv,ix,upload(c));return depotBall;
}
function drawDepot(){for(const p of depotParts){if(p.glow)gl.uniform3fv(loc.tint,p.glow);draw(p.mesh,p.matrix,p.glow?2:p.glass?4:3);}}

function depotBox(size,at,color){
 const p=[],n=[],uv=[],ix=[],r=Math.min(.016,...size.map(v=>v*.45)),steps=8;
 for(const [axis,sign] of [[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const other=[0,1,2].filter(i=>i!==axis),base=p.length/3;for(let i=0;i<=steps;i++)for(let j=0;j<=steps;j++){let v=[0,0,0];v[axis]=size[axis]*sign;const sample=(k,t)=>{const h=size[k];return [-h,-h+r*.134,-h+r*.5,-h+r,0,h-r,h-r*.5,h-r*.134,h][t]};v[other[0]]=sample(other[0],i);v[other[1]]=sample(other[1],j);let q=v.map((a,k)=>Math.max(-size[k]+r,Math.min(size[k]-r,a))),d=v.map((a,k)=>a-q[k]),l=Math.hypot(...d);d=d.map(a=>a/l);p.push(...q.map((a,k)=>a+d[k]*r+at[k]));n.push(...d);uv.push(0,0);if(i<steps&&j<steps){let k=base+i*(steps+1)+j;ix.push(k,k+1,k+steps+1,k+1,k+steps+2,k+steps+1);}}}return makeMesh(p,n,uv,ix,solidTexture(color));}

let cradleMesh;
function depotCradle(){if(cradleMesh)return cradleMesh;const p=[],n=[],uv=[],ix=[];for(let i=0;i<=48;i++)for(let j=0;j<=8;j++){let a=i/48*TAU,b=j/8*TAU,r=.05+.004*Math.cos(b);p.push(r*Math.cos(a),.004*Math.sin(b),r*Math.sin(a));n.push(Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a));uv.push(0,0);if(i<48&&j<8){let k=i*9+j;ix.push(k,k+1,k+9,k+1,k+10,k+9)}}cradleMesh=makeMesh(p,n,uv,ix,solidTexture('#629bab'));return cradleMesh;}
