(()=>{
const TAU=Math.PI*2,PI=Math.PI,{sin,cos,hypot,atan2,exp,min,max,pow}=Math;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>max(a,min(b,x)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rgb=c=>`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`,rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const adiff=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
const RNG=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const dot=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};

const S={tide:1,anchor:false,st:{lead:'out',body:'settled',voice:'settled',wealth:'tucked',play:'out',home:'settled'}};
const LEVEL=[.22,.60,.80];
const NAMES={lead:'Leadership',body:'Strong body',voice:'My voice',wealth:'Quiet wealth',play:'Connection and play',home:'Home and harbor'};
const STL={out:'out today',settled:'settled',tucked:'tucked away'};
let still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const views=[];

const LAY={
 desk:{cs:1,P:[[1.04,.57,.19,.80],[.66,.66,.16,.48],[.80,.37,.13,.36],[1.30,.35,.15,.38],[1.33,.77,.14,.46],[.86,.58,.16,.30],[1.20,.62,.15,.28],[.30,.57,.12,.16],[.30,.84,.20,.36],[.22,.16,.30,-.34],[.52,.14,.26,-.30]],
  band:[0,0,0,0],amt:[0,0],den:[1.04,.57,.19],ldir:[.5,-.866],loff:.075,
  palm:[.30,.56],star:[1.30,.35,.4],anem:[.66,.66],abal:[1.33,.77,-.5],herm:[.80,.37],mus:[1.44,.50],rue:[.86,.80,.15],
  tags:{voice:[1.04,.735],body:[.47,.50],lead:[1.30,.455],play:[.66,.765],wealth:[1.33,.865],home:[.80,.445]}},
 phone:{cs:1.45,P:[[.55,1.10,.24,.80],[.27,1.41,.18,.48],[.25,.80,.16,.36],[.74,.76,.17,.38],[.75,1.39,.17,.46],[.5,.9,.2,.26],[.5,1.36,.2,.26],[.15,1.13,.10,.10]],
  band:[.30,.58,1.60,1.84],amt:[.34,.30],den:[.55,1.10,.24],ldir:[.6,-.8],loff:.095,
  palm:[.17,1.16],star:[.74,.76,.9],anem:[.27,1.41],abal:[.75,1.39,.4],herm:[.25,.80],mus:[.85,.97],rue:[.5,1.50,.2],
  tags:{voice:[.60,1.325],body:[.20,.965],lead:[.74,.915],play:[.27,1.56],wealth:[.75,1.545],home:[.25,.695]}}
};

const FS=`#version 300 es
precision highp float;
uniform vec2 uRes,uSize;uniform float uT,uL,uGlare;uniform vec4 uP[12];uniform vec4 uBand;uniform vec2 uAmt;uniform vec3 uDen;uniform vec4 uLedge;uniform vec3 uRip[10];uniform vec4 uRue;uniform sampler2D uTex;out vec4 o;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(.8,-.6,.6,.8)*p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
float ledS(vec2 q){return dot(q-uLedge.xy,uLedge.zw)+.05*(vn(q*9.)-.5);}
float ledR(vec2 q){return smoothstep(uDen.z*1.3,uDen.z*1.05,length(q-uDen.xy));}
float base(vec2 q){float h=.86;for(int i=0;i<12;i++){vec4 P=uP[i];vec2 d=q-P.xy;h-=P.w*exp(-dot(d,d)/(P.z*P.z));}
 vec2 e=min(q,uSize-q);float ed=-log(exp(-26.*e.x)+exp(-26.*e.y))/26.+.07*(vn(q*3.3)-.5);h+=.42*smoothstep(.13,0.,ed);
 h+=uAmt.x*smoothstep(uBand.y,uBand.x,q.y)+uAmt.y*smoothstep(uBand.z,uBand.w,q.y);return max(h,.03);}
float H(vec2 q){float h=base(q)+.12*(fbm(q*4.5)-.47)+.035*(vn(q*21.)-.5);float m=smoothstep(-.006,.006,ledS(q))*ledR(q);return mix(h,max(h,.70+.05*vn(q*13.)),m);}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float vor(vec2 p,float t){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 c=.5+.42*sin(t+6.283*h2(i+g));float d=length(g+c-f);if(d<a){b=a;a=d;}else if(d<b){b=d;}}return b-a;}
float caust(vec2 p,float t){p+=.55*vec2(vn(p*.8+t*.11),vn(p*.8+9.-t*.09));float e1=vor(p,t*.5),e2=vor(p*1.73+11.,t*.66+3.);float c=smoothstep(.22,0.,e1)*.72+smoothstep(.16,0.,e2)*.4;return c*c;}
void main(){
 vec2 fc=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);float md=min(uRes.x,uRes.y);vec2 q=fc/md;float t=uT;
 float d0=uL-H(q);float under=smoothstep(0.,.012,d0);
 vec2 wg=vec2(vn(q*8.+vec2(t*.35,t*.1))-.5,vn(q*8.+vec2(31.7-t*.12,t*.31))-.5)+.5*vec2(vn(q*19.-vec2(t*.5,0.))-.5,vn(q*19.+vec2(7.,t*.45))-.5);
 vec2 rg=vec2(0.);
 for(int i=0;i<10;i++){vec3 R=uRip[i];float age=t-R.z;if(age<0.||age>4.5)continue;vec2 dv=q-R.xy;float d=length(dv)+1e-4;float fr=age*.2;float w=(d-fr)/(.03+age*.012);rg+=dv/d*sin((d-fr)*140.)*exp(-age*1.15)*exp(-w*w);}
 vec2 q2=q+(wg*.02+rg*.03)*clamp(d0*5.,0.,1.)*under;
 float h=H(q2);float e=.0035;vec2 qr=mat2(.8,-.6,.6,.8)*q2;float mx=(H(q2+vec2(e,0.))-h)/e+(vn(qr*150.)-.5)*1.1+(vn(qr.yx*260.+3.)-.5)*.7,my=(H(q2+vec2(0.,e))-h)/e+(vn(qr*150.+5.)-.5)*1.1+(vn(qr.yx*260.+8.)-.5)*.7;
 vec3 n=normalize(vec3(-mx,-my,2.2));vec3 Ld=normalize(vec3(-.55,-.62,.56));float diff=clamp(dot(n,Ld),0.,1.);
 float a1=fbm(q2*6.+3.),a2=fbm(q2*11.+20.);
 vec3 alb=mix(vec3(.16,.155,.145),vec3(.31,.29,.25),a1);
 alb=mix(alb,vec3(.44,.38,.22),smoothstep(.84,1.02,h)*smoothstep(.5,.68,a2)*.6);
 vec2 g=q2*72.;vec2 gi=floor(g);vec2 gp=fract(g)-.5-(vec2(hash(gi+3.1),hash(gi+7.7))-.5)*.6;float bl=length(gp);
 float bz=smoothstep(.56,.72,h)*smoothstep(1.08,.9,h)*step(.6,hash(gi))*smoothstep(.42,.58,fbm(q2*5.+50.));
 alb=mix(alb,vec3(.60,.58,.52),bz*smoothstep(.24,.13,bl)*.6);alb*=1.-bz*smoothstep(.08,.03,bl)*.6;
 alb=mix(alb,vec3(.55,.32,.42),smoothstep(.58,.40,h)*smoothstep(.48,.62,fbm(q2*7.+70.))*.75);
 alb=mix(alb,vec3(.19,.24,.11),smoothstep(.76,.5,h)*smoothstep(.45,.65,fbm(q2*9.+90.))*.6);
 float wet=smoothstep(uL+.09,uL+.005,h);alb*=mix(1.,.6,wet);
 vec3 col=alb*(.28+1.08*diff)*mix(1.,.8,smoothstep(.5,.1,h));
 float s=ledS(q2),lr=ledR(q2);float lm=smoothstep(-.006,.006,s)*lr;col*=1.-.62*(1.-lm)*smoothstep(-.08,0.,s)*lr;
 vec2 k=md/uRes;vec4 c=texture(uTex,q2*k)*(1.-lm);
 vec2 so=vec2(.009,.012)*(1.+under*d0*2.5);float sh=0.;
 sh+=texture(uTex,(q2-so+vec2(.004,0.))*k).a+texture(uTex,(q2-so-vec2(.004,0.))*k).a+texture(uTex,(q2-so+vec2(0.,.004))*k).a+texture(uTex,(q2-so-vec2(0.,.004))*k).a;
 col*=1.-.48*(sh*.25)*(1.-lm);
 col=col*(1.-c.a)+c.rgb;
 float dep=max(uL-h,0.)*(1.-.4*c.a);
 vec3 w=col*exp(-dep*vec3(3.4,1.5,1.9))+vec3(.012,.055,.05)*(1.-exp(-dep*3.));
 w+=caust(q2*7.5,t)*vec3(1.,.96,.82)*.4*exp(-dep*2.2)*(.4+.6*diff);
 vec3 sn=normalize(vec3(-(wg*1.5+rg*5.),1.));
 float gl=pow(max(dot(reflect(-Ld,sn),vec3(0.,0.,1.)),0.),60.);
 w=mix(w,vec3(.78,.85,.82),.025+.09*length(sn.xy))+gl*.5;
 vec2 rp=(q+wg*.05+rg*.06-uRue.xy)/uRue.w;float rd=length(rp*vec2(1.,.85))-.5;
 for(int i=0;i<2;i++){float ex=i==0?-.36:.36;float ee=abs(rp.x-ex)-.2*(rp.y+.98)/.62;rd=min(rd,max(ee,rp.y+.3));}
 rd=min(rd,length((rp-vec2(0.,.95))*vec2(.72,.6))-.7);
 w=mix(w,w*.4+vec3(.015,.025,.025),smoothstep(.07,-.07,rd)*uRue.z*.62);
 w+=smoothstep(0.,.008,d0)*smoothstep(.03,.008,d0)*.07;
 vec3 dry=col+pow(max(dot(reflect(-Ld,n),vec3(0.,0.,1.)),0.),26.)*wet*.3;dry=mix(dry,vec3(dot(dry,vec3(.3,.6,.1))),.2);
 vec3 outc=mix(dry,w,under);
 outc=mix(outc,vec3(.82,.87,.84)*(.94+.08*vn(q*3.+t*.2)),uGlare*.94);
 vec2 vq=q/uSize-.5;outc*=1.-.3*dot(vq,vq);
 o=vec4(outc,1.);}`;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

function tube(c,pts,w0,w1,col){c.strokeStyle=col;c.lineCap='round';const n=pts.length-1;for(let i=0;i<n;i++){c.lineWidth=lerp(w0,w1,i/n);c.beginPath();c.moveTo(pts[i][0],pts[i][1]);c.lineTo(pts[i+1][0],pts[i+1][1]);c.stroke();}}
function blob(c,x,y,rx,ry,rot,dk,bs,hi){const g=c.createRadialGradient(x-rx*.35,y-ry*.45,rx*.05,x,y,max(rx,ry)*1.05);g.addColorStop(0,rgb(hi));g.addColorStop(.45,rgb(bs));g.addColorStop(1,rgb(dk));c.fillStyle=g;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);c.fill();}
function ribbon(c,x0,y0,qx,qy,x1,y1,W){const A=[],B=[];for(let i=0;i<=8;i++){const v=i/8,m=1-v,x=m*m*x0+2*m*v*qx+v*v*x1,y=m*m*y0+2*m*v*qy+v*v*y1,dx=2*m*(qx-x0)+2*v*(x1-qx),dy=2*m*(qy-y0)+2*v*(y1-qy),l=hypot(dx,dy)||1,w=W*(.22+.78*sin(PI*pow(v,.55)));A.push([x-dy/l*w,y+dx/l*w]);B.push([x+dy/l*w,y-dx/l*w]);}c.beginPath();A.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));for(let i=8;i>=0;i--)c.lineTo(B[i][0],B[i][1]);c.closePath();c.fill();}
const inkSprite=(()=>{const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(24,18,18,1)');g.addColorStop(.5,'rgba(24,18,18,.55)');g.addColorStop(1,'rgba(24,18,18,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return k})();

class View{
 constructor(el){this.el=el;this.name=el.dataset.layout;const L=this.L=LAY[this.name],s=L.cs;
  this.cr=el.querySelector('.cr');this.glc=el.querySelector('.gl');this.ctx=this.cr.getContext('2d');
  this.t=20;this.level=LEVEL[S.tide];this.rip=new Float32Array(30).fill(-99);this.ri=0;this.calm=1;this.dirty=true;this.vis=true;this.qs=1;this.ema=.016;
  this.lx=L.den[0]+L.ldir[0]*L.loff;this.ly=L.den[1]+L.ldir[1]*L.loff;
  this.palm={ox:-.012*s,oy:-.02*s,vx:0,vy:0,drag:false,peak:0};
  const hm=this.home();this.oct={x:hm[0],y:hm[1],vx:0,vy:0,ang:atan2(-L.ldir[1],-L.ldir[0]),out:.38,q:[],ink:[],marks:[],cur:null,idle:9};
  this.herm={x:L.herm[0],y:L.herm[1],ang:.6,walk:0,ph:0,w:0};this.ao=1;this.fr=0;this.dull=0;this.shine=0;this.ptr=null;this.rueT=-99;this.landT=-99;this.nextRue=this.t+16;
  this.initGL();this.scatter();this.mkTags();this.bind();
  new ResizeObserver(()=>this.resize()).observe(el);this.resize();
  new IntersectionObserver(e=>{this.vis=e[0].isIntersecting}).observe(el);
 }
 base(x,y){const L=this.L;let h=.86;for(const P of L.P){const dx=x-P[0],dy=y-P[1];h-=P[3]*exp(-(dx*dx+dy*dy)/(P[2]*P[2]));}
  const ed=min(x,y,this.sx-x,this.sy-y);h+=.42*sm(.11,0,ed);h+=L.amt[0]*sm(L.band[1],L.band[0],y)+L.amt[1]*sm(L.band[2],L.band[3],y);return max(h,.03);}
 ledge(x,y){return (x-this.lx)*this.L.ldir[0]+(y-this.ly)*this.L.ldir[1];}
 reach(x,y){const D=this.L.den;return this.base(x,y)<this.level-.10&&!(this.ledge(x,y)>-.025&&hypot(x-D[0],y-D[1])<D[2]*1.3);}
 home(){const L=this.L,s=L.cs,k=S.tide===0?-.012:S.st.voice==='out'?-.03:.03;return[L.den[0]+L.ldir[0]*k*s,L.den[1]+L.ldir[1]*k*s];}
 initGL(){const gl=this.gl=this.glc.getContext('webgl2',{antialias:false,alpha:false});if(!gl){this.el.classList.add('nogl');return;}
  const sh=(ty,src)=>{const x=gl.createShader(ty);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
  try{const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);this.pr=pr;}
  catch(e){console.warn(e);this.gl=null;this.el.classList.add('nogl');return;}
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(this.pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  this.U={};for(const n of['uRes','uSize','uT','uL','uGlare','uP','uBand','uAmt','uDen','uLedge','uRip','uRue','uTex'])this.U[n]=gl.getUniformLocation(this.pr,n==='uP'||n==='uRip'?n+'[0]':n);
  const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  const L=this.L,P=new Float32Array(48);L.P.forEach((p,i)=>P.set(p,i*4));for(let i=L.P.length;i<12;i++)P.set([-9,-9,.1,0],i*4);
  gl.uniform4fv(this.U.uP,P);gl.uniform4fv(this.U.uBand,L.band);gl.uniform2fv(this.U.uAmt,L.amt);gl.uniform3fv(this.U.uDen,L.den);gl.uniform4f(this.U.uLedge,this.lx,this.ly,L.ldir[0],L.ldir[1]);gl.uniform1i(this.U.uTex,0);
  this.glc.addEventListener('webglcontextlost',e=>{e.preventDefault();this.gl=null;this.el.classList.add('nogl');});
 }
 resize(){const r=this.el.getBoundingClientRect();if(!r.width)return;const d=min(devicePixelRatio||1,1.5)*this.qs;const w=max(2,Math.round(r.width*d)),h=max(2,Math.round(r.height*d));
  for(const c of[this.cr,this.glc]){c.width=w;c.height=h;}this.cw=w;this.ch=h;this.md=min(w,h);this.cssMd=min(r.width,r.height);this.sx=w/this.md;this.sy=h/this.md;
  if(this.gl){this.gl.viewport(0,0,w,h);this.gl.uniform2f(this.U.uRes,w,h);this.gl.uniform2f(this.U.uSize,this.sx,this.sy);}this.dirty=true;}
 scatter(){const L=this.L,s=L.cs,r=RNG(this.name==='desk'?7:19);this.sx=this.name==='desk'?1.6:1;this.sy=this.name==='desk'?1:2.164;
  const pick=(n,lo,hi,sep,out)=>{let g=0;while(out.length<n&&g++<4000){const x=.05+r()*(this.sx-.1),y=.05+r()*(this.sy-.1),b=this.base(x,y);if(b<lo||b>hi)continue;if(hypot(x-L.palm[0],y-L.palm[1])<.12*s)continue;if(out.some(o=>hypot(o.x-x,o.y-y)<sep))continue;out.push({x,y,a:r()*TAU,ph:r()*9,k:r()});}return out};
  this.snails=pick(9,.3,.7,.06,[]);this.limpets=pick(7,.88,1.1,.07,[]);
  this.weeds=pick(6,.55,.69,.13*s,[]);this.reds=pick(3,.33,.52,.15*s,[]);
  const A=L.anem,B=L.abal;this.weeds.push({x:A[0]+.085*s,y:A[1]-.05*s,a:2.6,ph:1,k:.5},{x:B[0]-.09*s,y:B[1]-.03*s,a:.3,ph:4,k:.3});
  this.mus=[];let g=0;while(this.mus.length<34&&g++<900){const a=r()*TAU,d=Math.sqrt(r())*.085*s,x=L.mus[0]+cos(a)*d*1.2,y=L.mus[1]+sin(a)*d;if(this.mus.some(m=>hypot(m.x-x,m.y-y)<.017*s))continue;this.mus.push({x,y,a:r()*TAU,k:.8+r()*.4});}
  this.mus.sort((a,b)=>a.y-b.y);
  this.specks=Array.from({length:26},()=>{const a=r()*TAU,d=Math.sqrt(r())*.85;return[cos(a)*d,sin(a)*d,.5+r(),r()>.5]});
  this.crust=Array.from({length:14},()=>{const a=r()*TAU,d=Math.sqrt(r())*.8;return[cos(a)*d,sin(a)*d*.74,.06+r()*.13,r()]});
  this.blades=Array.from({length:34},(_,i)=>({th:i/34*TAU+(r()-.5)*.15,L:.075+r()*.05,sh:r(),b:(r()-.5)*.3}));
  this.grit=Array.from({length:14},()=>{const a=r()*TAU,d=Math.sqrt(r())*.5;return[cos(a)*d,sin(a)*d,r()]});
 }
 mkTags(){const ui=this.el.querySelector('.ui');this.tg={};for(const k in NAMES){const live=k==='voice'||k==='body';const e=document.createElement(live?'button':'div');if(live){e.type='button';e.title=k==='voice'?'Tend My voice: the octopus inks a line':'Tend Strong body: a wave bends the sea palm';}
  e.className='tag k-'+k;e.innerHTML=`<span class="pip"></span><b>${NAMES[k]}</b><i></i>`;const p=this.L.tags[k];e.style.left=p[0]/(this.name==='desk'?1.6:1)*100+'%';e.style.top=p[1]/(this.name==='desk'?1:2.164)*100+'%';ui.appendChild(e);this.tg[k]=e;
  if(live)e.addEventListener('click',()=>this.tapTend(k));}}
 tapTend(k){const L=this.L,s=L.cs;if(k==='body'){if(still){tend('body');return;}this.palm.vx+=.95*s;this.palm.vy+=.55*s;this.palm.peak=1;}
  else{if(still){tend('voice');return;}const o=this.oct,cx=L.den[0]-L.ldir[0]*.07*s,cy=L.den[1]-L.ldir[1]*.07*s;o.cur=o.cur||[];for(let i=0;i<=12;i++){const a=i/12*TAU*1.15+1,x=cx+cos(a)*.06*s*(1+i*.03),y=cy+sin(a)*.045*s;if(this.reach(x,y))o.q.push([x,y]);}
   if(!o.q.length){tend('voice');}this.ripple(cx,cy);}}
 qp(e){const r=this.glc.getBoundingClientRect();return[(e.clientX-r.left)/this.cssMd,(e.clientY-r.top)/this.cssMd];}
 ripple(x,y){if(still)return;this.rip.set([x,y,this.t],this.ri*3);this.ri=(this.ri+1)%10;}
 waver(){if(still||this.wv)return;const f=document.querySelector('#wv-'+this.name+' feDisplacementMap'),t0=performance.now();this.wv=true;this.el.querySelectorAll('.paper').forEach(p=>p.style.filter=`url(#wv-${this.name})`);
  const st=()=>{const u=(performance.now()-t0)/430;if(u>=1){f.setAttribute('scale',0);this.el.querySelectorAll('.paper').forEach(p=>p.style.filter='');this.wv=false;return;}f.setAttribute('scale',(7*(1-u)*sin(u*9+1.2)).toFixed(2));requestAnimationFrame(st)};st();}
 bind(){const g=this.glc,L=this.L,s=L.cs;
  g.addEventListener('pointerdown',e=>{const[x,y]=this.qp(e);try{g.setPointerCapture(e.pointerId)}catch(_){}
   const p=this.palm,cx=L.palm[0]+p.ox,cy=L.palm[1]+p.oy;
   if(hypot(x-cx,y-cy)<.11*s){p.drag=true;this.mode='palm';this.gx=x-p.ox;this.gy=y-p.oy;}
   else if(this.base(x,y)<this.level-.02){this.ripple(x,y);this.waver();if(!still){this.mode='draw';this.drawing=true;this.oct.cur=this.oct.cur||[];this.addPt(x,y,true);}}
   e.preventDefault();});
  g.addEventListener('pointermove',e=>{const[x,y]=this.qp(e);this.ptr=[x,y];
   if(this.mode==='palm'){const p=this.palm;let ox=x-this.gx,oy=y-this.gy;const d=hypot(ox,oy),m=.15*s;if(d>m){ox*=m/d;oy*=m/d;}p.vx=(ox-p.ox)*30;p.vy=(oy-p.oy)*30;p.ox=ox;p.oy=oy;p.peak=max(p.peak,hypot(ox+.012*s,oy+.02*s)/(.06*s));this.dirty=true;}
   else if(this.mode==='draw')this.addPt(x,y);});
  const up=()=>{if(this.mode==='palm'){this.palm.drag=false;if(still){this.palm.ox=-.012*s;this.palm.oy=-.02*s;if(this.palm.peak>=1)tend('body');this.palm.peak=0;}}this.mode=null;this.drawing=false;};
  g.addEventListener('pointerup',up);g.addEventListener('pointercancel',up);g.addEventListener('pointerleave',()=>{this.ptr=null});
  this.el.querySelectorAll('.tide button').forEach(b=>b.addEventListener('click',()=>{S.tide=+b.dataset.t;sync();}));
  this.el.querySelector('.drop').addEventListener('click',()=>{S.anchor=true;sync();const A=this.L.palm;this.ripple(A[0],A[1]+.3);});
 }
 addPt(x,y,first){const o=this.oct,s=this.L.cs,l=o.q[o.q.length-1];if(!this.reach(x,y))return;if(!first&&l&&hypot(x-l[0],y-l[1])<.016*s)return;if(o.q.length>70)return;o.q.push([x,y]);if(o.q.length%5===0)this.ripple(x,y);}
 step(dt){const L=this.L,s=L.cs,K=r=>still?1:1-exp(-dt*r),t=this.t;
  this.level+=(LEVEL[S.tide]-this.level)*K(1.7);const low=sm(.5,.26,this.level);this.low=low;
  // sea palm spring
  const p=this.palm,rx=-.012*s,ry=-.02*s;if(!p.drag&&!still){for(let i=0;i<2;i++){const h=dt/2;p.vx+=(-72*(p.ox-rx)-4.2*p.vx)*h;p.vy+=(-72*(p.oy-ry)-4.2*p.vy)*h;p.ox+=p.vx*h;p.oy+=p.vy*h;}
   if(p.peak>=1&&hypot(p.vx,p.vy)<.02&&hypot(p.ox-rx,p.oy-ry)<.01*s){p.peak=0;tend('body');}else if(p.peak<1&&p.peak>0)p.peak=0;}
  // octopus
  const o=this.oct;o.out+=((S.st.voice==='out'?1:.38)-o.out)*K(1.1);const hm=this.home();let tx=o.x,ty=o.y;
  if(o.q.length&&!this.reach(o.q[0][0],o.q[0][1]))o.q.length=0;
  if(o.q.length){[tx,ty]=o.q[0];o.idle=0;if(hypot(tx-o.x,ty-o.y)<.05*s){o.ink.push({x:tx,y:ty,t,r:.7+((o.ink.length*37)%10)/14});o.cur&&o.cur.push([tx,ty]);o.q.shift();}}
  else{o.idle+=dt;if(o.cur&&!this.drawing){if(o.cur.length>3){o.marks.push(o.cur);if(o.marks.length>5)o.marks.shift();tend('voice');}o.cur=null;}
   if(o.idle>4.5||!this.reach(o.x,o.y)||still){tx=hm[0];ty=hm[1];}}
  if(still){o.x=tx;o.y=ty;o.vx=o.vy=0;}else{let dx=(tx-o.x)*2.4,dy=(ty-o.y)*2.4;const sp=hypot(dx,dy),vm=.42*s;if(sp>vm){dx*=vm/sp;dy*=vm/sp;}o.vx+=(dx-o.vx)*K(5);o.vy+=(dy-o.vy)*K(5);o.x+=o.vx*dt;o.y+=o.vy*dt;}
  const sp=hypot(o.vx,o.vy);o.ang+=adiff(o.ang,sp>.02*s?atan2(o.vy,o.vx):atan2(-L.ldir[1],-L.ldir[0]))*K(sp>.02*s?5:.8);
  o.ink=o.ink.filter(k=>t-k.t<7.5);
  const lead=o.q.length>0||hypot(p.vx,p.vy)>.08*s||p.drag;this.calm+=((lead?.3:1)-this.calm)*K(2.5);
  // others
  const st=S.st;this.ao+=((st.play==='out'?1:st.play==='settled'?.6:.05)*(1-low)-this.ao)*K(1.2);
  this.fr+=((st.wealth==='tucked'?0:1)*(1-low)-this.fr)*K(1.5);this.dull+=(max(low*.7,st.lead==='out'?0:.45)-this.dull)*K(1.5);
  const h=this.herm,wT=max(low,st.home==='tucked'?1:0);h.w+=(wT-h.w)*K(2);const cyc=(t*.09)%1,walking=cyc<.42&&h.w<.3&&!still;h.walk+=((walking?1:0)-h.walk)*K(3);if(walking)h.ph+=dt*.45*this.calm;
  const hx=L.herm[0]+cos(h.ph)*.05*s,hy=L.herm[1]+sin(2*h.ph)*.022*s;h.x+=(hx-h.x)*K(4);h.y+=(hy-h.y)*K(4);h.ang+=adiff(h.ang,atan2(cos(2*h.ph)*.044,-sin(h.ph)*.05))*K(3);
  const B=L.abal,near=this.ptr&&hypot(this.ptr[0]-B[0],this.ptr[1]-B[1])<.3*s;this.shine+=((near?1:0)-this.shine)*K(4);
  if(!still&&t>this.nextRue){this.rueT=t;this.nextRue=t+44;}
 }
 draw(){const c=this.ctx,L=this.L,s=L.cs,t=this.t,md=this.md,o=this.oct;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.cw,this.ch);c.setTransform(md,0,0,md,0,0);c.lineCap='round';c.lineJoin='round';
  // traces left by earlier lines
  for(const m of o.marks){c.beginPath();m.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.strokeStyle='rgba(10,9,8,.3)';c.lineWidth=.0045*s;c.stroke();c.save();c.translate(.0015*s,.002*s);c.strokeStyle='rgba(255,246,228,.08)';c.lineWidth=.002*s;c.stroke();c.restore();}
  for(const l of this.limpets)this.limpet(c,l,.014*s);
  for(const m of this.mus)this.mussel(c,m,s);
  for(const n of this.snails)this.shell(c,n.x,n.y,(.011+.006*n.k)*s,n.a);
  this.abalone(c,L.abal[0],L.abal[1],.082*s,L.abal[2],t);
  this.star(c,L.star[0],L.star[1],.078*s,L.star[2],t);
  this.anem(c,L.anem[0],L.anem[1],.074*s,t);
  this.hermit(c,s,t);
  const ws=Math.sqrt(s);
  for(const w of this.reds){const wet=sm(0,.08,this.level-this.base(w.x,w.y)),amp=.2*wet*this.calm;for(let i=0;i<5;i++){const a=w.a+(i-2)*.42+sin(t*.8+w.ph+i)*amp,l=(.034+.01*((i*3)%4))*ws,ex=w.x+cos(a)*l,ey=w.y+sin(a)*l,qx=w.x+cos(a-.3)*l*.5,qy=w.y+sin(a-.3)*l*.5;
    c.fillStyle='rgb(58,20,18)';ribbon(c,w.x,w.y,qx,qy,ex,ey,.0075*ws);c.fillStyle='rgb(104,38,30)';ribbon(c,w.x-.001,w.y-.0015,qx-.001,qy-.0015,ex,ey,.0052*ws);}}
  for(const w of this.weeds){const wet=sm(0,.08,this.level-this.base(w.x,w.y)),amp=.16*wet*this.calm;for(const[col,ww]of[['rgb(34,40,16)',1],['rgb(84,94,38)',.55]])for(let i=0;i<4;i++){c.strokeStyle=col;c.fillStyle=col;this.frond(c,w.x,w.y,w.a+(i-1.5)*.5,(.024+.005*((i+1)%3))*ws,2,t,w.ph+i*1.7,amp,.0095*ws*ww);}}
  // the drawn line, then ink
  if(o.q.length){c.beginPath();c.moveTo(o.x,o.y);for(const q of o.q)c.lineTo(q[0],q[1]);c.strokeStyle='rgba(238,242,226,.55)';c.lineWidth=.0035*s;c.stroke();}
  for(const k of o.ink){const age=t-k.t,u=age/7.5,r=(.012+.045*Math.sqrt(u))*s*k.r;c.globalAlpha=.62*pow(1-u,1.6);const dx=sin(k.x*40+age*.4)*.01*u*s,dy=cos(k.y*40+age*.3)*.01*u*s;c.drawImage(inkSprite,k.x-r+dx,k.y-r+dy,r*2,r*2);}c.globalAlpha=1;
  this.octo(c,o,s,t);
  this.seapalm(c,s,t);
 }
 frond(c,x,y,a,l,d,t,ph,amp,w){const a2=a+sin(t*.9+ph+d)*amp*(3-d)*.6,ex=x+cos(a2)*l,ey=y+sin(a2)*l;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+cos(a)*l*.5,y+sin(a)*l*.5,ex,ey);c.stroke();
  if(d>0){this.frond(c,ex,ey,a2-.4,l*.8,d-1,t,ph+1,amp,w*.82);this.frond(c,ex,ey,a2+.44,l*.74,d-1,t,ph+2,amp,w*.82);}else{c.beginPath();c.ellipse(ex,ey,w*1.5,w*.85,a2,0,TAU);c.fill();}}
 limpet(c,l,R){const g=c.createRadialGradient(l.x-R*.2,l.y-R*.25,R*.1,l.x,l.y,R);g.addColorStop(0,'rgb(176,166,146)');g.addColorStop(1,'rgb(92,84,72)');c.fillStyle=g;c.beginPath();c.ellipse(l.x,l.y,R,R*.82,l.a,0,TAU);c.fill();c.strokeStyle='rgba(50,44,38,.35)';c.lineWidth=R*.08;for(let i=0;i<9;i++){const a=l.a+i/9*TAU;c.beginPath();c.moveTo(l.x+cos(a)*R*.2,l.y+sin(a)*R*.2);c.lineTo(l.x+cos(a)*R*.88,l.y+sin(a)*R*.74);c.stroke();}}
 mussel(c,m,s){const l=.036*s*m.k,w=.0165*s*m.k;c.save();c.translate(m.x,m.y);c.rotate(m.a);const g=c.createLinearGradient(0,-w,0,w);g.addColorStop(0,'rgb(70,84,108)');g.addColorStop(.5,'rgb(36,42,56)');g.addColorStop(1,'rgb(18,20,28)');c.fillStyle=g;
  c.beginPath();c.moveTo(-l/2,0);c.bezierCurveTo(-l*.3,-w*1.1,l*.35,-w*1.25,l/2,0);c.bezierCurveTo(l*.35,w*1.05,-l*.3,w*.8,-l/2,0);c.fill();
  c.strokeStyle='rgba(150,164,186,.22)';c.lineWidth=w*.09;for(let i=1;i<4;i++){c.beginPath();c.ellipse(-l*.2,0,l*.2*i,w*.36*i,0,-1.1,1.1);c.stroke();}c.fillStyle='rgba(176,176,184,.5)';dot(c,-l*.42,0,w*.22);c.restore();}
 shell(c,x,y,R,a){const g=c.createRadialGradient(x-R*.3,y-R*.35,R*.08,x,y,R);g.addColorStop(0,'rgb(98,90,110)');g.addColorStop(.55,'rgb(44,38,52)');g.addColorStop(1,'rgb(18,16,22)');c.fillStyle=g;dot(c,x,y,R);
  const ax=x+cos(a+2.4)*R*.28,ay=y+sin(a+2.4)*R*.28;c.strokeStyle='rgba(150,140,164,.4)';c.lineWidth=R*.08;c.beginPath();c.arc(lerp(x,ax,.4),lerp(y,ay,.4),R*.66,a+.6,a+4.6);c.stroke();c.beginPath();c.arc(lerp(x,ax,.8),lerp(y,ay,.8),R*.36,a+1,a+5.4);c.stroke();c.fillStyle='rgb(206,198,186)';dot(c,ax,ay,R*.15);}
 hermit(c,s,t){const h=this.herm,R=.03*s,e=1-h.w,a=h.ang,fx=h.x+cos(a)*R*.55,fy=h.y+sin(a)*R*.55;
  if(e>.03){for(const sd of[-1,1]){for(let k=0;k<2;k++){const st=h.walk*.28*sin(t*7+k*PI+(sd>0?PI:0)),a1=a+sd*(.8+k*.62)+st,a2=a+sd*(.15+k*.5)+st*.5,jx=fx+cos(a1)*R*.8*e,jy=fy+sin(a1)*R*.8*e;
     c.strokeStyle='rgb(140,58,40)';c.lineWidth=R*.2;c.beginPath();c.moveTo(fx,fy);c.lineTo(jx,jy);c.lineTo(jx+cos(a2)*R*.75*e,jy+sin(a2)*R*.75*e);c.stroke();c.fillStyle='rgb(122,170,200)';dot(c,jx,jy,R*.075);}
    c.strokeStyle='rgb(118,48,34)';c.lineWidth=R*.3;c.beginPath();c.moveTo(fx,fy);c.lineTo(fx+cos(a+sd*.3)*R*.7*e,fy+sin(a+sd*.3)*R*.7*e);c.stroke();
    c.strokeStyle='rgba(206,74,52,.9)';c.lineWidth=R*.05;const aa=a+sd*(.5+.12*sin(t*2.3+sd));c.beginPath();c.moveTo(fx,fy);c.quadraticCurveTo(fx+cos(aa)*R,fy+sin(aa)*R,fx+cos(aa+sd*.3)*R*1.7*e,fy+sin(aa+sd*.3)*R*1.7*e);c.stroke();
    c.fillStyle='rgb(16,14,14)';dot(c,fx+cos(a+sd*.55)*R*.42*e,fy+sin(a+sd*.55)*R*.42*e,R*.07);}}
  this.shell(c,h.x-cos(a)*R*.15,h.y-sin(a)*R*.15,R,a);}
 star(c,x,y,R,rot,t){const tone=k=>mixc(k,[72,68,72],this.dull*.55),dk=rgb(tone([46,28,60])),bs=rgb(tone([98,62,122])),hi=rgb(tone([160,122,182]));const arms=[],I=[.1,-.14,.05,.18,-.08];
  for(let j=0;j<5;j++){const a=rot+j*TAU/5,cu=.16*sin(t*.13*this.calm+j*2.1)+I[j];let px=x,py=y;const pts=[];for(let k=0;k<=10;k++){const u=k/10;pts.push([px,py,R*(.27*pow(1-u,.8)+.075)]);const an=a+cu*u*1.4;px+=cos(an)*R*.092;py+=sin(an)*R*.092;}arms.push(pts);}
  const pass=(col,f,ox,oy,al)=>{c.globalAlpha=al;c.fillStyle=col;c.beginPath();c.arc(x+ox,y+oy,R*.33*f,0,TAU);for(const p of arms)for(const q of p){c.moveTo(q[0]+ox+q[2]*f,q[1]+oy);c.arc(q[0]+ox,q[1]+oy,q[2]*f,0,TAU);}c.fill();};
  pass(dk,1,0,0,1);pass(bs,.84,-R*.018,-R*.022,1);pass(hi,.4,-R*.05,-R*.06,.5);c.globalAlpha=1;c.fillStyle=rgba([234,222,230],.85-this.dull*.35);
  for(const p of arms)for(let k=1;k<=10;k++){const q=p[k],pr=p[k-1];dot(c,q[0],q[1],R*.017);if(k<8){const dx=q[0]-pr[0],dy=q[1]-pr[1],l=hypot(dx,dy)||1,nx=-dy/l*q[2]*.55,ny=dx/l*q[2]*.55;dot(c,q[0]+nx,q[1]+ny,R*.012);dot(c,q[0]-nx,q[1]-ny,R*.012);}}
  for(let j=0;j<5;j++){const a=rot+(j+.5)*TAU/5;dot(c,x+cos(a)*R*.17,y+sin(a)*R*.17,R*.016);}c.fillStyle=rgba([244,226,206],.8);dot(c,x+R*.07,y-R*.04,R*.03);}
 anem(c,x,y,R,t){const op=this.ao,cl=1-sm(.1,.5,op);
  const g0=c.createRadialGradient(x-R*.15,y-R*.2,R*.1,x,y,R*.72);g0.addColorStop(0,'rgb(64,98,60)');g0.addColorStop(1,'rgb(26,42,28)');c.fillStyle=g0;dot(c,x,y,R*(.6+.1*op));
  if(op>.04){const N=[30,24,18],RI=[.5,.4,.3],LN=[.5,.46,.38],W=[.078,.07,.062],C=[[44,128,84],[66,160,104],[96,196,128]];
   for(let m=0;m<3;m++)for(let i=0;i<N[m];i++){const a=i/N[m]*TAU+m*.11,sw=.14*sin(t*.85*this.calm+i*.71+m*2)*this.calm,ln=R*LN[m]*op*(.86+.14*sin(i*3.7+m)),bx=x+cos(a)*R*RI[m],by=y+sin(a)*R*RI[m],ex=x+cos(a+sw*.5)*(R*RI[m]+ln),ey=y+sin(a+sw*.5)*(R*RI[m]+ln);
    tube(c,[[bx,by],[lerp(bx,ex,.5)+cos(a+1.57)*ln*sw*.4,lerp(by,ey,.5)+sin(a+1.57)*ln*sw*.4],[ex,ey]],R*W[m],R*W[m]*.5,rgb(C[m]));c.fillStyle='rgba(204,238,196,.85)';dot(c,ex-R*.008,ey-R*.01,R*W[m]*.2);}
   const rd=R*.4*(.5+.5*op),g=c.createRadialGradient(x-rd*.2,y-rd*.25,rd*.05,x,y,rd);g.addColorStop(0,'rgb(158,228,166)');g.addColorStop(.6,'rgb(74,176,112)');g.addColorStop(1,'rgb(40,120,78)');c.fillStyle=g;dot(c,x,y,rd);
   c.strokeStyle='rgba(24,80,50,.22)';c.lineWidth=R*.012;for(let i=0;i<20;i++){const a=i/20*TAU;c.beginPath();c.moveTo(x+cos(a)*rd*.3,y+sin(a)*rd*.3);c.lineTo(x+cos(a)*rd*.95,y+sin(a)*rd*.95);c.stroke();}
   c.fillStyle='rgb(204,236,190)';c.beginPath();c.ellipse(x,y,R*.095,R*.045,.5,0,TAU);c.fill();c.fillStyle='rgb(30,58,40)';c.beginPath();c.ellipse(x,y,R*.065,R*.02,.5,0,TAU);c.fill();}
  if(cl>.01){c.globalAlpha=cl;const g=c.createRadialGradient(x-R*.2,y-R*.25,R*.05,x,y,R*.62);g.addColorStop(0,'rgb(92,112,70)');g.addColorStop(.6,'rgb(56,74,46)');g.addColorStop(1,'rgb(28,40,26)');c.fillStyle=g;dot(c,x,y,R*.62);c.fillStyle='rgb(22,32,22)';dot(c,x+R*.02,y+R*.02,R*.09);
   for(const q of this.grit){c.fillStyle=q[2]>.5?'rgb(206,198,180)':'rgb(150,120,130)';dot(c,x+q[0]*R,y+q[1]*R,R*.03);}c.globalAlpha=1;}}
 abalone(c,x,y,R,rot,t){const fr=this.fr,b=R*.74;c.save();c.translate(x,y);c.rotate(rot);
  if(fr>.03){c.strokeStyle='rgb(16,14,14)';c.lineWidth=R*.022;for(let i=0;i<46;i++){const a=i/46*TAU,ex=cos(a)*R,ey=sin(a)*b,l=R*.1*fr*(.6+.4*sin(t*1.4*this.calm+i*1.3));c.beginPath();c.moveTo(ex*.97,ey*.97);c.lineTo(ex+cos(a)*l,ey+sin(a)*l);c.stroke();}}
  const g=c.createRadialGradient(-R*.3,-R*.25,R*.05,0,0,R*1.05);g.addColorStop(0,'rgb(158,92,70)');g.addColorStop(.5,'rgb(110,54,42)');g.addColorStop(1,'rgb(58,26,24)');c.fillStyle=g;c.beginPath();c.ellipse(0,0,R,b,0,0,TAU);c.fill();c.save();c.clip();
  for(let k=1;k<10;k++){const rx=R*(.12+.2*k);c.strokeStyle=k%2?'rgba(36,14,12,.26)':'rgba(220,160,130,.13)';c.lineWidth=R*.014;c.beginPath();c.ellipse(-R*.62+rx*.6,R*.08,rx,rx*.72,0,0,TAU);c.stroke();}
  for(const q of this.crust){c.fillStyle=q[3]>.55?'rgba(150,96,112,.38)':q[3]>.25?'rgba(74,94,52,.5)':'rgba(206,198,184,.7)';dot(c,q[0]*R,q[1]*R,R*q[2]*(q[3]>.25?1:.3));}
  c.restore();for(let i=0;i<5;i++){const a=-2.75+i*.36,hx=cos(a)*R*.78,hy=sin(a)*b*.78;c.fillStyle='rgb(196,150,128)';dot(c,hx,hy,R*.052);c.fillStyle='rgb(22,12,12)';dot(c,hx+R*.006,hy+R*.008,R*.028);}
  c.strokeStyle='rgba(255,224,204,.26)';c.lineWidth=R*.02;c.beginPath();c.ellipse(0,0,R*.97,b*.97,0,3.3,5);c.stroke();
  if(this.shine>.02&&this.ptr){const pa=atan2(this.ptr[1]-y,this.ptr[0]-x)-rot;c.globalCompositeOperation='lighter';[[90,214,194],[232,150,198],[150,220,140]].forEach((k,i)=>{c.strokeStyle=rgba(k,.5*this.shine);c.lineWidth=R*.05;c.beginPath();c.ellipse(0,0,R*(.95-i*.05),b*(.95-i*.05),0,pa-.5+i*.12,pa+.5+i*.12);c.stroke();});c.globalCompositeOperation='source-over';}
  c.restore();}
 octo(c,o,s,t){const u=lerp(.24,1,sm(.38,1,o.out)),dk=mixc([44,38,34],[66,22,20],u),bs=mixc([88,76,64],[142,54,38],u),hi=mixc([132,118,102],[212,122,88],u);
  const a=o.ang,hx=cos(a),hy=sin(a),sp=hypot(o.vx,o.vy),back=atan2(-o.vy,-o.vx),tr=min(sp*4/s,1),AA=[.35,1,1.65,2.3],arms=[];
  for(let i=0;i<8;i++){const sd=i<4?-1:1,k=i%4,a0=a+sd*AA[k],len=(.145+.012*((i*7)%4))*s*(.6+.4*u),n=14,cd=sd*(k%2?1:-1);let px=o.x+cos(a0)*.022*s,py=o.y+sin(a0)*.022*s,an=a0;const pts=[[px,py]];
   for(let j=1;j<=n;j++){const v=j/n;an+=cd*(.07+.2*(1-u))*v*1.6+.13*sin(t*.8*this.calm+i*1.9+v*3.4)*v;if(tr>.02)an+=adiff(an,back)*tr*.22*v;px+=cos(an)*len/n;py+=sin(an)*len/n;pts.push([px,py]);}arms.push(pts);}
  for(const p of arms)tube(c,p,.03*s,.0035*s,rgb(dk));
  c.save();c.translate(-.0025*s,-.003*s);for(const p of arms)tube(c,p,.022*s,.002*s,rgb(bs));c.translate(-.003*s,-.004*s);c.globalAlpha=.55;for(const p of arms)tube(c,p,.008*s,.0008*s,rgb(hi));c.restore();c.globalAlpha=1;
  c.fillStyle=rgba(hi,.5);for(const p of arms)for(let j=2;j<12;j+=2)dot(c,p[j][0],p[j][1],.0032*s*(1-j/16));
  const br=1+.035*sin(t*1.7),mx=o.x-hx*.052*s,my=o.y-hy*.052*s,rx=.06*s*br,ry=.045*s*br;blob(c,mx,my,rx,ry,a,dk,bs,hi);
  for(const q of this.specks){const lx=q[0]*rx,ly=q[1]*ry;c.fillStyle=q[3]?rgba(hi,.5):rgba(dk,.45);dot(c,mx+lx*hx-ly*hy,my+lx*hy+ly*hx,.0038*s*q[2]);}
  blob(c,o.x,o.y,.036*s,.039*s,a,dk,bs,hi);
  for(const sd of[-1,1]){const ex=o.x-hy*sd*.027*s+hx*.008*s,ey=o.y+hx*sd*.027*s+hy*.008*s;blob(c,ex,ey,.0115*s,.0115*s,0,dk,bs,hi);c.fillStyle='rgba(10,8,8,.92)';c.beginPath();c.ellipse(ex,ey,.0068*s,.0022*s,a+PI/2,0,TAU);c.fill();}}
 seapalm(c,s,t){const p=this.palm,L=this.L,bx=L.palm[0],by=L.palm[1],cx=bx+p.ox,cy=by+p.oy,wet=sm(0,.06,this.level-this.base(bx,by)),dry=1-wet;
  const ex=p.ox+.012*s,ey=p.oy+.02*s,lx=clamp(-p.vx*.03,-.05*s,.05*s),ly=clamp(-p.vy*.03,-.05*s,.05*s);
  c.strokeStyle='rgb(52,48,22)';c.lineWidth=.008*s;for(let i=0;i<9;i++){const a=i/9*TAU+.3;c.beginPath();c.moveTo(bx,by);c.lineTo(bx+cos(a)*.02*s,by+sin(a)*.017*s);c.stroke();}
  const mid=[lerp(bx,cx,.5)-p.oy*.12,lerp(by,cy,.5)+p.ox*.12];tube(c,[[bx,by],mid,[cx,cy]],.021*s,.014*s,'rgb(78,70,28)');c.save();c.translate(-.003*s,-.003*s);tube(c,[[bx,by],mid,[cx,cy]],.009*s,.006*s,'rgb(150,134,62)');c.restore();
  const K=[[128,106,36],[104,88,28],[154,130,52]],amp=(.03+.11*wet)*this.calm;
  for(let i=0;i<34;i++){const b=this.blades[i],sw=sin(t*1.1+i*1.3)*amp+sin(t*.37+i)*amp*.5,l=b.L*s,a=b.th+sw,tx=cx+cos(a)*l+ex*.55+lx,ty=cy+sin(a)*l+ey*.55+ly,qx=cx+cos(b.th+sw*.4)*l*.55-sin(b.th)*l*b.b+ex*.15,qy=cy+sin(b.th+sw*.4)*l*.55+cos(b.th)*l*b.b+ey*.15;
   const col=mixc(K[i%3],[92,84,50],dry*.3);c.fillStyle=rgb(mixc(col,[22,20,8],.6));ribbon(c,cx,cy,qx,qy,tx,ty,.0105*s);
   c.fillStyle=rgb(col);ribbon(c,cx-.0012*s,cy-.0016*s,qx-.0012*s,qy-.0016*s,tx,ty,.0078*s);
   c.strokeStyle=rgba([214,192,110],.3*wet+.14);c.lineWidth=.002*s;c.beginPath();c.moveTo(lerp(cx,qx,.35)-.002*s,lerp(cy,qy,.35)-.003*s);c.quadraticCurveTo(qx-.002*s,qy-.003*s,lerp(qx,tx,.75)-.0015*s,lerp(qy,ty,.75)-.002*s);c.stroke();}
  c.fillStyle='rgb(60,54,22)';dot(c,cx,cy,.013*s);c.fillStyle='rgba(170,152,76,.7)';dot(c,cx-.003*s,cy-.004*s,.005*s);}
 render(){const gl=this.gl;if(!gl)return;const t=this.t,U=this.U,L=this.L;gl.uniform1f(U.uT,t);gl.uniform1f(U.uL,this.level);
  gl.uniform1f(U.uGlare,still?0:1-sm(1.1,3.9,t-this.landT));gl.uniform3fv(U.uRip,this.rip);
  const ra=t-this.rueT;gl.uniform4f(U.uRue,L.rue[0]+sin(t*.5)*.01,L.rue[1],sm(0,1.3,ra)*(1-sm(4.4,6,ra)),L.rue[2]);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,this.cr);gl.drawArrays(gl.TRIANGLES,0,3);}
 tick(dt){if(!this.vis)return;if(still){if(!this.dirty)return;this.dirty=false;this.step(0);}else{this.t+=dt;this.step(dt);
   this.ema=lerp(this.ema,dt,.04);if(this.ema>.034&&this.qs>.55&&this.t>26){this.qs-=.15;this.ema=.016;this.resize();}}
  this.draw();this.render();}
}

