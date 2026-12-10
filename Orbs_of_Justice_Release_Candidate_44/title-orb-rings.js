(()=>{
'use strict';
const c=document.getElementById('title-orb-rings'),g=c.getContext('2d'),img=document.querySelector('.game-title-logo'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
// Same logical plate coordinates as the logo; no text or digits are painted here.
c.width=1920;c.height=819;const x=590,y=179,r=107,tau=Math.PI*2;let time=0,last=0,raf=0,frames=0;
function render(t){g.clearRect(0,0,c.width,c.height);for(let i=0;i<2;i++){
 const tilt=(i?.83:-.55)+Math.sin(t*.17+i)*.055,rx=112+i*3,ry=43+i*3,head=t*(i?-.44:.52)+i*2.5;
 const point=a=>{const u=Math.cos(a)*rx,v=Math.sin(a)*ry;return [x+u*Math.cos(tilt)-v*Math.sin(tilt),y+u*Math.sin(tilt)+v*Math.cos(tilt)]};
 for(const front of [false,true]){g.save();if(!front){g.beginPath();g.rect(0,0,c.width,c.height);g.moveTo(x+r,y);g.arc(x,y,r,0,tau);g.clip('evenodd');}
 g.lineCap='round';g.strokeStyle=i?'#ffd76a':'#50e5ff';g.shadowColor=g.strokeStyle;g.shadowBlur=8;g.lineWidth=2.8;g.globalAlpha=front?.65:.45;g.beginPath();for(let j=0;j<=90;j++){const a=(front?0:Math.PI)+j*Math.PI/90,p=point(a);j?g.lineTo(...p):g.moveTo(...p);}g.stroke();g.shadowBlur=0;
 for(let j=40;j>=0;j--){const a=head-(i?-1:1)*j/40*1.35,b=head-(i?-1:1)*(j+1)/40*1.35;if((Math.sin((a+b)/2)>0)!==front)continue;const p=point(a),q=point(b),s=(1-j/41)**2;g.globalAlpha=s;g.lineWidth=1+3*s;g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke();}
 if((Math.sin(head)>0)===front){const p=point(head);g.globalAlpha=1;g.fillStyle='#edffff';g.shadowColor=i?'#ffd76a':'#50e5ff';g.shadowBlur=13;g.beginPath();g.arc(...p,3,0,tau);g.fill();}g.restore();
 }}frames++;}
function tick(n){raf=0;if(document.hidden)return;if(last&&!reduced.matches)time+=(n-last)/1000;last=n;render(time);if(!reduced.matches)raf=requestAnimationFrame(tick);}
function restart(){cancelAnimationFrame(raf);last=0;if(!document.hidden)raf=requestAnimationFrame(tick);}
window.__TITLE_ORB__={snapshot:()=>({time,frames}),render};document.addEventListener('visibilitychange',restart);reduced.addEventListener('change',restart);img.addEventListener('load',restart);restart();
})();
