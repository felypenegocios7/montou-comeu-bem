// Prato em 3D: cada comida é modelada aqui, sem arquivo externo. index.html chama prato3d([{chave,tipo,q,cheio,nota}]).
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
const LIMAO=(a='#fbf3c0',b='#e9d64a')=>pinta(128,128,x=>{x.fillStyle=a;x.fillRect(0,0,128,128);x.fillStyle=b;for(let i=0;i<8;i++){x.beginPath();x.moveTo(64,64);x.arc(64,64,52,i*.785+.07,i*.785+.71);x.fill()}});
const TOMATE=()=>pinta(128,128,x=>{x.fillStyle='#e2553c';x.fillRect(0,0,128,128);for(let i=0;i<4;i++){x.save();x.translate(64,64);x.rotate(i*1.571);x.fillStyle='#b92f1c';x.beginPath();x.ellipse(32,0,20,17,0,0,7);x.fill();x.fillStyle='#f6d98a';for(let j=0;j<5;j++){x.beginPath();x.ellipse(22+j*5,(j%2?7:-7),3.5,2,0,0,7);x.fill()}x.restore()}});

// Lugar de cada unidade quando a comida vem em peças
const pos=n=>n===1?[[0,0]]:n===2?[[-.42,-.14],[.42,.14]]:Array.from({length:n},(_,i)=>{const a=i/n*6.283+.5;return[Math.cos(a)*.54,Math.sin(a)*.54]});
const cada=(q,f,max=6)=>pos(Math.min(max,Math.max(1,q))).map(([x,z],i,l)=>{const o=new T.Group();o.add(...f(i,l.length));o.position.set(x,i%2*.05,z);o.rotation.y=l.length>1?i*1.3+.4:0;if(l.length>1)o.scale.setScalar(l.length>3?.66:.8);return o});
const graos=(a,b)=>{const m=peca(new T.SphereGeometry(1,32,20),cor(a,.9),0,.02,0);m.scale.set(.8,.42,.8);return[m,espalha(new T.CapsuleGeometry(.03,.1,3,6),cor(b,.7),620,o=>monte(o,.86,.46))]};
const caldo=(a,b,f=1)=>[molho(a,.78,.12),espalha(bola(.1),cor(b,.3),90,o=>{monte(o,.66,.2);o.scale.set(1.25*f,.8*f,.85*f)})];

