/* ORIME 01 en 3D: la lámina se dobla en cuchara, prisma y tarjeta; se gira arrastrando.
   Tomado de la landing de Orime (orime/). Necesita window.THREE (r128). */
function startOrime3D(cv,onMode){
const THREE=window.THREE;
const deg=Math.PI/180,GAP=.9,TH=2.5,HW=25,LEN=190;
function Rm(ax,t){const[x,y,z]=ax,c=Math.cos(t),s=Math.sin(t),C=1-c;return[[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]];}
const mul=(A,B)=>A.map(r=>B[0].map((_,j)=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));
const Tr=M=>M[0].map((_,i)=>M.map(r=>r[i]));const cr=(u,v)=>u[0]*v[1]-u[1]*v[0];
function clipPoly(P,n,o){const out=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];const fa=cr(n,[a[0]-o[0],a[1]-o[1]]),fb=cr(n,[b[0]-o[0],b[1]-o[1]]);if(fa>=0)out.push(a);if((fa<0&&fb>0)||(fa>0&&fb<0)){const t=fa/(fa-fb);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);}}return out;}
function rayEnd(P,o,e){const d=[e[0]-o[0],e[1]-o[1]];let best=null;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],s=[b[0]-a[0],b[1]-a[1]],den=cr(d,s);if(Math.abs(den)<1e-9)continue;const w=[a[0]-o[0],a[1]-o[1]],t=cr(w,s)/den,q=cr(w,d)/den;if(t>1e-6&&q>=-1e-6&&q<=1+1e-6&&(best===null||t<best))best=t;}return best===null?e:[o[0]+d[0]*best,o[1]+d[1]*best];}
function dirs(R){return R.ord.map(n=>{const d=[R.pts[n][0]-R.o[0],R.pts[n][1]-R.o[1]],m=Math.hypot(d[0],d[1]);return[d[0]/m,d[1]/m,0];});}
function closure(r,dir){let M=[[1,0,0],[0,1,0],[0,0,1]];for(let i=1;i<=r.length;i++){const j=i%r.length;M=mul(M,Rm(dir[j],r[j]*deg));}return[M[0][0]-1,M[0][1],M[0][2],M[1][0],M[1][1]-1,M[1][2],M[2][0],M[2][1],M[2][2]-1];}
function newton(x,mk,dir){for(let it=0;it<40;it++){const f=closure(mk(x),dir),e=1e-4;const J=[0,1].map(j=>{const y=x.slice();y[j]+=e;return closure(mk(y),dir).map((q,i)=>(q-f[i])/e);});
  let A=0,B=0,C=0,p=0,q=0;for(let i=0;i<9;i++){A+=J[0][i]**2;B+=J[0][i]*J[1][i];C+=J[1][i]**2;p+=J[0][i]*f[i];q+=J[1][i]*f[i];}const det=A*C-B*B;if(Math.abs(det)<1e-16)break;
  const d0=(C*p-B*q)/det,d1=(A*q-B*p)/det;x=[x[0]-d0,x[1]-d1];if(Math.abs(d0)+Math.abs(d1)<1e-10)break;}return{x,err:Math.hypot(...closure(mk(x),dir))};}
function track(cT,mk,seed,dir){if(cT<.01)return[0,0];if(cT<2){const r=track(2,mk,seed,dir);return r&&r.map(v=>v*cT/2);}
  let x=null,r;for(const sd of[seed,[seed[0],seed[1]*2.5],[seed[0],-seed[1]],[seed[0]*.5,seed[1]*.5],[seed[0],0]]){r=newton(sd.map(v=>v*2),y=>mk(y,2),dir);if(r.err<1e-6&&Math.sign(r.x[0])===Math.sign(seed[0])){x=r.x;break;}}if(!x)return null;let c=2;
  for(c=4;c<=cT;c+=2){r=newton([x[0]*c/(c-2),x[1]*c/(c-2)],y=>mk(y,c),dir);if(r.err>1e-5)return null;x=r.x;}
  if(cT>c-2+1e-9){r=newton(x,y=>mk(y,cT),dir);x=r.x;}return x;}
