/**
 * Ролик «Тора, в которую играют» (владелец, 31.12.2026) — без ИИ в картинке: анимация плаката, снимки настоящих игр и листов.
 *   node scripts/promo-video.mjs [--still 12.5,30] [--out папка]
 * Голос — scripts/data/promo/voice-ru/N.mp3 (scripts/promo-voice.py, Actions), сцена длится столько, сколько говорит диктор.
 * Мелодия и звон — свои (синтез ниже), чужой музыки нет. На выходе: niflaot-rolik-1080.mp4 (для соцсетей) и
 * public/promo/niflaot-ru.mp4 (720 × 1280, онбординг — src/components/PromoVideo.tsx) с обложкой niflaot-ru.webp.
 */
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const qrcode = require('qrcode-generator');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const u = (p) => pathToFileURL(path.join(root, p)).href;
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const OUT = path.resolve(arg('--out') ?? path.join(root, 'out/promo-video'));
const FPS = 30, W = 1080, H = 1920;
mkdirSync(OUT, { recursive: true });

/* время: у сцены — пауза до слов, слова, пауза после */
const SUBS = [
  null, // вопрос — крупно на экране
  ['Сложите числа у букв.', 'Лестница — 130.', 'И Синай — тоже 130!'],
  ['Бааль ґа-Турим объясняет:', 'во сне Яакову показали,', 'как народ стоит у горы Синай.'],
  null,
  ['Больше 15 игр.', 'Соберите стих одной линией.', 'Угадайте слово Танаха.', 'Учите стих, пока слова тают.', 'Позовите друзей.'],
  ['Перед Шабатом сайт закрывается.', 'И учёба переходит на стол.'],
  ['Распечатайте Memo, карточки', 'и вопросы для семьи.'],
  null,
];
const PRE = [0.7, 0.35, 0.5, 0.5, 0.6, 0.5, 0.4, 0.6], POST = [0.7, 1.0, 1.0, 0.8, 1.0, 0.7, 1.4, 2.6];
const GUESS = [3, 6.5, 6, 5, 12, 5, 4, 7];
const dir = path.join(root, 'scripts/data/promo/voice-ru');
const voice = GUESS.map((g, i) => {
  const f = path.join(dir, `${i + 1}.mp3`);
  return existsSync(f) ? { f, d: +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]) } : { f: null, d: g };
});
/* где в записи начинается каждая фраза (с; паузы — ffmpeg silencedetect). Записали голос заново — перемерить: длины сверяются */
const LEN = { 1: 5.64, 2: 5.208, 4: 8.04 };
const MARK = { 1: [0, 1.7, 3.5], 2: [0, 1.5, 3.2], 4: [0, 1.25, 3.3, 4.95, 6.95] };
for (const [i, d] of Object.entries(LEN)) if (voice[i].f && Math.abs(voice[i].d - d) > 0.06) throw new Error(`голос ${+i + 1} записан заново (${voice[i].d} с) — поправить LEN и MARK`);
// игры: между фразами — время посмотреть (место фразы k — SPREAD[k] с)
const SPREAD = [0, 2.1, 5.9, 9.1, 12.7];
const segs = voice.map((v, i) => (i === 4 ? SPREAD.map((to, k) => ({ from: MARK[4][k], till: MARK[4][k + 1] ?? v.d, to })) : [{ from: 0, till: v.d, to: 0 }]));
voice[4].d = SPREAD[4] + 1.1;
MARK[4] = SPREAD;
let at = 0;
const S = voice.map((v, i) => { const s = { a: at, v: at + PRE[i], d: v.d, dur: PRE[i] + v.d + POST[i] }; at += s.dur; return s; });
const TOTAL = at;
console.log('ролик', TOTAL.toFixed(1), 'с; голос', voice.every((v) => v.f) ? 'есть' : 'НЕТ — тишина');

