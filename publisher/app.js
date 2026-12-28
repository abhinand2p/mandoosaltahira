const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), mod=(a,n)=>((a%n)+n)%n;
const esc=s=>String(s).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';');
const money=n=>SHOP.currency+' '+n, book=id=>BOOKS.find(b=>b.id===id), first=b=>Object.keys(b.prices)[0], base=b=>b.prices[first(b)];
const wa=t=>window.open('https://wa.me/'+SHOP.whatsapp+'?text='+encodeURIComponent(t),'_blank','noopener');
const groupNames=b=>[b.series,...b.g.map(g=>GROUPS.find(x=>x.id===g).name)].filter(Boolean).join(', ');
const PICKS=BOOKS.filter(b=>b.pick);
function whileVisible(el,fn){let on=false,id=0,last=0;const f=t=>{const dt=clamp((t-last)/1000||.016,.001,.04);last=t;fn(t/1000,dt);id=on?requestAnimationFrame(f):0;};
  new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;if(on&&!id){last=performance.now();id=requestAnimationFrame(f);}}).observe(el);}

/* ---------- colour: every book brings its own, always light enough for dark text ---------- */
function oklch(L,C,h){const a=C*Math.cos(h*Math.PI/180),b=C*Math.sin(h*Math.PI/180),l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
  return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(v=>{v=clamp(v,0,1);return v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;});}
function hueOf(img){ // strongest hue on the cover, and how colourful the cover is
  const c=document.createElement('canvas');c.width=20;c.height=30;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,20,30);
  const d=x.getImageData(0,0,20,30).data,H=new Float32Array(24);let tot=0;
  for(let i=0;i<d.length;i+=4){const[r,g,b]=[d[i],d[i+1],d[i+2]].map(v=>(v/255)**2.2),l=Math.cbrt(.4122*r+.5363*g+.0515*b),m=Math.cbrt(.2119*r+.6807*g+.1074*b),s=Math.cbrt(.0883*r+.2817*g+.63*b),A=1.978*l-2.4286*m+.4506*s,B=.026*l+.7828*m-.8087*s,C=Math.hypot(A,B);H[Math.floor(mod(Math.atan2(B,A)*180/Math.PI,360)/15)]+=C*C;tot+=C;}
  let k=0,best=-1;for(let i=0;i<24;i++){const v=H[i]+.6*(H[(i+1)%24]+H[(i+23)%24]);if(v>best){best=v;k=i;}}
  return{h:k*15+7.5,c:clamp(tot/600*1.9,.07,.16)};}
const load=b=>new Promise(r=>{const i=new Image();i.onload=()=>{try{b.tone=hueOf(i);}catch{}r(i);};i.onerror=()=>r(null);i.src=b.img;});
const tone=(b,L,k=1)=>{const t=b.tone||{h:GROUPS.find(g=>g.id===b.g[0])?.hue??60,c:.12};return oklch(L,t.c*k,t.h);};
const css=c=>`rgb(${c.map(v=>Math.round(v*255)).join(' ')})`;
const IMAGES=Promise.all(PICKS.map(load));

