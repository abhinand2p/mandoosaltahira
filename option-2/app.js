/* ---------- EDIT ME: shop settings ---------- */
const SHOP={whatsapp:'971509131013',email:'tahira@mandoosaltahira.com',currency:'AED',
  prices:{Paperback:45,Hardcover:65}}; // PLACEHOLDER prices: replace with the real ones
const BOOKS=[
 {id:1,img:'../assets/book1.jpg',c:'#8a0c26',c1:'#d81f3f',c2:'#ff6a5c',title:"The Auntie Who Wouldn't Budge",d:"Screen-loving Hessa is sent to her aunt's house for the holidays and swaps her tablet for sand, a bossy goat and real adventure.",ar:'تذهب حصة المتعلّقة بجهازها إلى بيت خالتها في العطلة، فتستبدل الشاشة بالرمل وعنزة عنيدة ومغامرة حقيقية.',facts:'Ages 8 to 11. 17 chapters. Glossary, reader questions and activities.'},
 {id:2,img:'../assets/book2.jpg',c:'#b84a06',c1:'#ee7b12',c2:'#ffc04d',title:'The Runaway Falcon',d:"Khalti Moza's prized falcon vanishes just before the big desert race. Can Hessa find him in time?",ar:'يختفي صقر خالتي موزة الغالي قبل سباق الصحراء الكبير. هل تجده حصة في الوقت المناسب؟',facts:'Ages 8 to 11.'},
 {id:3,img:'../assets/book3.jpg',c:'#044e58',c1:'#0a8d92',c2:'#4bd3c2',title:'The Honey of Hatta',d:"A letter from an old beekeeper sends them into the Hatta mountains to save the bees, the honey and the village's ancient water channel.",ar:'رسالة من نحّال عجوز تأخذهما إلى جبال حتا لإنقاذ النحل والعسل وفلج القرية القديم.',facts:'Ages 8 to 11.'},
 {id:4,img:'../assets/book4.jpg',c:'#0a2a94',c1:'#1a5cf0',c2:'#58a9ff',title:'The Robot Camel Jockeys',d:'The robot jockeys keep running out of battery in the desert. Khalti Moza and Hessa have one day to fix them before the biggest race of the year.',ar:'الركّابة الآليون يفرغ شحنهم في الصحراء، وأمام خالتي موزة وحصة يوم واحد لإصلاحهم قبل أكبر سباق في السنة.',facts:'Ages 8 to 11.'},
 {id:5,img:'../assets/book5.jpg',c:'#1d5a22',c1:'#3f9a2c',c2:'#b5dc4a',title:'The Baby Under the Lemon Tree',d:'A baby is found under the old lemon tree, and Khalti Moza brings the whole neighbourhood together to care for her.',ar:'يُعثر على طفلة صغيرة تحت شجرة الليمون القديمة، فتجمع خالتي موزة الحيّ كله لرعايتها.',facts:'Ages 8 to 11.'},
 {id:6,img:COVERS[5],c:'#1a0d58',c1:'#4322c4',c2:'#9a6bff',soon:true,title:'The Midnight Dhow',d:'A mysterious dhow sails into Freej Al Bahar after dark, and Bu Lahya has already eaten the only clue.',ar:'سفينة غامضة ترسو في الفريج بعد منتصف الليل، وبو لحية أكل الدليل الوحيد. قريبًا.',facts:'Ages 8 to 11.'}];
const GROUND='#ebebeb';
/* -------------------------------------------- */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),esc=s=>String(s).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';'),money=n=>SHOP.currency+' '+n,base=SHOP.prices.Paperback;
const wa=t=>window.open('https://wa.me/'+SHOP.whatsapp+'?text='+encodeURIComponent(t),'_blank','noopener');
const accent=b=>document.documentElement.style.setProperty('--a',b.c1);
const colours=b=>`--c:${b.c};--c1:${b.c1};--c2:${b.c2}`;
function whileVisible(el,fn){let on=false,id=0,last=0;const f=t=>{const dt=Math.min((t-last)/1000||.016,.04);last=t;fn(t/1000,dt);id=on?requestAnimationFrame(f):0;};new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;if(on&&!id){last=performance.now();id=requestAnimationFrame(f);}}).observe(el);}

