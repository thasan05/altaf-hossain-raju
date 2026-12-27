{
const $=s=>document.querySelector(s), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const narrow=matchMedia('(max-width:800px),(max-aspect-ratio:1/1)');
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),lum=h=>hex(h).reduce((s,c,i)=>s+c*[.299,.587,.114][i],0);
const C={main:'#004f46',on:'#fdf6dc',ink:'#00251f',cream:'#fbf7e6',soft:'#ffdd00',pop:'#ec6a63',tint:'#1fbf9f',lit:'#ffdd00',unlit:'#2d6d61'};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));

/* ---------- content ---------- */
const stops=[
 {at:['Dhaka'],where:'Dhaka',co:'Nestlé',job:'Territory in charge, B2B and corporate',when:'January 2018 to September 2019',
  txt:'I won corporate clients and sites for vending machines, kiosks and experience zones, and trained the distributor teams who served them.'},
 {at:['Meherpur'],where:'Meherpur',co:'Marico',job:'Territory manager',when:'October 2019 to March 2021',
  txt:'My first territory outside the capital. I was named champion territory manager nationally for JFB, with the Regional Head Award on top.'},
 {at:['Khulna','Bagerhat'],where:'Khulna and Bagerhat',co:'Marico',job:'Assistant manager, sales',when:'April 2021 to May 2022',
  txt:'Two coastal districts, new product launches and a growing B2B channel. I finished 2021–22 as national best STM for the highest growth across every KPI.'},
 {at:['Shariatpur','Faridpur'],where:'Shariatpur and Faridpur',co:'Robi Axiata',job:'Area manager, market operation',when:'June 2022 to May 2026',
  txt:'Eastern Cluster first, then Southern from 2024. I hired, trained and led territory officers and sales managers. In August 2024 my area ranked first in its cluster and second in the country.'},
 {at:null,where:'All 64 districts',co:'Deli',job:'National sales development manager',when:'June 2026 to now',
  txt:'From areas to the whole map. I now develop the sales force for Deli across Bangladesh.'}];
$('#stops').innerHTML=stops.map(s=>`<li><h3>${s.co}</h3><p class="job">${s.job}</p><p>${s.when}</p><p>${s.txt}</p></li>`).join('');

const wins=[
 ['2024','Red Star Performer, fourth quarter','Robi'],
 ['2024','Cluster Top Area Manager, third quarter','Robi'],
 ['2024','First in cluster, second nationally, RRR leaderboard','Robi'],
 ['2024','Super Performing Area Manager, nationally','Robi'],
 ['2024','Hero With a Tie, regional award','Robi'],
 ['2023','Regional Redcube Champion','Robi'],
 ['2022','Guiding Principle Champion, nationally','Robi'],
 ['2022','National best STM','Marico'],
 ['2022','National champion in three categories: JFB, PNS, BPD','Marico'],
 ['2021','Go Beyond Award, from the CEO','Marico'],
 ['2020–21','Champion territory manager, JFB, nationally','Marico'],
 ['2020–21','Quarterly WOW Award, three in a row','Marico'],
 ['Twice','Global CEO Award, two in a row','Marico'],
 ['2020','Regional Head Award','Marico']];
$('#wins').innerHTML=wins.map(w=>`<li><span>${w[0]}</span><b>${w[1]}</b><span>${w[2]}</span></li>`).join('');

/* ---------- menu, galleries, award list ---------- */
const root=document.documentElement,menu=$('#menu');root.classList.add('js');
$('#open').onclick=()=>menu.showModal();
menu.onclick=e=>{if(e.target.closest('a,#shut'))menu.close()};
[...menu.querySelectorAll('a')].forEach((a,i)=>a.style.setProperty('--n',i));
narrow.addEventListener('change',()=>menu.open&&menu.close());
$('#all').onclick=()=>{$('#wins').classList.add('full');const first=$('#wins').children[6];first.tabIndex=-1;first.focus({preventScroll:true})};
for(const a of document.querySelectorAll('.arrows')){
 const strip=a.previousElementSibling,[back,on]=a.children;
 const ends=()=>{back.disabled=strip.scrollLeft<8;on.disabled=strip.scrollLeft>strip.scrollWidth-strip.clientWidth-8;a.style.visibility=back.disabled&&on.disabled?'hidden':''};
 a.onclick=e=>{const go=+e.target.dataset.go;if(go)strip.scrollBy({left:go*strip.clientWidth*.8,behavior:calm?'auto':'smooth'})};
 strip.addEventListener('scroll',ends,{passive:true});new ResizeObserver(ends).observe(strip);strip.querySelectorAll('img').forEach(i=>i.addEventListener('load',ends))}

