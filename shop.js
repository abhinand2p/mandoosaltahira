/* ---------- EDIT ME: shop settings ---------- */
const SHOP = {
  whatsapp: '971509131013',
  email: 'tahira@mandoosaltahira.com',
  currency: 'AED',
  prices: { Paperback: 45, Hardcover: 65 }   // PLACEHOLDER prices: replace with the real ones
};
const BOOKS = [
  { id:1, img:'assets/book1.jpg', c:'#e5177b', c2:'#ff5fa8', title:"The Auntie Who Wouldn't Budge", ar:'تذهب حصة المتعلّقة بجهازها إلى بيت خالتها في العطلة، فتستبدل الشاشة بالرمل وعنزة عنيدة ومغامرة حقيقية.',
    d:"Screen-loving Hessa is sent to her aunt's house for the holidays and swaps her tablet for sand, a bossy goat and real adventure.", facts:['Ages 8 to 11','17 chapters','Glossary and activities'] },
  { id:2, img:'assets/book2.jpg', c:'#f26a0f', c2:'#ff9d2e', title:'The Runaway Falcon', ar:'يختفي صقر خالتي موزة الغالي قبل سباق الصحراء الكبير. هل تجده حصة في الوقت المناسب؟',
    d:"Khalti Moza's prized falcon vanishes just before the big desert race. Can Hessa find him in time?", facts:['Ages 8 to 11'] },
  { id:3, img:'assets/book3.jpg', c:'#058f98', c2:'#20c5bd', title:'The Honey of Hatta', ar:'رسالة من نحّال عجوز تأخذهما إلى جبال حتا لإنقاذ النحل والعسل وفلج القرية القديم.',
    d:"A letter from an old beekeeper sends them into the Hatta mountains to save the bees, the honey and the village's ancient water channel.", facts:['Ages 8 to 11'] },
  { id:4, img:'assets/book4.jpg', c:'#1557e0', c2:'#3b95ff', title:'The Robot Camel Jockeys', ar:'الركّابة الآليون يفرغ شحنهم في الصحراء، وأمام خالتي موزة وحصة يوم واحد لإصلاحهم قبل أكبر سباق في السنة.',
    d:'The robot jockeys keep running out of battery in the desert. Khalti Moza and Hessa have one day to fix them before the biggest race of the year.', facts:['Ages 8 to 11'] },
  { id:5, img:'assets/book5.jpg', c:'#12934f', c2:'#5cc93f', title:'The Baby Under the Lemon Tree', ar:'يُعثر على طفلة صغيرة تحت شجرة الليمون القديمة، فتجمع خالتي موزة الحيّ كله لرعايتها.',
    d:'A baby is found under the old lemon tree, and Khalti Moza brings the whole neighbourhood together to care for her.', facts:['Ages 8 to 11'] },
  { id:6, img:'assets/book6.svg', c:'#4a1fb8', c2:'#8447f5', soon:true, title:'The Midnight Dhow', ar:'سفينة غامضة ترسو في الفريج بعد منتصف الليل، وبو لحية أكل الدليل الوحيد. قريبًا.',
    d:'A mysterious dhow sails into Freej Al Bahar after dark, and Bu Lahya has already eaten the only clue.', facts:['Ages 8 to 11','Coming soon'] }
];
/* -------------------------------------------- */

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v,a,b) => Math.min(b, Math.max(a, v));
const esc = s => String(s).replace(/[&<>"']/g, m => '&#'+m.charCodeAt(0)+';');
const money = n => SHOP.currency + ' ' + n;
const base = SHOP.prices.Paperback;
const wa = text => window.open('https://wa.me/'+SHOP.whatsapp+'?text='+encodeURIComponent(text), '_blank', 'noopener');
/* run a frame loop only while an element is on screen */
function whileVisible(el, fn){ let on=false,id=0,last=0; const f=t=>{ const dt=Math.min((t-last)/1000||.016,.04); last=t; fn(t/1000,dt); id=on?requestAnimationFrame(f):0; };
  new IntersectionObserver(e=>{ on=e[e.length-1].isIntersecting; if(on&&!id){last=performance.now();id=requestAnimationFrame(f);} }).observe(el); }

/* ---------- cart ---------- */
let cart = [];
try { cart = (JSON.parse(localStorage.getItem('mandoos-cart'))||[]).filter(i=>BOOKS.some(b=>b.id===i.id&&!b.soon)&&SHOP.prices[i.f]&&i.q>0&&i.q<100); } catch {}
function renderCart(){
  try{localStorage.setItem('mandoos-cart',JSON.stringify(cart));}catch{}
  const n=cart.reduce((s,i)=>s+i.q,0), tot=cart.reduce((s,i)=>s+i.q*SHOP.prices[i.f],0);
  $('#cartCount').textContent=n; $('#cartBtn').setAttribute('aria-label',`Open cart, ${n} ${n===1?'book':'books'}`);
  $('#cBody').innerHTML = n ? cart.map((i,k)=>{const b=BOOKS.find(b=>b.id===i.id);return `<div class="item"><img src="${b.img}" alt=""><div><h3>${esc(b.title)}</h3><small>${i.f}</small><span class="qty"><button type="button" data-k="${k}" data-n="-1" aria-label="One fewer ${esc(b.title)}">−</button><b>${i.q}</b><button type="button" data-k="${k}" data-n="1" aria-label="One more ${esc(b.title)}">+</button></span></div><span class="price">${money(i.q*SHOP.prices[i.f])}</span></div>`}).join('')
    : `<div class="empty"><svg viewBox="0 0 40 36" aria-hidden="true"><path d="M3 15 7 3h26l4 12z" fill="#e5177b"/><path d="M3 16h34v17H3z" fill="#0b6e99"/><path d="M3 16h34v4H3zM8 16h3v17H8zM29 16h3v17h-3zM16 14h8v10h-8z" fill="#ffc93c"/></svg><h3>The chest is empty</h3><p>Pop a book in and it will wait for you here.</p><button class="btn pink" type="button" data-close>Find a book</button></div>`;
  if(!n) $('#cFoot').innerHTML='';
  else { if(!$('#oName')) $('#cFoot').innerHTML=`<label for="oName">Your name</label><input id="oName" autocomplete="name"><label for="oArea">Emirate or country for delivery</label><input id="oArea"><div class="tot"><span>Subtotal</span><span id="oTot"></span></div><p class="note">Checkout opens WhatsApp with your order filled in. Tahira confirms the final price and delivery before you pay.</p><button class="btn pink" id="checkout" type="button">Check out on WhatsApp</button>`;
    $('#oTot').textContent=money(tot); }
}
function add(id,f='Paperback',q=1,from){
  const it=cart.find(i=>i.id===id&&i.f===f); it?it.q=Math.min(99,it.q+q):cart.push({id,f,q}); renderCart();
  const b=BOOKS.find(b=>b.id===id), btn=$('#cartBtn');
  const land=()=>{btn.classList.remove('pop');void btn.offsetWidth;btn.classList.add('pop');toast(`${b.title} is in your cart`);};
  if(!from||calm) return land();
  const a=from.getBoundingClientRect(), z=btn.getBoundingClientRect(), im=new Image(); im.src=b.img; im.className='fly'; im.alt='';
  const w=Math.min(a.width,150); im.style.width=w+'px'; document.body.append(im);
  const x0=a.left+a.width/2-w/2,y0=clamp(a.top,0,innerHeight-100),x1=z.left+20-w/2,y1=z.top+22-w*.75;
  im.animate([{transform:`translate(${x0}px,${y0}px)`},{transform:`translate(${(x0+x1)/2}px,${Math.min(y0,y1)+40}px) rotate(-14deg) scale(.7)`,offset:.55},{transform:`translate(${x1}px,${y1}px) rotate(18deg) scale(.12)`}],{duration:800,easing:'cubic-bezier(.5,0,.4,1)'}).onfinish=()=>{im.remove();land();};
}
let tt; function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400);}
const notify = () => wa("Assalamu alaikum! Please let me know when Khalti Moza Book 6, The Midnight Dhow, is out.");
$('#cartBtn').onclick=()=>$('#cart').showModal();
$('#cBody').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=+b.dataset.k,n=b.dataset.n;cart[k].q=Math.min(99,cart[k].q+ +n);if(cart[k].q<1)cart.splice(k,1);renderCart();($(`[data-k="${k}"][data-n="${n}"]`)||$('#cart .x')).focus();};
$('#cFoot').onclick=e=>{ if(e.target.id!=='checkout')return;
  const L=cart.map(i=>`• ${i.q} x ${BOOKS.find(b=>b.id===i.id).title} (${i.f}), ${money(i.q*SHOP.prices[i.f])}`);
  wa(`Assalamu alaikum! I'd like to order:\n${L.join('\n')}\nSubtotal: ${$('#oTot').textContent}\nName: ${$('#oName').value||'-'}\nDelivery to: ${$('#oArea').value||'-'}`); };
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close();}));

