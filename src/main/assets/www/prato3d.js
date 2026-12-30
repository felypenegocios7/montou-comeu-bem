// Prato em 3D: cada comida é modelada aqui, sem arquivo externo. index.html chama prato3d(partes).
import * as T from './three.min.js';
const palco=document.getElementById('palco'),tela=palco.querySelector('canvas');
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sorte=1;const ac=(a=0,b=1)=>{sorte=(sorte*16807)%2147483647;return a+(b-a)*sorte/2147483647};
const cor=(c,r=.65,mais)=>new T.MeshStandardMaterial({color:c,roughness:r,...mais});
const peca=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const p=new T.Mesh(g,m);p.position.set(x,y,z);p.rotation.set(rx,ry,rz);p.castShadow=p.receiveShadow=true;return p};
// Tira a cara de forma perfeita: empurra cada ponto um pouco, sempre igual no mesmo lugar
const amassa=(g,f,k=3)=>{const p=g.attributes.position,s=ac(0,9);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),e=1+f*(Math.sin(x*k+s)+Math.sin(y*k*1.3+s*2)+Math.sin(z*k*1.1+s*3))/3;p.setXYZ(i,x*e,y*e,z*e)}g.computeVertexNormals();return g};
const bola=(r,f=0,k)=>amassa(new T.SphereGeometry(r,28,20),f,k);
const pinta=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const espalha=(g,m,n,poe)=>{const l=new T.InstancedMesh(g,m,n),o=new T.Object3D();for(let i=0;i<n;i++){o.scale.setScalar(1);poe(o,i);o.updateMatrix();l.setMatrixAt(i,o.matrix)}l.castShadow=l.receiveShadow=true;return l};
// Ponto numa montinha de raio r e altura h
const monte=(o,r,h)=>{const a=ac(0,6.283),d=Math.sqrt(ac());o.position.set(Math.cos(a)*r*d,h*Math.sqrt(Math.max(0,1-d*d))+.04,Math.sin(a)*r*d);o.rotation.set(ac(0,3),ac(0,3),ac(0,3))};
const molho=(c,r,h=.1)=>{const m=peca(bola(1,.07,2.5),cor(c,.25),0,.03,0);m.scale.set(r,h,r*.92);return m};
const file=(base,listra,rx,rz,dir)=>{const g=amassa(new T.SphereGeometry(1,48,28),.12,2.2),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/2.4+.5,p.getZ(i)/2.4+.5);
const m=peca(g,cor('#fff',.55,{map:pinta(256,256,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.fillStyle=i%2?'#ffffff1c':'#7a36101c';x.beginPath();x.arc(ac(0,w),ac(0,h),ac(3,16),0,7);x.fill()}x.strokeStyle=listra;x.lineWidth=13;x.lineCap='round';for(let i=-1;i<7;i++){x.beginPath();x.moveTo(i*46,18);x.lineTo(i*46+dir,238);x.stroke()}})}),0,.2,0);m.scale.set(rx,.2,rz);return m};
const nacos=(n,r,c,lugar)=>Array.from({length:n},(_,i)=>{const [x,y,z]=lugar(i),m=peca(amassa(new T.BoxGeometry(r,r*.8,r*.9,5,5,5),.22,5),cor(c,.5),x,y,z,ac(-.3,.3),ac(0,3),ac(-.3,.3));return m});
const roda=(n,raio)=>i=>{const a=i/n*6.283+.4;return[Math.cos(a)*raio,.24,Math.sin(a)*raio]};
const rodelas=(n,r,h,lado,face,mapa)=>{const g=new T.CylinderGeometry(r,r,h,28),f=cor(face,.45,mapa?{map:mapa}:{}),l=cor(lado,.5);return Array.from({length:n},(_,i)=>{const a=i*2.4,d=.2*Math.sqrt(i)*r/.24;return peca(g,[l,f,f],Math.cos(a)*d,.1+(n-i)*.028,Math.sin(a)*d,ac(-.35,.35),ac(0,3),ac(-.35,.35))})};
const verde=(r,h)=>espalha(new T.BoxGeometry(.07,.012,.045),cor('#4c8f35',.7),26,o=>{monte(o,r,h);o.position.y+=.13});
const LIMAO=()=>pinta(128,128,x=>{x.fillStyle='#fbf3c0';x.fillRect(0,0,128,128);x.fillStyle='#e9d64a';for(let i=0;i<8;i++){x.beginPath();x.moveTo(64,64);x.arc(64,64,52,i*.785+.07,i*.785+.71);x.fill()}});
const TOMATE=()=>pinta(128,128,x=>{x.fillStyle='#e2553c';x.fillRect(0,0,128,128);for(let i=0;i<4;i++){x.save();x.translate(64,64);x.rotate(i*1.571);x.fillStyle='#b92f1c';x.beginPath();x.ellipse(32,0,20,17,0,0,7);x.fill();x.fillStyle='#f6d98a';for(let j=0;j<5;j++){x.beginPath();x.ellipse(22+j*5,(j%2?7:-7),3.5,2,0,0,7);x.fill()}x.restore()}});