const shots = readdirSync(path.join(root, 'scripts/data/promo/shots'));
const seq = (n) => shots.filter((f) => f.startsWith(n + '-') && /\d/.test(f)).sort().map((f) => u('scripts/data/promo/shots/' + f));
const sheet = (n) => u(`scripts/data/promo/shots/sheet-${n}.webp`);
const q = qrcode(0, 'M'); q.addData('https://niflaot.app/?ref=qr'); q.make();
let qd = ''; const qn = q.getModuleCount();
for (let r = 0; r < qn; r++) for (let c = 0; c < qn; c++) if (q.isDark(r, c)) qd += `M${c + 4} ${r + 4}h1v1h-1z`;

const fonts = ['cormorant-garamond/700.css', 'manrope/600.css', 'manrope/800.css', 'frank-ruhl-libre/700.css'].map((f) => `<link rel="stylesheet" href="${u('node_modules/@fontsource/' + f)}">`).join('');
const cards = (n) => u(`src/lessons/22-baal-haturim-vayigash/memo/color/${n}.webp`);
const html = `<!doctype html><html lang="ru"><meta charset="utf-8">${fonts}<style>
*{box-sizing:border-box;margin:0}html,body{width:${W}px;height:${H}px;overflow:hidden;background:#141A33;color:#FFF6DF;font-family:Manrope;font-weight:600}
.l{position:absolute;inset:0}.t{position:absolute;left:84px;right:84px;font:700 112px/.95 "Cormorant Garamond"}svg{position:absolute;inset:0}
#day{background:#FBF7EF}#sub{position:absolute;left:60px;right:60px;bottom:112px;text-align:center;font-size:46px;line-height:1.25;font-weight:800}
#phone{position:absolute;left:215px;top:336px;width:650px;height:1335px;border-radius:58px;background:#05070f;padding:14px;box-shadow:0 40px 90px #0008}
#phone div{position:relative;width:100%;height:100%;border-radius:45px;overflow:hidden;background:#fff}#phone img{position:absolute;left:0;top:0;width:100%}
#rest{position:absolute;inset:0;background:#141A33;display:grid;place-items:center;text-align:center;font:700 84px/1 "Cormorant Garamond"}
#game{position:absolute;left:0;right:0;top:168px;text-align:center;font:700 118px/1 "Cormorant Garamond"}
.sh{position:absolute;width:640px;background:#fff;box-shadow:0 26px 60px #141a3344}.sh img{display:block;width:100%}
.cd{position:absolute;width:236px;height:315px;border-radius:26px;background-size:cover;background-position:center;box-shadow:0 14px 30px #141a3355}
</style><body>
<svg class="l" id="night" viewBox="0 0 ${W} ${H}"></svg>
<div class="t" id="q1" style="top:170px">Что общего<br>у лестницы Яакова<br>и горы Синай?</div>
<div class="t" id="q3" style="top:190px;text-align:center"><span style="font-family:'Frank Ruhl Libre';font-size:150px" dir="rtl">סלם = סיני</span></div>
<div class="l" id="s4" style="background:#141A33"><div class="t" id="w1" style="top:560px;font-size:136px;color:#F0CF82">Ответ, который нашёл сам, не забывается.</div><div class="t" id="w2" style="top:1080px;font-size:92px">Так устроен «Нифлаот»</div></div>
<div class="l" id="day"></div>
<div id="game"></div>
<div id="phone"><div><img id="scr"><span id="rest">Шабат<br>шалом</span></div></div>
<div id="sheets"><div class="sh" id="h1"><img src="${sheet('quartets')}"></div><div class="sh" id="h2"><img src="${sheet('memo')}"></div><div class="sh" id="h3"><img src="${sheet('table')}"></div></div>
<div id="cards">${['08', '02', '06', '08'].map((n) => `<div class="cd" style="background-image:url(${cards(n)})"></div>`).join('')}</div>
<div class="l" id="s8" style="background:#141A33;text-align:center"><img src="${u('scripts/assets/niflaot-logo.webp')}" style="width:560px;margin-top:210px" id="logo"><div style="font:700 150px/1 'Cormorant Garamond';margin-top:36px">Нифлаот</div><div style="font:700 72px/1.05 'Cormorant Garamond';color:#F0CF82;margin-top:14px">Тора, в которую играют</div>
<svg id="qr" style="position:static;width:300px;height:300px;margin-top:64px" viewBox="0 0 ${qn + 8} ${qn + 8}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${qd}" fill="#141A33"/></svg><div style="font-size:76px;font-weight:800;margin-top:26px">niflaot.app</div><div style="font-size:42px;margin-top:8px">Бесплатно и без рекламы</div></div>
<div id="sub"></div>
<script>
const S=${JSON.stringify(S)},SUBS=${JSON.stringify(SUBS)},MARK=${JSON.stringify(MARK)},G=${JSON.stringify([['Zip', seq('zip')], ['Слово дня', seq('word')], ['Тающий стих', seq('melt')], ['Правда или ложь', seq('duel')]])};
const $=(i)=>document.getElementById(i),cl=(x)=>Math.max(0,Math.min(1,x)),ez=(x)=>{x=cl(x);return 1-Math.pow(1-x,3)},io=(x)=>{x=cl(x);return x*x*(3-2*x)};
const show=(e,o,tr)=>{e=typeof e==='string'?$(e):e;e.style.opacity=o;e.style.visibility=o>0?'visible':'hidden';if(tr!==undefined)e.style.transform=tr};
// субтитры: время строки — по числу знаков
const cues=[];S.forEach((s,i)=>{const L=SUBS[i];if(!L)return;const M=MARK[i];if(M){L.forEach((x,k)=>cues.push({i,k,a:s.v+M[k],b:s.v+(k<M.length-1?M[k+1]-.1:s.d),x}));return}const w=L.map((x)=>x.replace('130','сто тридцать').replace('15','пятнадцати').length+5),n=w.reduce((a,b)=>a+b);let a=s.v;L.forEach((x,k)=>{const d=s.d*w[k]/n;cues.push({i,k,a,b:a+d,x});a+=d})});
const cue=(i,k)=>cues.find((c)=>c.i===i&&c.k===k);window.cues=cues;
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const stars=Array.from({length:120},()=>[rnd()*1080,rnd()*1500,1+rnd()*2.2,.3+rnd()*.6,rnd()*6]);
const C='#FFF6DF',Au='#D8B565';
const LT=[['ס',60,860],['ל',30,1096],['ם',40,1310]],MT=[['ס',60,900],['י',10,1040],['נ',50,1216],['י',10,1362]];
const HF='font-family="Frank Ruhl Libre" font-weight="700" text-anchor="middle"',NF='font-family="Manrope" font-weight="800"';
function night(t){
 const a=S[0],b=S[1],c=S[2];const up=ez((t-.1)/1.6),lz=t-b.a;
 let s='<defs><radialGradient id="g" cx=".5" cy=".95" r=".8"><stop offset="0" stop-color="#3A4685"/><stop offset="1" stop-color="#141A33"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#g)"/>';
 for(const [x,y,r,o,p] of stars)s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#F3DFA8" opacity="'+(o*(.7+.3*Math.sin(t*1.6+p))).toFixed(2)+'"/>';
 const beam=io((t-c.v)/1.8),glow=io((t-c.v-1.2)/1.2);
 // гора
 const my=(1-up)*420;
 s+='<g transform="translate(0 '+my+')"><path d="M770 640L800 660 838 736 876 768 916 852 966 900 1012 1000 1072 1080V1500H400L460 1384 506 1322 552 1190 606 1112 636 996 682 918 704 808 736 756Z" fill="'+(glow>0?'#'+[0x33,0x40,0x7A].map((v,i)=>Math.round(v+([0x8a,0x70,0x4a][i]-v)*glow*.75).toString(16).padStart(2,'0')).join(''):'#33407A')+'"/><path d="M800 660L838 736 876 768 916 852 966 900 1012 1000 1072 1080V1500H930L896 1372 914 1260 860 1164 874 1050 826 966 824 870 786 800Z" fill="#26305F" opacity="'+(1-glow*.6)+'"/></g>';
 // лестница
 const rail=(y)=>{const k=(y-640)/860;return[290-(82+34*k),290+(82+34*k)]};
 s+='<g transform="translate(0 '+(1-up)*1300+')" stroke="'+Au+'" stroke-linecap="round" fill="none">';const[r0,r1]=rail(640),[r2,r3]=rail(1500);
 s+='<path stroke-width="18" d="M'+r0+' 640L'+r2+' 1500M'+r1+' 640L'+r3+' 1500"/>';
 for(const y of[700,920,1140,1360]){const[p,q]=rail(y);s+='<path stroke-width="14" d="M'+p+' '+y+'H'+q+'"/>'}s+='</g>';
 s+='<rect y="1500" width="1080" height="420" fill="#141A33"/>';
 // буквы и числа: появляются по счёту
 const c0=cue(1,0),c1=cue(1,1),c2=cue(1,2);const put=(L,x,nx,t0,step,fs)=>L.forEach(([h,n,y],i)=>{const o=ez((t-t0-i*step)/.35);if(o<=0)return;const f=1+.35*(1-o);
  s+='<text x="'+x+'" y="'+y+'" font-size="'+fs*f+'" opacity="'+o+'" fill="'+C+'" '+HF+'>'+h+'</text><text x="'+nx+'" y="'+(y-24)+'" font-size="58" opacity="'+o+'" fill="'+Au+'" '+NF+'>'+n+'</text>'});
 const st0=(c0.b-c0.a)/3.2,st1=Math.min(.32,(c2.a-c1.a)/8);
 put(LT,290,432,c0.a,st0,190);put(MT,750,830,c1.b-.55,st1,160);
 const sum=(x,txt,t0)=>{const o=ez((t-t0)/.4);if(o>0)s+='<text x="'+x+'" y="1640" font-size="'+(116+50*(1-o))+'" opacity="'+o+'" fill="'+Au+'" text-anchor="middle" '+NF+'>'+txt+'</text>'};
 sum(290,'130',c1.a+(c1.b-c1.a)*.45);sum(770,'130',c2.a+(c2.b-c2.a)*.55);
 const eq=ez((t-c2.b+.15)/.4);if(eq>0)s+='<text x="530" y="1636" font-size="110" opacity="'+eq+'" fill="'+C+'" text-anchor="middle" '+NF+'>=</text>';
 // свет от лестницы к горе
 if(beam>0){const P=(k)=>{const x=290+(770-290)*k,y=640-Math.sin(k*Math.PI)*200;return[x,y]};let d='';for(let i=0;i<=40*beam;i++){const[x,y]=P(i/40);d+=(i?'L':'M')+x+' '+y}
  for(const[w,o]of[[46,.12],[22,.25],[7,.95]])s+='<path d="'+d+'" fill="none" stroke="#FFE7A6" stroke-linecap="round" stroke-width="'+w+'" opacity="'+o+'"/>'}
 $('night').innerHTML=s}
const img={};window.ready=Promise.all([...G.flatMap((g)=>g[1]).map((x)=>{const i=new Image();i.src=x;img[x]=i;return i.decode()}),document.fonts.load('700 50px "Frank Ruhl Libre"','סלם'),document.fonts.load('700 50px "Cormorant Garamond"','Нифлаот'),document.fonts.load('800 50px Manrope','Синай 130'),document.fonts.load('600 50px Manrope','Без')]);
let cur='';
window.draw=async(t)=>{
 const fade=(i,k=.35)=>cl((t-S[i].a)/k);
 const dark=t<S[3].a+.4;show('night',dark?1:0);if(dark)night(t);
 show('q1',ez((t-.25)/.6)*(1-cl((t-S[1].a+.1)/.35)),'translateY('+(1-ez((t-.25)/.6))*40+'px)');
 show('q3',ez((t-S[2].v-1.4)/.5)*(t<S[3].a+.4?1:0));
 const s4=t<S[4].a+.4?fade(3):0;show('s4',s4);const v=S[3].v;show('w1',ez((t-v+.3)/.5));show('w2',ez((t-v-S[3].d*.58)/.6),'translateY('+(1-ez((t-v-S[3].d*.58)/.6))*50+'px)');
 // игры
 const day=t<S[7].a+.5?io((t-S[5].v)/1.4):0;
 const pOn=t>S[4].a&&t<S[6].a+.6;let p0=S[4].a+.1;const inn=ez((t-p0)/.8);
 $('day').style.visibility=day>0?'visible':'hidden';$('day').style.opacity=day;
 let bg=t>=S[4].a&&t<S[7].a+.5?1:0;
 const c52=cue(5,1);const out=io((t-c52.a+.25)/.9);
 show('phone',pOn&&bg?1:0,'translateY('+((1-inn)*1500+out*1700)+'px)');
 const cs=[1,2,3,4].map((k)=>cue(4,k));cs[0]={...cs[0],a:S[4].a+.9};let gi=0;for(let k=0;k<4;k++)if(t>=cs[k].a-.1)gi=k;
 const ga=k=>k===0?cs[0].a:cs[k].a-.1,end=k=>k<3?cs[k+1].a-.1:S[5].a+.2;const pr=cl((t-ga(gi))/(end(gi)-ga(gi)-.25));const fr=G[gi][1],src=fr[Math.min(fr.length-1,Math.floor(pr*fr.length))];
 if(src!==cur){$('scr').src=src;cur=src;await $('scr').decode()}
 show('game',t>S[4].a+.6&&t<S[5].a+.3?ez((t-Math.max(ga(gi),S[4].a+.6))/.3):0);$('game').textContent=t<cs[0].a+.0?'Больше 15 игр':G[gi][0];
 const r=io((t-S[5].v-.5)/.6);show('rest',r);
 // листы
 const sh=t<S[7].a+.5;const h=(id,t0,x,y,rot)=>{const k=ez((t-t0)/.9);const go=t>=t0&&sh;show(id,go?1:0,'translate('+x+'px,'+(y+(1-k)*1700)+'px) rotate('+(rot*k)+'deg)')};
 const c6=S[6];h('h3',c52.a+.1,220,330,-3);h('h2',c6.v-.1,60,250,-9);h('h1',c6.v+c6.d*.3,390,300,7);
 document.querySelectorAll('.cd').forEach((e,i)=>{const t0=c6.v+c6.d*.55+i*.14,k=ez((t-t0)/.55);show(e,t>=t0&&sh?1:0,'translate('+(48+i*250)+'px,'+(1190+(1-k)*800+(i%3?0:-24*io((t-t0-1)/.4)))+'px) rotate('+((i-1.5)*3*k)+'deg)');e.style.outline=(i===0||i===3)&&t>t0+1?'12px solid #2A7448':'none'});
 const z=S[7];show('s8',fade(7,.5));const lg=ez((t-z.a-.1)/.8);$('logo').style.transform='scale('+(.86+.14*lg)+')';show('qr',ez((t-z.v-z.d*.45)/.5));
 const c=cues.find((c)=>t>=c.a-.05&&t<c.b+.02)||cues.find((c)=>t>=c.b&&t<S[c.i].a+S[c.i].dur-.25&&c.k===SUBS[c.i].length-1);
 $('sub').textContent=c?c.x:'';$('sub').style.color=day>.5?'#141A33':'#FFF6DF'};
</script></body></html>`;
const tmp = path.join(root, 'scripts', '.promo.tmp.html');
writeFileSync(tmp, html);
const b = await chromium.launch();
const open = async () => { const p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', (e) => console.log('page:', e.message)); await p.goto(pathToFileURL(tmp).href); await p.evaluate(() => window.ready); return p; };
const stills = arg('--still');
if (stills) {
  const p = await open();
  const ts = stills === 'all' ? Array.from({ length: Math.floor(TOTAL / 2.5) }, (_, i) => 1 + i * 2.5) : stills.split(',').map(Number);
  for (const t of ts) { await p.evaluate((x) => window.draw(x), t); await p.screenshot({ path: `${OUT}/still-${t.toFixed(1).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 80 }); }
  await b.close(); rmSync(tmp); process.exit();
}
const fr = path.join(OUT, 'frames'); rmSync(fr, { recursive: true, force: true }); mkdirSync(fr);
const N = Math.round(TOTAL * FPS), K = 4;
const cues = await (async () => { const p = await open(); const c = await p.evaluate(() => window.cues); await p.close(); return c; })();
await Promise.all(Array.from({ length: K }, async (_, k) => {
  const p = await open();
  for (let i = Math.floor((N * k) / K); i < Math.floor((N * (k + 1)) / K); i++) { await p.evaluate((x) => window.draw(x), i / FPS); await p.screenshot({ path: `${fr}/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 }); }
}));
await b.close(); rmSync(tmp);