$('#copy').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(b.dataset.mail);b.textContent='Copied'}catch{b.textContent='Select it below to copy'}setTimeout(()=>b.textContent='Copy email address',2200)};

/* ---------- 23,000 dots ---------- */
const D=window.DOTS,N=D.N,stage=$('#stage'),pin=$('.pin'),cv=$('#dots'),hall=$('#hall'),hallImg=$('#hall img'),says=[...document.querySelectorAll('.say')];
const P=bytes(D.portrait.d),HP=bytes(D.hall.p),HC=bytes(D.hall.c);
const gl=cv.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});
let W=0,H=0,dpr=1,scenes=[],prog,loc,bufs=[],pair=-9,mouse=[-999,-999],push=0,want=0,born=performance.now(),hallRect,seen=true;
const rnd=new Float32Array(N);{let s=7;for(let i=0;i<N;i++){s=(s*16807)%2147483647;rnd[i]=s/2147483647}}
const mix3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
let ramp;const tone=t=>{const [a,b,c,d]=ramp;return t<.42?mix3(a,b,t/.42):t<.68?mix3(b,c,(t-.42)/.26):mix3(c,d,(t-.68)/.32)};

if(gl){
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
 prog=gl.createProgram();
 gl.attachShader(prog,sh(gl.VERTEX_SHADER,`
 attribute vec3 a,b;attribute vec3 ca,cb;attribute float r;uniform float t,dpr,time,push;uniform vec2 res,m;varying vec3 c;
 void main(){
  float k=clamp(t*1.7-r*.7,0.,1.);k=k*k*(3.-2.*k);
  vec2 p=mix(a.xy,b.xy,k),d=b.xy-a.xy;float arc=sin(3.14159*k);
  p+=vec2(-d.y,d.x)*arc*(r-.5)*.55+vec2(cos(r*90.),sin(r*70.))*arc*26.;
  p+=vec2(sin(time*1.1+r*40.),cos(time*.9+r*60.))*.45;
  vec2 q=p-m;float l=length(q)+.001;p+=q/l*push*exp(-l*l/9000.)*(34.+r*46.);
  gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0.,1.);
  gl_PointSize=max(1.,mix(a.z,b.z,k)*dpr*(1.+arc*.35));c=mix(ca,cb,k);
 }`));
 gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,`
 precision mediump float;varying vec3 c;uniform float fade;
 void main(){float d=length(gl_PointCoord-.5);float a=(1.-smoothstep(.4,.5,d))*fade;if(a<.01)discard;gl_FragColor=vec4(c*a,a);}`));
 gl.linkProgram(prog);gl.useProgram(prog);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 loc={};for(const n of['a','b','ca','cb','r'])loc[n]=gl.getAttribLocation(prog,n);
 for(const n of['t','dpr','time','push','res','m','fade'])loc['u'+n]=gl.getUniformLocation(prog,n);
 const rb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,rb);gl.bufferData(gl.ARRAY_BUFFER,rnd,gl.STATIC_DRAW);gl.enableVertexAttribArray(loc.r);gl.vertexAttribPointer(loc.r,1,gl.FLOAT,false,0,0);
}