function clipSeg(a,b,n,o){const f=p=>cr(n,[p[0]-o[0],p[1]-o[1]]);let fa=f(a),fb=f(b);if(fa<0&&fb<0)return null;if(fa<0){const t=fa/(fa-fb);a=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];}else if(fb<0){const t=fa/(fa-fb);b=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];}return[a,b];}

function clipSeg(a,b,n,o){const f=p=>cr(n,[p[0]-o[0],p[1]-o[1]]);let fa=f(a),fb=f(b);if(fa<0&&fb<0)return null;if(fa<0){const t=fa/(fa-fb);a=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];}else if(fb<0){const t=fa/(fa-fb);b=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];}return[a,b];}
// ---------- geometría
const OUT=[[-HW,0],[HW,0],[HW,LEN],[-HW,LEN]];
const SZ={p:{y:24,b:75},g:{y:38,b:70}};for(const k in SZ)SZ[k].yl=SZ[k].y+HW/Math.tan(SZ[k].b/2*deg);
const spoonR=V=>({o:[0,V.y],ord:['TL','TR','DR','C','DL'],pts:{TL:[-HW,0],TR:[HW,0],DR:[HW,V.yl],C:[0,LEN],DL:[-HW,V.yl]},base:2});
const xLines=V=>[[[0,V.y],[-HW,0]],[[0,V.y],[HW,0]],[[0,V.y],[HW,V.yl]],[[0,V.y],[-HW,V.yl]]];
const SPOON_LINES=[...xLines(SZ.p),...xLines(SZ.g),[[0,SZ.p.y],[0,LEN]]];
const VERS={prism:{cuts:[LEN/3,2*LEN/3],ang:120,mags:[[-12,9,1],[12,9,-1],[-12,LEN-9,-1],[12,LEN-9,1]]},
            card:{cuts:[LEN/2],ang:180,mags:[[-12,22,1],[12,22,-1],[-12,LEN-22,-1],[12,LEN-22,1]]}};
const tLines=v=>VERS[v].cuts.map(y=>[[-HW,y],[HW,y]]);

const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});const SMALL=Math.min(screen.width,screen.height)<700||matchMedia('(pointer: coarse)').matches;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,SMALL?1.5:2));
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
(function(){const pm=new THREE.PMREMGenerator(renderer);const env=new THREE.Scene();
 env.add(new THREE.Mesh(new THREE.BoxGeometry(60,40,60),new THREE.MeshBasicMaterial({color:0x3a3936,side:THREE.BackSide})));
 const panel=(w,h,x,y,z,ry,rx,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(k,k,k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,0);env.add(m);};
 panel(30,12,0,19,0,0,Math.PI/2,2.2);panel(14,24,-29,4,6,Math.PI/2,0,1.6);panel(14,24,29,2,-8,-Math.PI/2,0,.7);panel(30,10,0,4,-29,0,0,.5);
 scene.environment=pm.fromScene(env,.03).texture;})();