/* звук: голос, тихий перебор арфы и звон на числах */
const R = 48000, pcm = new Float32Array(Math.ceil(TOTAL * R));
const note = (t, f, g, len = 2.4) => { const a = Math.round(t * R); for (let i = 0; i < len * R && a + i < pcm.length; i++) { const x = i / R; pcm[a + i] += g * Math.min(1, i / 240) * (Math.exp(-x * 2.6) * Math.sin(2 * Math.PI * f * x) + 0.35 * Math.exp(-x * 4.5) * Math.sin(4 * Math.PI * f * x) + 0.12 * Math.exp(-x * 7) * Math.sin(6 * Math.PI * f * x)); } };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const CH = [[50, 57, 62, 65, 69], [46, 53, 58, 62, 65], [41, 53, 57, 60, 65], [48, 55, 60, 64, 67]];
for (let t = 0.1, i = 0; t < TOTAL - 2.6; t += 0.42, i++) { const c = CH[Math.floor(i / 8) % 4]; note(t, hz(c[[0, 2, 3, 4, 3, 2, 4, 3][i % 8]]), 0.032); }
const c = (i, k) => cues.find((x) => x.i === i && x.k === k);
[c(1, 0).a, c(1, 0).a + (c(1, 0).b - c(1, 0).a) / 3.2, c(1, 0).a + (2 * (c(1, 0).b - c(1, 0).a)) / 3.2].forEach((t, i) => note(t, hz(74 + 3 * i), 0.09, 1.6));
for (const t of [c(1, 1).a + (c(1, 1).b - c(1, 1).a) * 0.45, c(1, 2).a + (c(1, 2).b - c(1, 2).a) * 0.55]) [74, 77, 81].forEach((m, i) => note(t + i * 0.05, hz(m), 0.08));
[62, 69, 74, 77, 81].forEach((m, i) => note(S[7].a + 0.2 + i * 0.09, hz(m), 0.07, 3)); [50, 62, 69, 74].forEach((m) => note(TOTAL - 2.5, hz(m), 0.06, 2.5));
const wav = Buffer.alloc(44 + pcm.length * 2); wav.write('RIFF', 0); wav.writeUInt32LE(36 + pcm.length * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(R, 24); wav.writeUInt32LE(R * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(pcm.length * 2, 40);
pcm.forEach((x, i) => wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x)) * 32000), 44 + i * 2));
writeFileSync(`${OUT}/music.wav`, wav);
const vs = voice.flatMap((v, i) => (v.f ? segs[i].map((g) => ({ f: v.f, i, ...g })) : []));
const mix = vs.map((v, k) => `[${k + 2}:a]atrim=${v.from}:${v.till},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,aresample=${R},adelay=${Math.round((S[v.i].v + v.to) * 1000)}:all=1[v${k}]`).join(';');
const full = `${OUT}/niflaot-rolik-1080.mp4`;
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', `${fr}/%05d.jpg`, '-i', `${OUT}/music.wav`, ...vs.flatMap((v) => ['-i', v.f]),
  '-filter_complex', `${mix}${mix ? ';' : ''}[1:a]${vs.map((_, k) => `[v${k}]`).join('')}amix=inputs=${vs.length + 1}:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5,aresample=${R}[a]`,
  '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-t', String(TOTAL), '-movflags', '+faststart', full], { stdio: 'inherit' });
mkdirSync(path.join(root, 'public/promo'), { recursive: true });
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', full, '-vf', 'scale=720:-2', '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', path.join(root, 'public/promo/niflaot-ru.mp4')], { stdio: 'inherit' });
execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(S[1].a + S[1].dur - 0.4), '-i', full, '-frames:v', '1', '-vf', 'scale=540:-2', path.join(root, 'public/promo/niflaot-ru.webp')], { stdio: 'inherit' });
rmSync(fr, { recursive: true });
console.log(full);