/* each scene: xy + size per dot, and a colour per dot */
function layout(){
 const ink=hex(C.ink),tint=hex(C.tint),on=hex(C.on),dark=lum(C.main)<60,bright=lum(C.on)<lum(C.main);
 ramp=[dark?mix3(ink,[0,0,0],.45):ink,dark?mix3(hex(C.main),tint,.42):mix3(ink,mix3(hex(C.main),tint,.3),.55),tint,bright?[255,255,255]:mix3(on,[255,255,255],.35)];
 const spot=bright||lum(C.main)<100?hex(bright?C.pop:C.lit):ink;
 W=pin.clientWidth;H=pin.clientHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;
 const small=narrow.matches,mk=f=>{const p=new Float32Array(N*3),c=new Uint8Array(N*3);for(let i=0;i<N;i++)f(i,p,c,i*3);return{p,c}};
 const put=(p,c,j,x,y,s,col)=>{p[j]=x;p[j+1]=y;p[j+2]=s;c[j]=col[0];c[j+1]=col[1];c[j+2]=col[2]};
 // 0: portrait
 const ph=small?Math.min(H*.56,W*1.06):Math.min(H*.93,W*.6),pw=ph*D.portrait.asp,px=small?(W-pw)/2:Math.min(W*.71-pw/2,W-pw*.93),py=small?H*.075:H-ph,g=pw/D.portrait.n;
 const portrait=mk((i,p,c,j)=>{const t=clamp((P[j+2]/255-.04)/.86);put(p,c,j,px+(P[j]+.5*(P[j+1]%2)+.25)*g,py+(P[j+1]+.5)*g*.866,g*(.62+Math.abs(t-.45)*.95),tone(t))});
 const scatter=mk((i,p,c,j)=>{const a=rnd[i]*6.283*7,r=Math.max(W,H)*(.55+rnd[(i*7)%N]*.6);put(p,c,j,W/2+Math.cos(a)*r,H/2+Math.sin(a)*r,1.5,on)});
 // area the groups live in
 const A=small?{x:18,y:H*.09,w:W-36,h:H*.5}:{x:W*.42,y:H*.12,w:W*.58-W*.045,h:H*.78};
 const grid=n=>{let best;for(let k=1;k<=n;k++){const r=Math.ceil(n/k),s=Math.min(A.w/k,A.h/r);if(!best||s>best.s)best={k,r,s}}return best};
 // 1: 187 sessions, each a round huddle
 const S=187,s1=grid(S),per=Math.ceil(N/S),ox=A.x+(A.w-s1.k*s1.s)/2,oy=A.y+(A.h-s1.r*s1.s)/2;
 const sess=mk((i,p,c,j)=>{const q=Math.min(S-1,i/per|0),n=i%per,col=q/s1.r|0,row=q%s1.r,r=Math.sqrt((n+.5)/per)*s1.s*.42,a=n*2.39996;
  put(p,c,j,ox+(col+.5)*s1.s+Math.cos(a)*r,oy+(row+.5)*s1.s+Math.sin(a)*r,Math.max(1.5,s1.s*.062),n<1||q%9==4?spot:on)});
 // 2: 66 institutions, rows of seats
 const R=66,s2=grid(R),pr=Math.ceil(N/R),side=Math.ceil(Math.sqrt(pr)),ux=A.x+(A.w-s2.k*s2.s)/2,uy=A.y+(A.h-s2.r*s2.s)/2;
 const inst=mk((i,p,c,j)=>{const q=Math.min(R-1,i/pr|0),n=i%pr,col=q/s2.r|0,row=q%s2.r,u=s2.s*.84/side;
  put(p,c,j,ux+(col+.08)*s2.s+(n%side+.5)*u,uy+(row+.08)*s2.s+((n/side|0)+.5)*u,Math.max(1.3,u*.74),q%7==3?spot:q%5==1?tint:on)});
 // 3: the hall, in its own colours
 const hh=small?H*.5:W/D.hall.asp,hw=hh*D.hall.asp,hx=0,hy=small?H*.1:H-hh,hg=hw/D.hall.n;
 hallRect={hw,pan:Math.max(0,hw-W)};
 Object.assign(hall.style,{left:Math.max(0,hx)+'px',top:hy+'px',width:Math.min(W,hw)+'px',height:hh+'px'});
 const room=mk((i,p,c,j)=>put(p,c,j,hx+(HP[j]*2+HP[j+1]+.5)*hg,hy+(HP[j+2]+.5)*hh/D.hall.rows,hg*1.12,[HC[j],HC[j+1],HC[j+2]]));
 scenes=[scatter,portrait,sess,inst,room];pair=-9;
}
function bind(k){ if(k===pair)return;pair=k;
 [['a','ca',scenes[k]],['b','cb',scenes[k+1]]].forEach(([p,c,s],n)=>{
  const set=(m,l,d,t,z)=>{bufs[m]??=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bufs[m]);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,t,z,0,0)};
  set(n*2,loc[p],s.p,gl.FLOAT,false);set(n*2+1,loc[c],s.c,gl.UNSIGNED_BYTE,true)});
}
let glide=0;   // follows the scroll a little behind it, so wheel steps come out smooth
function frame(now){
 const r=stage.getBoundingClientRect();seen=r.bottom>0;
 const aim=clamp(-r.top/(r.height-H))*3.75,s=glide=calm||Math.abs(aim-glide)<.0005?aim:glide+(aim-glide)*.16;                       // 0 portrait, 1 sessions, 2 institutions, 3 hall, then the photo
 const seg=Math.min(2,Math.floor(s)),t=s>=3?1:clamp((s-seg-.22)/.56);
 const at=Math.min(3,seg+(t>.55?1:0));
 says.forEach((e,i)=>e.classList.toggle('on',i===at&&!(t>.12&&t<.88)));
 $('.pin .bn').style.opacity=s<.45?1:0;
 const ph=clamp((s-3.08)/.22),pan=clamp((s-3.3)/.4);
 hall.style.opacity=ph;hallImg.style.transform=`translateX(${-hallRect.pan*pan}px)`;
 if(!gl){hall.style.opacity=s>2.5?1:0;return}
 const intro=calm?1:clamp((now-born)/2300);
 push+=(want-push)*.09;want*=.985;
 let k=seg+1,tt=t;if(s<.2&&intro<1){k=0;tt=1-Math.pow(1-intro,2)}
 bind(k);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 gl.uniform1f(loc.ut,calm?Math.round(tt):tt);gl.uniform1f(loc.udpr,dpr);gl.uniform1f(loc.utime,calm?0:now/1000);gl.uniform1f(loc.upush,calm?0:push);
 gl.uniform2f(loc.ures,W,H);gl.uniform2f(loc.um,mouse[0],mouse[1]);gl.uniform1f(loc.ufade,1-ph);
 if(ph<1)gl.drawArrays(gl.POINTS,0,N);
}
pin.addEventListener('pointermove',e=>{const b=pin.getBoundingClientRect();mouse=[e.clientX-b.left,e.clientY-b.top];want=1},{passive:true});
pin.addEventListener('pointerdown',e=>{const b=pin.getBoundingClientRect();mouse=[e.clientX-b.left,e.clientY-b.top];want=2.6},{passive:true});
pin.addEventListener('pointerleave',()=>want=0);

