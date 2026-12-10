// World-space conveyor: rubber tread, rounded alloy frame, rollers and inset lights.
const conveyorParts=[];let conveyorMarker,conveyorJoint,conveyorJointEdge,conveyorSurface,conveyorScroll=0,conveyorLastX=null;
function buildConveyor(){
 const box=(size,at,color,glow)=>conveyorParts.push({mesh:depotBox(size,at,color),matrix:transform(),glow});
 box([1.65,.052,.50],[0,.047,.65],'#283442');
 box([1.62,.022,.465],[0,.083,.65],'#090f17');
 for(const z of [.142,1.158]){
  box([1.67,.042,.025],[0,.053,z],'#a7bdcb');
  box([1.65,.008,.028],[0,.097,z],'#d9e5ea');
  box([1.61,.018,.029],[0,.049,z],'#172736');
  box([1.60,.005,.030],[0,.075,z],'#49b4bf');
 }
 // Front apron: inset service panels, recessed fasteners and status lights.
 for(let x=-1.44;x<=1.45;x+=.48){
  box([.216,.027,.008],[x,.022,1.19],'#334c5d');
  for(const dx of [-.19,.19]){box([.008,.008,.010],[x+dx,.024,1.201],'#b5c8d1');box([.004,.0015,.011],[x+dx,.024,1.202],'#1b2934');}
  for(let i=0;i<3;i++)box([.026,.003,.009],[x-.064+i*.064,.030,1.201],'#12232e');
  box([.065,.003,.010],[x,.006,1.201],'#72dce1',[.27,.75,.79]);
 }
 for(const x of [-1.64,1.64]){
  conveyorParts.push({mesh:conveyorRoller(x),matrix:transform()});
  box([.045,.049,.031],[x,.046,1.16],'#bb3045');
 }
 conveyorJoint=depotBox([.004,.0015,.455],[0,.114,.65],'#060c12');conveyorJointEdge=depotBox([.002,.001,.45],[.006,.114,.65],'#81929f');
 // Painted direction chevrons make the physical travel readable at phone size.
 conveyorMarker=makeMesh([-.022,.116,.98,0,.116,1.015,-.022,.116,1.05,-.009,.116,1.05,.014,.116,1.015,-.009,.116,.98],Array(6).fill([0,1,0]).flat(),Array(12).fill(0),[0,1,5,1,4,5,1,2,3,1,3,4],solidTexture('#b3c9b7'));
 const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');
 g.fillStyle='#33434f';g.fillRect(0,0,1024,512);
 // Fine woven rubber texture with recessed transverse joints.
 for(let y=0;y<512;y+=4){g.strokeStyle=y%8?'#4b5b65':'#293842';g.beginPath();g.moveTo(0,y);g.lineTo(1024,y);g.stroke();}
 for(let x=0;x<1024;x+=64){g.fillStyle='#0b141c';g.fillRect(x,0,3,512);g.fillStyle='#465462';g.fillRect(x+3,0,1,512);for(let y=16;y<496;y+=12){g.strokeStyle='#62727b';g.beginPath();g.moveTo(x+10,y);g.lineTo(x+54,y);g.stroke();}}
 for(const y of [9,499]){g.fillStyle='#57646c';g.fillRect(0,y,1024,2);}
 conveyorSurface=makeMesh([-1.61,.111,.18,1.61,.111,.18,-1.61,.111,1.12,1.61,.111,1.12],[0,1,0,0,1,0,0,1,0,0,1,0],[0,0,1,0,0,1,1,1],[0,2,1,1,2,3],upload(c));
}
function conveyorRoller(x){const p=[],n=[],uv=[],ix=[];for(let j=0;j<=1;j++)for(let i=0;i<=48;i++){const a=i/48*TAU;p.push(x+.044*Math.cos(a),.064+.044*Math.sin(a),.18+j*.94);n.push(Math.cos(a),Math.sin(a),0);uv.push(0,0);if(j===0&&i<48){const k=i;ix.push(k,k+49,k+1,k+1,k+49,k+50)}}return makeMesh(p,n,uv,ix,solidTexture('#b7cbd5'));}
function drawConveyor(){
 if(orb.travel){if(conveyorLastX!==null){const dx=orb.x-conveyorLastX;if(Math.abs(dx)<.2)conveyorScroll-=dx/3.22;}conveyorLastX=orb.x;}else conveyorLastX=null;
 for(const part of conveyorParts){if(part.glow)gl.uniform3fv(loc.tint,part.glow);draw(part.mesh,part.matrix,part.glow?2:3);}
 draw(conveyorSurface,transform(),5,conveyorScroll);
 const offset=((-conveyorScroll*3.22)% .12+.12)%.12;for(let i=-13;i<=12;i++){const m=transform([i*.12+offset,0,0]);draw(conveyorJoint,m,3);draw(conveyorJointEdge,m,3);if(i%2===0)draw(conveyorMarker,m,3);}
}