/* ---------- cart ---------- */
let cart=[];try{cart=(JSON.parse(localStorage.getItem('mandoos-pub-cart'))||[]).filter(i=>book(i.id)?.prices[i.f]&&i.q>0&&i.q<100);}catch{}
function renderCart(){
  try{localStorage.setItem('mandoos-pub-cart',JSON.stringify(cart));}catch{}
  const n=cart.reduce((s,i)=>s+i.q,0),tot=cart.reduce((s,i)=>s+i.q*book(i.id).prices[i.f],0);
  $('#cartCount').textContent=n;$('#cartBtn').setAttribute('aria-label',`Open cart, ${n} ${n===1?'book':'books'}`);
  $('#cBody').innerHTML=n?cart.map((i,k)=>{const b=book(i.id);return`<div class="item"><img src="${b.img}" alt=""><div><h3>${esc(b.title)}</h3><small>${esc(i.f)}</small><span class="qty"><button type="button" data-k="${k}" data-n="-1" aria-label="One fewer ${esc(b.title)}">−</button><b>${i.q}</b><button type="button" data-k="${k}" data-n="1" aria-label="One more ${esc(b.title)}">+</button></span></div><span class="price">${money(i.q*b.prices[i.f])}</span></div>`;}).join('')
    :`<div class="empty"><h3>Nothing in here yet</h3><p>Add a book and it will wait for you.</p><a class="btn" href="#books" data-close>Browse the books</a></div>`;
  if(!n)$('#cFoot').innerHTML='';else{if(!$('#oName'))$('#cFoot').innerHTML=`<label for="oName">Your name</label><input id="oName" autocomplete="name"><label for="oArea">Emirate or country for delivery</label><input id="oArea"><div class="tot"><span>Subtotal</span><span id="oTot"></span></div><p class="note">Checkout opens WhatsApp with your order filled in. We confirm the price and delivery before you pay.</p><button class="btn" id="checkout" type="button">Check out on WhatsApp</button>`;$('#oTot').textContent=money(tot);}
}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400);}
function add(id,f,q=1,from){const b=book(id);f=f&&b.prices[f]?f:first(b);const it=cart.find(i=>i.id===id&&i.f===f);it?it.q=Math.min(99,it.q+q):cart.push({id,f,q});renderCart();
  const btn=$('#cartBtn'),land=()=>{btn.classList.remove('pop');void btn.offsetWidth;btn.classList.add('pop');toast(`${b.title} is in your cart`);};if(!from||calm)return land();
  const a=from.getBoundingClientRect(),z=btn.getBoundingClientRect(),im=new Image();im.src=b.img;im.className='fly';im.alt='';const w=Math.min(a.width,150);im.style.width=w+'px';document.body.append(im);
  const x0=a.left+a.width/2-w/2,y0=clamp(a.top,0,innerHeight-100),x1=z.left+z.width/2-w/2,y1=z.top+22-w*.75;
  im.animate([{transform:`translate(${x0}px,${y0}px)`},{transform:`translate(${(x0+x1)/2}px,${Math.min(y0,y1)+40}px) rotate(-12deg) scale(.7)`,offset:.55},{transform:`translate(${x1}px,${y1}px) rotate(14deg) scale(.12)`}],{duration:750,easing:'cubic-bezier(.5,0,.4,1)'}).onfinish=()=>{im.remove();land();};}
$('#cartBtn').onclick=()=>$('#cart').showModal();
$('#cBody').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=+b.dataset.k,n=b.dataset.n;cart[k].q=Math.min(99,cart[k].q+ +n);if(cart[k].q<1)cart.splice(k,1);renderCart();($(`[data-k="${k}"][data-n="${n}"]`)||$('#cart .x')).focus();};
$('#cFoot').onclick=e=>{if(e.target.id!=='checkout')return;const L=cart.map(i=>`• ${i.q} x ${book(i.id).title} (${i.f}), ${money(i.q*book(i.id).prices[i.f])}`);wa(`Assalamu alaikum! I'd like to order:\n${L.join('\n')}\nSubtotal: ${$('#oTot').textContent}\nName: ${$('#oName').value||'-'}\nDelivery to: ${$('#oArea').value||'-'}`);};
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close();}));
renderCart();

/* ---------- one book, up close ---------- */
function quick(id){const b=book(id);let q=1;
  $('#qin').innerHTML=`<div class="qshot" style="--c:${css(tone(b,.84))}"><img src="${b.img}" alt="Cover of ${esc(b.title)}"></div><div class="qtxt"><p class="meta">${esc(groupNames(b)||'No age group yet')}</p><h2 id="qT">${esc(b.title)}</h2><p>${esc(b.d)}</p>${b.slot?'<button class="btn" type="button" data-close>Back to the books</button>':`<fieldset class="chips"><legend>Format</legend>${Object.keys(b.prices).map((f,i)=>`<label><input type="radio" name="fmt" value="${esc(f)}" ${i?'':'checked'}><span>${esc(f)}</span></label>`).join('')}</fieldset><div class="row"><span class="price" id="qP"></span><span class="qty"><button type="button" id="qm" aria-label="One fewer">−</button><b id="qn">1</b><button type="button" id="qp" aria-label="One more">+</button></span></div><button class="btn" type="button" id="qa">Add to cart</button>`}</div>`;
  if(!b.slot){const f=()=>$('[name=fmt]:checked').value,up=()=>{$('#qn').textContent=q;$('#qP').textContent=money(q*b.prices[f()]);};up();$$('[name=fmt]').forEach(r=>r.onchange=up);$('#qm').onclick=()=>{q=Math.max(1,q-1);up();};$('#qp').onclick=()=>{q=Math.min(99,q+1);up();};
    $('#qa').onclick=()=>{const r=$('.qshot img').getBoundingClientRect(),v=f();$('#quick').close();add(id,v,q,{getBoundingClientRect:()=>r});};}
  if(!$('#quick').open)$('#quick').showModal();}