// Cada função recebe q, a quantidade de unidades
const COMIDA={
coxa:q=>cada(q,()=>{const c=peca(bola(.5,.1,4),cor('#c67a33',.45),.1,.3,0),o=peca(new T.CapsuleGeometry(.07,.5,4,10),cor('#f6ead2',.6),-.55,.24,0,0,0,1.5),p=peca(bola(.11),cor('#f6ead2',.6),-.86,.24,.05);c.scale.set(1.2,.72,.85);return[c,o,p]},4),
bife:q=>cada(q,()=>[file('#8a4a29','#3d1c0ecc',.98,.66,26)],3),
porco:q=>cada(q,()=>{const g=file('#dca46c','#8a5226aa',.9,.66,40),o=peca(new T.TorusGeometry(.62,.07,8,20,2.2),cor('#f8efdc',.6),.1,.24,.02,1.571,0,-1.1);return[g,o]},3),
moida:()=>[molho('#6e3a1e',.86,.1),espalha(new T.IcosahedronGeometry(.085,0),cor('#8f5230',.75),230,o=>monte(o,.8,.36)),verde(.7,.36)],
linguica:q=>cada(q,()=>[peca(new T.TorusGeometry(.55,.17,14,30,2),cor('#9c3b22',.35),-.05,.2,-.35,1.571,0,.57),...[.57,2.57].map(a=>peca(bola(.17),cor('#86301b',.4),-.05+Math.cos(a)*.55,.2,-.35+Math.sin(a)*.55))],4),
arrozint:()=>graos('#b98a55','#d3a873'),
macarrao:()=>[espalha(new T.TorusGeometry(.34,.04,6,14,3.4).scale(1,1,1.3),cor('#f2d287',.5),120,o=>{monte(o,.66,.34);o.rotation.set(1.571+ac(-.5,.5),ac(-.4,.4),ac(0,6))}),verde(.6,.4)],
batatadoce:q=>rodelas(Math.min(8,q*2),.34,.14,'#8c3a55','#f2a544'),
pure:()=>{const m=molho('#f4dd97',.88,.34);return[m,peca(new T.TorusGeometry(.42,.07,8,30,5),cor('#f8e6ab',.6),0,.34,0,1.571),peca(new T.TorusGeometry(.18,.06,8,20,5),cor('#f8e6ab',.6),0,.39,0,1.571,0,2)]},
farofa:()=>[espalha(new T.IcosahedronGeometry(.05,0),cor('#e0b25a',.9),620,o=>monte(o,.78,.34)),verde(.6,.32)],
cuscuz:()=>[peca(amassa(new T.CylinderGeometry(.56,.72,.56,32,4),.04,6),cor('#f0b92d',.9),0,.28,0),espalha(new T.IcosahedronGeometry(.05,0),cor('#f8d058',.9),330,(o,i)=>{const a=ac(0,6.283),c=i%2,d=Math.sqrt(ac())*.55;o.position.set(Math.cos(a)*(c?d:.66),c?.57:ac(.05,.5),Math.sin(a)*(c?d:.66))})],
pao:q=>cada(q,()=>{const p=peca(bola(.6,.05,3),cor('#d8963f',.6),0,.28,0),c=peca(bola(.3),cor('#f6dca6',.8),0,.47,0);p.scale.set(1.35,.52,.68);c.scale.set(1.9,.3,.34);return[p,c]},3),
feijaopreto:()=>caldo('#170d10','#33212a'),
lentilha:()=>caldo('#7b6430','#a08a48',.75),
beterraba:q=>rodelas(Math.min(10,q*3),.27,.09,'#5f0f31','#a3245c'),
abobora:q=>nacos(Math.min(7,q*2),.36,'#ef8d28',i=>i?roda(Math.min(6,q*2-1),.5)(i):[0,.28,0]),
banana:q=>cada(q,()=>[peca(new T.TorusGeometry(.72,.17,12,30,1.9),cor('#f5cf3d',.5),0,.19,-.5,1.571,0,.62),...[.62,2.52].map(a=>peca(new T.ConeGeometry(.13,.26,10),cor('#7a5a24',.8),Math.cos(a)*.72,.19,-.5+Math.sin(a)*.72,1.571,0,a>1?-.9:.9))],3),
maca:q=>cada(q,()=>{const m=peca(bola(.52,.05,3),cor('#c4201f',.25),0,.46,0),f=peca(bola(.16),cor('#5c9a35',.6),.16,.98,0,0,0,.5);m.scale.y=.9;f.scale.set(1,.25,.5);return[m,peca(new T.CylinderGeometry(.025,.03,.26,8),cor('#5b3a1e',.8),0,.98,0),f]},3),
mamao:q=>cada(q,()=>[peca(new T.TorusGeometry(.62,.24,14,30,2.1),cor('#f58a33',.45),0,.2,-.4,1.571,0,.52),espalha(bola(.045),cor('#241a1a',.3),22,o=>{const a=ac(.7,2.45);o.position.set(Math.cos(a)*ac(.4,.52),.36,-.4+Math.sin(a)*ac(.4,.52))})],3),
laranja:q=>rodelas(Math.min(8,q*4),.4,.13,'#ef8417','#fff',LIMAO('#fde6b8','#f59a22')),
queijo:q=>Array.from({length:Math.min(6,q)},(_,i)=>peca(new T.BoxGeometry(1,.09,.8),cor('#f8d978',.5),ac(-.08,.08),.07+i*.1,ac(-.08,.08),0,i*.35-.2,0)),
iogurte:()=>[peca(new T.LatheGeometry([[.3,.02],[.6,.14],[.78,.5],[.72,.5],[.56,.2],[0,.14]].map(([x,y])=>new T.Vector2(x,y)),48),cor('#f7a9c4',.3,{side:T.DoubleSide})),peca(new T.CylinderGeometry(.7,.66,.06,40),cor('#fffaf2',.5),0,.4,0),...[[-.2,-.1],[.2,.05],[0,.26]].map(([x,z],i)=>peca(bola(.14,.06,8),cor(i===1?'#3c3f86':'#cf2440',.35),x,.49,z))],
outra:()=>[peca(new T.CylinderGeometry(.92,.92,.07,48),cor('#dfe5ec',.3),0,.05,0),peca(new T.SphereGeometry(.8,40,20,0,6.283,0,1.571),cor('#cbd4de',.2),0,.08,0),peca(bola(.11),cor('#eef2f6',.2),0,.97,0)],
arroz:()=>graos('#f3ecdc','#fffaf0'),
feijao:()=>caldo('#7a4526','#a5653c'),
batata:q=>cada(q,()=>{const m=peca(bola(.5,.1),cor('#e3bd62',.6),0,.36,0);m.scale.set(1.25,.85,1);return[m]},4),
mandioca:q=>cada(q,()=>[peca(amassa(new T.CylinderGeometry(.22,.27,1.25,16,6),.12,4),cor('#f5e8b9',.75),0,.25,0,0,0,1.571)],4),
frango:q=>cada(q,()=>[file('#dca052','#6e3514bb',.98,.62,34),...rodelas(1,.2,.05,'#e9d64a','#fff',LIMAO()).map(m=>(m.position.set(.5,.42,.2),m))],3),
peixe:q=>cada(q,()=>[file('#e79a68','#fbe0c4aa',1.08,.5,-60),...rodelas(2,.2,.05,'#e9d64a','#fff',LIMAO()).map((m,i)=>(m.position.set(-.1+i*.3,.42,i*.1),m))],3),
almondega:q=>[molho('#a92f1a',1,.13),...pos(Math.min(6,q)).flatMap(([x,z])=>{const t=peca(bola(.33,.09,4),cor('#b7381f',.25),x,.38,z);t.scale.y=.75;return[peca(bola(.35,.12,7),cor('#7d4224',.75),x,.32,z),t]})],
panela:q=>[molho('#7a3313',1.02,.1),...nacos(Math.min(7,q),.46,'#a35f38',q>1?roda(Math.min(7,q),.55):()=>[0,.24,0]),verde(.8,.3)],
strogonoff:()=>[molho('#dfae7d',1,.24),...nacos(6,.34,'#b97c48',roda(6,.62)),verde(.8,.3),...Array.from({length:5},(_,i)=>{const a=i*1.257,m=peca(new T.CylinderGeometry(.15,.15,.05,20),cor('#f4e6cf',.6),Math.cos(a)*.27,.3,Math.sin(a)*.27,ac(-.3,.3),0,ac(-.3,.3));return m})],
ovos:q=>pos(Math.min(5,q)).flatMap(([x,z],i)=>{const c=peca(bola(1,.2,3),cor('#fffdf5',.35),x,.08+i*.04,z),g=peca(bola(.23),cor('#f6a81c',.2),x+.03,.17+i*.04,z);c.scale.set(.62,.07,.58);g.scale.y=.7;const d=peca(bola(1,.2,3),cor('#d39a4b',.6),x,.05+i*.04,z);d.scale.set(.69,.05,.65);return[d,c,g]}),
cenoura:()=>rodelas(12,.24,.1,'#e06a12','#f58a2c'),
abobrinha:()=>rodelas(9,.27,.09,'#3f7d2c','#e6efb4'),
pepino:()=>rodelas(9,.27,.07,'#2f6b34','#d5ecb0'),
tomate:q=>rodelas(Math.min(10,q),.36,.09,'#c5301c','#fff',TOMATE()),
folhas:()=>Array.from({length:11},(_,i)=>{const g=new T.RingGeometry(.01,.62,30,6).rotateX(-1.571),p=g.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),z=p.getZ(j),d=Math.hypot(x,z);p.setY(j,.42*d*d+.13*d*d*4*Math.sin(Math.atan2(z,x)*6+i)*.62)}g.computeVertexNormals();const a=i*2.4,r=.2*Math.sqrt(i);return peca(g,cor(i%3?'#6fb63f':'#4c9433',.6,{side:T.DoubleSide}),Math.cos(a)*r,.05+(11-i)*.03,Math.sin(a)*r,ac(-.4,.4),ac(0,6),ac(-.4,.4))}),
couve:()=>[espalha(new T.TorusGeometry(.3,.035,5,10,2.2).scale(1,1,1.8),cor('#2e6f2e',.6),85,o=>{monte(o,.62,.3);o.rotation.set(1.571+ac(-.5,.5),ac(-.4,.4),ac(0,6))})],
brocolis:()=>[[0,0],[-.52,-.18],[.45,-.3],[.12,.5],[-.42,.4]].map(([x,z],i)=>{const o=new T.Group();o.add(peca(new T.CylinderGeometry(.09,.13,.34,10),cor('#a5c66f',.7),0,.17,0));for(let j=0;j<9;j++){const a=j*.785,r=j<8?.17:0;o.add(peca(amassa(new T.IcosahedronGeometry(.16,3),.3,22),cor(j%2?'#35762c':'#458a35',.9),Math.cos(a)*r,j<8?.38:.5,Math.sin(a)*r))}o.position.set(x,0,z);o.rotation.set(ac(-.35,.35),ac(0,3),ac(-.35,.35));return o}),
vagem:()=>Array.from({length:9},(_,i)=>peca(new T.CapsuleGeometry(.06,.75,4,8),cor(i%2?'#4f9a38':'#61ab43',.5),ac(-.15,.15),.08+(i%3)*.09,-.36+i*.09,0,ac(-.4,.4),1.571)),
abacate:q=>Array.from({length:Math.min(6,q)},(_,i)=>{const o=new T.Group();o.add(peca(new T.TorusGeometry(.36,.13,10,24,3).scale(1,1,.8),cor('#dbe08a',.5)),peca(new T.TorusGeometry(.42,.09,10,24,3).scale(1,1,.8),cor('#7ba53f',.5)));o.position.set(0,.14,-.42+i*.27);o.rotation.set(-1.2,0,.1*i);return o})};
// Comidas em roda, na ordem em que chegam; a primeira fica na frente e as seguintes vão pela esquerda
const RAIO=[0,0,1.15,1.28,1.38,1.52,1.62,1.7,1.76];
const lugar=(i,n)=>{const a=(i+.5)/n*6.283,r=RAIO[n];return{x:-Math.sin(a)*r,z:Math.cos(a)*r,lx:n>1?-Math.sin(a)*2.7:0,lz:n>1?Math.cos(a)*2.55:2.2,e:n>1?r*Math.sin(3.1416/n)*1.14:1.55}};