const cam=new THREE.PerspectiveCamera(28,1,5,5000);
const key=new THREE.DirectionalLight(0xffffff,1.1);key.position.set(-120,260,160);key.castShadow=true;key.shadow.mapSize.set(SMALL?1024:2048,SMALL?1024:2048);
Object.assign(key.shadow.camera,{left:-200,right:200,top:200,bottom:-200,near:10,far:800});key.shadow.radius=6;key.shadow.bias=-.0004;scene.add(key);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(2000,2000),new THREE.ShadowMaterial({opacity:.14}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const lin=h=>new THREE.Color(h).convertSRGBToLinear();
const matBody=new THREE.MeshPhysicalMaterial({color:lin('#FF5B1F'),roughness:.42,metalness:0,clearcoat:.35,clearcoatRoughness:.35,side:THREE.DoubleSide});
const matHinge=new THREE.MeshPhysicalMaterial({color:lin('#1E1F22'),roughness:.78,metalness:0,side:THREE.DoubleSide});
function makePiece(P,R,mk,seed,cMax,seedPick,ENG){
  const dir=dirs(R),n=dir.length,o=R.o,grp=new THREE.Group(),inner=new THREE.Group();grp.add(inner);inner.scale.set(1,-1,1);
  const panels=[],hinges=[];
  for(let i=0;i<n;i++){const d0=dir[i],d1=dir[(i+1)%n];
    let poly=clipPoly(P,d0,[o[0]-d0[1]*GAP,o[1]+d0[0]*GAP]);poly=clipPoly(poly,[-d1[0],-d1[1]],[o[0]+d1[1]*GAP,o[1]-d1[0]*GAP]);
    if(poly.length<3){panels.push(null);continue;}
    const sh=new THREE.Shape(poly.map(p=>new THREE.Vector2(p[0]-o[0],p[1]-o[1])));
    const geo=new THREE.ExtrudeGeometry(sh,{depth:TH-1,bevelEnabled:true,bevelThickness:.5,bevelSize:.45,bevelSegments:3,curveSegments:4});geo.translate(0,0,-(TH-1)/2);geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,matBody);m.castShadow=true;m.receiveShadow=true;m.matrixAutoUpdate=false;inner.add(m);panels.push(m);
    for(const sg0 of(ENG||[])){let sg=clipSeg(sg0[0],sg0[1],d0,o);if(sg)sg=clipSeg(sg[0],sg[1],[-d1[0],-d1[1]],o);if(!sg)continue;const a=[sg[0][0]-o[0],sg[0][1]-o[1]],b=[sg[1][0]-o[0],sg[1][1]-o[1]],L=Math.hypot(b[0]-a[0],b[1]-a[1])-2.2;if(L<1)continue;
      const cg=new THREE.CylinderGeometry(.55,.55,L,8);cg.scale(1,1,(TH/2+.12)/.55);cg.rotateZ(Math.atan2(b[1]-a[1],b[0]-a[0])-Math.PI/2);cg.translate((a[0]+b[0])/2,(a[1]+b[1])/2,0);m.add(new THREE.Mesh(cg,matHinge));}
    // bisagra sobre el rayo d0
    const e=rayEnd(P,o,R.pts[R.ord[i]]),L=Math.hypot(e[0]-o[0],e[1]-o[1])-1.2;
    const hg=new THREE.CylinderGeometry(TH/2+.15,TH/2+.15,L,14,1);hg.translate(0,L/2+.6,0);hg.rotateZ(Math.atan2(d0[1],d0[0])-Math.PI/2);
    const h=new THREE.Mesh(hg,matHinge);h.castShadow=true;h.matrixAutoUpdate=false;inner.add(h);hinges.push([h,i]);}
  let last=seed;
  function pose(t){const c=cMax*t;let x=null;for(const s of(seedPick||[seed])){const r=track(c,mk,s,dir);if(r&&(!seedPick||c<.5||Math.abs(r[1])>.05*c)){x=r;break;}}if(!x)x=[0,0];
    const ang=mk(x,c);const F=[[[1,0,0],[0,1,0],[0,0,1]]];for(let i=1;i<n;i++)F.push(mul(F[i-1],Rm(dir[i],ang[i]*deg)));
    const base=mul(Rm([0,1,0],-c*deg/2),Tr(F[R.base]));
    const setM=(mesh,M)=>{mesh.matrix.set(M[0][0],M[0][1],M[0][2],0,M[1][0],M[1][1],M[1][2],0,M[2][0],M[2][1],M[2][2],0,0,0,0,1);mesh.matrixWorldNeedsUpdate=true;};
    for(let i=0;i<n;i++){const M=mul(base,F[i]);if(panels[i])setM(panels[i],M);}
    for(const[h,i]of hinges)setM(h,mul(base,F[i]));}
  return{grp,pose};}