document.addEventListener('click',e=>{const a=e.target.closest('[data-add]'),q=e.target.closest('[data-q]'),g=e.target.closest('[data-go]');
  if(a)add(a.dataset.add,null,1,a.closest('.bk')?.querySelector('img'));else if(q)quick(q.dataset.q);else if(g){filter(g.dataset.go);$('#books').scrollIntoView();}});

/* ---------- hero wheel ---------- */
{ const wheel=$('#wheel'),hero=$('#hero'),M=PICKS.length*Math.max(1,Math.ceil(9/PICKS.length)),STEP=17.5;
  const el=Array.from({length:M},(_,i)=>{const b=PICKS[i%PICKS.length],e=document.createElement('button');e.type='button';e.className='wb';e.tabIndex=i<PICKS.length?0:-1;e.setAttribute('aria-label',b.title);e.innerHTML=`<img src="${b.img}" alt="" draggable="false">`;wheel.append(e);
    e.onclick=()=>{if(moved)return;const d=off(i);Math.abs(d)<.5?quick(b.id):(target+=d,idle=performance.now());};e.onfocus=()=>{if(e.matches(':focus-visible')){target=pos+off(i);target=Math.round(target);idle=performance.now()+6000;if(calm){pos=target;draw();}}};return e;});
  const off=i=>{let d=mod(i-pos,M);return d>M/2?d-M:d;};
  let pos=calm?0:-2.2,target=0,vel=0,W,H,w,R,top,drag=null,moved=false,idle=performance.now();
  const size=()=>{W=hero.clientWidth;H=hero.clientHeight;R=Math.max(W<700?620:1000,W*.92);const c=$('.hero-copy').getBoundingClientRect(),h=hero.getBoundingClientRect(),free=H-(c.bottom-h.top);w=W<H?clamp(Math.min(W*.56,free*.6),130,350):clamp(Math.min(W*.175,H*.32),142,268);top=Math.max(c.bottom-h.top+clamp(H*.045,22,50),H-w*(W<H?1.75:1.62));wheel.style.setProperty('--w',w+'px');draw();};
  function draw(){ el.forEach((e,i)=>{const d=off(i),a=d*(W<H?21:STEP*.82)*Math.PI/180;if(Math.abs(d)>4.6){e.style.visibility='hidden';return;}e.style.visibility='';
      e.style.zIndex=20-Math.round(Math.abs(d)*2);const k=1-Math.min(Math.abs(d),1)*.1;e.style.transform=`translate(${W/2-w/2+Math.sin(a)*R}px,${top+(1-Math.cos(a))*R}px) rotate(${a*180/Math.PI}deg) scale(${k})`;});
    const i=Math.floor(pos),f=clamp((pos-i-.25)/.5,0,1),A=tone(PICKS[mod(i,PICKS.length)],.82,1.1),B=tone(PICKS[mod(i+1,PICKS.length)],.82,1.1);hero.style.background=css(A.map((v,k)=>v+(B[k]-v)*f*f*(3-2*f))); }
  wheel.onpointerdown=e=>{if(e.button)return;drag={x:e.clientX,p:pos,l:e.clientX,t:performance.now(),v:0};moved=false;};
  addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>6){moved=true;wheel.classList.add('drag');}const n=performance.now();drag.v=drag.v*.6+(e.clientX-drag.l)/Math.max(8,n-drag.t)*.4;drag.l=e.clientX;drag.t=n;if(moved){pos=target=drag.p-dx/(w*1.15);if(calm)draw();}});
  const up=()=>{if(!drag)return;if(moved)target=Math.round(pos-drag.v*1.6);drag=null;idle=performance.now();wheel.classList.remove('drag');if(calm){pos=target;draw();}setTimeout(()=>moved=false,0);};addEventListener('pointerup',up);addEventListener('pointercancel',up);
  size();addEventListener('resize',size);document.fonts?.ready.then(size);IMAGES.then(draw);
  if(!calm)whileVisible(hero,(t,dt)=>{if(!drag){if(performance.now()-idle>3400&&!wheel.contains(document.activeElement)){target=Math.round(target)+1;idle=performance.now();}vel+=((target-pos)*26-vel*8.4)*dt;pos+=vel*dt;}else vel=0;if(Math.abs(vel)>.0005||drag)draw();});
}