/* ---------- cart ---------- */
let cart=[];try{cart=(JSON.parse(localStorage.getItem('mandoos-cart'))||[]).filter(i=>BOOKS.some(b=>b.id===i.id&&!b.soon)&&SHOP.prices[i.f]&&i.q>0&&i.q<100);}catch{}
function renderCart(){try{localStorage.setItem('mandoos-cart',JSON.stringify(cart));}catch{}
  const n=cart.reduce((s,i)=>s+i.q,0),tot=cart.reduce((s,i)=>s+i.q*SHOP.prices[i.f],0);$('#cartCount').textContent=n;$('#cartBtn').setAttribute('aria-label',`Open cart, ${n} ${n===1?'book':'books'}`);
  $('#cBody').innerHTML=n?cart.map((i,k)=>{const b=BOOKS.find(b=>b.id===i.id);return `<div class="item"><img src="${b.img}" alt=""><div><h3>${esc(b.title)}</h3><span class="mu">${i.f}</span><br><span class="qty"><button type="button" data-k="${k}" data-n="-1" aria-label="One fewer ${esc(b.title)}">−</button><b>${i.q}</b><button type="button" data-k="${k}" data-n="1" aria-label="One more ${esc(b.title)}">+</button></span></div><span>${money(i.q*SHOP.prices[i.f])}</span></div>`;}).join(''):'<div class="empty"><h3>Nothing here yet</h3><p class="mu">Books you add will wait for you here.</p><button class="btn" type="button" data-close>Browse the books</button></div>';
  if(!n)$('#cFoot').innerHTML='';else{if(!$('#oName'))$('#cFoot').innerHTML='<label for="oName">Your name</label><input id="oName" autocomplete="name"><label for="oArea">Emirate or country for delivery</label><input id="oArea"><div class="tot"><span>Subtotal</span><span id="oTot"></span></div><p class="note">Checkout opens WhatsApp with your order filled in. Tahira confirms the final price and delivery before you pay.</p><button class="btn" id="checkout" type="button">Check out on WhatsApp</button>';$('#oTot').textContent=money(tot);}}
function add(id,f='Paperback',q=1){const it=cart.find(i=>i.id===id&&i.f===f);it?it.q=Math.min(99,it.q+q):cart.push({id,f,q});renderCart();const c=$('#cartBtn');c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop');toast(BOOKS.find(b=>b.id===id).title+' is in your cart');}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400);}
const notify=()=>wa('Assalamu alaikum! Please let me know when Khalti Moza Book 6, The Midnight Dhow, is out.');
$('#cartBtn').onclick=()=>$('#cart').showModal();
$('#cBody').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=+b.dataset.k,n=b.dataset.n;cart[k].q=Math.min(99,cart[k].q+ +n);if(cart[k].q<1)cart.splice(k,1);renderCart();($(`[data-k="${k}"][data-n="${n}"]`)||$('#cart .x')).focus();};
$('#cFoot').onclick=e=>{if(e.target.id!=='checkout')return;const L=cart.map(i=>`• ${i.q} x ${BOOKS.find(b=>b.id===i.id).title} (${i.f}), ${money(i.q*SHOP.prices[i.f])}`);wa(`Assalamu alaikum! I'd like to order:\n${L.join('\n')}\nSubtotal: ${$('#oTot').textContent}\nName: ${$('#oName').value||'-'}\nDelivery to: ${$('#oArea').value||'-'}`);};
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close();}));

/* ---------- quick view + products ---------- */
function quick(id){const b=BOOKS.find(b=>b.id===id);let q=1;accent(b);
  $('#qin').innerHTML=`<div class="qi" style="${colours(b)}"><img src="${b.img}" alt="Cover of ${esc(b.title)}"></div><div class="qt"><p class="mu">Book ${b.id}, by Tahira Wazir</p><h2 id="qT">${esc(b.title)}</h2><p>${esc(b.d)}</p><p lang="ar" dir="rtl">${b.ar}</p><p class="mu">${b.facts} ${b.soon?'Coming soon.':'Out January 2027.'}</p>${b.soon?'<div><button class="btn" type="button" data-notify>Tell me when it\'s out</button></div>':`<fieldset class="fmt"><legend class="sr">Format</legend>${Object.keys(SHOP.prices).map((f,i)=>`<label><input type="radio" name="fmt" value="${f}" ${i?'':'checked'}><span>${f}</span></label>`).join('')}</fieldset><div class="qrow"><span class="pr" id="qP"></span><span class="qty"><button type="button" id="qm" aria-label="One fewer">−</button><b id="qn">1</b><button type="button" id="qp" aria-label="One more">+</button></span><button class="btn" type="button" id="qa">Add to cart</button></div>`}</div>`;
  if(!b.soon){const f=()=>$('[name=fmt]:checked').value,up=()=>{$('#qn').textContent=q;$('#qP').textContent=money(q*SHOP.prices[f()]);};up();$$('[name=fmt]').forEach(r=>r.onchange=up);$('#qm').onclick=()=>{q=Math.max(1,q-1);up();};$('#qp').onclick=()=>{q=Math.min(99,q+1);up();};$('#qa').onclick=()=>{$('#quick').close();add(id,f(),q);};}
  if(!$('#quick').open)$('#quick').showModal();}