/* ---------- map ---------- */
const mc=$('#map'),mx=mc.getContext('2d'),M=D.map,MD=bytes(M.d),mn=MD.length/3,glow=new Float32Array(mn),li=[...document.querySelectorAll('#stops li')];
let mg,mw,mh,m0,m1,now_=-1,t0=0,delay=new Float32Array(mn),lit=new Uint8Array(mn),still=false;
const pos=i=>[MD[i*3]+.5*(MD[i*3+1]%2)+.25,(MD[i*3+1]+.5)*.866];
function mapSize(){const b=mc.parentNode;mw=b.clientWidth;mh=b.clientHeight;const q=Math.min(devicePixelRatio||1,2);mc.width=mw*q;mc.height=mh*q;mx.setTransform(q,0,0,q,0,0);
 const top=narrow.matches?56:76,hgt=mh-top-(narrow.matches?10:30);mg=Math.min((mw-8)/(M.n+1),hgt/(M.rows*.866));m0=narrow.matches?mw-mg*(M.n+1)-18:(mw-mg*(M.n+1))/2;m1=top+(hgt-mg*M.rows*.866)/2;still=false}
function go(k){ if(k===now_)return;now_=k;t0=performance.now();still=false;
 const s=stops[k],ids=s.at&&s.at.map(n=>M.names.indexOf(n)+1),dh=M.names.indexOf('Dhaka')+1;let cx=0,cy=0,n=0;
 for(let i=0;i<mn;i++){lit[i]=!ids||ids.includes(MD[i*3+2])?1:0;if(ids?lit[i]:MD[i*3+2]===dh){const p=pos(i);cx+=p[0];cy+=p[1];n++}}
 cx/=n;cy/=n;for(let i=0;i<mn;i++){const p=pos(i);delay[i]=Math.hypot(p[0]-cx,p[1]-cy)*(ids?14:20)}
 li.forEach((e,i)=>e.classList.toggle('on',i===k));$('#where').textContent=s.where}
function drawMap(now){
 let best=0,bd=1e9;const mid=narrow.matches?innerHeight*.73:innerHeight*.5;
 li.forEach((e,i)=>{const r=e.getBoundingClientRect(),d=Math.abs((r.top+r.bottom)/2-mid);if(d<bd){bd=d;best=i}});go(best);
 if(still)return;let moving=false;mx.clearRect(0,0,mw,mh);
 const off=[],on=[];
 for(let i=0;i<mn;i++){const e=now-t0>delay[i]?lit[i]:glow[i],g=glow[i]+(e-glow[i])*(calm?1:.14);if(Math.abs(g-lit[i])>.01)moving=true;glow[i]=moving||Math.abs(g-lit[i])>.01?g:lit[i];(g>.02?on:off).push(i)}
 const dot=(i,r)=>{const p=pos(i),x=m0+p[0]*mg,y=m1+p[1]*mg;mx.moveTo(x+r,y);mx.arc(x,y,r,0,6.284)};
 mx.fillStyle=C.unlit;mx.beginPath();off.forEach(i=>dot(i,mg*.3));mx.fill();
 mx.fillStyle=C.lit;mx.beginPath();on.forEach(i=>dot(i,mg*(.3+glow[i]*.2)));mx.fill();
 if(!moving)still=true}