/* ---------- the age dial ---------- */
{ const dial=$('#dial'),num=$('#num'),fan=$('#fan');let key='',old=9;
  $('#ticks').innerHTML=Array.from({length:16},(_,i)=>`<span>${i+3}${i===15?'+':''}</span>`).join('');
  function set(){const a=+dial.value,G=GROUPS.filter(g=>a>=g.from&&a<=g.to),hue=(()=>{const k=[[3,92],[6,60],[9,15],[13,-42],[16,-68],[18,-195]];for(let i=1;i<k.length;i++)if(a<=k[i][0]){const[x,y]=k[i-1],[u,v]=k[i];return y+(v-y)*(a-x)/(u-x);}})();
    $('#age').style.setProperty('--h',hue);dial.setAttribute('aria-valuetext',a>17?'18 or older':a+' years old');
    num.textContent=a>17?'18+':a;num.style.fontSize=a>17?'.68em':a>9?'.9em':'';if(!calm&&a!==old)num.animate([{transform:`translateY(${a>old?34:-34}%) rotate(${a>old?5:-5}deg)`,opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.3,1.5,.5,1)'});old=a;
    $$('#ticks span').forEach((s,i)=>s.classList.toggle('on',i+3===a));
    const k=G.map(g=>g.id).join();if(k===key)return;key=k;
    const L=BOOKS.filter(b=>b.g.some(g=>k.split(',').includes(g))).sort((x,y)=>!!x.slot-!!y.slot).slice(0,5),n=L.length;
    fan.innerHTML=L.map((b,i)=>{const o=n>1?i/(n-1)*2-1:0;return`<button type="button" class="fb" data-q="${b.id}" aria-label="${esc(b.title)}" style="--i:${i};--x:${o*(innerWidth<620?98:118)}%;--y:${Math.abs(o)**2*34}px;--r:${o*13}deg"><img src="${b.img}" alt=""></button>`;}).join('');
    $('#ageSay').textContent=G.map(g=>g.say).join(', or ').replace(/, or (.)/,(m,c)=>', or '+c.toLowerCase());
    $('#ageGo').innerHTML=G.map(g=>`<button class="btn" type="button" data-go="${g.id}">See ${g.name.replace('Ages','ages').replace('Teens','teens').replace('Adults','adults')}: ${g.size} books</button>`).join('');}
  dial.oninput=set;dial.value=9;set(); }

/* ---------- series row ---------- */
$('#srow').innerHTML=BOOKS.filter(b=>b.series===KM).map((b,i)=>`<button type="button" data-q="${b.id}" aria-label="${esc(b.title)}" style="--r:${[-4,2,-2,3,-3][i]}deg"><img src="${b.img}" alt="" loading="lazy"></button>`).join('');

/* ---------- catalogue ---------- */
let show=12,cur='all';
const TABS=[{id:'all',name:'All'},{id:'pick',name:'Top picks'},...GROUPS];
const inTab=(b,t)=>t==='all'||(t==='pick'?b.pick:b.g.includes(t)), norm=s=>s.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N} ]/gu,'');
$('#tabs').innerHTML=TABS.map(t=>`<button type="button" class="tab" data-t="${t.id}" ${t.hue?`style="--c:oklch(.82 .145 ${t.hue});--tc:var(--ink)"`:''}>${t.name}<i>${BOOKS.filter(b=>inTab(b,t.id)).length}</i></button>`).join('');
function renderGrid(from=0){const words=norm($('#q').value).split(' ').filter(Boolean),L=BOOKS.filter(b=>inTab(b,cur)&&(!words.length||(!b.slot&&words.every(w=>norm([b.title,b.d,b.series||''].join(' ')).includes(w)))));
  const html=L.slice(from,show).map((b,i)=>`<article class="bk ${b.slot?'slot':''}" style="--i:${i%12}"><button class="cv" type="button" data-q="${b.id}" aria-label="Look at ${esc(b.title)}"><img src="${b.img}" alt="${b.slot?'':'Cover of '+esc(b.title)}" loading="lazy"></button><h3>${esc(b.title)}</h3><small>${esc(groupNames(b)||'No age group yet')}</small><div class="buy">${b.slot?'':`<span>${money(base(b))}</span><button class="addb" type="button" data-add="${b.id}" aria-label="Add ${esc(b.title)} to cart">Add to cart</button>`}</div></article>`).join('');
  if(from)$('#grid').insertAdjacentHTML('beforeend',html);else $('#grid').innerHTML=html||`<div class="none"><h3>No books match that</h3><p>Try one word from the title, or look through every age.</p><button class="btn" type="button" id="clear">Show all books</button></div>`;
  $('#count').textContent=L.length>show?`Showing ${show} of ${L.length} books`:`${L.length} ${L.length===1?'book':'books'}`;$('#more').hidden=L.length<=show;}