try{
const r=new T.WebGLRenderer({canvas:tela,alpha:true,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
const cena=new T.Scene(),cam=new T.PerspectiveCamera(30,1/.84,.1,60),mesa=new T.Group();cam.position.set(0,8.6,6.9);cam.lookAt(0,0,.12);
const sol=new T.DirectionalLight('#fff3e0',2.1);sol.position.set(-4,9,3);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);Object.assign(sol.shadow.camera,{left:-4,right:4,top:4,bottom:-4});sol.shadow.radius=4;sol.shadow.bias=-.0006;sol.shadow.normalBias=.02;
cena.add(new T.HemisphereLight('#ffffff','#d9b3a6',1.25),sol,mesa);
const chao=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShadowMaterial({opacity:.2}));chao.rotation.x=-1.571;chao.position.y=-.17;chao.receiveShadow=true;cena.add(chao);
const perfil=[[0,-.1],[1.5,-.12],[2.1,-.08],[2.95,.22],[3.02,.27],[2.95,.3],[2.3,.06],[2.1,.01],[0,0]].map(([x,y])=>new T.Vector2(x,y));
const prato=peca(new T.LatheGeometry(perfil,96),cor('#fbf6f3',.25,{side:T.DoubleSide}));
mesa.add(prato,peca(new T.TorusGeometry(2.96,.035,8,96),cor('#ff4f93',.3),0,.29,0,1.571));
let partes=[],giro=0,puxao=null;const alvo=new T.Vector3(),salta=t=>t>=1?1:1-Math.pow(1-t,3)*Math.cos(t*5);
const limpa=o=>o.traverse(x=>{x.geometry?.dispose();for(const m of [x.material].flat())if(m){m.map?.dispose();m.dispose()}});
const acha=new Map();
window.prato3d=lista=>{for(const [k,p] of acha)if(!lista.some(x=>x.chave===k)){mesa.remove(p.g);limpa(p.g);p.s.remove();acha.delete(k)}
lista.forEach((x,i)=>{let p=acha.get(x.chave);const l=lugar(i,lista.length);
if(!p){const s=document.createElement('span');s.dataset.tipo=x.tipo;palco.append(s);p={s,g:new T.Group(),t0:performance.now(),x:l.x,z:l.z,e:l.e};mesa.add(p.g);acha.set(x.chave,p)}
if(p.q!==x.q){sorte=7;limpa(p.g);p.g.clear();p.g.add(...(COMIDA[x.chave]||COMIDA.outra)(x.q));p.q=x.q}
p.s.textContent=x.nota;p.l={...l,e:l.e*Math.max(.8,Math.min(1.16,.82+.18*x.q/x.cheio))}});partes=[...acha.values()];pinta1()};
const pinta1=()=>{const lado=palco.clientWidth;if(!lado)return;if(tela.width!==Math.round(lado*r.getPixelRatio()))r.setSize(lado,lado*.84,false);
const agora=performance.now();mesa.rotation.y=giro+(calmo||puxao!==null?0:Math.sin(agora/2600)*.16);
partes.forEach(p=>{const t=(agora-p.t0)/700,k=calmo?1:salta(Math.max(0,Math.min(1,t))),v=calmo?1:.16;p.x+=(p.l.x-p.x)*v;p.z+=(p.l.z-p.z)*v;p.e+=(p.l.e-p.e)*v;
p.g.position.set(p.x,(1-k)*1.6,p.z);p.g.scale.setScalar(Math.max(.001,k)*p.e);
alvo.set(p.l.lx,.55,p.l.lz).applyAxisAngle(T.Object3D.DEFAULT_UP,mesa.rotation.y).project(cam);const w=p.s.offsetWidth/2+4;p.s.style.translate=`${Math.min(lado-w,Math.max(w,(alvo.x+1)/2*lado))}px ${(1-alvo.y)/2*lado*.84}px`;p.s.style.opacity=calmo||t>.7?1:0});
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