// ---------- lámina con pliegues atravesados
function rectMesh(y0,y1,ENG,mags){const a=y0+(y0>0?GAP:0),b=y1-(y1<LEN?GAP:0);const sh=new THREE.Shape([new THREE.Vector2(-HW,a),new THREE.Vector2(HW,a),new THREE.Vector2(HW,b),new THREE.Vector2(-HW,b)]);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:TH-1,bevelEnabled:true,bevelThickness:.5,bevelSize:.45,bevelSegments:3});geo.translate(0,0,-(TH-1)/2);
  const m=new THREE.Mesh(geo,matBody);m.castShadow=true;m.receiveShadow=true;m.matrixAutoUpdate=false;
  for(const sg0 of ENG){let sg=clipSeg(sg0[0],sg0[1],[1,0],[0,y0]);if(sg)sg=clipSeg(sg[0],sg[1],[-1,0],[0,y1]);if(!sg)continue;const L=Math.hypot(sg[1][0]-sg[0][0],sg[1][1]-sg[0][1])-2;if(L<1)continue;
    const cg=new THREE.CylinderGeometry(.55,.55,L,8);cg.scale(1,1,(TH/2+.12)/.55);cg.rotateZ(Math.atan2(sg[1][1]-sg[0][1],sg[1][0]-sg[0][0])-Math.PI/2);cg.translate((sg[0][0]+sg[1][0])/2,(sg[0][1]+sg[1][1])/2,0);m.add(new THREE.Mesh(cg,matHinge));}
  return m;}
function hingeMesh(y){const g=new THREE.CylinderGeometry(TH/2+.15,TH/2+.15,2*HW-3,14);g.rotateZ(Math.PI/2);g.translate(0,y,0);const m=new THREE.Mesh(g,matHinge);m.castShadow=true;m.matrixAutoUpdate=false;return m;}
function makeFold(ver){const V=VERS[ver],ys=[0,...V.cuts,LEN],grp=new THREE.Group(),inner=new THREE.Group();grp.add(inner);inner.scale.set(1,-1,1);
  const panels=[];for(let i=0;i<ys.length-1;i++){const m=rectMesh(ys[i],ys[i+1],SPOON_LINES,[]);inner.add(m);panels.push(m);}
  const hs=V.cuts.map(y=>{const h=hingeMesh(y);inner.add(h);return h;});
  function pose(t){const a=V.ang*deg*t,off=V.ang>170?TH/2:0;let M=new THREE.Matrix4();panels[0].matrix.copy(M);panels[0].matrixWorldNeedsUpdate=true;
    V.cuts.forEach((y,i)=>{hs[i].matrix.copy(M);hs[i].matrixWorldNeedsUpdate=true;
      M=M.clone().multiply(new THREE.Matrix4().makeTranslation(0,y,off)).multiply(new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(1,0,0),a)).multiply(new THREE.Matrix4().makeTranslation(0,-y,-off));
      panels[i+1].matrix.copy(M);panels[i+1].matrixWorldNeedsUpdate=true;});}
  return{grp,pose};}

const MK=(y,c)=>[y[0],y[0],y[1],c,y[1]];
const spoon=makePiece(OUT,spoonR(SZ.g),MK,[1,-.4],172,null,[...tLines('prism'),...xLines(SZ.p),[[0,SZ.p.y],[0,SZ.g.y]]]);
const folds={prism:makeFold('prism'),card:makeFold('card')};
const stage=new THREE.Group();scene.add(stage);const S=new THREE.Group();stage.add(S);
let active=null;function show(p){if(active===p)return;if(active)S.remove(active.grp);active=p;S.add(p.grp);}
const ez=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;const FLAT=-Math.PI/2;let zoom=380,flatV='prism';
function place(m,t){if(m==='spoon'){show(spoon);spoon.pose(t);}else{const f=folds[m==='flat'?flatV:m];show(f);f.pose(m==='flat'?0:t);}
  S.rotation.set(0,0,0);S.position.set(0,0,0);const inner=S.children[0].children[0];inner.position.set(0,0,0);S.updateMatrixWorld(true);
  const bb=new THREE.Box3().setFromObject(inner),ce=bb.getCenter(new THREE.Vector3());inner.position.set(-ce.x,-ce.y,-ce.z);
  const k=m==='flat'?0:ez(Math.min(1,t*1.15));S.rotation.set(m==='spoon'?FLAT+(-.3-FLAT)*k:FLAT,0,0,'YXZ');
  stage.position.set(0,0,0);stage.updateMatrixWorld(true);const b2=new THREE.Box3().setFromObject(stage);const c2=b2.getCenter(new THREE.Vector3());
  stage.position.x=-c2.x;stage.position.z=-c2.z;stage.position.y=-b2.min.y-(m==='spoon'?26*k:0);stage.updateMatrixWorld(true);ground.position.y=-.3;
  zoom=m==='spoon'?520-140*(1-k):m==='flat'?380:380-110*k;lookY=look();}
