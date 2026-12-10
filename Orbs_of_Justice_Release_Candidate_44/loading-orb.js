/* Live glass digit rings and orbital energy. Coordinates match the approved artwork. */
(()=>{
 'use strict';
 const canvas=document.getElementById('orb-animation'),frame=canvas.closest('.frame'),ctx=canvas.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const cx=933,cy=178,r=146,TAU=Math.PI*2;
 let raf=0,last=0,time=0,frames=0;
 // Rasterize type and its soft glow once, rather than blur every moving glyph.
 const glyphs=Array.from({length:10},(_,digit)=>{const c=document.createElement('canvas');c.width=180;c.height=200;const g=c.getContext('2d');g.scale(2,2);g.font='800 66px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#55dcff';g.shadowBlur=9;g.fillStyle='#effdff';g.fillText(String(digit),45,53);return c});
 const motes=['#46ddff','#b985ff'].map(color=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),v=g.createRadialGradient(32,32,0,32,32,32);v.addColorStop(0,'#ffffff');v.addColorStop(.12,color);v.addColorStop(.35,color+'a0');v.addColorStop(1,color+'00');g.fillStyle=v;g.fillRect(0,0,64,64);return c});
 const ringCache=new Map();
 function ringLayer(index,front){const key=index+':'+front;if(ringCache.has(key))return ringCache.get(key);const c=document.createElement('canvas');c.width=840;c.height=800;const g=c.getContext('2d');g.scale(2,2);g.translate(210,200);g.rotate(index===0?-.55:.83);g.strokeStyle=index?'#a378ff':'#30daff';g.globalAlpha=front?.32:.55;g.shadowColor=index?'#b66cff':'#13cfff';g.shadowBlur=16;g.lineWidth=3.8;g.beginPath();g.ellipse(0,0,175+index*9,66+index*5,0,front?0:Math.PI,front?Math.PI:TAU);g.stroke();ringCache.set(key,c);return c}

 function resize(){
  const box=frame.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.max(1,Math.round(box.width*dpr));canvas.height=Math.max(1,Math.round(box.height*dpr));
 }
 function orbit(t,index,front){
  const angle=index===0?-.55:.83,rx=175+index*9,ry=66+index*5;
  const head=t*(index===0?.85:-.62)+index*2.5;
  ctx.save();
  // Upper fingers sit in front of the light trails, just as in the illustration.
  // No hands to mask in the standalone loading orb.
  const point=a=>{const x=Math.cos(a)*rx,y=Math.sin(a)*ry;return [cx+x*Math.cos(angle)-y*Math.sin(angle),cy+x*Math.sin(angle)+y*Math.cos(angle)]};
  ctx.drawImage(ringLayer(index,front),cx-210,cy-200,420,400);
  // Sample a tail behind the moving head, including across the circular seam.
  const direction=index===0?1:-1;ctx.lineCap='round';
  for(let i=59;i>=0;i--){
   const age=i/60,aa=head-direction*age*1.65,bb=head-direction*(i+1)/60*1.65;
   if((Math.sin((aa+bb)/2)>0)!==front)continue;
   const p=point(aa),q=point(bb),strength=(1-age)**2;
   ctx.globalAlpha=strength*.9;ctx.strokeStyle=index?'#c398ff':'#60e7ff';ctx.lineWidth=.6+5.4*strength;
   ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke();
  }
  if((Math.sin(head)>0)===front){const p=point(head);ctx.globalAlpha=1;ctx.drawImage(motes[index],p[0]-15,p[1]-15,30,30);ctx.fillStyle=index?'#e7caff':'#d4fbff';ctx.beginPath();ctx.arc(p[0],p[1],3.2,0,TAU);ctx.fill();}
  ctx.restore();
 }
 function digits(t){
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,TAU);ctx.clip();
  // Cover rear trails only inside the sphere using the original blank glass plate.
  const image=document.querySelector('.art');if(image.complete&&image.naturalWidth)ctx.drawImage(image,(cx-r)*image.naturalWidth/1672,(cy-r)*image.naturalHeight/941,2*r*image.naturalWidth/1672,2*r*image.naturalHeight/941,cx-r,cy-r,2*r,2*r);
  // Complete the lower glass cap where the menu illustration's fingertips meet it.
  const cap=ctx.createLinearGradient(0,cy+r-22,0,cy+r);cap.addColorStop(0,'#072736');cap.addColorStop(.65,'#0c3c4d');cap.addColorStop(1,'#1789a6');ctx.fillStyle=cap;ctx.fillRect(cx-r,cy+r-22,r*2,22);
  ctx.strokeStyle='#54e5ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,r-1,0,TAU);ctx.stroke();
  for(let col=0;col<3;col++){
   const phase=t*[.68,-.55,.77][col],base=Math.floor(phase),frac=phase-base,x=[-81,0,81][col];
   ctx.save();ctx.beginPath();ctx.rect(cx+x-39,cy-115,78,230);ctx.clip();
   for(let k=-3;k<=3;k++){
    const a=(k-frac)*.66;if(Math.abs(a)>1.28)continue;
    const depth=Math.cos(a),y=Math.sin(a)*132,fade=Math.max(0,(depth-.28)/.72);
    const digit=((base+k)%10+10)%10;
    ctx.save();ctx.translate(cx+x,cy+y);ctx.transform(1,(col-1)*Math.sin(a)*.15,0,1,0,0);ctx.scale(col===1?1:.84,depth);
    ctx.globalAlpha=(.12+.88*fade*fade)*Math.min(1,Math.max(0,(1.28-Math.abs(a))/.22));ctx.drawImage(glyphs[digit],-45,-50,90,100);ctx.restore();
   }
   ctx.restore();
  }
  // Subtle common curved highlight places all three reels behind one glass shell.
  const gloss=ctx.createRadialGradient(cx-55,cy-84,3,cx-30,cy-60,120);gloss.addColorStop(0,'#b9efff10');gloss.addColorStop(1,'#92eaff00');ctx.fillStyle=gloss;ctx.fillRect(cx-r,cy-r,r*2,r*2);
  ctx.restore();
 }
 function render(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);const scale=canvas.width/460;ctx.setTransform(scale,0,0,scale,canvas.width/2-cx*scale,canvas.height/2-cy*scale);
  orbit(t,0,false);orbit(t,1,false);digits(t);orbit(t,0,true);orbit(t,1,true);
  ctx.save();ctx.globalCompositeOperation='screen';
  for(let i=0;i<32;i++){
   const age=(t*(.11+(i%5)*.009)+i*.61803398875)%1;
   const a=i*2.399+t*.06,rad=r+9+age*(45+(i%4)*13),x=cx+Math.cos(a)*rad,y=cy+Math.sin(a)*rad-age*24;
   
   const size=7+(i%4)*2;ctx.globalAlpha=Math.sin(age*Math.PI)**2*(.55+.2*Math.sin(t+i)**2);
   ctx.drawImage(motes[i%3===0?1:0],x-size/2,y-size/2,size,size);
  }
  ctx.restore();frames++;
 }
 function tick(now){raf=0;if(document.hidden)return;const dt=last?(now-last)/1000:0;last=now;if(!reduced.matches)time+=Math.min(dt,.05)*.65;render(time);if(!reduced.matches)raf=requestAnimationFrame(tick);}
 function restart(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;if(!document.hidden)raf=requestAnimationFrame(tick);}
 new ResizeObserver(()=>{resize();render(time)}).observe(frame);
 reduced.addEventListener('change',restart);document.addEventListener('visibilitychange',restart);
 document.querySelector('.art').addEventListener('load',()=>render(time));
 window.__MENU_ORB__={snapshot:()=>({time,frames,reduced:reduced.matches,columns:3,directions:['up','down','up']}),render};
 resize();restart();
})();