/* ---------- products ---------- */
let lang='en';
const desc=b=>lang==='ar'?`<p class="d" lang="ar" dir="rtl">${b.ar}</p>`:`<p class="d">${esc(b.d)}</p>`;
$('#grid').innerHTML=BOOKS.map((b,i)=>`<article class="prod ${b.soon?'soon':''}" data-rv style="--c:${b.c};--c2:${b.c2};--r:${[-3,2,3][i%3]}deg;--dl:${i%3*.09}s"><button class="shot" type="button" data-q="${b.id}" aria-label="Look inside ${esc(b.title)}"><span class="bk"><img src="${b.img}" alt="Cover of ${esc(b.title)}" loading="lazy"></span></button><div class="info"><p class="no"><span>Book ${b.id}</span><span>${b.soon?'Coming soon':'Out January 2027'}</span></p><h3>${esc(b.title)}</h3><div class="dd" style="flex:1">${desc(b)}</div><div class="buy">${b.soon?'<button class="btn lemon" type="button" data-notify>Tell me when it\'s out</button>':`<span class="price">${money(base)}</span><button class="btn pink" type="button" data-add="${b.id}">Add to cart</button>`}</div></div></article>`).join('');
$$('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;$$('[data-lang]').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('.dd').forEach((e,i)=>{e.innerHTML=desc(BOOKS[i]);if(!calm)e.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:400,delay:i*40,fill:'backwards'});});});
function quick(id){ const b=BOOKS.find(b=>b.id===id); let q=1;
  $('#qin').innerHTML=`<div class="shot" style="--c:${b.c};--c2:${b.c2}"><span class="bk"><img src="${b.img}" alt="Cover of ${esc(b.title)}"></span></div><div class="qtxt"><p>Book ${b.id}, by Tahira Wazir</p><h2 id="qT">${esc(b.title)}</h2><p>${esc(b.d)}</p><p lang="ar" dir="rtl">${b.ar}</p><ul class="facts">${b.facts.map(f=>`<li>${f}</li>`).join('')}${b.soon?'':'<li>Out January 2027</li>'}</ul>${b.soon?`<button class="btn pink" type="button" data-notify>Tell me when it's out</button>`:`<fieldset class="chips fmt"><legend>Format</legend>${Object.keys(SHOP.prices).map((f,i)=>`<label><input type="radio" name="fmt" value="${f}" ${i?'':'checked'}><span>${f}</span></label>`).join('')}</fieldset><div class="row"><span class="price" id="qP"></span><span class="qty"><button type="button" id="qm" aria-label="One fewer">−</button><b id="qn">1</b><button type="button" id="qp" aria-label="One more">+</button></span><button class="btn pink" type="button" id="qa">Add to cart</button></div>`}</div>`;
  if(!b.soon){ const f=()=>$('[name=fmt]:checked').value, up=()=>{$('#qn').textContent=q;$('#qP').textContent=money(q*SHOP.prices[f()]);}; up();
    $$('[name=fmt]').forEach(r=>r.onchange=up); $('#qm').onclick=()=>{q=Math.max(1,q-1);up();}; $('#qp').onclick=()=>{q=Math.min(99,q+1);up();};
    $('#qa').onclick=()=>{const from=$('#qin .bk').getBoundingClientRect();$('#quick').close();add(id,f(),q,{getBoundingClientRect:()=>from});}; }
  if(!$('#quick').open)$('#quick').showModal(); }
document.addEventListener('click',e=>{ const a=e.target.closest('[data-add]'),q=e.target.closest('[data-q]');
  if(a)add(+a.dataset.add,'Paperback',1,a.closest('.prod')?.querySelector('.bk')); else if(q)quick(+q.dataset.q); else if(e.target.closest('[data-notify]'))notify(); });
renderCart(); $('#cartBtn').addEventListener('animationend',e=>e.currentTarget.classList.remove('pop'));
/* pointer tilt */
function tilt(el,t){ if(calm)return; el.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=el.getBoundingClientRect();t.style.setProperty('--rx',(e.clientX-r.left)/r.width-.5);t.style.setProperty('--ry',(e.clientY-r.top)/r.height-.5);}); el.addEventListener('pointerleave',()=>{t.style.setProperty('--rx',0);t.style.setProperty('--ry',0);}); }
$$('.prod').forEach(p=>tilt(p,p.querySelector('.bk'))); tilt($('#hello'),$('#postcard'));