let lang='en';const desc=b=>lang==='ar'?`<p class="d" lang="ar" dir="rtl">${b.ar}</p>`:`<p class="d">${esc(b.d)}</p>`;
$('#grid').innerHTML=BOOKS.map(b=>`<article class="prod" style="${colours(b)}"><button class="tile" type="button" data-q="${b.id}" aria-label="View ${esc(b.title)}"><span class="bk"><span class="pg" aria-hidden="true">${esc(b.d)}</span><span class="cv"><i></i><img src="${b.img}" alt="" loading="lazy"></span></span></button><div class="meta"><h3>${esc(b.title)}</h3><span class="pr">${b.soon?'':money(base)}</span><span class="st">Book ${b.id}, ${b.soon?'coming soon':'out January 2027'}</span><div class="dd" style="grid-column:1/-1">${desc(b)}</div><div class="buy">${b.soon?'<button class="btn" type="button" data-notify>Tell me when it\'s out</button>':`<button class="btn" type="button" data-add="${b.id}">Add to cart</button><button class="lk" type="button" data-q="${b.id}">Details</button>`}</div></div></article>`).join('');
$$('.prod').forEach((p,i)=>p.addEventListener('pointerenter',()=>accent(BOOKS[i])));
$$('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;$$('[data-lang]').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('.dd').forEach((e,i)=>{e.innerHTML=desc(BOOKS[i]);if(!calm)e.animate([{opacity:0},{opacity:1}],{duration:600,delay:i*50,fill:'backwards'});});});
document.addEventListener('click',e=>{const a=e.target.closest('[data-add]'),q=e.target.closest('[data-q]');if(a)add(+a.dataset.add);else if(q)quick(+q.dataset.q);else if(e.target.closest('[data-notify]'))notify();});
renderCart();
/* on touch, the book nearest the middle of the screen opens by itself */
if(matchMedia('(hover: none)').matches&&!calm){const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('open',e.isIntersecting)),{rootMargin:'-38% 0px -38% 0px'});$$('.tile').forEach(t=>io.observe(t));}