const COMIDA={
arroz:()=>{const b=peca(new T.SphereGeometry(1,32,20),cor('#f3ecdc',.9),0,.02,0);b.scale.set(.8,.42,.8);return[b,espalha(new T.CapsuleGeometry(.03,.1,3,6),cor('#fffaf0',.7),620,o=>monte(o,.86,.46))]},
feijao:()=>[molho('#4a2114',.78,.12),espalha(bola(.1),cor('#6b2f1c',.3),90,o=>{monte(o,.66,.2);o.scale.set(1.25,.8,.85)})],
ovocozido:()=>[-.32,.34].flatMap(x=>{const o=new T.Group(),c=peca(new T.SphereGeometry(.34,28,14,0,6.283,1.571,1.571),cor('#fffdf8',.4)),f=peca(new T.CircleGeometry(.34,28),cor('#fffdf8',.4),0,0,0,-1.571),g=peca(new T.SphereGeometry(.17,20,12),cor('#f2ab27',.8));g.scale.y=.35;o.add(c,f,g);o.scale.z=1.25;o.position.set(x,.32,ac(-.1,.1));o.rotation.y=ac(-.4,.4);return o}),
batata:()=>[[-.45,-.2],[.42,.22]].map(([x,z])=>{const m=peca(bola(.42,.1),cor('#e3bd62',.6),x,.32,z,0,ac(0,3));m.scale.set(1.25,.85,1);return m}),
mandioca:()=>[[-.02,.13,-.24],[.04,.15,.26]].map(([x,y,z])=>peca(amassa(new T.CylinderGeometry(.2,.24,1.15,16,6),.12,4),cor('#f5e8b9',.75),x,y+.1,z,0,ac(-.25,.25),1.571)),
frango:()=>[file('#dca052','#6e3514bb',.98,.62,34),...rodelas(1,.2,.05,'#e9d64a','#fff',LIMAO()).map(m=>(m.position.set(.5,.42,.2),m))],
peixe:()=>[file('#e79a68','#fbe0c4aa',1.08,.5,-60),...rodelas(2,.2,.05,'#e9d64a','#fff',LIMAO()).map((m,i)=>(m.position.set(-.1+i*.3,.42,i*.1),m))],
almondega:()=>[molho('#a92f1a',1,.13),...[0,1,2,3].flatMap(i=>{const a=i*1.571+.5,x=Math.cos(a)*.46,z=Math.sin(a)*.46,t=peca(bola(.33,.09,4),cor('#b7381f',.25),x,.38,z);t.scale.y=.75;return[peca(bola(.35,.12,7),cor('#7d4224',.75),x,.32,z),t]})],
panela:()=>[molho('#7a3313',1.02,.1),...nacos(4,.46,'#a35f38',roda(4,.55)),verde(.8,.3)],
cubos:()=>[molho('#8a4a24',.95,.05),...nacos(5,.38,'#a8623c',i=>i?roda(4,.58)(i):[0,.24,0]),verde(.8,.3)],
strogonoff:()=>[molho('#dfae7d',1,.24),...nacos(6,.34,'#b97c48',roda(6,.62)),verde(.8,.3),...Array.from({length:5},(_,i)=>{const a=i*1.257,m=peca(new T.CylinderGeometry(.15,.15,.05,20),cor('#f4e6cf',.6),Math.cos(a)*.27,.3,Math.sin(a)*.27,ac(-.3,.3),0,ac(-.3,.3));return m})],
ovos:()=>[[-.42,-.2],[.42,.24]].flatMap(([x,z],i)=>{const c=peca(bola(1,.2,3),cor('#fffdf5',.35),x,.08+i*.04,z),g=peca(bola(.23),cor('#f6a81c',.2),x+.03,.17+i*.04,z);c.scale.set(.62,.07,.58);g.scale.y=.7;const d=peca(bola(1,.2,3),cor('#d39a4b',.6),x,.05+i*.04,z);d.scale.set(.69,.05,.65);return[d,c,g]}),
cenoura:()=>rodelas(12,.24,.1,'#e06a12','#f58a2c'),
abobrinha:()=>rodelas(9,.27,.09,'#3f7d2c','#e6efb4'),
pepino:()=>rodelas(9,.27,.07,'#2f6b34','#d5ecb0'),
tomate:()=>rodelas(6,.36,.09,'#c5301c','#fff',TOMATE()),
folhas:()=>Array.from({length:11},(_,i)=>{const g=new T.RingGeometry(.01,.62,30,6).rotateX(-1.571),p=g.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),z=p.getZ(j),d=Math.hypot(x,z);p.setY(j,.42*d*d+.13*d*d*4*Math.sin(Math.atan2(z,x)*6+i)*.62)}g.computeVertexNormals();const a=i*2.4,r=.2*Math.sqrt(i);return peca(g,cor(i%3?'#6fb63f':'#4c9433',.6,{side:T.DoubleSide}),Math.cos(a)*r,.05+(11-i)*.03,Math.sin(a)*r,ac(-.4,.4),ac(0,6),ac(-.4,.4))}),
couve:()=>[espalha(new T.TorusGeometry(.3,.035,5,10,2.2).scale(1,1,1.8),cor('#2e6f2e',.6),85,o=>{monte(o,.62,.3);o.rotation.set(1.571+ac(-.5,.5),ac(-.4,.4),ac(0,6))})],
brocolis:()=>[[0,0],[-.52,-.18],[.45,-.3],[.12,.5],[-.42,.4]].map(([x,z],i)=>{const o=new T.Group();o.add(peca(new T.CylinderGeometry(.09,.13,.34,10),cor('#a5c66f',.7),0,.17,0));for(let j=0;j<9;j++){const a=j*.785,r=j<8?.17:0;o.add(peca(amassa(new T.IcosahedronGeometry(.16,3),.3,22),cor(j%2?'#35762c':'#458a35',.9),Math.cos(a)*r,j<8?.38:.5,Math.sin(a)*r))}o.position.set(x,0,z);o.rotation.set(ac(-.35,.35),ac(0,3),ac(-.35,.35));return o}),
vagem:()=>Array.from({length:9},(_,i)=>peca(new T.CapsuleGeometry(.06,.75,4,8),cor(i%2?'#4f9a38':'#61ab43',.5),ac(-.15,.15),.08+(i%3)*.09,-.36+i*.09,0,ac(-.4,.4),1.571)),
pimentao:()=>Array.from({length:6},(_,i)=>peca(new T.TorusGeometry(.3,.065,8,18,2.6).scale(1,1,1.5),cor(i%2?'#e8b21d':'#cf2c1d',.3),ac(-.25,.25),.1+i*.04,ac(-.3,.3),1.571+ac(-.3,.3),0,i*1.1)),
abacate:()=>Array.from({length:4},(_,i)=>{const o=new T.Group();o.add(peca(new T.TorusGeometry(.36,.13,10,24,3).scale(1,1,.8),cor('#dbe08a',.5)),peca(new T.TorusGeometry(.42,.09,10,24,3).scale(1,1,.8),cor('#7ba53f',.5)));o.position.set(0,.14,-.42+i*.27);o.rotation.set(-1.2,0,.1*i);return o})};
// Onde cada parte fica: metade esquerda para legumes, fundo direito para a proteína, frente direita para arroz e feijão
const LUGAR={leg:[[[-1.2,0]],[[-1.1,-1.08],[-1.1,1.08]],[[-.8,-1.42],[-1.65,.02],[-.8,1.42]]],prot:[[[1.12,-1.12]]],grao:[[[1.15,1.05]],[[.55,1.42],[1.72,.42]]]};
// Etiquetas perto da borda, para não cobrir a comida
const BORDA={leg:[[-2.55,.1]],prot:[[1.6,-2.2]],grao:[[[1.9,1.9]],[[.75,2.55],[2.6,.75]]]};