/* ---------- nav ---------- */
$('#burger').onclick=e=>{const o=$('#menu').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o);};
$('#menu').onclick=()=>{$('#menu').classList.remove('open');$('#burger').setAttribute('aria-expanded',false);};
{ const links=$$('#menu a'), secs=links.map(a=>$(a.getAttribute('href'))); let last=scrollY,dir=1,words=null,q=$('#quote');
  if(!calm){ q.innerHTML=q.textContent.split(' ').map(w=>`<span>${esc(w)}</span>`).join(' '); words=[...q.children]; }
  let tick=false; const upd=()=>{ tick=false; const y=scrollY,max=document.documentElement.scrollHeight-innerHeight,p=clamp(y/max,0,1);
    if(Math.abs(y-last)>2){dir=y>last?1:-1;last=y;}
    const g=$('#ghazala'); g.style.transform=`translateX(${p*(innerWidth-56)}px) scaleX(${dir})`; g.style.setProperty('--w',y*.9+'deg');
    let on=-1; secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.4)on=i;}); links.forEach((a,i)=>a.classList.toggle('on',i===on));
    if(words){const r=q.getBoundingClientRect(),k=(innerHeight*.88-r.top)/(innerHeight*.42+r.height*.4);words.forEach((w,i)=>w.classList.toggle('lit',i/words.length<k));
      const a=$('#author').getBoundingClientRect();$('.iqra').style.setProperty('--ix',clamp(a.top/innerHeight,-1,1)*-90+'px');} };
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd);}},{passive:true}); addEventListener('resize',upd); upd(); }

