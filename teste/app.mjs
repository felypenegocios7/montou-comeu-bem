// Instala o APK num Android simulado e confere o que ela usa. Uso: node app.mjs <apk> <api>
import {execFileSync} from 'node:child_process';import {writeFileSync} from 'node:fs';import assert from 'node:assert';
const [,,apk,api]=process.argv,ID='app.montou.comeubem',z=ms=>new Promise(r=>setTimeout(r,ms));
const adb=(...a)=>execFileSync('adb',a,{encoding:'utf8',maxBuffer:1e8});const sh=c=>adb('shell',c);
const tela=n=>writeFileSync(`${n}-${api}.png`,execFileSync('adb',['exec-out','screencap','-p'],{maxBuffer:1e8}));
const topo=()=>sh('dumpsys activity activities').split('\n').find(l=>/topResumedActivity/.test(l))||'';
const abre=async()=>{sh(`am start -W -n ${ID}/.MainActivity`);await z(6000)};
adb('install','-r',apk);adb('logcat','-c');await abre();tela('abertura');
assert(topo().includes(ID),'o app não abriu: '+topo());
const teste=apk.includes('teste');
if(teste){
let c,js;const liga=async()=>{const pid=sh('pidof '+ID).trim();adb('forward','tcp:9333','localabstract:webview_devtools_remote_'+pid);
const t=(await(await fetch('http://127.0.0.1:9333/json')).json()).find(x=>x.type==='page'),ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let n=0;const p={};ws.onmessage=e=>{const m=JSON.parse(e.data);p[m.id]?.(m)};c=(method,params={})=>new Promise(r=>{p[++n]=r;ws.send(JSON.stringify({id:n,method,params}))});
js=async x=>{const r=(await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true})).result;if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value}};
await liga();
console.log('webview',await js('navigator.userAgent.match(/Chrome\\/[\\d.]+/)[0]'),'light-dark',await js(`CSS.supports('color','light-dark(red,red)')`));
assert.equal(await js('document.title'),'Cabeçuda Life');
assert.equal(await js(`document.fonts.load('800 16px Nunito').then(f=>f.length&&f[0].status)`),'loaded','fonte');
assert.deepEqual(await js(`(async()=>{const l=[...document.images].filter(i=>i.src);l.forEach(i=>i.loading='eager');await Promise.all(l.map(i=>i.decode().catch(()=>{})));return [l.length>30,l.filter(i=>!i.naturalWidth).map(i=>i.src)]})()`),[true,[]],'fotos');
assert.equal(await js(`!!document.querySelector('#poefundo,#fundo')`),false,'sobrou o fundo de imagem');
assert.notEqual(await js('getComputedStyle(document.body).backgroundColor'),'rgba(0, 0, 0, 0)','cores do tema');
assert(await js('document.documentElement.scrollWidth<=innerWidth'),'rolagem lateral');
await js(`document.querySelector('#capa .forte').click()`);await z(2500);assert(await js(`document.querySelector('#palco').className==='pronto'&&!document.querySelector('#palco').hidden`),'prato em 3D');await js(`for(const i of [0,1,2,3]){document.querySelectorAll('#grupos button')[i].click();document.querySelector('#comidas button').click()}`);assert(await js(`document.querySelectorAll('#palco span').length===4&&document.querySelector('#lista').innerText.includes('120 g')&&document.querySelector('#grade .hoje').classList.contains('amarelo')`),'montar o prato');await js(`outracomida.value='arroz';quanto.value=150;formoutra.requestSubmit()`);assert(await js(`document.querySelector('#palco').innerText.includes('Arroz 150 g')`),'medida escrita');await js(`document.querySelector('#palco').scrollIntoView({behavior:'instant'})`);await z(2000);tela('prato');
assert.deepEqual(await js(`[...document.querySelectorAll('#refeicoes button')].map(b=>(b.click(),document.querySelectorAll('#mais article').length))`),[10,10,10,10],'ideias');
await js(`document.querySelector('#mls button:last-child').click()`);await z(900);tela('agua');assert.equal(await js(`document.querySelector('#totalagua').textContent`),'500 ml','água');
for(const t of ['Monstrinhas','Dragões']){await js(`[...document.querySelectorAll('#temas button')].find(b=>b.textContent==='${t}').click()`);await z(600);tela(t==='Dragões'?'dragoes':'monstrinhas')}
await js(`document.querySelector('#marcas button').click()`);
await js(`document.querySelector('#medidas details').open=true;document.querySelector('#medidas').scrollIntoView({behavior:'instant'})`);await z(1200);tela('medidas');
// Álbum pela galeria do Android, tocando na foto como ela faria
adb('push','src/main/assets/www/fotos/salada.jpg','/sdcard/Pictures/salada.jpg');sh('am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Pictures/salada.jpg');sh('content call --uri content://media --method scan_volume --arg external_primary || true');await z(2000);
await js(`document.querySelector('#poefoto').click()`);await z(5000);tela('galeria');console.log('galeria',topo().trim());assert(!topo().includes(ID),'a galeria não abriu');
const toca=async re=>{for(let i=0;i<4;i++){sh('uiautomator dump /sdcard/ui.xml');const ns=sh('cat /sdcard/ui.xml').match(/<node[^>]*>/g)||[],v=ns.find(x=>re.test(x));if(v){const [a,b,d,e]=v.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/).slice(1).map(Number);sh(`input tap ${(a+d)>>1} ${(b+e)>>1}`);await z(2500);return true}if(i===3)console.log('não achei',re,ns.map(x=>(x.match(/(?:text|content-desc)="[^"]+"/g)||[]).join(' ')).filter(Boolean).join(' | '));await z(1500)}return false};
assert(await toca(/content-desc="(Photo taken|Media taken)|text="salada|content-desc="[^"]*salada/i),'foto na galeria');
if(!topo().includes(ID))await toca(/text="(Add|Done|Select|Open)[^"]*"/i);
await z(2500);tela('album');const album=()=>js(`document.querySelector('#avisofoto').textContent+' | '+document.querySelectorAll('#album img').length`);
console.log('álbum',await album());assert.equal(await album(),'Foto guardada! | 1');
await js(`document.querySelector('#album').scrollIntoView({behavior:'instant'})`);await z(1000);tela('album');
// Fecha de verdade e abre de novo: nada pode sumir
await z(3000);sh('am force-stop '+ID);await abre();await liga();await z(1000);
assert.deepEqual(await js(`[document.documentElement.dataset.tema,document.querySelectorAll('#marcas [aria-pressed=true]').length,document.querySelectorAll('#album img').length,document.querySelector('#totalagua').textContent]`),['dragao',1,1,'500 ml'],'dados guardados');
await js(`document.querySelector('nav a[href="#voce"]').click()`);await z(1500);tela('voce');sh('input keyevent BACK');await z(1000);assert(topo().includes(ID),'voltar fechou o app');
await js(`document.querySelector('footer a[href^=https]').click()`);await z(4000);console.log('link',topo().trim());assert(!topo().includes(ID),'o link não abriu no navegador');
}
const erros=adb('logcat','-d').split('\n').filter(l=>/FATAL EXCEPTION/.test(l)||l.includes(`Process: ${ID}`));assert.deepEqual(erros,[]);
console.log('TUDO CERTO',api);