function filter(t){cur=t;show=12;$$('.tab').forEach(x=>{const on=x.dataset.t===t;x.setAttribute('aria-pressed',on);if(on){const s=$('#tabs');s.scrollTo({left:x.offsetLeft-s.offsetLeft-20,behavior:calm?'auto':'smooth'});}});renderGrid();}
$('#tabs').onclick=e=>{const t=e.target.closest('.tab');if(t)filter(t.dataset.t);};
$('#q').oninput=()=>{show=12;if(cur!=='all'&&$('#q').value)filter('all');else renderGrid();};
$('#more').onclick=()=>{const f=show;show+=12;renderGrid(f);$$('.bk .cv')[f]?.focus({preventScroll:true});};
$('#grid').onclick=e=>{if(e.target.id==='clear'){$('#q').value='';filter('all');}};
filter('all');

/* ---------- nav, quote ---------- */
$('#burger').onclick=e=>{const o=$('#menu').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o);};
$('#menu').onclick=()=>{$('#menu').classList.remove('open');$('#burger').setAttribute('aria-expanded',false);};
{ const links=$$('#menu a'),secs=links.map(a=>$(a.getAttribute('href'))),q=$('#quote');let words=null;
  if(!calm){const W=q.textContent.split(' ');q.innerHTML=W.map((w,i)=>`<span ${/^(Iqra:|Read\.)$/.test(w)?`style="--l:oklch(.86 .15 92)"`:''}>${esc(w)}</span>`).join(' ');words=[...q.children];}else q.style.color='#fff';
  let tick=false;const upd=()=>{tick=false;$('#nav').classList.toggle('solid',scrollY>$('#hero').offsetHeight-80);let on=-1;secs.forEach((s,i)=>{const r=s.getBoundingClientRect();if(r.top<innerHeight*.4&&r.bottom>innerHeight*.3)on=i;});links.forEach((a,i)=>a.classList.toggle('on',i===on));
    if(words){const r=q.getBoundingClientRect(),k=(innerHeight*.86-r.top)/(innerHeight*.4+r.height*.5);words.forEach((w,i)=>w.classList.toggle('lit',i/words.length<k));}};
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd);}},{passive:true});addEventListener('resize',upd);upd(); }

/* ---------- contact ---------- */
{ let stars=0;$('#fBook').innerHTML=BOOKS.filter(b=>!b.slot).map(b=>`<option>${esc(b.title)}</option>`).join('');
  $('#rate').innerHTML=[1,2,3,4,5].map(n=>`<label><input type="radio" name="stars" value="${n}" aria-label="${n} ${n>1?'stars':'star'}"><svg viewBox="0 0 24 24"><path d="m12 1.5 3.2 6.8 7.3 1-5.3 5.2 1.3 7.4L12 18.3l-6.5 3.6 1.3-7.4L1.5 9.3l7.3-1z"/></svg></label>`).join('');
  const topic=()=>$('[name=topic]:checked').value,isF=()=>topic().startsWith('Feedback');
  $('#form').addEventListener('input',e=>{$('#fb').hidden=!isF();if(e.target.name==='stars'){stars=+e.target.value;$$('#rate label').forEach((l,i)=>l.classList.toggle('lit',i<stars));}if(e.target.id==='fMsg'){$('#fErr').textContent='';$('#fMsg').removeAttribute('aria-invalid');}});
  const text=()=>{const m=$('#fMsg').value.trim();if(!m){$('#fErr').textContent='Write a few words first, then send your message.';$('#fMsg').setAttribute('aria-invalid',true);$('#fMsg').focus();return null;}return[topic()+(isF()?`: ${$('#fBook').value}${stars?`, ${stars} out of 5`:''}`:''),'',m,'',$('#fName').value.trim()].join('\n').trim();};
  $('#form').onsubmit=e=>{e.preventDefault();const t=text();if(t)wa(t);};$('#byMail').onclick=()=>{const t=text();if(t)location.href=`mailto:${SHOP.email}?subject=${encodeURIComponent(topic())}&body=${encodeURIComponent(t)}`;}; }