/* ---------- reveal ---------- */
if(!calm){ const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -6% 0px'});
  $$('[data-rv],.head,.cast,.feedtxt,.goat,.portrait,.six .two>div,#form,.cardside,.fcols>div').forEach(e=>{e.classList.add('rv');io.observe(e);e.addEventListener('transitionend',ev=>{if(ev.target===e&&ev.propertyName==='transform')e.classList.remove('rv','in');});}); }

/* ---------- hero ---------- */
{ let s='';for(let x=126;x<316;x+=24)for(const y of [214,254])if(Math.abs(x-210)>30||y>214)s+=`<path d="m${x} ${y-8} 8 8-8 8-8-8z"/>`;for(const x of [48,372])for(const y of [176,214,252])s+=`<path d="m${x} ${y-10} 10 10-10 10-10-10z"/>`;$('#studs').innerHTML=s;
  const stage=$('#stage'),hero=$('#hero'),homes=[[.5,.27,0,1.12],[.21,.33,-13,.95],[.79,.33,13,.95],[.1,.66,-24,.78],[.9,.66,24,.78]];
  let W=1,H=1,mx=0,my=0,px=0,py=0,fx=innerWidth*.45,fy=170,fvx=60,fvy=0,ptr=null,busy=false,tucked=false;
  const size=()=>{W=stage.clientWidth;H=stage.clientHeight;}; size(); addEventListener('resize',size);
  const B=BOOKS.slice(0,5).map((b,i)=>{const e=document.createElement('button');e.type='button';e.className='hb';e.setAttribute('aria-label','Open '+b.title);e.innerHTML=`<img src="${b.img}" alt="">`;e.style.zIndex=[5,4,4,3,3][i];$('#books').append(e);
    const o={e,b,h:i,x:.5,y:.78,r:0,s:.2,vx:0,vy:0,vr:0,vs:0,drag:null}; if(calm)[o.x,o.y,o.r,o.s]=homes[i];
    e.onpointerdown=v=>{o.drag={x:v.clientX,y:v.clientY,ox:o.x,oy:o.y,m:0};e.setPointerCapture(v.pointerId);e.classList.add('top');};
    e.onpointermove=v=>{const d=o.drag;if(!d)return;const nx=d.ox+(v.clientX-d.x)/W,ny=d.oy+(v.clientY-d.y)/H;d.m=Math.max(d.m,Math.hypot(v.clientX-d.x,v.clientY-d.y));o.vx=(nx-o.x)*24;o.vy=(ny-o.y)*24;o.x=nx;o.y=ny;o.r+=clamp(o.vx*9,-6,6);if(calm)draw();};
    e.onpointerup=e.onpointercancel=()=>{if(!o.drag)return;o.moved=o.drag.m>6;o.drag=null;e.classList.remove('top');if(calm){[o.x,o.y,o.r,o.s]=homes[o.h];draw();}};
    e.onclick=()=>{if(o.moved){o.moved=false;return;}quick(b.id);};
    return o;});
  const draw=()=>B.forEach(o=>o.e.style.transform=`translate(${o.x*W}px,${o.y*H}px) translate(-50%,-50%) rotate(${o.r}deg) scale(${o.s})`);
  function sparks(){ if(calm)return; for(let i=0;i<16;i++){const s=document.createElement('div');s.className='spk';s.innerHTML=`<svg viewBox="0 0 24 24" fill="${['#ffd83d','#e5177b','#fff','#ff6a3a'][i%4]}"><path d="m12 0 3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/></svg>`;s.style.cssText='left:50%;top:68%';stage.append(s);const a=-Math.PI*(.08+.84*Math.random()),d=W*(.3+.35*Math.random());s.animate([{transform:'scale(.2)'},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(200deg) scale(1.5)`,offset:.6},{transform:`translate(${Math.cos(a)*d*1.1}px,${Math.sin(a)*d*.8}px) rotate(300deg) scale(0)`}],{duration:900+500*Math.random(),easing:'ease-out'}).onfinish=()=>s.remove();} }
  function burst(){tucked=false;stage.classList.remove('shut');B.forEach(o=>{o.vy=-2.6;o.vx=(homes[o.h][0]-.5)*3;o.vr=(Math.random()-.5)*420;});sparks();}
  function toss(){ if(busy)return; if(calm){B.forEach(o=>{o.h=(o.h+1)%5;[o.x,o.y,o.r,o.s]=homes[o.h];o.e.style.zIndex=[5,4,4,3,3][o.h];});return draw();}
    busy=true;tucked=true;setTimeout(()=>stage.classList.add('shut'),520);
    setTimeout(()=>{$('#chest svg').animate([{transform:'rotate(0)'},{transform:'rotate(-4deg)'},{transform:'rotate(4deg)'},{transform:'rotate(-4deg)'},{transform:'rotate(0)'}],{duration:420});},760);
    setTimeout(()=>{B.forEach(o=>{o.h=(o.h+1)%5;o.e.style.zIndex=[5,4,4,3,3][o.h];});burst();busy=false;},1240); }
  $('#chest').onclick=$('#tossBtn').onclick=toss;
  draw();
  if(!calm){ setTimeout(burst,500);
    hero.addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;const r=hero.getBoundingClientRect();if(e.pointerType!=='touch')ptr=[e.clientX-r.left,e.clientY-r.top];});
    hero.addEventListener('pointerleave',()=>ptr=null);
    const L=$$('.sky [data-d]'),fal=$('#falcon');
    let started=false; setTimeout(()=>started=true,500); tucked=true;
    whileVisible(hero,(t,dt)=>{
      px+=(mx-px)*.06;py+=(my-py)*.06; const sy=scrollY; L.forEach(l=>{const d=+l.dataset.d;l.style.setProperty('--mx',-px*d*1.6+'px');l.style.setProperty('--my',-py*d*.5+sy*(.34-d*.007)+'px');});
      B.forEach((o,i)=>{ if(o.drag)return; let [hx,hy,hr,hs]=homes[o.h]; if(tucked){hx=.5;hy=.8;hr=0;hs=.2;} else {hy+=Math.sin(t*1.3+i*1.7)*.012;hx-=px*.03*(i+1)*.5;hr+=Math.sin(t+i)*1.6;}
        const k=tucked?90:46,c=tucked?14:6.2; o.vx+=((hx-o.x)*k-o.vx*c)*dt;o.vy+=((hy-o.y)*k-o.vy*c)*dt;o.vr+=((hr-o.r)*k-o.vr*c)*dt;o.vs+=((hs-o.s)*k-o.vs*(c+3))*dt;
        o.x+=o.vx*dt;o.y+=o.vy*dt;o.r+=o.vr*dt;o.s=Math.max(.05,o.s+o.vs*dt); }); draw();
      /* falcon glides toward the pointer, or wanders */
      const w=hero.clientWidth,tx=ptr?ptr[0]-60:w*(.5+.38*Math.sin(t*.33)),ty=ptr?ptr[1]-70:(w<860?stage.offsetTop+20:130)+60*Math.sin(t*.7);
      const ax=tx-fx,ay=ty-fy,m=Math.hypot(ax,ay)||1,f=Math.min(m*1.4,260); fvx+=(ax/m*f-fvx)*dt*1.4;fvy+=(ay/m*f-fvy)*dt*1.4;fx+=fvx*dt;fy+=fvy*dt+Math.sin(t*2)*.15;
      fal.style.transform=`translate(${fx}px,${fy}px) translate(-50%,-50%) scaleX(${fvx<0?-1:1}) rotate(${clamp(fvy*.12,-24,24)}deg)`;
    }); }
  else $('#falcon').style.transform='translate(44vw,110px)';
}

/* ---------- the gang ---------- */
{ const C=[['moza','Khalti Moza','The auntie with a story (and a snack) for every lesson.','#d60f6e','#fff','52%'],['hessa','Hessa',"Hessa's best friend is her notebook… and asking “why?” one more time.",'#ffd83d','#3b0a1e','50%'],['lahya','Bu Lahya','The goat with opinions about everything, especially snacks.','#067c8b','#fff','44%'],['sparkle','Mr. Sparkle','The neighbour with the gold tracksuit and bigger dreams than sense.','#4a1fb8','#fff','46%']];
  $('#cast').innerHTML=C.map((c,i)=>`<button type="button" class="who" aria-expanded="${!i}" style="--c:${c[3]};--t:${c[4]};--p:${c[5]}"><img src="assets/${c[0]}.jpg" alt="" loading="lazy"><span><b>${c[1]}</b><em>${c[2]}</em></span></button>`).join('');
  const open=w=>$$('.who').forEach(x=>x.setAttribute('aria-expanded',x===w)); $$('.who').forEach(w=>{w.onclick=()=>open(w);w.onpointerenter=e=>{if(e.pointerType==='mouse')open(w);};}); }

/* ---------- feed the goat ---------- */
{ const S=[['Sandal','Left foot. Excellent. Where is the right one?','<path d="M10 44C6 30 18 12 34 10s22 14 18 26-32 22-42 8z" fill="#c8743a"/><path d="M15 42c-2-10 7-24 19-26s15 9 12 18-26 17-31 8z" fill="#eaa564"/><path d="M20 26c8 2 18 8 22 14M42 14c-6 6-8 12-6 20" stroke="#7a1024" stroke-width="6" fill="none" stroke-linecap="round"/>'],
  ['Pillow','Light. Fluffy. Could use salt.','<path d="M8 14q24 7 48 0-6 18 0 36-24-7-48 0 6-18 0-36z" fill="#e5177b"/><path d="M14 20q18 5 36 0-2 5-2 9-16 4-32 0-1-5-2-9z" fill="#ff6fb1"/><path d="m32 28 3 6 6 1-5 4 2 6-6-3-6 3 2-6-5-4 6-1z" fill="#ffd83d"/>'],
  ['Charger','Hessa will be needing her notebook now.','<path d="M20 8h24v22a8 8 0 0 1-8 8h-8a8 8 0 0 1-8-8z" fill="#2d6df0"/><path d="M20 8h9v30h-1a8 8 0 0 1-8-8z" fill="#6ba0ff"/><path d="M26 1h3v8h-3zM36 1h3v8h-3z" fill="#5b5b72"/><path d="M32 38c0 12-20 4-20 14s30 10 44 2" stroke="#3b0a1e" stroke-width="4" fill="none" stroke-linecap="round"/>'],
  ['Lemon','Sour! Again, please.','<path d="M8 36C8 20 24 12 38 14c6 0 8-4 12-2s2 8 2 12c2 16-10 30-26 28C14 52 8 46 8 36z" fill="#ffd21f"/><path d="M14 36c0-10 10-17 20-17-8 4-14 10-14 22-4 2-6-1-6-5z" fill="#fff08a"/><path d="M46 12C46 4 54 0 62 4c-2 8-8 11-16 8z" fill="#1f9a57"/>'],
  ['Papers','Important documents run in the family.','<path d="M12 6h30l12 12v40H12z" fill="#fff3d6" stroke="#e0b872" stroke-width="2"/><path d="M42 6v12h12z" fill="#e0b872"/><path d="M19 24h26M19 32h26M19 40h16" stroke="#7a1024" stroke-width="3" stroke-linecap="round"/><circle cx="44" cy="48" r="7" fill="#e5177b"/>'],
  ['Luqaimat','At last, somebody with manners.','<path d="M6 40h52c0 12-10 18-26 18S6 52 6 40z" fill="#067c8b"/><g fill="#d98324"><circle cx="19" cy="33" r="10"/><circle cx="33" cy="35" r="10"/><circle cx="46" cy="33" r="10"/><circle cx="26" cy="20" r="10"/><circle cx="40" cy="20" r="10"/></g><path d="M18 16q8-8 14 0t16 0q2 6-3 9-4-5-8 1-5-5-10 1-6-2-9-11z" fill="#7a3410"/><path d="M4 39h56v5H4z" fill="#20c5bd"/>']];
  $('#tray').innerHTML=S.map((s,i)=>`<button type="button" class="snack" data-s="${i}"><svg viewBox="0 0 64 64" aria-hidden="true">${s[2]}</svg>${s[0]}</button>`).join('');
  let n=0; const goat=$('#goat'),img=goat.querySelector('img'),say=$('#say');
  const mouth=()=>{const r=goat.getBoundingClientRect(),iw=img.naturalWidth||1600,ih=img.naturalHeight||800,k=Math.max(r.width/iw,r.height/ih),[ox,oy]=getComputedStyle(img).objectPosition.split(' ').map(v=>parseFloat(v)/100);return[r.left+(r.width-iw*k)*ox+iw*k*.605,r.top+(r.height-ih*k)*oy+ih*k*.395];};
  $('#tray').onclick=e=>{const b=e.target.closest('.snack');if(!b)return;const s=S[b.dataset.s];
    const eat=()=>{$('#eaten').textContent=++n;say.textContent=s[1];for(const[el,c]of[[say,'bump'],[goat,'munch']]){el.classList.remove(c);void el.offsetWidth;el.classList.add(c);}};
    if(calm)return eat(); const sv=b.querySelector('svg'),r=sv.getBoundingClientRect(),c=sv.cloneNode(true);c.setAttribute('class','fly');document.body.append(c);const[x,y]=mouth(),ax=r.left,ay=r.top,bx=x-32,by=y-32,cx=(ax+bx)/2,cy=Math.min(ay,by)-110;
    const F=[];for(let i=0;i<=16;i++){const t=i/16,u=1-t;F.push({transform:`translate(${u*u*ax+2*u*t*cx+t*t*bx}px,${u*u*ay+2*u*t*cy+t*t*by}px) rotate(${t*400}deg) scale(${t>.9?1-(t-.9)*8:1.15})`});}
    c.animate(F,{duration:720,easing:'cubic-bezier(.3,.3,.6,1)'}).onfinish=()=>{c.remove();eat();}; }; }

/* ---------- book six: stars + lantern ---------- */
{ const c=$('#stars'),x=c.getContext('2d'),six=$('#six'),dark=$('#dark'); let st=[],w,h; const size=()=>{w=six.clientWidth;h=six.clientHeight;c.width=w;c.height=h;st=Array.from({length:Math.min(170,w*h/6000|0)},()=>[Math.random()*w,Math.random()*h*.92,.6+Math.random()*1.7,Math.random()*6]);paint(0);};
  const paint=t=>{x.clearRect(0,0,w,h);x.fillStyle='#fff2b8';for(const s of st){x.globalAlpha=.35+.6*Math.abs(Math.sin(t*.8+s[3]));x.beginPath();x.arc(s[0],s[1],s[2],0,7);x.fill();}};
  size();new ResizeObserver(()=>{if(six.clientWidth!==w||Math.abs(six.clientHeight-h)>4)size();}).observe(six);
  let tx=.5,ty=.62,lx=.5,ly=.62,held=0;
  const mv=e=>{const r=dark.getBoundingClientRect();tx=clamp((e.clientX-r.left)/r.width,0,1);ty=clamp((e.clientY-r.top)/r.height,0,1);held=performance.now();if(calm){dark.style.setProperty('--x',tx*100+'%');dark.style.setProperty('--y',ty*100+'%');}};
  dark.addEventListener('pointermove',mv);dark.addEventListener('pointerdown',mv);
  if(!calm)whileVisible(six,t=>{paint(t);if(performance.now()-held>2200){tx=.5+.3*Math.sin(t*.6);ty=.55+.32*Math.sin(t*.43);}lx+=(tx-lx)*.12;ly+=(ty-ly)*.12;dark.style.setProperty('--x',lx*100+'%');dark.style.setProperty('--y',ly*100+'%');}); }

/* ---------- postcard form ---------- */
{ let stars=0; const star='<svg viewBox="0 0 24 24"><path d="m12 1.5 3.2 6.8 7.3 1-5.3 5.2 1.3 7.4L12 18.3l-6.5 3.6 1.3-7.4L1.5 9.3l7.3-1z"/></svg>';
  $('#fBook').innerHTML='<option>The series</option>'+BOOKS.filter(b=>!b.soon).map(b=>`<option>${esc(b.title)}</option>`).join('');
  $('#rate').innerHTML=[1,2,3,4,5].map(n=>`<label><input type="radio" name="stars" value="${n}" aria-label="${n} ${n>1?'stars':'star'}">${star}</label>`).join('');
  const topic=()=>$('[name=topic]:checked').value, isF=()=>topic().startsWith('Feedback');
  const face={'Feedback on a book':'moza','A question':'hessa','School or bookshop order':'lahya','Author visit':'sparkle'};
  const sync=()=>{ $('#fb').hidden=!isF(); $('#pMsg').textContent=$('#fMsg').value.trim()||'Dear Khalti Moza, your words will appear here as you type.'; const n=$('#fName').value.trim(),c=$('#fCity').value.trim(); $('#pFrom').textContent=n||c?`From ${[n,c].filter(Boolean).join(', ')}`:''; $('#pStars').textContent=isF()?'★'.repeat(stars):''; const src=`assets/${face[topic()]}.jpg`; if($('#stamp').getAttribute('src')!==src)$('#stamp').src=src; };
  $('#form').addEventListener('input',e=>{ if(e.target.name==='stars'){stars=+e.target.value;$$('#rate label').forEach((l,i)=>l.classList.toggle('lit',i<stars));} if(e.target.id==='fMsg'){$('#fErr').textContent='';$('#fMsg').removeAttribute('aria-invalid');} sync(); }); sync();
  const text=()=>{const m=$('#fMsg').value.trim(); if(!m){$('#fErr').textContent='Write a few words first, then send your card.';$('#fMsg').setAttribute('aria-invalid',true);$('#fMsg').focus();return null;}
    return [topic()+(isF()?`: ${$('#fBook').value}${stars?`, ${stars} out of 5`:''}`:''),'',m,'',[$('#fName').value.trim(),$('#fCity').value.trim()].filter(Boolean).join(', ')].join('\n').trim();};
  $('#form').onsubmit=e=>{e.preventDefault();const t=text();if(t)wa(t);};
  $('#byMail').onclick=()=>{const t=text();if(t)location.href=`mailto:${SHOP.email}?subject=${encodeURIComponent(topic())}&body=${encodeURIComponent(t)}`;}; }