const flakes=[C.on,C.lit,C.pop,C.soft,C.tint,C.ink];
/* ---------- confetti, picked up from the photo and carried on down the page ---------- */
const cc=$('#confetti'),cx2=cc.getContext('2d'),bits=[];let cw=0,ch=0;
for(let i=0;i<230;i++)bits.push({x:rnd[i],y:rnd[i+500],r:2.4+rnd[i+900]*4.2,v:.35+rnd[i+1300]*.8,s:rnd[i+1700]*6.28,c:i%6});
function confSize(){const q=Math.min(devicePixelRatio||1,2);cw=cc.clientWidth;ch=cc.clientHeight;cc.width=cw*q;cc.height=ch*q;cx2.setTransform(q,0,0,q,0,0);confetti(0)}
function confetti(now){const t=calm?0:now/1000;cx2.clearRect(0,0,cw,ch);
 for(const b of cw<700?bits.slice(0,95):bits){const y=((b.y*ch+t*b.v*62)%(ch+20))-10,x=b.x*cw+Math.sin(t*b.v+b.s)*22,f=Math.abs(Math.cos(t*b.v*2.2+b.s));
  cx2.globalAlpha=Math.min(1,(1-y/ch)*2.2);if(cx2.globalAlpha<=0)continue;cx2.fillStyle=flakes[b.c];cx2.beginPath();cx2.ellipse(x,y,b.r,b.r*(.3+.7*f),b.s+t*b.v,0,6.284);cx2.fill()}cx2.globalAlpha=1}


/* ---------- run ---------- */
let tick=0;
const creed=$('#creed'),line=$('.light'),grows=calm?[]:[...document.querySelectorAll('.grow')];let lit_=-1;
line.innerHTML=line.textContent.split(' ').map(w=>`<span>${w}</span>`).join(' ');
const words=[...line.children];if(calm){creed.style.height='auto';words.forEach(w=>w.style.opacity=1)}
function scrub(){
 const r=creed.getBoundingClientRect(),v=innerHeight;
 if(!calm&&r.top<v&&r.bottom>0){const p=clamp((v*.35-r.top)/(r.height-v*.85));if(p!==lit_){lit_=p;words.forEach((w,i)=>w.style.opacity=.2+.8*clamp(p*(words.length+5)-i,0,5)/5)}}
 for(const g of grows){const b=g.getBoundingClientRect();if(b.top<v&&b.bottom>0)g.style.setProperty('--p',clamp((v-b.top)/Math.min(v*.9,b.height+v*.25)).toFixed(3))}
}
if(!calm){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -12%'});
 document.querySelectorAll('main section:not(#stage) h2,blockquote p:first-child,footer h2').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight){e.classList.add('rise');io.observe(e)}})}
const bar=$('#top'),secs=[...document.querySelectorAll('main>section,footer')];let lastY=scrollY;
const ro=new ResizeObserver(()=>{layout();mapSize();confSize()});ro.observe(pin);layout();mapSize();confSize();
document.fonts?.ready.then(()=>still=false);
function loop(now){
 const r=stage.getBoundingClientRect(),w=$('#work').getBoundingClientRect();
 if(r.bottom>0)frame(now);
 scrub();
 if(w.top<innerHeight&&w.bottom>0)drawMap(now);
 const cr=cc.getBoundingClientRect();if(!calm&&cr.top<innerHeight&&cr.bottom>0)confetti(now);
 if(!(tick++%5)){   // the bar takes the colour of the section under it, and steps aside while reading down
  const y=scrollY,cur=secs.findLast(e=>e.getBoundingClientRect().top<30)||stage,past=cur!==stage;
  const cs=getComputedStyle(cur),bg=past?cs.backgroundColor:C.main,fg=cur.id==='work'?C.cream:cs.color;bar.style.color=fg;bar.style.setProperty('--bar',fg);bar.style.setProperty('--under',bg);bar.classList.toggle('over',past);
  if(Math.abs(y-lastY)>4||!past){bar.classList.toggle('away',past&&y>lastY);lastY=y}}
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
}
