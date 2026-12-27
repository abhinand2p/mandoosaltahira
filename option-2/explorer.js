/* Liquid-glass book explorer (WebGL2, no libraries).
   The strip of cards is flat in the middle, pinches at the neck, then swells into a lens at each side.
   Every pixel is sampled across the spectrum, which makes the coloured fringes. */
{
const sec=$('#explore'),pin=$('#pin'),cv=$('#gl'),N=BOOKS.length,CW=800,CH=1000,LN=512;
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255), tint=BOOKS.map(()=>hex(GROUND));
let pos=0,vel=0,active=-1,dirty=true,G=null,U=null,last=0;

const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2D;
uniform sampler2D atlas,lut;uniform vec2 R,card;uniform float cy,dpr,pos,spacing,maxA,vel,lod,n;uniform vec3 bg;out vec4 o;
vec4 prof(float a){float f=clamp(a/maxA,0.,1.)*${LN-1}.;int i=int(f);return mix(texelFetch(lut,ivec2(i,0),0),texelFetch(lut,ivec2(min(i+1,${LN-1}),0),0),fract(f));}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 p=vec2(gl_FragCoord.x/dpr-R.x*.5,R.y-gl_FragCoord.y/dpr-cy);
  float a=abs(p.x),sg=p.x<0.?-1.:1.;vec4 q0=prof(a);float b=q0.z;
  float disp=b*.17+min(abs(vel)*.05,.08);
  int S=disp>.004?22:1;float j=S>1?hash(gl_FragCoord.xy):.5;
  vec3 acc=vec3(0),ws=vec3(0);
  for(int i=0;i<22;i++){ if(i>=S)break;
    float t=(float(i)+j)/float(S);
    float k=1.+disp*(t*t*1.15-.04);
    vec4 q=prof(a*(1.-b*.045*t)-vel*sg*t*5.);
    float v=p.y/(q.y*k*card.y);
    float u=sg*(q.x+b*card.x*.34*v*v*(1.+.5*t));
    float f=u/spacing+pos,id=floor(f+.5),l=(f-id)*spacing/card.x;
    vec2 d=abs(vec2(l,v))*card-card*.5+16.;
    float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-16.;
    float al=1.-smoothstep(-.6,.6,sd*q.y);
    vec3 c=bg;
    if(al>0.){
      float m=mod(id,n);vec2 cell=vec2(mod(m,3.),floor(m/3.));
      vec2 uv=clamp(vec2(l,v)+.5,.004,.996);
      vec3 tx=textureLod(atlas,(cell+uv)/vec2(3.,2.),lod).rgb;
      float e=clamp(abs(v)*2.,0.,1.);
      tx*=mix(1.,.62+.5*sqrt(max(0.,1.-e*e)),b);                       // round the glass
      float arc=v*2.+.05*sin(a*.02);
      tx+=b*(1.-b*.35)*vec3(.5)*(exp(-pow((arc+.76)*26.,2.))+.55*exp(-pow((arc+.66)*40.,2.))+.4*exp(-pow((arc-.8)*32.,2.))); // highlights
      c=mix(bg,tx,al);
    }
    vec3 w=S==1?vec3(1):vec3(exp(-pow((t-.12)*3.4,2.)),exp(-pow((t-.5)*3.8,2.)),exp(-pow((t-.88)*3.4,2.)));
    acc+=c*w;ws+=w;
  }
  vec3 c=acc/ws;
  float g=dot(c,vec3(.33));c=mix(vec3(g),c,1.+b*.35);
  o=vec4(clamp(c,0.,1.),1);
}`;

function setup(){
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x;};
  const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  U={};for(const k of['atlas','lut','R','card','cy','dpr','pos','spacing','maxA','vel','lod','n','bg'])U[k]=gl.getUniformLocation(P,k);
  gl.uniform1i(U.atlas,0);gl.uniform1i(U.lut,1);gl.uniform1f(U.n,N);
}

/* paint the six poster cards into one texture */
async function atlas(){
  try{await Promise.race([Promise.all([document.fonts.load("500 40px \"Hanken Grotesk\"")]),new Promise(r=>setTimeout(r,2500))]);}catch{}
  const im=await Promise.all(COVERS.map(s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s;})));
  const k=Math.min(1,gl.getParameter(gl.MAX_TEXTURE_SIZE)/(CW*3)),c=document.createElement('canvas');c.width=CW*3*k;c.height=CH*2*k;const x=c.getContext('2d');x.scale(k,k);
  BOOKS.forEach((b,i)=>{ x.save();x.translate(i%3*CW,(i/3|0)*CH);x.beginPath();x.rect(0,0,CW,CH);x.clip();
    const g=x.createLinearGradient(0,0,CW*.35,CH);g.addColorStop(0,b.c2);g.addColorStop(.55,b.c1);g.addColorStop(1,b.c);x.fillStyle=g;x.fillRect(0,0,CW,CH);
    let s=x.createRadialGradient(560,330,20,560,330,620);s.addColorStop(0,'rgba(255,255,255,.42)');s.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=s;x.fillRect(0,0,CW,CH);
    s=x.createLinearGradient(0,CH*.62,0,CH);s.addColorStop(0,'rgba(8,2,10,0)');s.addColorStop(1,'rgba(8,2,10,.5)');x.fillStyle=s;x.fillRect(0,0,CW,CH);
    const w=420,h=630,X=190,Y=196;x.save();x.shadowColor='rgba(10,0,14,.55)';x.shadowBlur=70*k;x.shadowOffsetY=36*k;x.shadowOffsetX=14*k;x.fillStyle='#222';x.beginPath();x.roundRect(X,Y,w,h,[3,8,8,3]);x.fill();x.restore();
    if(im[i]){const I=im[i],r=Math.max(w/I.width,h/I.height),sw=w/r,sv=h/r;x.save();x.beginPath();x.roundRect(X,Y,w,h,[3,8,8,3]);x.clip();x.drawImage(I,(I.width-sw)/2,(I.height-sv)/2,sw,sv,X,Y,w,h);const e=x.createLinearGradient(X,0,X+34,0);e.addColorStop(0,'rgba(255,255,255,.28)');e.addColorStop(.35,'rgba(0,0,0,.26)');e.addColorStop(.6,'rgba(255,255,255,.12)');e.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=e;x.fillRect(X,Y,34,h);x.restore();}
    x.fillStyle='#fff';x.textBaseline='alphabetic';x.font='500 35px "Hanken Grotesk", sans-serif';x.fillText('Book '+b.id,54,86);x.fillText(b.title,54,130);
    x.font='500 29px "Hanken Grotesk", sans-serif';const pt=b.soon?'Coming soon':'Ages 8 to 11',pw=x.measureText(pt).width+44;x.fillStyle='rgba(255,255,255,.24)';x.beginPath();x.roundRect(CW-50-pw,48,pw,52,26);x.fill();x.fillStyle='#fff';x.fillText(pt,CW-50-pw+22,84);
    x.font='500 35px "Hanken Grotesk", sans-serif';x.fillText(b.soon?'Release date to be announced':'Out January 2027 · '+money(base),54,CH-56);

    x.restore(); });
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
}

/* geometry: vertical size S(a), horizontal magnification M(a), U(a)=integral of 1/M */
let lutTex;
function layout(){
  const W=pin.clientWidth,H=pin.clientHeight,dpr=Math.min(devicePixelRatio||1,W<700?2:1.6);
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  const top=84, bot=$(".cap").offsetTop-26;
  let ch=Math.max(200,bot-top),cw=ch*.8; if(cw>W*.62){cw=W*.62;ch=cw/.8;}
  const cy=(top+bot)/2,half=cw/2,gap=clamp(W*.055,20,90),neck=.7,edge=W/2,inner=half+gap,room=edge-inner,flat=inner+Math.min(room*.2,cw*.22),swell=(edge-flat)*1.12;
  const big=clamp(H*.36/(ch/2)*1.25,1.35,2.3), ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
  const maxA=edge*1.05,D=new Float32Array(LN*4);
  const fill=mm=>{let u=0;for(let i=0;i<LN;i++){const a=i/(LN-1)*maxA,p=ss(half-4,inner,a),b=ss(flat,flat+swell,a),m=1+(neck-1)*p+(mm-neck)*b;D[i*4]=u;D[i*4+1]=1+(neck-1)*p+(big-neck)*b;D[i*4+2]=b;u+=maxA/(LN-1)/m;}};
  const at=a=>D[Math.round(a/maxA*(LN-1))*4];
  let lo=.7,hi=60;for(let i=0;i<22;i++){const m=(lo+hi)/2;fill(m);(at(edge)-at(inner)>cw*.8)?lo=m:hi=m;}
  G={W,H,dpr,cw,ch,cy,maxA,spacing:half+at(inner)};
  gl.activeTexture(gl.TEXTURE1);lutTex??=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,lutTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,LN,1,0,gl.RGBA,gl.FLOAT,D);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
  gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(U.R,W,H);gl.uniform2f(U.card,cw,ch);gl.uniform1f(U.cy,cy);gl.uniform1f(U.dpr,dpr);gl.uniform1f(U.maxA,maxA);gl.uniform1f(U.spacing,G.spacing);gl.uniform1f(U.lod,Math.max(0,Math.log2(CW/(cw*dpr))));dirty=true;
}

/* page scroll is the single source of truth, eased so each book rests in the middle */
const span=()=>sec.offsetHeight-pin.offsetHeight-170, topY=()=>sec.getBoundingClientRect().top+scrollY;
const raw=()=>clamp((scrollY-topY())/span(),0,1)*(N-1);
const rest=v=>{const i=Math.floor(v),f=v-i,g=clamp((f-.2)/.6,0,1);return i+g*g*(3-2*g);};
const go=i=>scrollTo({top:topY()+clamp(i,0,N-1)/(N-1)*span(),behavior:'instant'});
const at=()=>Math.round(raw()); // book the page is heading for
let drag=null,dragPos=null;
function caption(i){ if(i===active)return;active=i;const b=BOOKS[i];$('#capT').textContent=b.title;$('#capD').textContent=b.d;$('#capBtn').textContent=b.soon?"Tell me when it's out":'Add to cart, '+money(base);$('#prev').style.opacity=i?1:.3;$('#next').style.opacity=i<N-1?1:.3;
  const f=$('#glFallback');if(!f.hidden){f.src=b.img;f.alt=b.title;}
  if(!calm)$('.cap [aria-live]').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'}); }
$('#prev').onclick=()=>go(at()-1);$('#next').onclick=()=>go(at()+1);
$('#capBtn').onclick=()=>{const b=BOOKS[active];if(b.soon)return notify();const r=G?{getBoundingClientRect:()=>({left:G.W/2-75,top:G.cy-G.ch/2,width:150})}:$('#glFallback');add(b.id,'Paperback',1,r);};
pin.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();go(at()+d);}else if(e.key==='Enter'&&e.target===pin)quick(BOOKS[active].id);});
pin.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button'))return;drag={x:e.clientX,p:pos,m:0,t:performance.now()};});
addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.abs(dx));if(drag.m>5){pin.classList.add('drag');dragPos=clamp(drag.p-dx/((G?.spacing||300)*.9),-.35,N-.65);}});
const end=e=>{if(!drag)return;const d=drag,dx=e.clientX-d.x;drag=null;pin.classList.remove('drag');
  if(e.type==='pointercancel'){dragPos=null;return;}
  if(d.m<=5){const x=e.clientX-pin.getBoundingClientRect().left,w=pin.clientWidth;const c=G?.cw||300,y=e.clientY-pin.getBoundingClientRect().top;if(G&&Math.abs(y-G.cy)>G.ch/2)return;if(Math.abs(x-w/2)<c/2)quick(BOOKS[active].id);else go(at()+(x>w/2?1:-1));return;}
  const quickFlick=performance.now()-d.t<350&&Math.abs(dx)>30, t=clamp(quickFlick?Math.round(d.p)-Math.sign(dx):Math.round(dragPos),0,N-1);
  scrollTo({top:topY()+t/(N-1)*span(),behavior:'instant'});dragPos=null; };
addEventListener('pointerup',end);addEventListener('pointercancel',end);
/* sideways trackpad swipes move the books too */
pin.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();scrollBy({top:e.deltaX*1.4,behavior:'instant'});}},{passive:false});

function frame(t,dt){
  const target=dragPos??rest(raw()),old=pos; pos=calm?target:pos+(target-pos)*(1-Math.exp(-dt*7)); if(Math.abs(target-pos)<.0004)pos=target;
  vel+=((pos-old)/dt-vel)*.25; if(Math.abs(vel)<.002)vel=0;
  caption(clamp(Math.round(pos),0,N-1));
  if(!G||(!dirty&&pos===old&&vel===0))return; dirty=false;
  const p=clamp(pos,0,N-1),i=Math.floor(p),f=p-i,c=tint[i].map((v,k)=>v+(tint[Math.min(N-1,i+1)][k]-v)*f);
  gl.uniform3f(U.bg,...c);gl.uniform1f(U.pos,pos);gl.uniform1f(U.vel,calm?0:clamp(vel,-3,3));gl.drawArrays(gl.TRIANGLES,0,3);
}
function fallback(){cv.hidden=true;const f=$('#glFallback');f.hidden=false;G=null;active=-1;caption(clamp(Math.round(pos),0,N-1));}
caption(0);
(async()=>{ try{ if(!gl)throw Error('WebGL2 unavailable'); setup();await atlas();layout();new ResizeObserver(()=>{layout();}).observe(pin); cv.addEventListener('webglcontextlost',fallback); }catch(e){console.warn('Explorer fallback:',e.message);fallback();} })();
whileVisible(pin,frame);
}