let yaw=-.6,pitch=.5,spin=0,lookY=0,yawT=-.6,pitchT=.5,vel=0,lm=0;
function look(){const b=new THREE.Box3().setFromObject(stage);return (b.min.y+b.max.y)/2;}
function draw(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const pr=renderer.getPixelRatio();if(cv.width!==Math.round(w*pr)||cv.height!==Math.round(h*pr))renderer.setSize(w,h,false);
  cam.aspect=w/h;const D=zoom*(w<600?1.25:1);cam.updateProjectionMatrix();cam.position.set(D*Math.cos(pitch)*Math.sin(yaw+spin),D*Math.sin(pitch)+10,D*Math.cos(pitch)*Math.cos(yaw+spin));cam.lookAt(0,lookY,0);renderer.render(scene,cam);}
let mode='flat',cur=0,tw=null,queue=Promise.resolve(),auto=true,visible=true,alive=true;
function tween(m,from,to,ms){return new Promise(res=>{tw={m,from,to,ms,t0:performance.now(),res};});}
function goTo(target){queue=queue.then(async()=>{if(target===mode)return;if(mode!=='flat'&&cur>0)await tween(mode,cur,0,mode==='spoon'?2200:2600);mode='flat';cur=0;
  if(target==='prism'||target==='card')flatV=target;onMode&&onMode('flat');
  if(target!=='flat'){await new Promise(r=>setTimeout(r,500));mode=target;onMode&&onMode(target);await tween(target,0,1,target==='spoon'?2400:2600);}});return queue;}
const seq=['spoon','prism','card'];let si=0;
async function autoplay(){while(alive&&auto){await goTo(seq[si%3]);si++;await new Promise(r=>setTimeout(r,2600));if(!visible)await new Promise(r=>{const iv=setInterval(()=>{if(visible||!alive){clearInterval(iv);r();}},400);});}}
let last=performance.now();
function loop(now){if(!alive)return;const dt=Math.min(.05,(now-last)/1000);last=now;
  if(visible){if(tw){const k=Math.min(1,(now-tw.t0)/tw.ms);cur=tw.from+(tw.to-tw.from)*(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2);place(tw.m,cur);if(k>=1){const r=tw.res;tw=null;r();}}
    if(!drag){spin+=dt*.18;if(Math.abs(vel)>1e-4){yawT+=vel;vel*=.92;}}const kk=1-Math.exp(-dt*25);yaw+=(yawT-yaw)*kk;pitch+=(pitchT-pitch)*kk;draw();}
  requestAnimationFrame(loop);}
// arrastre: solo horizontal; el vertical queda para desplazar la página
let drag=null,start=null;
cv.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY,e.pointerId];vel=0;});
cv.addEventListener('pointermove',e=>{if(!start)return;const dx=e.clientX-start[0],dy=e.clientY-start[1];
  if(!drag){if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.2){drag=[e.clientX,e.clientY];try{cv.setPointerCapture(start[2]);}catch(_){} }else if(Math.abs(dy)>8){start=null;}return;}
  const vx=-(e.clientX-drag[0])*.008;yawT+=vx;vel=vx;lm=performance.now();pitchT=Math.max(.05,Math.min(1.2,pitchT+(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY];});
const end=()=>{if(performance.now()-lm>90)vel=0;start=null;drag=null;};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;},{threshold:.05});io.observe(cv);
place('flat',0);try{renderer.compile(scene,cam);}catch(_){}requestAnimationFrame(loop);setTimeout(autoplay,700);
return{go:(m)=>{auto=false;goTo(m);},destroy:()=>{alive=false;io.disconnect();renderer.dispose();}};
}