/* ---------- hero shelf: six volumes, spine out; the chosen one turns to face you ---------- */
{const shelf=$('#shelf');let W=300,D=50,H=450,act=-1,mx=0,lx=0,settled=false;
 const V=BOOKS.map((b,i)=>{const e=document.createElement('button');e.type='button';e.className='vol';e.style.setProperty('--c',b.c);e.setAttribute('aria-label',`Book ${b.id}, ${b.title}`);e.innerHTML=`<span class="f"><img src="${b.img}" alt=""></span><span class="s"><span>${esc(b.title)}</span><b>${b.id}</b></span>`;shelf.append(e);
   const v={e,b,a:0,va:0,y:calm?0:1,t:i*.07};e.onpointerenter=p=>{if(p.pointerType==='mouse'&&settled)pick(i);};e.onfocus=()=>{if(settled&&e.matches(':focus-visible'))pick(i);};e.onclick=()=>act===i?quick(b.id):pick(i);return v;});
 function size(){const w=shelf.clientWidth,h=shelf.clientHeight;H=Math.min(h*.985,620);const dk=w<560?.085:.115;D=clamp(H*dk,20,64);W=H/1.5;const full=W+5*D;if(full>w*.98){const k=w*.98/full;H*=k;W*=k;D*=k;}
   V.forEach(v=>{v.e.style.width=W+'px';v.e.style.height=H+'px';v.e.style.marginLeft=-W/2+'px';const s=v.e.children[1],f=v.e.children[0];s.style.width=D+'px';s.style.left='0';s.style.transform=`translateX(${-D/2}px) rotateY(-90deg)`;f.style.transform=`translateZ(${D/2}px)`;});place(true);}
 function pick(i){if(i===act)return;act=i;const b=BOOKS[i];accent(b);$('#nNo').textContent='Book '+b.id;$('#nT').textContent=b.title;$('#nP').textContent=b.soon?'Coming soon':money(base)+', out January 2027';$('#nB').textContent=b.soon?'Notify me':'Add to cart';V.forEach((v,k)=>v.e.setAttribute('aria-pressed',k===i));if(calm){V.forEach((v,k)=>v.a=k===i?1:0);place(true);}else if(settled)$$('.now p,.now h2').forEach((e,k)=>e.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:600,delay:k*40,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}));}
 function place(){const th=V.map(v=>(1-v.a)*90+v.a*(13+lx*16)),r=Math.PI/180,w=th.map(t=>W*Math.abs(Math.cos(t*r))+D*Math.abs(Math.sin(t*r))+1.5);let x=-w.reduce((a,b)=>a+b)/2;
   V.forEach((v,i)=>{const t=th[i]*r,c=x+w[i]/2;x+=w[i];const z=-(W/2*Math.sin(t)+D/2*Math.cos(t));v.e.style.transform=`translate3d(${c}px,${v.y*H*1.25}px,${z}px) rotateY(${th[i]}deg)`;v.e.children[0].style.setProperty('--d',(1-v.a)*.5);v.e.children[0].style.setProperty('--gx',110-(th[i]-13)*1.4-lx*90+'%');v.e.children[1].style.setProperty('--d',v.a*.45);});}
 $('#nB').onclick=()=>{const b=BOOKS[act];b.soon?notify():add(b.id);};
 $('#hero').addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mx=e.clientX/innerWidth-.5;});
 size();new ResizeObserver(size).observe(shelf);
 if(calm){settled=true;pick(0);}else{pick(5);let k=5;setTimeout(()=>{const n=setInterval(()=>{pick(--k);if(!k){clearInterval(n);setTimeout(()=>settled=true,400);}},150);},1000);
  let t0=0;whileVisible(shelf,(t,dt)=>{t0+=dt;lx+=(mx-lx)*.05;V.forEach((v,i)=>{const want=i===act&&t0>.75?1:0;v.va+=((want-v.a)*70-v.va*15.5)*dt;v.a+=v.va*dt;const p=clamp((t0-v.t)/1.1,0,1);v.y=Math.pow(1-p,4);});place();});}
}

/* ---------- characters ---------- */
{const C=[['moza','Khalti Moza','The auntie with a story (and a snack) for every lesson.','50% 20%'],['hessa','Hessa',"Her best friend is her notebook… and asking “why?” one more time.",'50% 20%'],['lahya','Bu Lahya','The goat with opinions about everything, especially snacks.','47% 0'],['sparkle','Mr. Sparkle','The neighbour with the gold tracksuit and bigger dreams than sense.','45% 0']];let cur=0;
 $('#names').innerHTML=C.map((c,i)=>`<button class="who" type="button" aria-expanded="${!i}"><b>${c[1]}</b><span><em>${c[2]}</em></span></button>`).join('');$('#frame').innerHTML=C.map((c,i)=>`<img src="../assets/${c[0]}.jpg" alt="" style="object-position:${c[3]}" class="${i?'':'on'}">`).join('');
 const I=$$('#frame img'),B=$$('.who'),go=i=>{if(i===cur)return;I.forEach(m=>m.classList.remove('was','on'));I[cur].classList.add('was');void I[i].offsetWidth;I[i].classList.add('on');B.forEach((b,k)=>b.setAttribute('aria-expanded',k===i));cur=i;};B.forEach((b,i)=>{b.onclick=()=>go(i);b.onpointerenter=e=>{if(e.pointerType==='mouse')go(i);};});}

