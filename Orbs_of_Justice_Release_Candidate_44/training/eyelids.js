// Actual fitted Blender geometry, attached to the original head's skinning matrix.
let fittedLids=[],blinkStart=-100,nextBlink=0;
const lidDecode=(s,T=Float32Array)=>{const a=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return new T(a.buffer)};
function loadEyelids(){
 const headNode=heroData.nodes.findIndex(n=>n.name==='Neck_Head'),joint=heroSkin.joints.indexOf(headNode);
 if(joint<0)throw Error('Original head joint is missing');
 for(const source of window.EYELIDS){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);let buffers={};
  const shapes=source.shapes.map(s=>({pos:lidDecode(s.pos),normal:lidDecode(s.normal)}));
  const count=source.count,attrs={pos:[3,shapes[0].pos],norm:[3,shapes[1].normal],tex:[2,new Float32Array(count*2)],joints:[4,new Float32Array(count*4)],weights:[4,new Float32Array(count*4)],vertexColor:[3,new Float32Array(count*3)]};
  for(let i=0;i<count;i++){attrs.joints[1][i*4]=joint;attrs.weights[1][i*4]=1;attrs.vertexColor[1].set(source.color,i*3)}
  for(const [name,[size,data]]of Object.entries(attrs)){let b=gl.createBuffer();buffers[name]=b;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);const at=gl.getAttribLocation(heroProgram,name);gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,size,gl.FLOAT,false,0,0)}
  const indices=lidDecode(source.indices,Uint32Array),b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  fittedLids.push({vao,buffers,shapes,count:indices.length,pos:new Float32Array(count*3),normal:new Float32Array(count*3)});
 }
 window.EYELIDS=null;nextBlink=performance.now()/1000+3.5;
}
function requestBlink(){blinkStart=performance.now()/1000;nextBlink=blinkStart+3.5+Math.random()*2}
function drawEyelids(t){
 if(t>nextBlink)requestBlink();let e=t-blinkStart;
 let a=e<0?0:e<.10?smooth(e/.10):e<.135?1:e<.30?1-smooth((e-.135)/.165):0;
 if(window.__tester.blinkOverride!=null)a=window.__tester.blinkOverride;
 a=Math.max(0,Math.min(1,a));window.__tester.blinkAmount=a;
 if(a<.0001)return;
 const x=a*16,low=Math.min(15,Math.floor(x)),f=x-low;
 gl.uniform1f(heroLoc.repair,1);
 for(const lid of fittedLids){
  const a=lid.shapes[low],b=lid.shapes[low+1];
  for(let i=0;i<lid.pos.length;i++){lid.pos[i]=a.pos[i]+(b.pos[i]-a.pos[i])*f;lid.normal[i]=a.normal[i]+(b.normal[i]-a.normal[i])*f}
  gl.bindVertexArray(lid.vao);
  for(const [name,data]of [['pos',lid.pos],['norm',lid.normal]]){gl.bindBuffer(gl.ARRAY_BUFFER,lid.buffers[name]);gl.bufferSubData(gl.ARRAY_BUFFER,0,data)}
  gl.drawElements(gl.TRIANGLES,lid.count,gl.UNSIGNED_INT,0);
 }
}