function tend(k){if(S.st[k]!=='out'){S.st[k]='out';sync();}}
function sync(){for(const v of views){const el=v.el,low=S.tide===0;el.dataset.tide=['low','mid','high'][S.tide];
  el.querySelectorAll('.tide button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.t===S.tide)));
  el.querySelector('.h-a').textContent=low?'Small day.':'One essay, out of your head.';el.querySelector('.h-b').textContent=low?'Still counts.':'The rest can float today.';
  el.querySelector('.anchor .lab').textContent=low?'Anchor, smallest version':"This week's anchor";el.querySelector('.anchor .atext').textContent=low?'Write one bad sentence':'Finish the retreat essay draft';
  const b=el.querySelector('.drop');b.textContent=S.anchor?'Dropped it.':'Drop anchor';b.disabled=S.anchor;el.querySelector('.stretch').hidden=S.tide!==2;
  for(const k in NAMES){v.tg[k].dataset.st=S.st[k];v.tg[k].querySelector('i').textContent=STL[S.st[k]];}v.dirty=true;}}
function opening(){if(still)return;for(const v of views){v.landT=v.t;v.el.classList.remove('play');void v.el.offsetWidth;v.el.classList.add('play');}}

document.querySelectorAll('.dev').forEach(el=>{try{views.push(new View(el))}catch(e){console.error(e);el.classList.add('nogl')}});
sync();
document.getElementById('replay').addEventListener('click',opening);
document.getElementById('rue').addEventListener('click',()=>{for(const v of views){v.rueT=v.t;v.nextRue=v.t+44;if(still){v.rueT=v.t-2.5;v.dirty=true;}}});
const sb=document.getElementById('still');const setStill=on=>{still=on;sb.setAttribute('aria-pressed',String(on));document.body.classList.toggle('is-still',on);for(const v of views){v.dirty=true;v.el.classList.remove('play');v.landT=-99;}};
sb.addEventListener('click',()=>setStill(!still));if(still)setStill(true);
const st=document.createElement('style');st.textContent='.is-still .float{animation:none}';document.head.appendChild(st);
let last=0;function frame(now){const dt=min((now-last)/1000,.05)||0;last=now;if(!document.hidden)for(const v of views)v.tick(dt);requestAnimationFrame(frame);}
requestAnimationFrame(frame);opening();
})();