/* ---------- book six: cover made of slats ---------- */
const slats=[];{const bl=$('#blind');for(let i=0;i<9;i++){const s=document.createElement('i');s.style.backgroundImage=`url("${COVERS[5]}")`;s.style.backgroundPosition=i/8*100+'% 0';bl.append(s);slats.push(s);}}
let px=null;$('#blind').addEventListener('pointermove',e=>{const r=$('#blind').getBoundingClientRect();px=(e.clientX-r.left)/r.width*9-.5;upd();});$('#blind').addEventListener('pointerleave',()=>{px=null;upd();});
slats.forEach(s=>s.style.transition='transform .7s cubic-bezier(.16,1,.3,1)');

/* ---------- scroll-linked moments ---------- */
const q=$('#quote');let words=[];if(!calm){q.innerHTML=q.textContent.split(' ').map(w=>`<span>${esc(w)}</span>`).join(' ');words=[...q.children];}
const links=$$('#menu a'),secs=links.map(a=>$(a.getAttribute('href')));
function upd(){const vh=innerHeight;let on=-1;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<vh*.45)on=i;});links.forEach((a,i)=>a.classList.toggle('on',i===on));if(calm)return;
  const a=$('#author').getBoundingClientRect();$('#panel').style.setProperty('--k',clamp(a.top/(vh*.75),0,1));const iq=$('#iqra').getBoundingClientRect();$('#iqra').style.setProperty('--q',clamp((vh*.85-iq.top)/(vh*.75),0,1));
  const r=q.getBoundingClientRect(),k=(vh*.85-r.top)/(vh*.4+r.height*.5);words.forEach((w,i)=>w.classList.toggle('lit',i/words.length<k));
  const s=$('#blind').getBoundingClientRect(),p=clamp((vh*.95-s.top)/(vh*.5),0,1);slats.forEach((e,i)=>{const o=clamp(p*2.1-i/8*1.1,0,1),near=px===null?0:Math.max(0,1-Math.abs(px-i)/2.2);e.style.setProperty('--t',(1-o)*88+near*42+'deg');});}
let tk=false;addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(()=>{tk=false;upd();});}},{passive:true});addEventListener('resize',upd);upd();
if(!calm){$$('[data-rv]').forEach(e=>{e.classList.add('arm');const g=document.createElement('i');g.style.cssText='position:absolute;pointer-events:none';e.parentNode.insertBefore(g,e);new IntersectionObserver((x,o)=>{if(x[0].isIntersecting||x[0].boundingClientRect.top<0){e.classList.remove('arm');o.disconnect();}},{rootMargin:'0px 0px -12% 0px'}).observe(g);});}
$('#burger').onclick=()=>{const o=$('#menu').classList.toggle('open');$('#burger').setAttribute('aria-expanded',o);$('#burger').textContent=o?'Close':'Menu';};$('#menu').onclick=e=>{if(e.target.closest('a')&&$('#menu').classList.contains('open'))$('#burger').click();};

/* ---------- contact ---------- */
{let stars=0;$('#fBook').innerHTML='<option>the series</option>'+BOOKS.filter(b=>!b.soon).map(b=>`<option>${esc(b.title)}</option>`).join('');$('#rate').innerHTML=[1,2,3,4,5].map(n=>`<label><input type="radio" name="stars" value="${n}" aria-label="${n} out of 5"><span aria-hidden="true">${n}</span></label>`).join('');
 const isF=()=>$('#fTopic').value==='Feedback';$('#form').addEventListener('input',e=>{if(e.target.name==='stars'){stars=+e.target.value;$$('#rate label').forEach((l,i)=>l.classList.toggle('lit',i<stars));}$('#fb').hidden=$('#rateBox').hidden=!isF();if(e.target.id==='fMsg')$('#fErr').textContent='';});
 const text=()=>{const m=$('#fMsg').value.trim();if(!m){$('#fErr').textContent='Write a few words first, then send your message.';$('#fMsg').focus();return null;}return[$('#fTopic').value+(isF()?` on ${$('#fBook').value}${stars?`, ${stars} out of 5`:''}`:''),'',m,'',[$('#fName').value.trim(),$('#fCity').value.trim()].filter(Boolean).join(', ')].join('\n').trim();};
 $('#form').onsubmit=e=>{e.preventDefault();const t=text();if(t)wa(t);};$('#byMail').onclick=()=>{const t=text();if(t)location.href=`mailto:${SHOP.email}?subject=${encodeURIComponent($('#fTopic').value)}&body=${encodeURIComponent(t)}`;};}