try{
const r=new T.WebGLRenderer({canvas:tela,alpha:true,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
const cena=new T.Scene(),cam=new T.PerspectiveCamera(30,1/.84,.1,60),mesa=new T.Group();cam.position.set(0,8.6,6.9);cam.lookAt(0,0,.12);
const sol=new T.DirectionalLight('#fff3e0',2.1);sol.position.set(-4,9,3);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);Object.assign(sol.shadow.camera,{left:-4,right:4,top:4,bottom:-4});sol.shadow.radius=4;sol.shadow.bias=-.0006;sol.shadow.normalBias=.02;
cena.add(new T.HemisphereLight('#ffffff','#d9b3a6',1.25),sol,mesa);
const chao=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShadowMaterial({opacity:.2}));chao.rotation.x=-1.571;chao.position.y=-.17;chao.receiveShadow=true;cena.add(chao);
const perfil=[[0,-.1],[1.5,-.12],[2.1,-.08],[2.95,.22],[3.02,.27],[2.95,.3],[2.3,.06],[2.1,.01],[0,0]].map(([x,y])=>new T.Vector2(x,y));
const prato=peca(new T.LatheGeometry(perfil,96),cor('#fbf6f3',.25,{side:T.DoubleSide}));
mesa.add(prato,peca(new T.TorusGeometry(2.96,.035,8,96),cor('#ff4f93',.3),0,.29,0,1.571));
let partes=[],nasce=0,giro=0,puxao=null;const alvo=new T.Vector3(),salta=t=>t>=1?1:1-Math.pow(1-t,3)*Math.cos(t*5);
const limpa=o=>o.traverse(x=>{x.geometry?.dispose();for(const m of [x.material].flat())if(m){m.map?.dispose();m.dispose()}});
window.prato3d=lista=>{sorte=7;partes.forEach(p=>{mesa.remove(p.g);limpa(p.g);p.s.remove()});
partes=lista.flatMap(({tipo,itens,nota})=>{const l=LUGAR[tipo][itens.length-1];return itens.map((k,i)=>{const g=new T.Group();g.add(...COMIDA[k]());g.position.set(l[i][0],0,l[i][1]);g.scale.setScalar(tipo==='prot'?1.18:tipo==='leg'&&itens.length>2?1.12:1.28);mesa.add(g);
const b=tipo==='grao'?BORDA.grao[itens.length-1][i]:BORDA[tipo][0],s=document.createElement('span'),texto=Array.isArray(nota)?nota[i]:i?'':nota;s.textContent=texto;s.dataset.tipo=tipo;s.hidden=!texto;palco.append(s);
return{g,s,x:b[0],z:b[1],e:g.scale.x}})});nasce=performance.now();pinta1()};
const pinta1=()=>{const lado=palco.clientWidth;if(!lado)return;if(tela.width!==Math.round(lado*r.getPixelRatio()))r.setSize(lado,lado*.84,false);
const t=(performance.now()-nasce)/1000;mesa.rotation.y=giro+(calmo||puxao?0:Math.sin(performance.now()/2600)*.16);
partes.forEach((p,i)=>{const k=calmo?1:salta(Math.max(0,Math.min(1,(t-i*.13)/.7)));p.g.position.y=(1-k)*1.6;p.g.scale.setScalar(Math.max(.001,k)*p.e);p.g.visible=k>.01;
if(p.s.hidden)return;alvo.set(p.x,.55,p.z).applyAxisAngle(T.Object3D.DEFAULT_UP,mesa.rotation.y).project(cam);const w=p.s.offsetWidth/2+4;p.s.style.translate=`${Math.min(lado-w,Math.max(w,(alvo.x+1)/2*lado))}px ${(1-alvo.y)/2*lado*.84}px`;p.s.style.opacity=calmo||t>i*.13+.5?1:0});
r.render(cena,cam)};
// Só desenha com o prato na tela, para não gastar bateria
let vivo=false,vendo=true;const anda=()=>{if(!vivo)return;pinta1();requestAnimationFrame(anda)};
const muda=()=>{const v=vendo&&!document.hidden;if(v===vivo)return;vivo=v;if(v&&!calmo)anda();else if(v){pinta1();vivo=false}};
new IntersectionObserver(e=>{vendo=e.at(-1).isIntersecting;muda()}).observe(palco);document.addEventListener('visibilitychange',muda);new ResizeObserver(pinta1).observe(palco);
palco.onpointerdown=e=>{puxao=e.clientX;palco.setPointerCapture(e.pointerId)};
palco.onpointermove=e=>{if(puxao===null)return;giro+=(e.clientX-puxao)*.011;puxao=e.clientX;if(calmo)pinta1()};
palco.onpointerup=palco.onpointercancel=()=>{puxao=null};
palco.classList.add('pronto');dispatchEvent(new Event('prato3d'));
}catch(e){console.warn('Sem 3D neste aparelho',e);palco.hidden=true}
