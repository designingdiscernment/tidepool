// The Still Water pool. Light, date and ritual windows come from the clock in time.js.
import {clock,lightAt,weekOf,fmtDay,rituals,DEMO} from './time.js';
import {paintGlass,glassAt} from './seaglass.js';
import {startLoader,loaderMode,loaderCovers} from './loader.js';
import {initMeet} from './meet.js';
import {initShortcuts} from './shortcuts.js';
import {initNav,closeNav} from './nav.js';
import {store,WATER} from './data.js';
import {initDataMenu} from './datamenu.js';
import {anchorHTML,stripHTML} from './anchor.js';
import {initCheckin,openRitual,ritualLabel} from './rituals.js';
import {initSunday,openSunday,sundayRect} from './sunday.js';
import {initToday,paintToday,openTend} from './today.js';
import {initWeek,openLook,closeWeek,lookMode} from './week.js';
import {lookAt,hold,focus,camAt,detail,initFocus,enter as focusEnter,tendIn,planIn,tap as focusTap,step as focusStep,leave as focusLeave,paint as focusPaint} from './focus.js';
const TAU=Math.PI*2,PI=Math.PI,{sin,cos,hypot,atan2,exp,min,max,pow}=Math;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>max(a,min(b,x)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rgb=c=>`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`,rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const adiff=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
const RNG=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const dot=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};

const S={tide:1,lv:.6,small:false,look:{},anchor:false,st:{lead:'out',body:'settled',voice:'settled',wealth:'tucked',play:'out',home:'settled'}};
// What each of the four looks asks of its creature. Steady is the pool as designed; every value here equals the old 'settled' one.
const AO={thriving:1,steady:.6,resting:.32,dormant:.05},FR={thriving:1,steady:1,resting:.5,dormant:0},DULL={thriving:0,steady:.45,resting:.6,dormant:.8},HW={thriving:0,steady:0,resting:.55,dormant:1};
const WAVE={up:1300,hold:200,back:1500,dry:3600};   // the wave, in ms: in, over and out within three seconds; the rock dries after
const PALE={thriving:0,steady:0,resting:.22,dormant:.55},REST={thriving:-.3,steady:0,resting:.5,dormant:1};
const AA=[.35,1,1.65,2.3]; // octopus arm angles off its heading, per side
const NAMES={lead:'Leadership',body:'Strong body',voice:'My voice',wealth:'Quiet wealth',play:'Connection and play',home:'Home and harbor'};
const TIPS={lead:'Tend Leadership: hold the sea star until its arms take grip',body:'Tend Strong body: a wave bends the sea palm',voice:'Tend My voice: the octopus inks a line',wealth:'Tend Quiet wealth: slide across the abalone to catch the shine',play:'Tend Connection and play: brush the anemone and the clownfish comes out',home:'Tend Home and harbor: set the spare shell by the hermit crab'};
// shell palettes: light, base, dark, whorl line. Black turban, brown turban, olive, pale.
const SHP=[[[98,90,110],[44,38,52],[18,16,22],[150,140,164]],[[168,132,92],[104,72,44],[42,28,18],[214,184,140]],[[134,136,104],[74,78,54],[26,30,20],[180,184,150]],[[176,150,140],[112,84,78],[48,34,32],[220,196,184]]];
let still=matchMedia('(prefers-reduced-motion: reduce)').matches||new URLSearchParams(location.search).has('still');
const views=[];
let LIGHT=lightAt(clock.date);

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

// SURGE is the wave. It is compiled as a second program, used only while a wave is in, so the resting pool's code and pixels never change.
const FS=`#version 300 es
precision highp float;
uniform vec2 uRes,uSize,uOff;uniform vec4 uView;uniform vec3 uLd,uSun,uAmb,uSky,uCaust,uCre,uWater,uSpec,uGlow[6];uniform vec2 uShadow;uniform mat2 uCM;uniform float uNight,uWave,uGlowR;uniform float uT,uL,uGlare,uMd;uniform vec4 uP[12];uniform vec4 uWet[6];uniform vec4 uBand;uniform vec2 uAmt;uniform vec3 uDen;uniform vec4 uLedge;uniform vec3 uRip[10];uniform vec4 uRue;uniform sampler2D uTex;uniform vec3 uCam;uniform vec4 uFoc;uniform float uSea;uniform vec2 uHd;out vec4 o;
#ifdef SURGE
uniform vec3 uSurge;
#endif
// focus: gB blurs and dims away from the pillar in focus, gD adds detail near it. Both are 0 at the surface.
float gB=0.,gD=0.,gBias=0.;
#define TX(p) texture(uTex,((((p)-uCam.xy)/uCam.z)*uMd+uOff)/uRes,gBias)
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(.8,-.6,.6,.8)*p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
float ledS(vec2 q){return dot(q-uLedge.xy,uLedge.zw)+.05*(vn(q*9.)-.5);}
float ledR(vec2 q){return smoothstep(uDen.z*1.3,uDen.z*1.05,length(q-uDen.xy));}
float base(vec2 q){float h=.86;for(int i=0;i<12;i++){vec4 P=uP[i];vec2 d=q-P.xy;h-=P.w*exp(-dot(d,d)/(P.z*P.z));}
 vec2 e=min(q-uView.xy,uView.zw-q);float ed=-log(exp(-26.*e.x)+exp(-26.*e.y))/26.+.07*(vn(q*3.3)-.5);h+=.42*smoothstep(.13,0.,ed);
 h+=uAmt.x*smoothstep(uBand.y,uBand.x,q.y)+uAmt.y*smoothstep(uBand.z,uBand.w,q.y);return max(h,.03);}
float H(vec2 q){float h=base(q)+.12*(fbm(q*4.5)-.47)+.035*(vn(q*21.)-.5)*(1.-gB);float m=smoothstep(-.006,.006,ledS(q))*ledR(q);return mix(h,max(h,.70+.05*vn(q*13.)),m);}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float vor(vec2 p,float t){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 c=.5+.42*sin(t+6.283*h2(i+g));float d=length(g+c-f);if(d<a){b=a;a=d;}else if(d<b){b=d;}}return b-a;}
float caust(vec2 p,float t){p+=.55*vec2(vn(p*.8+t*.11),vn(p*.8+9.-t*.09));float e1=vor(p,t*.5),e2=vor(p*1.73+11.,t*.66+3.);float c=smoothstep(.22,0.,e1)*.72+smoothstep(.16,0.,e2)*.4;return c*c;}
// The ocean lies past the top of the rock, out of the resting frame. uSea is where the shore sits, in pool units; the sea is above it.
// seaD: how far past the water's edge a point is. The edge follows the rock and laps; its reach stays inside the .11 kept clear below uSea.
float seaD(vec2 q,float t){return uSea+.11*(fbm(vec2(q.x*2.3,3.7))-.47)+.03*(vn(q*11.)-.5)+.02*sin(t*.55+q.x*1.7)+.01*sin(t*.93-q.x*3.1+1.)-q.y;}
// uSurge is the wave: x how far past its shore the sea has run, y how much it churns, z how wet it has left everything.
vec3 sea(vec3 rock,vec2 q,vec2 wg,vec2 rg,vec3 Ld,float t){
#ifdef SURGE
 float d0=seaD(q,t),run=uSurge.x,d=d0+run+min(run,.5)*(.55*(vn(vec2(q.x*2.1,5.+t*.12))-.5)+.16*(vn(vec2(q.x*7.,t*.3))-.5)),clr=smoothstep(uSea+.11,uSea+.075,q.y);
#else
 float d=seaD(q,t),clr=smoothstep(uSea+.11,uSea+.075,q.y);
#endif
 rock*=1.-.45*clr*smoothstep(-.075,-.005,d);
#ifdef SURGE
 if(d<=0.){if(uSurge.z<=0.)return rock;   // what the wave leaves as it slides back: a wet edge and scraps of foam that melt
  vec2 lq=q+.075*(vec2(fbm(q*6.),fbm(q*6.+31.))-.47);float bits=smoothstep(.5,.72,fbm(lq*vec2(21.,13.)))*(.45+.55*smoothstep(.35,.6,fbm(q*52.)))*smoothstep(.46,.64,fbm(q*4.+3.))*smoothstep(1.-uSurge.z,1.3-uSurge.z,fbm(q*17.)+.2);
  return mix(rock*(1.-.3*smoothstep(-.09,0.,d)),(uAmb+uSun*.5)*vec3(.84,.93,.9),bits*.42*uSurge.z);}
#else
 if(d<=0.)return rock;
#endif
 vec2 w1=q+.07*vec2(vn(q*2.2+t*.05),vn(q*2.2+9.-t*.04));
 float ph=w1.y*24.-t*.85+2.4*vn(vec2(w1.x*1.5,t*.05)),far=smoothstep(.05,.5,d),swell=sin(ph)*.6+sin(ph*.53+w1.x*4.+t*.2)*.4;
#ifdef SURGE
 float front=pow(.5+.5*sin(ph),5.),dep=(run>0.?max(d0,0.)+clamp(d-max(d0,0.),0.,.085+.1*uSurge.y):d)*(1.+.5*vn(q*5.));
#else
 float front=pow(.5+.5*sin(ph),5.),dep=d*(1.+.5*vn(q*5.));
#endif
 vec3 deep=mix(vec3(.016,.1,.11),vec3(.007,.052,.08),far)*uWater*(1.+.38*swell);
 vec3 c=rock*exp(-dep*vec3(15.,7.,7.5))+deep*(1.-exp(-dep*9.));
 c+=caust(uCM*(q*6.+wg*.3),t)*uCaust*exp(-dep*9.)*.55;
 vec3 sn=normalize(vec3(-(wg*2.4+rg*5.+vec2(.05*cos(ph*.5+w1.x*6.),.2*cos(ph))),1.));
 c=mix(c,uSky,.02+.13*length(sn.xy))+pow(max(dot(reflect(-Ld,sn),vec3(0.,0.,1.)),0.),70.)*uSpec*.7;
 // foam: a torn wash at the edge, lace stretched out behind it, and broken crests farther out
 vec2 fq=q+.075*(vec2(fbm(q*6.+t*.06),fbm(q*6.+31.-t*.05))-.47)+.012*(vec2(vn(q*34.),vn(q*34.+7.))-.5);fq.y=fq.y*.72-t*.012;
 float fine=fbm(q*30.+vec2(t*.12,-t*.2)),patchy=smoothstep(.36,.6,fbm(q*4.5+vec2(3.,-t*.05)));
 float l1=smoothstep(.17+.12*fine,.0,vor(fq*15.,t*.4)),l2=smoothstep(.2,.0,vor(fq*33.+5.,t*.6));
 float lace=(l1*.8+l2*.4)*smoothstep(.2,.55,fine+.12);
 float reach=.07+.09*vn(vec2(q.x*4.,t*.12)),edge=smoothstep(.05,.0,d)*smoothstep(.22,.6,fine+.35*smoothstep(.022,.0,d));
 float crest=front*smoothstep(.3,.62,vn(vec2(w1.x*3.2+t*.05,floor(ph/6.283)*7.3))),torn=smoothstep(.36,.62,fine);
 float foam=edge+lace*(smoothstep(reach*1.9,.0,d)*.85+patchy*.2*smoothstep(.02,.12,d)+crest*.5)+crest*torn*(.75-.3*far);
#ifdef SURGE
 // the wave itself: a thick torn front, whitewater behind it, and streaks pulled along by the run
 if(run>0.){float str=fbm(vec2(q.x*13.+2.*vn(q*3.),q.y*3.4-run*3.2)),w0=smoothstep(.2,.0,d)*smoothstep(.2,.52,fine+.3*smoothstep(.07,.0,d));
  float swirl=fbm(q*vec2(3.1,2.3)+.9*vec2(fbm(q*2.+t*.1),fbm(q*2.+8.-t*.08))),mass=smoothstep(.45,.72,swirl+.22*(fine-.47)),thin=smoothstep(.5,.72,fbm(q*3.4+vec2(11.,-t*.06)));
  foam=max(foam*mix(1.,.15+.85*thin,smoothstep(.12,.4,d)),uSurge.y*(w0*1.15+smoothstep(.62,.06,d)*smoothstep(.4,.68,str)*.8+mass*smoothstep(.25,.6,fine+.1)*.6));}
#endif
 c=mix(c,(uAmb+uSun*.5)*vec3(.84,.93,.9),clamp(foam,0.,1.)*.72);
 // the headline sits top left: the water is darker behind it, so it always reads
 vec2 hs=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes;c*=1.-.46*smoothstep(uHd.x+.12,uHd.x,hs.x)*smoothstep(uHd.y+.09,uHd.y,hs.y);
 return mix(rock,c,smoothstep(0.,.006,d));}
void main(){
 vec2 fc=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);vec2 q=((fc-uOff)/uMd)*uCam.z+uCam.xy;float t=uT;
 float fdist=length(q-uFoc.xy);gB=uFoc.w*smoothstep(uFoc.z,uFoc.z*2.6,fdist);gD=uFoc.w*(1.-smoothstep(uFoc.z*.8,uFoc.z*2.,fdist));gBias=gB*3.5;
 float LV=uL;{float ws=0.,wd=0.;for(int i=0;i<6;i++){vec2 dw=q-uWet[i].xy;float w=exp(-dot(dw,dw)/(uWet[i].z*uWet[i].z));ws+=w;wd+=w*uWet[i].w;}LV+=wd/max(1.,ws);}
 float d0=LV-H(q);float under=smoothstep(0.,.012+.05*gB,d0);
 vec2 wg=vec2(vn(q*8.+vec2(t*.35,t*.1))-.5,vn(q*8.+vec2(31.7-t*.12,t*.31))-.5)+.5*vec2(vn(q*19.-vec2(t*.5,0.))-.5,vn(q*19.+vec2(7.,t*.45))-.5);wg*=uWave;
 vec2 rg=vec2(0.);
 for(int i=0;i<10;i++){vec3 R=uRip[i];float age=t-R.z;if(age<0.||age>4.5)continue;vec2 dv=q-R.xy;float d=length(dv)+1e-4;float fr=age*.2;float w=(d-fr)/(.03+age*.012);rg+=dv/d*sin((d-fr)*140.)*exp(-age*1.15)*exp(-w*w);}
 vec2 q2=q+(wg*.02+rg*.03)*clamp(d0*5.,0.,1.)*under;
 float h=H(q2);float e=.0035;vec2 qr=mat2(.8,-.6,.6,.8)*q2;float fk=1.-gB;float mx=(H(q2+vec2(e,0.))-h)/e+(vn(qr*150.)-.5)*1.1*fk+(vn(qr.yx*260.+3.)-.5)*.7*fk,my=(H(q2+vec2(0.,e))-h)/e+(vn(qr*150.+5.)-.5)*1.1*fk+(vn(qr.yx*260.+8.)-.5)*.7*fk;
 if(gD>0.){mx+=(vn(qr*560.)-.5)*.9*gD;my+=(vn(qr*560.+9.)-.5)*.9*gD;}
 vec3 n=normalize(vec3(-mx,-my,2.2));vec3 Ld=normalize(uLd);float diff=clamp(dot(n,Ld),0.,1.);
 float a1=fbm(q2*6.+3.),a2=fbm(q2*11.+20.);
 vec3 alb=mix(vec3(.16,.155,.145),vec3(.31,.29,.25),a1);
 alb=mix(alb,vec3(.44,.38,.22),smoothstep(.84,1.02,h)*smoothstep(.5,.68,a2)*.6);
 vec2 g=q2*72.;vec2 gi=floor(g);vec2 gp=fract(g)-.5-(vec2(hash(gi+3.1),hash(gi+7.7))-.5)*.6;float bl=length(gp);
 float bz=smoothstep(.56,.72,h)*smoothstep(1.08,.9,h)*step(.6,hash(gi))*smoothstep(.42,.58,fbm(q2*5.+50.))*(1.-gB);
 alb=mix(alb,vec3(.60,.58,.52),bz*smoothstep(.24,.13,bl)*.6);alb*=1.-bz*smoothstep(.08,.03,bl)*.6;
 alb=mix(alb,vec3(.55,.32,.42),smoothstep(.58,.40,h)*smoothstep(.48,.62,fbm(q2*7.+70.))*.75);
 alb=mix(alb,vec3(.19,.24,.11),smoothstep(.76,.5,h)*smoothstep(.45,.65,fbm(q2*9.+90.))*.6);
 float wet=smoothstep(LV+.09,LV+.005,h);alb*=mix(1.,.6,wet);
 vec3 col=alb*(uAmb+uSun*(1.08*diff))*mix(1.,.8,smoothstep(.5,.1,h));
 float s=ledS(q2),lr=ledR(q2);float lm=smoothstep(-.006,.006,s)*lr;col*=1.-.62*(1.-lm)*smoothstep(-.08,0.,s)*lr;
 vec4 c=TX(q2)*(1.-lm);
 vec2 so=uShadow*(1.+under*d0*2.5);float sh=0.;
 sh+=TX(q2-so+vec2(.004,0.)).a+TX(q2-so-vec2(.004,0.)).a+TX(q2-so+vec2(0.,.004)).a+TX(q2-so-vec2(0.,.004)).a;
 col*=1.-.48*(sh*.25)*(1.-lm);
 col=col*(1.-c.a)+c.rgb*uCre;
 float dep=max(LV-h,0.)*(1.-.4*c.a);
 vec3 w=col*exp(-dep*vec3(3.4,1.5,1.9))+vec3(.012,.055,.05)*uWater*(1.-exp(-dep*3.));
 w+=mix(caust(uCM*(q2*7.5),t),.09,gB*.85)*uCaust*exp(-dep*2.2)*(.4+.6*diff);
 vec3 sn=normalize(vec3(-(wg*1.5+rg*5.),1.));
 float gl=pow(max(dot(reflect(-Ld,sn),vec3(0.,0.,1.)),0.),60.);
 w=mix(w,uSky,.025+.09*length(sn.xy))+gl*uSpec;
 vec2 rp=(q+wg*.05+rg*.06-uRue.xy)/uRue.w;float rd=length(rp*vec2(1.,.85))-.5;
 for(int i=0;i<2;i++){float ex=i==0?-.36:.36;float ee=abs(rp.x-ex)-.2*(rp.y+.98)/.62;rd=min(rd,max(ee,rp.y+.3));}
 rd=min(rd,length((rp-vec2(0.,.95))*vec2(.72,.6))-.7);
 w=mix(w,w*.4+vec3(.015,.025,.025),smoothstep(.07,-.07,rd)*uRue.z*.62);
 w+=smoothstep(0.,.008,d0)*smoothstep(.03,.008,d0)*.07*uSun;
 vec3 dry=col+pow(max(dot(reflect(-Ld,n),vec3(0.,0.,1.)),0.),26.)*wet*.3*uSun;dry=mix(dry,vec3(dot(dry,vec3(.3,.6,.1))),.2);
 vec3 outc=mix(dry,w,under);
#ifndef SURGE
 if(q.y<uSea+.11)
#endif
 outc=sea(outc,q,wg,rg,Ld,t);
 float gw=0.;for(int i=0;i<6;i++){vec2 gd=q2-uGlow[i].xy;gw+=uGlow[i].z*exp(-dot(gd,gd)/(uGlowR*uGlowR));}outc+=vec3(.62,.66,.3)*gw*uNight*.22;
 outc=mix(outc,vec3(.82,.87,.84)*(.94+.08*vn(q*3.+t*.2)),uGlare*.94);
 if(uFoc.w>0.){outc=mix(outc,vec3(dot(outc,vec3(.3,.59,.11))),gB*.3);outc*=(1.-.42*gB)*(1.+.06*gD);}
 vec2 vq=fc/uRes-.5;outc*=1.-(.3+.25*uNight)*dot(vq,vq);
 o=vec4(outc,1.);}`;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

function tube(c,pts,w0,w1,col){c.strokeStyle=col;c.lineCap='round';const n=pts.length-1;for(let i=0;i<n;i++){c.lineWidth=lerp(w0,w1,i/n);c.beginPath();c.moveTo(pts[i][0],pts[i][1]);c.lineTo(pts[i+1][0],pts[i+1][1]);c.stroke();}}
function blob(c,x,y,rx,ry,rot,dk,bs,hi){const g=c.createRadialGradient(x-rx*.35,y-ry*.45,rx*.05,x,y,max(rx,ry)*1.05);g.addColorStop(0,rgb(hi));g.addColorStop(.45,rgb(bs));g.addColorStop(1,rgb(dk));c.fillStyle=g;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);c.fill();}
function ribbon(c,x0,y0,qx,qy,x1,y1,W){const A=[],B=[];for(let i=0;i<=8;i++){const v=i/8,m=1-v,x=m*m*x0+2*m*v*qx+v*v*x1,y=m*m*y0+2*m*v*qy+v*v*y1,dx=2*m*(qx-x0)+2*v*(x1-qx),dy=2*m*(qy-y0)+2*v*(y1-qy),l=hypot(dx,dy)||1,w=W*(.22+.78*sin(PI*pow(v,.55)));A.push([x-dy/l*w,y+dx/l*w]);B.push([x+dy/l*w,y-dx/l*w]);}c.beginPath();A.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));for(let i=8;i>=0;i--)c.lineTo(B[i][0],B[i][1]);c.closePath();c.fill();}
const inkSprite=(()=>{const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(24,18,18,1)');g.addColorStop(.5,'rgba(24,18,18,.55)');g.addColorStop(1,'rgba(24,18,18,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return k})();

class View{
 constructor(el){this.el=el;this.name=el.dataset.layout;const L=this.L=LAY[this.name],s=L.cs;
  this.frame=el.querySelector('.frame');this.cr=el.querySelector('.cr');this.glc=el.querySelector('.gl');this.ctx=this.cr.getContext('2d');
  this.t=20;this.level=S.lv;this.wl={};this.pl={};this.lo={};for(const k in NAMES){this.wl[k]=WATER[S.look[k]];this.pl[k]=PALE[S.look[k]];this.lo[k]=0;}this.rs=REST[S.look.body];this.rip=new Float32Array(30).fill(-99);this.ri=0;this.calm=1;this.dirty=true;this.vis=true;this.qs=1;this.ema=.016;
  this.lx=L.den[0]+L.ldir[0]*L.loff;this.ly=L.den[1]+L.ldir[1]*L.loff;
  this.pan=[0,0];this.pv=[0,0];this.pg=null;
  this.palm={ox:-.012*s,oy:-.02*s,vx:0,vy:0,drag:false,peak:0};
  const hm=this.home();this.oct={x:hm[0],y:hm[1],vx:0,vy:0,ang:atan2(-L.ldir[1],-L.ldir[0]),out:.38,q:[],ink:[],marks:[],cur:null,idle:9,lead:-1,sec:-1,fl:0,hes:0,ar:0,lx:0,ly:0,arms:[]};
  this.herm={x:L.herm[0],y:L.herm[1],ang:.6,walk:0,ph:0,w:0,hb:[L.herm[0],L.herm[1]],R:.03*s,pal:0,seek:false,dec:0};this.fish={a:.8,x:L.anem[0],y:L.anem[1],ang:2.4,sp:0,vis:0};this.grip=0;this.gripAuto=false;this.curl=0;this.rch=0;this.rchArm=false;this.brush=0;this.sweep=0;this.sheenA=0;this.sheenT=-99;this.pearl=0;this.done=false;this.ao=1;this.fr=0;this.dull=0;this.shine=0;this.ptr=null;this.rueT=-99;this.landT=-99;this.nextRue=this.t+16;
  this.initGL();this.scatter();this.empties=[];this.spare=this.mkSpare(.036*s,1);this.spare.op=1;this.mkTags();this.bind();
  this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(el);this.resize();
 }
 dispose(){this.dead=true;this.ro.disconnect();if(this.gl){const x=this.gl.getExtension('WEBGL_lose_context');x&&x.loseContext();}}
 base(x,y){const L=this.L;let h=.86;for(const P of L.P){const dx=x-P[0],dy=y-P[1];h-=P[3]*exp(-(dx*dx+dy*dy)/(P[2]*P[2]));}
  const V=this.vb,ed=min(x-V[0],y-V[1],V[2]-x,V[3]-y);h+=.42*sm(.11,0,ed);h+=L.amt[0]*sm(L.band[1],L.band[0],y)+L.amt[1]*sm(L.band[2],L.band[3],y);return max(h,.03);}
 ledge(x,y){return (x-this.lx)*this.L.ldir[0]+(y-this.ly)*this.L.ldir[1];}
 reach(x,y){const D=this.L.den;return this.base(x,y)<this.level-.10&&!(this.ledge(x,y)>-.025&&hypot(x-D[0],y-D[1])<D[2]*1.3);}
 alen(i){return(.145+.012*((i*7)%4))*this.L.cs*(.6+.4*lerp(.24,1,sm(.38,1,this.oct.out)));}
 home(){const L=this.L,s=L.cs,k=this.lo.voice>.5?-.012:S.look.voice==='thriving'?-.03:.03;return[L.den[0]+L.ldir[0]*k*s,L.den[1]+L.ldir[1]*k*s];}
 // pick the program: 0 the pool at rest, 1 the same pool with the wave in it
 use(n){const gl=this.gl,pr=this.prs[n]||(this.prs[n]=this.mk(FS.replace('es\n','es\n#define SURGE\n')));if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr)||'shader');
  gl.useProgram(pr);this.pn=n;const U=this.U=pr.U||(pr.U={});if(!U.uT)for(const n of['uLd','uSun','uAmb','uSky','uCaust','uCre','uWater','uSpec','uGlow','uShadow','uCM','uNight','uWave','uGlowR','uView','uOff','uMd','uRes','uSize','uT','uL','uWet','uGlare','uP','uBand','uAmt','uDen','uLedge','uRip','uRue','uTex','uCam','uFoc','uSea','uHd','uSurge'])U[n]=gl.getUniformLocation(pr,n==='uP'||n==='uRip'||n==='uGlow'?n+'[0]':n);}
 // have the wave ready before it is needed, so it doesn't stutter as it starts
 warm(){if(!this.gl||still||this.prs[1])return;this.prs[1]=this.mk(FS.replace('es\n','es\n#define SURGE\n'));
  // the first draw is the slow one: do it on a single pixel, which the next frame paints over
  setTimeout(()=>{const gl=this.gl;if(!gl||this.dead||this.pn)return;try{this.use(1);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,1,1);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST);}catch(e){console.warn(e);}this.use(0);this.fixed();this.sized();this.dirty=true;},1500);}
 // what never changes from frame to frame
 fixed(){const gl=this.gl;
  const L=this.L,P=new Float32Array(48);L.P.forEach((p,i)=>P.set(p,i*4));for(let i=L.P.length;i<12;i++)P.set([-9,-9,.1,0],i*4);
  gl.uniform4fv(this.U.uP,P);gl.uniform4fv(this.U.uBand,L.band);gl.uniform2fv(this.U.uAmt,L.amt);gl.uniform3fv(this.U.uDen,L.den);gl.uniform4f(this.U.uLedge,this.lx,this.ly,L.ldir[0],L.ldir[1]);gl.uniform1i(this.U.uTex,0);}
 initGL(){const gl=this.gl=this.glc.getContext('webgl2',{antialias:false,alpha:false});if(!gl){this.el.classList.add('nogl');return;}
  const sh=(ty,src)=>{const x=gl.createShader(ty);gl.shaderSource(x,src);gl.compileShader(x);return x};
  this.mk=src=>{const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,src));gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);return pr;};
  try{this.prs=[this.mk(FS),null];this.use(0);}
  catch(e){console.warn(e);this.gl=null;this.el.classList.add('nogl');return;}
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  this.fixed();
  this.glc.addEventListener('webglcontextlost',e=>{e.preventDefault();this.gl=null;if(!this.dead)this.el.classList.add('nogl');});
 }
 resize(){const r=this.el.getBoundingClientRect();if(!r.width)return;const d=min(devicePixelRatio||1,1.5,Math.sqrt(2.6e6/(r.width*r.height)))*this.qs;const w=max(2,Math.round(r.width*d)),h=max(2,Math.round(r.height*d));
  for(const c of[this.cr,this.glc]){c.width=w;c.height=h;}this.cw=w;this.ch=h;
  // the pool keeps its shape: it is fitted inside the window and centered, and bare rock fills the rest
  this.W=r.width;this.H=r.height;const cm=this.cssMd=min(r.width/this.sx,r.height/this.sy);this.cox=(r.width-this.sx*cm)/2;this.coy=(r.height-this.sy*cm)/2;this.md=cm*w/r.width;this.ox=this.cox*w/r.width;this.oy=this.coy*h/r.height;
  this.vb=[-this.cox/cm,-this.coy/cm,this.sx+this.cox/cm,this.sy+this.coy/cm];this.seaY=this.vb[1]-.11;const f=this.frame.style;f.left=this.cox+'px';f.top=this.coy+'px';f.setProperty('--fx',this.cox+'px');f.setProperty('--fy',this.coy+'px');f.width=this.sx*cm+'px';f.height=this.sy*cm+'px';
  if(this.gl)this.sized();this.dirty=true;}
 sized(){const gl=this.gl,U=this.U,w=this.glc.width,h=this.glc.height;gl.viewport(0,0,w,h);gl.uniform2f(U.uRes,w,h);gl.uniform2f(U.uSize,this.sx,this.sy);gl.uniform2f(U.uOff,this.ox,this.oy);gl.uniform4fv(U.uView,this.vb);gl.uniform1f(U.uMd,this.md);gl.uniform1f(U.uSea,this.seaY);this.name==='phone'?gl.uniform2f(U.uHd,.88,.15):gl.uniform2f(U.uHd,.37,.2);}
 scatter(){const L=this.L,s=L.cs,r=RNG(this.name==='desk'?7:19);this.sx=this.name==='desk'?1.6:1;this.sy=this.name==='desk'?1:2.164;this.vb=[0,0,this.sx,this.sy];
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
 mkTags(){const ui=this.el.querySelector('.ui');this.tg={};for(const k in NAMES){const live=true;const e=document.createElement('button');e.type='button';e.title='Go into '+NAMES[k];
  e.className='tag k-'+k;e.innerHTML=`<span class="pip"></span><b>${NAMES[k]}</b><i></i>`;const p=this.L.tags[k];e.style.left=p[0]/(this.name==='desk'?1.6:1)*100+'%';e.style.top=p[1]/(this.name==='desk'?1:2.164)*100+'%';ui.appendChild(e);this.tg[k]=e;
  if(live)e.addEventListener('click',()=>focusEnter(k));}}
 tapTend(k){const L=this.L,s=L.cs;if(k==='body'){if(still){tend('body');return;}this.palm.vx+=.95*s;this.palm.vy+=.55*s;this.palm.peak=1;}
  else if(k==='voice'){if(still){tend('voice');return;}const o=this.oct,cx=L.den[0]-L.ldir[0]*.07*s,cy=L.den[1]-L.ldir[1]*.07*s;o.cur=o.cur||[];for(let i=0;i<=12;i++){const a=i/12*TAU*1.15+1,x=cx+cos(a)*.06*s*(1+i*.03),y=cy+sin(a)*.045*s;if(this.reach(x,y))o.q.push([x,y]);}
   if(!o.q.length){tend('voice');}this.ripple(cx,cy);}
  if(k==='lead'){if(still){tend('lead');return;}this.gripAuto=true;this.ripple(L.star[0],L.star[1]);}
  else if(k==='wealth'){if(still){tend('wealth');return;}this.sheenT=this.t;}
  else if(k==='play'){if(still){tend('play');return;}this.curl=1;this.rchArm=true;this.ripple(L.anem[0],L.anem[1]);}
  else if(k==='home'){const h=this.herm,sp=this.spare;let gx=h.x+cos(h.ang)*(h.R+sp.R)*1.6,gy=h.y+sin(h.ang)*(h.R+sp.R)*1.6;if(this.base(gx,gy)>this.level-.03){gx=sp.x;gy=sp.y;}
   if(still){sp.x=gx;sp.y=gy;this.moveIn();return;}sp.gx=gx;sp.gy=gy;sp.go='seek';}}
 mkSpare(R,pal){const L=this.L,s=L.cs,[bx,by]=this.herm.hb;let best=null,bb=9;
  for(let i=0;i<48;i++){const a=.5+i*2.4,d=(.065+.01*(i%4))*s,x=bx+cos(a)*d,y=by+sin(a)*d;if(x<.04||y<.04||x>this.sx-.04||y>this.sy-.04)continue;
   if([L.star,L.anem,L.abal,L.palm,L.den].some(p=>hypot(x-p[0],y-p[1])<.1*s))continue;if(this.empties.some(e=>hypot(x-e.x,y-e.y)<.035*s))continue;const b=this.base(x,y);if(b<bb){bb=b;best=[x,y,i];}}
  if(!best)best=[bx+.07*s,by,0];return{x:best[0],y:best[1],R,pal,a:best[2]*1.3,op:0,hx:best[0],hy:best[1],go:null};}
 moveIn(){const h=this.herm,sp=this.spare,s=this.L.cs;this.empties.push({x:h.x,y:h.y,R:h.R,pal:h.pal,a:h.ang+2.2});if(this.empties.length>3)this.empties.shift();
  h.R=sp.R;h.pal=sp.pal;h.hb=[sp.x,sp.y];h.ph=PI/2;h.seek=false;if(still){h.x=sp.x;h.y=sp.y;}this.ripple(sp.x,sp.y);
  this.spare=this.mkSpare(min(h.R*1.1,.04*s),(h.pal+1)%SHP.length);tend('home');this.dirty=true;}
 hit(x,y){const L=this.L,s=L.cs,p=this.palm,sp=this.spare;if(hypot(x-L.palm[0]-p.ox,y-L.palm[1]-p.oy)<.11*s)return'palm';
  if(sp&&hypot(x-sp.x,y-sp.y)<sp.R+.02*s)return'shell';if(hypot(x-L.star[0],y-L.star[1])<.095*s)return'star';
  if(hypot(x-L.abal[0],y-L.abal[1])<.09*s)return'abal';if(hypot(x-L.anem[0],y-L.anem[1])<.085*s)return'anem';return null;}
 qp(e){const r=this.glc.getBoundingClientRect(),x=(e.clientX-r.left-this.cox)/this.cssMd,y=(e.clientY-r.top-this.coy)/this.cssMd,z=this.cz||1,T=this.T||[0,0];return[x/z+T[0],y/z+T[1]];}
 // Sliding the pool: bare rock is the handle. pan is how far the whole pool has been moved, in px; pg is where it is gliding to.
 // It only applies at the surface: going into a creature or a ritual eases it away, and coming back returns to it.
 free(){return!focus.key&&!focus.held&&!this.rp&&!document.body.matches('.in-ritual,.sd-on,.in-week');}
 // how far it slides: [sideways, up, down]. Down goes farther, to bring the ocean in.
 panMax(){return this.name==='phone'?[.34*this.W,.34*this.H,.44*this.H]:[.36*this.W,.28*this.H,.5*this.H];}
 panIn(i,v){const m=this.panMax();return i?clamp(v,-m[1],m[2]):clamp(v,-m[0],m[0]);}
 panSea(){this.panTo(0,this.panMax()[2]);}
 panTo(x,y){this.pg=[this.panIn(0,x),this.panIn(1,y)];this.pv=[0,0];this.dirty=true;}
 // just far enough that every creature clears the panel: sideways on wide screens, up on phones
 panAside(){const q=document.getElementById('today');if(!q)return;const r=q.getBoundingClientRect(),b=this.el.getBoundingClientRect(),cm=this.cssMd,R=.12*this.L.cs*cm;let d=0;
  for(const k in NAMES){const f=this.fpos(k),x=b.left+this.cox+f[0]*cm,y=b.top+this.coy+f[1]*cm;if(this.name==='phone')d=min(d,b.top+.53*this.H-8-(y+R));else if(x-R<r.right&&y+R>r.top&&y-R<r.bottom)d=max(d,r.right+16-(x-R));}
  this.name==='phone'?this.panTo(0,d):this.panTo(d,0);}
 panStep(){const now=performance.now(),dt=min(.05,(now-(this.pt||now))/1000);this.pt=now;const p=this.pan,v=this.pv;if(this.mode==='pan')return;
  if(still){if(this.pg){this.pan=this.pg;this.pg=null;}for(let i=0;i<2;i++){this.pan[i]=this.panIn(i,this.pan[i]);v[i]=0;}}
  else for(let i=0;i<2;i++){if(this.pg)p[i]+=(this.pg[i]-p[i])*(1-exp(-dt*5.5));else{p[i]+=v[i]*dt;v[i]*=exp(-dt*4.5);const c=this.panIn(i,p[i]);if(c!==p[i]){v[i]*=exp(-dt*14);p[i]+=(c-p[i])*(1-exp(-dt*9));}}}
  if(this.pg&&hypot(this.pg[0]-p[0],this.pg[1]-p[1])<.4){this.pan=[...this.pg];this.pg=null;}
  const quiet=!this.pg&&hypot(v[0],v[1])<4,off=hypot(this.pan[0],this.pan[1])>1,sea=this.pan[1]>.16*this.H,st=(off?1:0)+(quiet?2:0)+(sea?4:0);if(st!==this.ps){this.ps=st;document.dispatchEvent(new CustomEvent('pool-moved',{detail:{off,sea}}));}}
 // focus camera: the pillar point F sits at screen spot A (left third on desktop, top third on the phone), zoomed by z
 // the water level at a point: the pool's own, pulled toward each nearby creature's
 lvAt(x,y){const r=.17*this.L.cs;let ws=0,wd=0;for(const k in NAMES){const f=this.fpos(k),dx=x-f[0],dy=y-f[1],w=exp(-(dx*dx+dy*dy)/(r*r));ws+=w;wd+=w*(this.wl[k]-this.level);}return this.level+wd/max(1,ws);}
 // resting and dormant creatures go pale: a wash over what is already drawn there
 pale(c,x,y,R,a){if(a<.01)return;const g=c.createRadialGradient(x,y,R*.2,x,y,R);g.addColorStop(0,`rgba(208,202,188,${a})`);g.addColorStop(.7,`rgba(208,202,188,${a*.8})`);g.addColorStop(1,'rgba(208,202,188,0)');
  c.save();c.globalCompositeOperation='source-atop';c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,TAU);c.fill();c.restore();}
 fpos(k){const L=this.L;return k==='lead'?[L.star[0],L.star[1]]:k==='body'?[L.palm[0],L.palm[1]]:k==='voice'?[L.den[0],L.den[1]]:k==='wealth'?[L.abal[0],L.abal[1]]:k==='play'?[L.anem[0],L.anem[1]]:[this.herm.hb[0],this.herm.hb[1]];}
 camera(){const c=camAt(performance.now(),k=>this.fpos(k)),e=c.e,ph=this.name==='phone',cm=this.cssMd;let z,ax,ay,dy;
  if(ph){z=1+(c.Z-1)*.5*e;ax=(.5*this.W-this.cox)/cm;this.qv=focus.quiet?1:e<.001?0:this.qv||0;ay=((.232+.15*this.qv)*this.H-this.coy)/cm;dy=0;
   // Keep the creature in the open water between the time pill and the sheet docked below it, and zoom out if it would not fit. focus.room is measured by the pillar view whenever its layout changes.
   const R=focus.room;if(R&&focus.key&&!focus.quiet){const tc=(R.top+R.bottom)/2,th=R.bottom-R.top,rk=this.rk||(this.rk={c:tc,h:th});if(still){rk.c=tc;rk.h=th;}else{rk.c+=(tc-rk.c)*.18;rk.h+=(th-rk.h)*.18;if(Math.abs(tc-rk.c)+Math.abs(th-rk.h)>.5)this.dirty=true;else{rk.c=tc;rk.h=th;}}
    ay=(rk.c-this.coy)/cm;const fit=rk.h/(2*.075*this.L.cs*cm);z=Math.max(.85,Math.min(z,fit));}else this.rk=null;} // the pool holds still behind the sheet: it never scrolls with it
  else{z=(1+(c.Z-1)*.3*e)*(1-.04*c.d*e);const x0=focus.x0||.4*this.W,tx=clamp(x0+(this.W-x0)*(focus.quiet?.4:.52),x0+130,this.W-150);ax=(tx-this.cox)/cm;ay=(.522*this.H-this.coy)/cm;dy=.05*c.d*e;} // the pool pans so the creature sits right of the panel column: (1010, 470) at 1440 by 900
  const Sx=c.F[0]+(ax-c.F[0])*e,Sy=c.F[1]+(ay-c.F[1])*e-dy;
  this.cz=z;this.T=[c.F[0]-Sx/z,c.F[1]-Sy/z];this.ce=e;this.cF=c.F;
  this.panStep();const pq=1-e;if(this.pan[0]||this.pan[1])this.T=[this.T[0]-this.pan[0]*pq/(cm*z),this.T[1]-this.pan[1]*pq/(cm*z)];const pn=pq>0&&(this.pan[0]||this.pan[1]);
  // the check-in: the whole pool steps aside (and back a little) so every creature stays in view beside the list
  const R=checkRect()||sundayRect(),now=performance.now(),dt=min(.1,(now-(this.rt||now))/1000);this.rt=now;this.rp=this.rp||0;const rT=R?1:0;
  if(still)this.rp=rT;else{this.rp+=(rT-this.rp)*(1-exp(-dt*4.5));if(Math.abs(rT-this.rp)<.002)this.rp=rT;}
  if(R)this.rR=R;const r=this.rp*this.rp*(3-2*this.rp),Q=this.rR;
  if(r>0&&Q){let x0,x1,y0,y1,c0,c1,d0,d1;
   if(ph){x0=0;x1=this.W;y0=54;y1=Q.top-10;c0=0;c1=this.sx;d0=.2*this.sy;d1=this.sy;}else{x0=Q.right+18;x1=this.W-10;y0=0;y1=this.H;c0=.1*this.sx;c1=.985*this.sx;d0=0;d1=this.sy;}
   const z2=min(1,(x1-x0)/((c1-c0)*cm),(y1-y0)/((d1-d0)*cm)),tx=(c0+c1)/2-((x0+x1)/2-this.cox)/(z2*cm),ty=(d0+d1)/2-((y0+y1)/2-this.coy)/(z2*cm);
   this.cz=z*(1-r)+z2*r;this.T=[this.T[0]*(1-r)+tx*r,this.T[1]*(1-r)+ty*r];}
  if(this.tg&&(r>0||pn||this.rq)){this.rq=r>0||pn;for(const k in this.tg){const p=this.L.tags[k],e=this.tg[k];e.style.translate=r>0||pn?`${((p[0]-this.T[0])*this.cz-p[0])*cm}px ${((p[1]-this.T[1])*this.cz-p[1])*cm}px`:'';}}
  if(this.rp!==rT)this.dirty=true;}
 // what a plain tap lands on, at any tide
 fhit(x,y){const L=this.L,s=L.cs,h=this.herm,o=this.oct,p=this.palm,d=(a,b)=>hypot(x-a,y-b);
  if(d(h.x,h.y)<h.R*1.6+.012*s)return'home';if(d(L.star[0],L.star[1])<.095*s)return'lead';if(d(L.abal[0],L.abal[1])<.09*s)return'wealth';if(d(L.anem[0],L.anem[1])<.085*s)return'play';
  if(d(L.palm[0]+p.ox,L.palm[1]+p.oy)<.11*s)return'body';if(d(o.x,o.y)<.075*s||d(o.x-cos(o.ang)*.052*s,o.y-sin(o.ang)*.052*s)<.06*s)return'voice';return null;}
 // The wave. It rolls in from the ocean over the whole pool, waits a breath, and slides back. then() runs while the pool is under it,
 // so whatever changes does so out of sight. Resolves once it is mostly out. Still mode: then() at once, no wave.
 wave(then){this.warm();if(still||!this.gl){then&&then();this.dirty=true;return Promise.resolve();}
  this.sg=performance.now();const s=this.L.cs,wait=ms=>new Promise(r=>setTimeout(r,ms)),p=this.palm;
  // it leans the sea palm over as it passes, and back as it leaves; a push, not a tending
  setTimeout(()=>{if(!this.dead&&!p.drag)p.vy+=.75*s;},WAVE.up*.45);setTimeout(()=>{if(!this.dead&&!p.drag)p.vy-=.55*s;},WAVE.up+WAVE.hold+WAVE.back*.3);
  return wait(WAVE.up+WAVE.hold*.5).then(()=>{then&&then();return wait(WAVE.hold*.5+WAVE.back*.8);}).then(()=>{if(this.dead)return;const L=this.L;[L.star,L.anem,L.den,L.abal].forEach((f,i)=>setTimeout(()=>{if(!this.dead)this.ripple(f[0],f[1]);},i*260));});}
 // where the wave is now: [run, churn, wetness]
 surge(){if(!this.sg)return[0,0,0];const u=performance.now()-this.sg,W=WAVE,z=this.cz||1,far=max(this.vb[3],(this.H-this.coy)/this.cssMd/z+this.T[1])-this.seaY+.3;
  if(still||u>W.up+W.hold+W.back+W.dry){this.sg=0;return[0,0,0];}
  if(u<W.up){const k=u/W.up;return[far*(1-pow(1-k,1.3)),sm(0,.12,k),0];}
  if(u<W.up+W.hold)return[far,1-.35*(u-W.up)/W.hold,1];
  const k=(u-W.up-W.hold)/W.back;if(k<1){const e=k*k*(3-2*k);return[far*(1-e)+.0001,.65*(1-sm(0,.75,k)),1];}
  return[0,0,1-(k-1)*W.back/W.dry];}
 ripple(x,y){if(still)return;this.rip.set([x,y,this.t],this.ri*3);this.ri=(this.ri+1)%10;}
 waver(){if(still||this.wv)return;const f=document.querySelector('#wv-'+this.name+' feDisplacementMap'),t0=performance.now();this.wv=true;this.el.querySelectorAll('.paper').forEach(p=>p.style.filter=`url(#wv-${this.name})`);
  const st=()=>{const u=(performance.now()-t0)/430;if(u>=1){f.setAttribute('scale',0);this.el.querySelectorAll('.paper').forEach(p=>p.style.filter='');this.wv=false;return;}f.setAttribute('scale',(7*(1-u)*sin(u*9+1.2)).toFixed(2));requestAnimationFrame(st)};st();}
 bind(){const g=this.glc,L=this.L,s=L.cs;
  g.addEventListener('pointerdown',e=>{const[x,y]=this.qp(e);try{g.setPointerCapture(e.pointerId)}catch(_){}
   this.dn={x:e.clientX,y:e.clientY,t:performance.now(),q0:this.oct.q.length,w:[x,y]};
   const p=this.palm,hk=this.hit(x,y);this.done=false;
   if(hk==='palm'){p.drag=true;this.mode='palm';this.gx=x-p.ox;this.gy=y-p.oy;}
   else if(hk==='shell'){const sp=this.spare;this.mode='shell';this.gx=x-sp.x;this.gy=y-sp.y;sp.go=null;this.herm.seek=false;}
   else if(hk==='star'){this.mode='star';this.ripple(x,y);}
   else if(hk==='abal'){this.mode='abal';this.ptr=[x,y];this.lastA=atan2(y-L.abal[1],x-L.abal[0]);this.sweep=0;}
   else if(hk==='anem'){this.mode='anem';this.lp=[x,y];this.brush=0;this.curl=min(1,this.curl+.3);this.ripple(x,y);}
   else if(this.base(x,y)<this.level-.02){this.ripple(x,y);this.waver();if(!still){this.mode='draw';this.drawing=true;this.oct.cur=this.oct.cur||[];this.addPt(x,y,true);}}
   else if(this.free()){if(y<this.seaY)this.ripple(x,y);this.mode='pan';this.pg=null;this.pv=[0,0];this.gp=[e.clientX-this.pan[0],e.clientY-this.pan[1]];this.ge=[e.clientX,e.clientY,performance.now()];this.gm=false;}
   e.preventDefault();});
  g.addEventListener('pointermove',e=>{const[x,y]=this.qp(e);this.ptr=[x,y];
   if(this.mode==='pan'){const n=performance.now(),l=this.ge;if(!this.gm&&hypot(e.clientX-this.dn.x,e.clientY-this.dn.y)<6)return;
    if(!this.gm){this.gm=true;this.gp=[e.clientX-this.pan[0],e.clientY-this.pan[1]];g.style.cursor='grabbing';}
    const soft=(i,v)=>{const k=this.panIn(i,v);return k+(v-k)*.25;},dt=max(.008,(n-l[2])/1000);this.pan=[soft(0,e.clientX-this.gp[0]),soft(1,e.clientY-this.gp[1])];
    this.pv=[lerp(this.pv[0],(e.clientX-l[0])/dt,.35),lerp(this.pv[1],(e.clientY-l[1])/dt,.35)];this.ge=[e.clientX,e.clientY,n];this.dirty=true;}
   else if(this.mode==='palm'){const p=this.palm;let ox=x-this.gx,oy=y-this.gy;const d=hypot(ox,oy),m=.15*s;if(d>m){ox*=m/d;oy*=m/d;}p.vx=(ox-p.ox)*30;p.vy=(oy-p.oy)*30;p.ox=ox;p.oy=oy;p.peak=max(p.peak,hypot(ox+.012*s,oy+.02*s)/(.06*s));this.dirty=true;}
   else if(this.mode==='draw'){this.addPt(x,y);g.style.cursor='crosshair';}
   else if(this.mode==='shell'){const sp=this.spare;sp.x=clamp(x-this.gx,.02,this.sx-.02);sp.y=clamp(y-this.gy,.02,this.sy-.02);this.dirty=true;}
   else if(this.mode==='abal'){const a=atan2(y-L.abal[1],x-L.abal[0]);this.sweep+=Math.abs(adiff(this.lastA,a));this.lastA=a;if(!this.done&&this.sweep>2.2){this.done=true;this.pearl=1;tend('wealth');}}
   else if(this.mode==='anem'){const d=hypot(x-this.lp[0],y-this.lp[1]);this.lp=[x,y];if(hypot(x-L.anem[0],y-L.anem[1])<.11*s){this.brush+=d;this.curl=min(1,this.curl+d/(.05*s));if(!still&&Math.random()<.15)this.ripple(x,y);}
    if(!this.done&&this.brush>.1*s){this.done=true;this.rchArm=true;}}
   else if(!this.mode)g.style.cursor=this.hit(x,y)?'grab':this.fhit(x,y)?'pointer':this.free()&&this.base(x,y)>=this.level-.02?'grab':'';});
  const up=e=>{const dn=this.dn;this.dn=null;
   if(dn&&e&&e.type==='pointerup'){const dx=e.clientX-dn.x,dy=e.clientY-dn.y,dtm=performance.now()-dn.t,gm=this.mode&&this.mode!=='draw',o=this.oct;
    if(hypot(dx,dy)<10&&dtm<450){if(o.q.length>dn.q0)o.q.length=dn.q0;const k=this.fhit(dn.w[0],dn.w[1]);if(this.mode==='palm')this.palm.peak=0;focusTap(k);}
    else if(focus.key&&!gm&&dtm<650&&Math.abs(dx)>60){if(o.q.length>dn.q0)o.q.length=dn.q0;if(Math.abs(dx)>Math.abs(dy))focusStep(dx<0?1:-1);}}
   if(this.mode==='shell'){const sp=this.spare,h=this.herm;if(this.base(sp.x,sp.y)>this.level-.03){if(still){sp.x=sp.hx;sp.y=sp.hy;}else{sp.gx=sp.hx;sp.gy=sp.hy;sp.go='back';}}
    else{sp.hx=sp.x;sp.hy=sp.y;if(hypot(sp.x-h.x,sp.y-h.y)<.17*s&&this.lo.home<.5){if(still)this.moveIn();else{h.seek=true;h.dec=0;}}}this.dirty=true;}
   if(this.mode==='palm'){this.palm.drag=false;if(still){this.palm.ox=-.012*s;this.palm.oy=-.02*s;if(this.palm.peak>=1)tend('body');this.palm.peak=0;}}
   if(this.mode==='pan'){if(!this.gm||performance.now()-this.ge[2]>90)this.pv=[0,0];const c=hypot(this.pv[0],this.pv[1]);if(c>500)this.pv=this.pv.map(q=>q*500/c);this.ps=-1;this.dirty=true;g.style.cursor=this.gm?'grab':'';}
   this.mode=null;this.drawing=false;};
  g.addEventListener('pointerup',up);g.addEventListener('pointercancel',up);g.addEventListener('pointerleave',()=>{this.ptr=null});
  this.el.querySelector('.anchor').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
   if(b.matches('.a-set'))openSunday();else if(b.matches('.a-rit'))openRitual(b.dataset.r||undefined);else if(b.matches('.a-add'))openRitual('anchor','This week');else if(b.matches('.a-go'))focusEnter(b.dataset.p);
   else if(b.matches('.drop')){const it=S.card.items[+b.dataset.i];store.markDone(clock.date,+b.dataset.i);if(it&&it.p){const f=this.fpos(it.p);this.ripple(f[0],f[1]);}const li=this.el.querySelector('.anchor [data-ix="'+b.dataset.i+'"]');if(li){li.classList.add('just');const c=li.querySelector('.a-ck');c&&c.focus&&(c.tabIndex=-1,c.focus({preventScroll:true}));}}});
 }

 dance(){const L=this.L,s=L.cs,o=this.oct;if(still){tend('voice');return;}let g=[L.den[0]-L.ldir[0]*.07*s,L.den[1]-L.ldir[1]*.07*s];if(!this.reach(g[0],g[1]))g=[o.x,o.y];o.q.length=0;o.cur=null;o.lead=-1;o.dc=[o.x,o.y];o.dg=g;o.dn=2.9;o.db=-1;tend('voice');}
 addPt(x,y,first){const o=this.oct,s=this.L.cs,l=o.q[o.q.length-1];if(!this.reach(x,y))return;if(!first&&l&&hypot(x-l[0],y-l[1])<.016*s)return;if(o.q.length>70)return;o.q.push([x,y]);if(o.q.length%5===0)this.ripple(x,y);}
 step(dt){const L=this.L,s=L.cs,K=r=>still?1:1-exp(-dt*r),t=this.t;
  // care: the pool's level is care across all six pillars. Each creature also keeps the water its own look asks for, and it flows in or drains over a few seconds.
  this.level+=(S.lv-this.level)*K(1.7);for(const k in NAMES){this.wl[k]+=((S.full?max(WATER.thriving,WATER[S.look[k]]):WATER[S.look[k]])-this.wl[k])*K(S.full?2.4:1.1);this.pl[k]+=(PALE[S.look[k]]-this.pl[k])*K(1.1);}
  this.rs+=(REST[S.look.body]-this.rs)*K(1.1);for(const k in NAMES){const f=this.fpos(k);this.lo[k]=sm(.5,.26,this.lvAt(f[0],f[1]));}
  const lo=this.lo,lk=S.look,low=sm(.5,.26,this.level);this.low=low;
  // sea palm spring
  const p=this.palm,rx=-.012*s,ry=-.02*s;if(!p.drag&&!still){for(let i=0;i<2;i++){const h=dt/2;p.vx+=(-72*(p.ox-rx)-4.2*p.vx)*h;p.vy+=(-72*(p.oy-ry)-4.2*p.vy)*h;p.ox+=p.vx*h;p.oy+=p.vy*h;}
   if(p.peak>=1&&hypot(p.vx,p.vy)<.02&&hypot(p.ox-rx,p.oy-ry)<.01*s){p.peak=0;tend('body');}else if(p.peak<1&&p.peak>0)p.peak=0;}
  // octopus
  const o=this.oct;o.out+=((lk.voice==='thriving'?1:.38)-o.out)*K(1.1);const hm=this.home();let tx=o.x,ty=o.y;
  if(o.q.length&&!this.reach(o.q[0][0],o.q[0][1]))o.q.length=0;
  // Curious, not startled: an arm or two reach first while the body stays put, then the body flows after them.
  let look=null;o.fl*=still?0:exp(-dt*5);o.hes=max(0,o.hes-dt);o.ar+=((o.q.length?1:0)-o.ar)*K(1.5);
  if(o.q.length){const[qx,qy]=o.q[0],d=hypot(qx-o.x,qy-o.y)||1;look=atan2(qy-o.y,qx-o.x);o.idle=0;
   if(o.lead<0){let bd=9;for(let i=0;i<8;i++){const df=Math.abs(adiff(o.ang+(i<4?-1:1)*AA[i%4],look));if(df<bd){bd=df;o.lead=i;}}
    const k=o.lead%4;o.sec=o.lead-k+(k===0?1:k-1);o.hes=.4;if(d<.14*s)o.fl=1;}
   const want=this.alen(o.lead)*.6;if(d>want&&o.hes<=0){tx=qx-(qx-o.x)/d*want;ty=qy-(qy-o.y)/d*want;}}
  else{o.idle+=dt;if(o.cur&&!this.drawing){if(o.cur.length>3){o.marks.push(o.cur);if(o.marks.length>5)o.marks.shift();tend('voice');}o.cur=null;}
   if(o.idle>1.6)o.lead=-1;if(o.idle>4.5||!this.reach(o.x,o.y)||still){tx=hm[0];ty=hm[1];}}
  if(still){o.x=tx;o.y=ty;o.vx=o.vy=0;}else{let dx=(tx-o.x)*2,dy=(ty-o.y)*2;const sp=hypot(dx,dy),vm=(o.q.length?.22:.12)*s;if(sp>vm){dx*=vm/sp;dy*=vm/sp;}o.vx+=(dx-o.vx)*K(2.2);o.vy+=(dy-o.vy)*K(2.2);o.x+=o.vx*dt;o.y+=o.vy*dt;}
  // the dance (Sunday, when a priority was kept): it glides out of the den, the body sways on the spot and a wave travels round the arms, one after the next. Eases in and out; under three seconds.
  let dz=0,dp=0;if(o.dn>0&&!still){o.dn-=dt;dp=1-max(0,o.dn)/2.9;dz=sm(0,.2,dp)*sm(1,.76,dp);const ph=dp*TAU*2,fa=atan2(-L.ldir[1],-L.ldir[0]),px=-sin(fa),py=cos(fa),sw=sin(ph)*.024*s*dz;
   o.dc[0]+=(o.dg[0]-o.dc[0])*K(2.4);o.dc[1]+=(o.dg[1]-o.dc[1])*K(2.4);o.x+=(o.dc[0]+px*sw-o.x)*K(9);o.y+=(o.dc[1]+py*sw-o.y)*K(9);o.vx=o.vy=0;o.idle=0;
   const b=Math.floor(dp*4);if(b!==o.db){o.db=b;this.ripple(o.x,o.y);}}
  const sp=hypot(o.vx,o.vy);o.ang+=adiff(o.ang,look!==null?look:sp>.02*s?atan2(o.vy,o.vx):atan2(-L.ldir[1],-L.ldir[0]))*K(look!==null?2.5:sp>.02*s?3:.8);
  if(dz>0)o.ang+=adiff(o.ang,atan2(-L.ldir[1],-L.ldir[0])+.45*sin(dp*TAU*2+.7)*dz)*K(7);
  // arm tips live in the pool, not on the body: each drifts and probes on its own, so the body can move without the arms snapping along
  const uo=lerp(.24,1,sm(.38,1,o.out));
  for(let i=0;i<8;i++){const sd=i<4?-1:1,a0=o.ang+sd*AA[i%4],bx=o.x+cos(a0)*.022*s,by=o.y+sin(a0)*.022*s,len=this.alen(i);let gx,gy,cu,rate;
   if(i===o.lead&&o.q.length&&o.fl<.4){gx=o.q[0][0];gy=o.q[0][1];cu=0;rate=-1;}
   else if(i===o.lead&&o.fl<.4){gx=o.lx+sin(t*3.1)*.008*s;gy=o.ly+cos(t*2.3)*.008*s;cu=.12;rate=4;}
   else if(i===o.sec&&o.lead>=0&&o.fl<.4&&o.arms[o.lead]){const T=o.arms[o.lead],pa=atan2(T.y-o.y,T.x-o.x)+sd*0+1.57*(i>o.lead?1:-1),w=.03*s*(.6+.4*sin(t*1.7));gx=T.x+cos(pa)*w;gy=T.y+sin(pa)*w;cu=.22;rate=2.4;}
   else{const pr=sm(.6,1,sin(t*.33+i*2.4)),fr=(.5+.12*sin(t*.4+i*1.7)+.3*pr)*(1-.45*o.fl),aw=a0+.25*sin(t*.27+i*1.3);gx=bx+cos(aw)*len*fr;gy=by+sin(aw)*len*fr;cu=max(lerp(.8,.2,pr)+(1-uo)*.2,o.fl);rate=1.5+.4*(i%3);}
   if(dz>0){const od=i<4?3-i:i,w=dp*TAU*2.5-od*.75,lf=.5+.5*sin(w),aw=a0+.42*sin(w+1.1)*dz,fr=.5+.42*lf;gx=lerp(gx,bx+cos(aw)*len*fr,dz);gy=lerp(gy,by+sin(aw)*len*fr,dz);cu=lerp(cu,.5-.42*lf,dz);rate=lerp(max(rate,1),9,dz);}
   const T=o.arms[i]||(o.arms[i]={x:gx,y:gy,cu});
   if(rate<0){const dx=gx-T.x,dy=gy-T.y,d=hypot(dx,dy)||1,st=still?d:min(d,.5*s*dt);T.x+=dx/d*st;T.y+=dy/d*st;}else{T.x+=(gx-T.x)*K(rate);T.y+=(gy-T.y)*K(rate);}
   T.cu+=(cu-T.cu)*K(4);const ex=T.x-bx,ey=T.y-by,ed=hypot(ex,ey),mx=len*.97;if(ed>mx){T.x=bx+ex/ed*mx;T.y=by+ey/ed*mx;}
   if(i===o.lead&&o.q.length&&hypot(T.x-o.q[0][0],T.y-o.q[0][1])<.012*s){const[qx,qy]=o.q[0];o.ink.push({x:qx,y:qy,t,r:.7+((o.ink.length*37)%10)/14});o.cur&&o.cur.push([qx,qy]);o.lx=qx;o.ly=qy;o.q.shift();}}
  o.ink=o.ink.filter(k=>t-k.t<7.5);
  // sea star: holding lets the arms take grip
  if((this.mode==='star'||this.gripAuto)&&!still&&lo.lead<.5){this.grip=min(1,this.grip+dt/1.3);if(this.grip>=1){this.gripAuto=false;tend('lead');}}else this.grip=still?0:max(0,this.grip-dt*.6);
  // anemone: curl, then reach
  this.curl*=still?0:exp(-dt*1.4);if(this.rchArm&&this.curl<.35){this.rchArm=false;this.rch=1;tend('play');}this.rch*=still?0:exp(-dt*.45);
  this.pearl*=still?0:exp(-dt*.7);
  // clownfish: lives in the anemone. Tended, it circles out among the tentacles; settled, it stays nestled over the disc; closed anemone, it is inside.
  {const f=this.fish,A=L.anem,R=.074*s,outp=lk.play==='thriving'&&lo.play<.5;f.a+=dt*((outp?.42:.07)*this.calm+(outp?1.8*this.rch:0));
   const rr=R*(outp?.82+.16*sin(f.a*2.3+1):.2+.08*sin(f.a*3))*(1-.7*this.curl),tx=A[0]+cos(f.a)*rr,ty=A[1]+sin(f.a)*rr*.85;
   if(still){f.x=tx;f.y=ty;f.ang=f.a+PI/2;f.sp=0;}else{const nx=f.x+(tx-f.x)*K(3.5),ny=f.y+(ty-f.y)*K(3.5),v=hypot(nx-f.x,ny-f.y)/max(dt,.001);if(v>.004*s)f.ang+=adiff(f.ang,atan2(ny-f.y,nx-f.x))*K(6);f.sp+=(min(v/(.06*s),1)-f.sp)*K(5);f.x=nx;f.y=ny;}
   f.vis+=(sm(.2,.55,this.ao)-f.vis)*K(3);}
  const lead=o.q.length>0||hypot(p.vx,p.vy)>.08*s||p.drag||this.grip>.05||this.curl>.1||this.mode==='abal'||this.mode==='shell'||this.herm.seek||this.sheenT>0;this.calm+=((lead?.3:1)-this.calm)*K(2.5);
  // others
  this.ao+=(AO[lk.play]*(1-lo.play)-this.ao)*K(1.2);
  this.fr+=(FR[lk.wealth]*(1-lo.wealth)-this.fr)*K(1.5);this.dull+=(max(lo.lead*.7,DULL[lk.lead])-this.dull)*K(1.5);
  // hermit crab: a spare shell set close by gets inspected, then moved into
  const h=this.herm,sw=this.spare;if(h.seek&&lo.home>.5)h.seek=false;const wT=h.seek?0:max(lo.home,HW[lk.home]);h.w+=(wT-h.w)*K(2);sw.op+=(1-sw.op)*K(.8);
  if(sw.go){const dx=sw.gx-sw.x,dy=sw.gy-sw.y;sw.x+=dx*K(4);sw.y+=dy*K(4);if(still||hypot(dx,dy)<.004*s){sw.x=sw.hx=sw.gx;sw.y=sw.hy=sw.gy;if(sw.go==='seek'){h.seek=true;h.dec=0;}sw.go=null;}}
  if(h.seek){const dx=sw.x-h.x,dy=sw.y-h.y,d=hypot(dx,dy)||1,stop=(h.R+sw.R)*1.05;h.ang+=adiff(h.ang,atan2(dy,dx))*K(6);
   if(d>stop){const v=min(.12*s*dt,d-stop);h.x+=dx/d*v;h.y+=dy/d*v;h.walk+=(1-h.walk)*K(6);}else{h.walk+=(0-h.walk)*K(6);h.dec+=dt;if(h.dec>.8)this.moveIn();}}
  else{const cyc=(t*.09)%1,walking=cyc<.42&&h.w<.3&&!still;h.walk+=((walking?1:0)-h.walk)*K(3);if(walking)h.ph+=dt*.45*this.calm;
   const hx=h.hb[0]+cos(h.ph)*.05*s,hy=h.hb[1]+sin(2*h.ph)*.022*s;h.x+=(hx-h.x)*K(4);h.y+=(hy-h.y)*K(4);h.ang+=adiff(h.ang,atan2(cos(2*h.ph)*.044,-sin(h.ph)*.05))*K(3);}
  // abalone: the sheen follows the finger; a slide all the way across tends it
  const B=L.abal;let sh=0;if(this.sheenT>0){const u=(t-this.sheenT)/1.3;if(u>=1||still){this.sheenT=-99;this.pearl=1;tend('wealth');}else{this.sheenA=-2.4+u*2.9;sh=1;}}
  else if(this.ptr&&(this.mode==='abal'||hypot(this.ptr[0]-B[0],this.ptr[1]-B[1])<.3*s)){this.sheenA=atan2(this.ptr[1]-B[1],this.ptr[0]-B[0]);sh=1;}this.shine+=(sh-this.shine)*K(6);
  if(!still&&t>this.nextRue){this.rueT=t;this.nextRue=t+44;}
 }
 draw(){const c=this.ctx,L=this.L,s=L.cs,t=this.t,md=this.md,o=this.oct;
  this.camera();const cz=this.cz,T=this.T,mz=md*cz;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.cw,this.ch);c.setTransform(mz,0,0,mz,this.ox-T[0]*mz,this.oy-T[1]*mz);c.lineCap='round';c.lineJoin='round';
  // traces left by earlier lines
  for(const m of o.marks){c.beginPath();m.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.strokeStyle='rgba(10,9,8,.3)';c.lineWidth=.0045*s;c.stroke();c.save();c.translate(.0015*s,.002*s);c.strokeStyle='rgba(255,246,228,.08)';c.lineWidth=.002*s;c.stroke();c.restore();}
  for(const l of this.limpets)this.limpet(c,l,.014*s);
  for(const m of this.mus)this.mussel(c,m,s);
  for(const n of this.snails)this.shell(c,n.x,n.y,(.011+.006*n.k)*s,n.a);
  this.abalone(c,L.abal[0],L.abal[1],.082*s,L.abal[2],t);this.pale(c,L.abal[0],L.abal[1],.1*s,this.pl.wealth);
  this.star(c,L.star[0],L.star[1],.078*s,L.star[2],t);this.pale(c,L.star[0],L.star[1],.1*s,this.pl.lead);
  this.anem(c,L.anem[0],L.anem[1],.074*s,t);if(this.fish.vis>.02)this.clown(c,this.fish,.06*s,t);this.pale(c,L.anem[0],L.anem[1],.1*s,this.pl.play);
  for(const e of this.empties)this.shell(c,e.x,e.y,e.R,e.a,e.pal,true);
  {const sp=this.spare;c.globalAlpha=sp.op;this.shell(c,sp.x,sp.y,sp.R,sp.a,sp.pal,true);c.globalAlpha=1;}
  this.hermit(c,s,t);this.pale(c,this.herm.x,this.herm.y,.07*s,this.pl.home);
  const ws=Math.sqrt(s);
  for(const w of this.reds){const wet=sm(0,.08,this.lvAt(w.x,w.y)-this.base(w.x,w.y)),amp=.2*wet*this.calm;for(let i=0;i<5;i++){const a=w.a+(i-2)*.42+sin(t*.8+w.ph+i)*amp,l=(.034+.01*((i*3)%4))*ws,ex=w.x+cos(a)*l,ey=w.y+sin(a)*l,qx=w.x+cos(a-.3)*l*.5,qy=w.y+sin(a-.3)*l*.5;
    c.fillStyle='rgb(58,20,18)';ribbon(c,w.x,w.y,qx,qy,ex,ey,.0075*ws);c.fillStyle='rgb(104,38,30)';ribbon(c,w.x-.001,w.y-.0015,qx-.001,qy-.0015,ex,ey,.0052*ws);}}
  for(const w of this.weeds){const wet=sm(0,.08,this.lvAt(w.x,w.y)-this.base(w.x,w.y)),amp=.16*wet*this.calm;for(const[col,ww]of[['rgb(34,40,16)',1],['rgb(84,94,38)',.55]])for(let i=0;i<4;i++){c.strokeStyle=col;c.fillStyle=col;this.frond(c,w.x,w.y,w.a+(i-1.5)*.5,(.024+.005*((i+1)%3))*ws,2,t,w.ph+i*1.7,amp,.0095*ws*ww);}}
  // the drawn line, then ink
  if(o.q.length){c.beginPath();c.moveTo(o.x,o.y);for(const q of o.q)c.lineTo(q[0],q[1]);c.strokeStyle='rgba(238,242,226,.55)';c.lineWidth=.0035*s;c.stroke();}
  for(const k of o.ink){const age=t-k.t,u=age/7.5,r=(.012+.045*Math.sqrt(u))*s*k.r;c.globalAlpha=.62*pow(1-u,1.6);const dx=sin(k.x*40+age*.4)*.01*u*s,dy=cos(k.y*40+age*.3)*.01*u*s;c.drawImage(inkSprite,k.x-r+dx,k.y-r+dy,r*2,r*2);}c.globalAlpha=1;
  this.octo(c,o,s,t);this.pale(c,o.x,o.y,.13*s,this.pl.voice);
  this.seapalm(c,s,t);this.pale(c,L.palm[0]+this.palm.ox,L.palm[1]+this.palm.oy,.14*s,this.pl.body);
 }
 frond(c,x,y,a,l,d,t,ph,amp,w){const a2=a+sin(t*.9+ph+d)*amp*(3-d)*.6,ex=x+cos(a2)*l,ey=y+sin(a2)*l;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+cos(a)*l*.5,y+sin(a)*l*.5,ex,ey);c.stroke();
  if(d>0){this.frond(c,ex,ey,a2-.4,l*.8,d-1,t,ph+1,amp,w*.82);this.frond(c,ex,ey,a2+.44,l*.74,d-1,t,ph+2,amp,w*.82);}else{c.beginPath();c.ellipse(ex,ey,w*1.5,w*.85,a2,0,TAU);c.fill();}}
 limpet(c,l,R){const g=c.createRadialGradient(l.x-R*.2,l.y-R*.25,R*.1,l.x,l.y,R);g.addColorStop(0,'rgb(176,166,146)');g.addColorStop(1,'rgb(92,84,72)');c.fillStyle=g;c.beginPath();c.ellipse(l.x,l.y,R,R*.82,l.a,0,TAU);c.fill();c.strokeStyle='rgba(50,44,38,.35)';c.lineWidth=R*.08;for(let i=0;i<9;i++){const a=l.a+i/9*TAU;c.beginPath();c.moveTo(l.x+cos(a)*R*.2,l.y+sin(a)*R*.2);c.lineTo(l.x+cos(a)*R*.88,l.y+sin(a)*R*.74);c.stroke();}}
 mussel(c,m,s){const l=.036*s*m.k,w=.0165*s*m.k;c.save();c.translate(m.x,m.y);c.rotate(m.a);const g=c.createLinearGradient(0,-w,0,w);g.addColorStop(0,'rgb(70,84,108)');g.addColorStop(.5,'rgb(36,42,56)');g.addColorStop(1,'rgb(18,20,28)');c.fillStyle=g;
  c.beginPath();c.moveTo(-l/2,0);c.bezierCurveTo(-l*.3,-w*1.1,l*.35,-w*1.25,l/2,0);c.bezierCurveTo(l*.35,w*1.05,-l*.3,w*.8,-l/2,0);c.fill();
  c.strokeStyle='rgba(150,164,186,.22)';c.lineWidth=w*.09;for(let i=1;i<4;i++){c.beginPath();c.ellipse(-l*.2,0,l*.2*i,w*.36*i,0,-1.1,1.1);c.stroke();}c.fillStyle='rgba(176,176,184,.5)';dot(c,-l*.42,0,w*.22);c.restore();}
 shell(c,x,y,R,a,pal=0,empty=false){const P=SHP[pal],ga=c.globalAlpha,g=c.createRadialGradient(x-R*.3,y-R*.35,R*.08,x,y,R);g.addColorStop(0,rgb(P[0]));g.addColorStop(.55,rgb(P[1]));g.addColorStop(1,rgb(P[2]));c.fillStyle=g;dot(c,x,y,R);
  const ax=x+cos(a+2.4)*R*.28,ay=y+sin(a+2.4)*R*.28;c.strokeStyle=rgba(P[3],.4*ga);c.lineWidth=R*.08;c.beginPath();c.arc(lerp(x,ax,.4),lerp(y,ay,.4),R*.66,a+.6,a+4.6);c.stroke();c.beginPath();c.arc(lerp(x,ax,.8),lerp(y,ay,.8),R*.36,a+1,a+5.4);c.stroke();if(empty){const bx=x+cos(a+2.4)*R*.62,by=y+sin(a+2.4)*R*.62;c.fillStyle=rgba(P[3],.5*ga);c.beginPath();c.ellipse(bx,by,R*.34,R*.24,a+2.4,0,TAU);c.fill();c.fillStyle=rgba([12,10,10],.92*ga);c.beginPath();c.ellipse(bx,by,R*.26,R*.17,a+2.4,0,TAU);c.fill();}
  else{c.fillStyle='rgb(206,198,186)';dot(c,ax,ay,R*.15);}}
 hermit(c,s,t){const h=this.herm,R=.03*s,e=1-h.w,a=h.ang,fx=h.x+cos(a)*R*.55,fy=h.y+sin(a)*R*.55;
  if(e>.03){for(const sd of[-1,1]){for(let k=0;k<2;k++){const st=h.walk*.28*sin(t*7+k*PI+(sd>0?PI:0)),a1=a+sd*(.8+k*.62)+st,a2=a+sd*(.15+k*.5)+st*.5,jx=fx+cos(a1)*R*.8*e,jy=fy+sin(a1)*R*.8*e;
     c.strokeStyle='rgb(140,58,40)';c.lineWidth=R*.2;c.beginPath();c.moveTo(fx,fy);c.lineTo(jx,jy);c.lineTo(jx+cos(a2)*R*.75*e,jy+sin(a2)*R*.75*e);c.stroke();c.fillStyle='rgb(122,170,200)';dot(c,jx,jy,R*.075);}
    c.strokeStyle='rgb(118,48,34)';c.lineWidth=R*.3;c.beginPath();c.moveTo(fx,fy);c.lineTo(fx+cos(a+sd*.3)*R*.7*e,fy+sin(a+sd*.3)*R*.7*e);c.stroke();
    c.strokeStyle='rgba(206,74,52,.9)';c.lineWidth=R*.05;const aa=a+sd*(.5+.12*sin(t*2.3+sd));c.beginPath();c.moveTo(fx,fy);c.quadraticCurveTo(fx+cos(aa)*R,fy+sin(aa)*R,fx+cos(aa+sd*.3)*R*1.7*e,fy+sin(aa+sd*.3)*R*1.7*e);c.stroke();
    c.fillStyle='rgb(16,14,14)';dot(c,fx+cos(a+sd*.55)*R*.42*e,fy+sin(a+sd*.55)*R*.42*e,R*.07);}}
  this.shell(c,h.x-cos(a)*h.R*.15,h.y-sin(a)*h.R*.15,h.R,a,h.pal);}
 star(c,x,y,R,rot,t){const gp=sm(0,1,this.grip),du=this.dull*(1-.7*gp);R*=1+.05*gp;const tone=k=>mixc(k,[72,68,72],du*.55),dk=rgb(tone([46,28,60])),bs=rgb(tone([98,62,122])),hi=rgb(tone([160,122,182]));const arms=[],I=[.1,-.14,.05,.18,-.08];
  for(let j=0;j<5;j++){const a=rot+j*TAU/5+.04*gp*sin(j*1.7),cu=(.16*sin(t*.13*this.calm+j*2.1)+I[j])*(1-.8*gp);let px=x,py=y;const pts=[];for(let k=0;k<=10;k++){const u=k/10;pts.push([px,py,R*(.27*pow(1-u,.8)+.075)]);const an=a+cu*u*1.4;px+=cos(an)*R*.092;py+=sin(an)*R*.092;}arms.push(pts);}
  const pass=(col,f,ox,oy,al)=>{c.globalAlpha=al;c.fillStyle=col;c.beginPath();c.arc(x+ox,y+oy,R*.33*f,0,TAU);for(const p of arms)for(const q of p){c.moveTo(q[0]+ox+q[2]*f,q[1]+oy);c.arc(q[0]+ox,q[1]+oy,q[2]*f,0,TAU);}c.fill();};
  pass(dk,1,0,0,1);pass(bs,.84,-R*.018,-R*.022,1);pass(hi,.4,-R*.05,-R*.06,.5);c.globalAlpha=1;c.fillStyle=rgba([234,222,230],.85-du*.35);
  for(const p of arms)for(let k=1;k<=10;k++){const q=p[k],pr=p[k-1];dot(c,q[0],q[1],R*.017);if(k<8){const dx=q[0]-pr[0],dy=q[1]-pr[1],l=hypot(dx,dy)||1,nx=-dy/l*q[2]*.55,ny=dx/l*q[2]*.55;dot(c,q[0]+nx,q[1]+ny,R*.012);dot(c,q[0]-nx,q[1]-ny,R*.012);}}
  for(let j=0;j<5;j++){const a=rot+(j+.5)*TAU/5;dot(c,x+cos(a)*R*.17,y+sin(a)*R*.17,R*.016);}c.fillStyle=rgba([244,226,206],.8);dot(c,x+R*.07,y-R*.04,R*.03);
  const dt_=detail('lead');if(dt_>.01){arms.forEach((p,j)=>{for(let k=4;k<=10;k++){const q=p[k],pr=p[k-1],dx=q[0]-pr[0],dy=q[1]-pr[1],l=hypot(dx,dy)||1,ux=dx/l,uy=dy/l;
    for(const sd of[-1,1]){const w=sin(t*2.6*this.calm+k*1.3+j*2+sd)*R*.008*(1-gp),ex=q[0]-uy*sd*(q[2]*1.02)+ux*w,ey=q[1]+ux*sd*(q[2]*1.02)+uy*w;c.fillStyle=rgba([150,92,104],.55*dt_);dot(c,ex,ey,R*.0125);c.fillStyle=rgba([246,214,196],.7*dt_);dot(c,ex-R*.002,ey-R*.003,R*.006);}}
   const q=p[10],pr=p[9],a=atan2(q[1]-pr[1],q[0]-pr[0]);for(let i=-1;i<=1;i++){const aa=a+i*.5+.15*sin(t*2.2+j+i),ex=q[0]+cos(aa)*R*.04,ey=q[1]+sin(aa)*R*.04;c.strokeStyle=rgba([232,196,186],.6*dt_);c.lineWidth=R*.008;c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(ex,ey);c.stroke();c.fillStyle=rgba([250,224,210],.8*dt_);dot(c,ex,ey,R*.008);}});}}
 clown(c,f,L,t){const w=L*.17,sw=sin(t*(5+7*f.sp)+f.a*3)*(.18+.3*f.sp),O=[232,108,34],D=[142,56,16],K='rgb(18,14,12)';c.save();c.translate(f.x,f.y);c.rotate(f.ang+sw*.12);c.globalAlpha=f.vis;
  for(const sd of[-1,1]){c.save();c.translate(L*.14,sd*w*.8);c.rotate(sd*(1.9+.35*sin(t*6+sd)));for(const[col,k]of[[K,1],['rgb(240,140,60)',.8]]){c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.lineTo(L*.2*k,-L*.07*k);c.quadraticCurveTo(L*.25*k,0,L*.2*k,L*.07*k);c.closePath();c.fill();}c.restore();}
  c.save();c.translate(-L*.36,0);c.rotate(sw);for(const[col,k]of[[K,1],[rgb(O),.78]]){c.fillStyle=col;c.beginPath();c.moveTo(L*.03,0);c.lineTo(-L*.2*k,-L*.13*k);c.quadraticCurveTo(-L*.27*k,0,-L*.2*k,L*.13*k);c.closePath();c.fill();}c.restore();
  const g=c.createLinearGradient(0,-w,0,w);g.addColorStop(0,rgb(D));g.addColorStop(.3,rgb(O));g.addColorStop(.5,'rgb(250,150,70)');g.addColorStop(.7,rgb(O));g.addColorStop(1,rgb(D));
  c.beginPath();c.moveTo(L*.5,0);c.bezierCurveTo(L*.42,-w,-L*.08,-w*1.08,-L*.38,-w*.32);c.lineTo(-L*.38,w*.32);c.bezierCurveTo(-L*.08,w*1.08,L*.42,w,L*.5,0);c.closePath();c.fillStyle=g;c.fill();c.save();c.clip();
  for(const[x0,x1]of[[.2,.3],[-.07,.06],[-.36,-.28]]){c.fillStyle=K;c.fillRect(L*(x0-.025),-w*1.2,L*(x1-x0+.05),w*2.4);c.fillStyle='rgb(240,236,226)';c.fillRect(L*x0,-w*1.2,L*(x1-x0),w*2.4);}
  c.restore();c.strokeStyle=rgba(D,.9);c.lineWidth=L*.025;c.beginPath();c.moveTo(L*.2,0);c.lineTo(-L*.3,0);c.stroke();
  c.fillStyle=K;for(const sd of[-1,1])dot(c,L*.38,sd*w*.55,L*.028);c.restore();}
 anem(c,x,y,R,t){const op=this.ao,cl=1-sm(.1,.5,op),dA=detail('play');
  const g0=c.createRadialGradient(x-R*.15,y-R*.2,R*.1,x,y,R*.72);g0.addColorStop(0,'rgb(64,98,60)');g0.addColorStop(1,'rgb(26,42,28)');c.fillStyle=g0;dot(c,x,y,R*(.6+.1*op));
  if(op>.04){const N=[30,24,18],RI=[.5,.4,.3],LN=[.5,.46,.38],W=[.078,.07,.062],C=[[44,128,84],[66,160,104],[96,196,128]];
   for(let m=0;m<3;m++)for(let i=0;i<N[m];i++){const a=i/N[m]*TAU+m*.11,cu=this.curl,sw=.14*sin(t*.85*this.calm+i*.71+m*2)*this.calm+cu*.55*sin(t*4+i*.9+m),ln=R*LN[m]*op*(.86+.14*sin(i*3.7+m))*(1-.55*cu+.14*this.rch*(1-cu)),bx=x+cos(a)*R*RI[m],by=y+sin(a)*R*RI[m],ex=x+cos(a+sw*.5)*(R*RI[m]+ln),ey=y+sin(a+sw*.5)*(R*RI[m]+ln);
    const qx=lerp(bx,ex,.5)+cos(a+1.57)*ln*sw*.4,qy=lerp(by,ey,.5)+sin(a+1.57)*ln*sw*.4,tp=[[bx,by],[qx,qy],[ex,ey]];if(dA>.01)tube(c,tp,R*W[m]*1.3,R*W[m]*.7,rgba([12,52,34],.55*dA));tube(c,tp,R*W[m],R*W[m]*.5,rgb(C[m]));
    if(dA>.01){c.strokeStyle=rgba([206,244,200],.34*dA);c.lineWidth=R*W[m]*.16;c.beginPath();c.moveTo(lerp(bx,qx,.3),lerp(by,qy,.3));c.quadraticCurveTo(qx,qy,lerp(qx,ex,.85),lerp(qy,ey,.85));c.stroke();}c.fillStyle='rgba(204,238,196,.85)';dot(c,ex-R*.008,ey-R*.01,R*W[m]*.2);}
   const rd=R*.4*(.5+.5*op),g=c.createRadialGradient(x-rd*.2,y-rd*.25,rd*.05,x,y,rd);g.addColorStop(0,'rgb(158,228,166)');g.addColorStop(.6,'rgb(74,176,112)');g.addColorStop(1,'rgb(40,120,78)');c.fillStyle=g;dot(c,x,y,rd);
   c.strokeStyle='rgba(24,80,50,.22)';c.lineWidth=R*.012;for(let i=0;i<20;i++){const a=i/20*TAU;c.beginPath();c.moveTo(x+cos(a)*rd*.3,y+sin(a)*rd*.3);c.lineTo(x+cos(a)*rd*.95,y+sin(a)*rd*.95);c.stroke();}
   c.fillStyle='rgb(204,236,190)';c.beginPath();c.ellipse(x,y,R*.095,R*.045,.5,0,TAU);c.fill();c.fillStyle='rgb(30,58,40)';c.beginPath();c.ellipse(x,y,R*.065,R*.02,.5,0,TAU);c.fill();}
  if(cl>.01){c.globalAlpha=cl;const g=c.createRadialGradient(x-R*.2,y-R*.25,R*.05,x,y,R*.62);g.addColorStop(0,'rgb(92,112,70)');g.addColorStop(.6,'rgb(56,74,46)');g.addColorStop(1,'rgb(28,40,26)');c.fillStyle=g;dot(c,x,y,R*.62);c.fillStyle='rgb(22,32,22)';dot(c,x+R*.02,y+R*.02,R*.09);
   for(const q of this.grit){c.fillStyle=q[2]>.5?'rgb(206,198,180)':'rgb(150,120,130)';dot(c,x+q[0]*R,y+q[1]*R,R*.03);}c.globalAlpha=1;}}
 abalone(c,x,y,R,rot,t){const fr=this.fr,b=R*.74;c.save();c.translate(x,y);c.rotate(rot);
  if(fr>.03){c.strokeStyle='rgb(16,14,14)';c.lineWidth=R*.022;for(let i=0;i<46;i++){const a=i/46*TAU,ex=cos(a)*R,ey=sin(a)*b,l=R*.1*fr*(.6+.4*sin(t*1.4*this.calm+i*1.3));c.beginPath();c.moveTo(ex*.97,ey*.97);c.lineTo(ex+cos(a)*l,ey+sin(a)*l);c.stroke();}}
  const g=c.createRadialGradient(-R*.3,-R*.25,R*.05,0,0,R*1.05);g.addColorStop(0,'rgb(158,92,70)');g.addColorStop(.5,'rgb(110,54,42)');g.addColorStop(1,'rgb(58,26,24)');c.fillStyle=g;c.beginPath();c.ellipse(0,0,R,b,0,0,TAU);c.fill();c.save();c.clip();
  for(let k=1;k<10;k++){const rx=R*(.12+.2*k);c.strokeStyle=k%2?'rgba(36,14,12,.26)':'rgba(220,160,130,.13)';c.lineWidth=R*.014;c.beginPath();c.ellipse(-R*.62+rx*.6,R*.08,rx,rx*.72,0,0,TAU);c.stroke();}
  const dW=detail('wealth');if(dW>.01)for(let k=1;k<30;k++){const rx=R*(.1+.066*k);c.strokeStyle=k%3?rgba([40,16,14],.14*dW):rgba([226,170,140],.1*dW);c.lineWidth=R*.006;c.beginPath();c.ellipse(-R*.62+rx*.6,R*.08,rx,rx*.72,0,0,TAU);c.stroke();}
  for(const q of this.crust){c.fillStyle=q[3]>.55?'rgba(150,96,112,.38)':q[3]>.25?'rgba(74,94,52,.5)':'rgba(206,198,184,.7)';dot(c,q[0]*R,q[1]*R,R*q[2]*(q[3]>.25?1:.3));}
  c.restore();for(let i=0;i<5;i++){const a=-2.75+i*.36,hx=cos(a)*R*.78,hy=sin(a)*b*.78;c.fillStyle='rgb(196,150,128)';dot(c,hx,hy,R*.052);c.fillStyle='rgb(22,12,12)';dot(c,hx+R*.006,hy+R*.008,R*.028);}
  c.strokeStyle='rgba(255,224,204,.26)';c.lineWidth=R*.02;c.beginPath();c.ellipse(0,0,R*.97,b*.97,0,3.3,5);c.stroke();
  const nac=max(this.pearl*.9,S.st.wealth==='out'?.18:0);if(nac>.02){c.globalCompositeOperation='lighter';[[90,214,194],[232,150,198],[150,220,140]].forEach((k,i)=>{const a0=t*.15+i*2.1;c.strokeStyle=rgba(k,.42*nac);c.lineWidth=R*.035;c.beginPath();c.ellipse(0,0,R*(.99-i*.03),b*(.99-i*.03),0,a0,a0+1.6);c.stroke();});c.globalCompositeOperation='source-over';}
  if(this.shine>.02){const pa=this.sheenA-rot;c.globalCompositeOperation='lighter';[[90,214,194],[232,150,198],[150,220,140]].forEach((k,i)=>{c.strokeStyle=rgba(k,.5*this.shine);c.lineWidth=R*.05;c.beginPath();c.ellipse(0,0,R*(.95-i*.05),b*(.95-i*.05),0,pa-.5+i*.12,pa+.5+i*.12);c.stroke();});c.globalCompositeOperation='source-over';}
  c.restore();}
 octo(c,o,s,t){const u=min(1,lerp(.24,1,sm(.38,1,o.out))+.14*o.ar),dk=mixc([44,38,34],[66,22,20],u),bs=mixc([88,76,64],[142,54,38],u),hi=mixc([132,118,102],[212,122,88],u);
  const a=o.ang,hx=cos(a),hy=sin(a),arms=[];
  for(let i=0;i<8;i++){const sd=i<4?-1:1,k=i%4,a0=a+sd*AA[k],len=this.alen(i),n=14,cd=sd*(k%2?1:-1),px=o.x+cos(a0)*.022*s,py=o.y+sin(a0)*.022*s,T=o.arms[i]||{x:px+cos(a0)*len*.5,y:py+sin(a0)*len*.5,cu:.8};
   // a curve from the body to the tip; spare length bows sideways, and the last half coils by the arm's curl
   const ex=T.x-px,ey=T.y-py,d=min(hypot(ex,ey),len*.97)||1e-4,dir=atan2(ey,ex),sl=Math.sqrt(max(len*len-d*d,0))*.4*cd,cx=px+cos(a0)*d*.45-sin(dir)*sl,cy=py+sin(a0)*d*.45+cos(dir)*sl;
   let lx=px,ly=py,qx=px,qy=py,extra=0;const pts=[[px,py]];
   for(let j=1;j<=n;j++){const v=j/n,m=1-v,bx=m*m*px+2*m*v*cx+v*v*T.x,by=m*m*py+2*m*v*cy+v*v*T.y,sg=hypot(bx-lx,by-ly),an=atan2(by-ly,bx-lx);lx=bx;ly=by;extra+=cd*T.cu*1.9*max(0,v-.45)/.55;
    const an2=an+extra+.1*sin(t*.8*this.calm+i*1.9+v*3.4)*v;qx+=cos(an2)*sg;qy+=sin(an2)*sg;pts.push([qx,qy]);}arms.push(pts);}
  for(const p of arms)tube(c,p,.03*s,.0035*s,rgb(dk));
  c.save();c.translate(-.0025*s,-.003*s);for(const p of arms)tube(c,p,.022*s,.002*s,rgb(bs));c.translate(-.003*s,-.004*s);c.globalAlpha=.55;for(const p of arms)tube(c,p,.008*s,.0008*s,rgb(hi));c.restore();c.globalAlpha=1;
  c.fillStyle=rgba(hi,.5);for(const p of arms)for(let j=2;j<12;j+=2)dot(c,p[j][0],p[j][1],.0032*s*(1-j/16));
  const dV=detail('voice');if(dV>.01)for(const p of arms)for(let j=5;j<14;j++){const q=p[j],pr=p[j-1],dx=q[0]-pr[0],dy=q[1]-pr[1],l=hypot(dx,dy)||1,sd=j%2?1:-1,w=.006*s*(1-j/15),sx=q[0]-dy/l*w*sd,sy=q[1]+dx/l*w*sd;c.fillStyle=rgba([236,196,170],.5*dV);dot(c,sx,sy,.0026*s*(1.1-j/15));c.fillStyle=rgba(dk,.5*dV);dot(c,sx,sy,.0011*s*(1.1-j/15));}
  const br=1+.035*sin(t*1.7),mx=o.x-hx*.052*s,my=o.y-hy*.052*s,rx=.06*s*br,ry=.045*s*br;blob(c,mx,my,rx,ry,a,dk,bs,hi);
  for(const q of this.specks){const lx=q[0]*rx,ly=q[1]*ry;c.fillStyle=q[3]?rgba(hi,.5):rgba(dk,.45);dot(c,mx+lx*hx-ly*hy,my+lx*hy+ly*hx,.0038*s*q[2]);}
  if(dV>.01){for(let i=0;i<9;i++){const r=Math.sqrt((i+.5)/9),an=i*2.39996+1,lx=cos(an)*r*rx*.7,ly=sin(an)*r*ry*.7;c.fillStyle=rgba(dk,.22*dV);c.beginPath();c.ellipse(mx+lx*hx-ly*hy,my+lx*hy+ly*hx,rx*.22,ry*.16,a+an,0,TAU);c.fill();}
   for(let i=0;i<80;i++){const r=Math.sqrt((i+.5)/80),an=i*2.39996,lx=cos(an)*r*rx*.93,ly=sin(an)*r*ry*.93,px=mx+lx*hx-ly*hy,py=my+lx*hy+ly*hx,z=.0028*s*(.7+.5*((i*7)%5)/5);c.fillStyle=rgba(dk,.4*dV);dot(c,px+.0008*s,py+.001*s,z);c.fillStyle=rgba(hi,.55*dV);dot(c,px-.0005*s,py-.0007*s,z*.55);}}
  blob(c,o.x,o.y,.036*s,.039*s,a,dk,bs,hi);
  for(const sd of[-1,1]){const ex=o.x-hy*sd*.027*s+hx*.008*s,ey=o.y+hx*sd*.027*s+hy*.008*s;blob(c,ex,ey,.0115*s,.0115*s,0,dk,bs,hi);c.fillStyle='rgba(10,8,8,.92)';c.beginPath();c.ellipse(ex,ey,.0068*s,.0022*s,a+PI/2,0,TAU);c.fill();}}
 seapalm(c,s,t){const p=this.palm,L=this.L,bx=L.palm[0],by=L.palm[1],cx=bx+p.ox,cy=by+p.oy,wet=sm(0,.06,this.lvAt(bx,by)-this.base(bx,by)),dry=1-wet,rs=this.rs;
  const ex=p.ox+.012*s,ey=p.oy+.02*s,lx=clamp(-p.vx*.03,-.05*s,.05*s),ly=clamp(-p.vy*.03,-.05*s,.05*s);
  c.strokeStyle='rgb(52,48,22)';c.lineWidth=.008*s;for(let i=0;i<9;i++){const a=i/9*TAU+.3;c.beginPath();c.moveTo(bx,by);c.lineTo(bx+cos(a)*.02*s,by+sin(a)*.017*s);c.stroke();}
  const mid=[lerp(bx,cx,.5)-p.oy*.12,lerp(by,cy,.5)+p.ox*.12];tube(c,[[bx,by],mid,[cx,cy]],.021*s,.014*s,'rgb(78,70,28)');c.save();c.translate(-.003*s,-.003*s);tube(c,[[bx,by],mid,[cx,cy]],.009*s,.006*s,'rgb(150,134,62)');c.restore();
  const K=[[128,106,36],[104,88,28],[154,130,52]],amp=(.03+.11*wet)*this.calm*(1-.6*max(0,rs));
  for(let i=0;i<34;i++){const b=this.blades[i],sw=sin(t*1.1+i*1.3)*amp+sin(t*.37+i)*amp*.5,l=b.L*s*(1-.2*rs),a=b.th+sw,tx=cx+cos(a)*l+ex*.55+lx,ty=cy+sin(a)*l+ey*.55+ly,qx=cx+cos(b.th+sw*.4)*l*.55-sin(b.th)*l*b.b+ex*.15,qy=cy+sin(b.th+sw*.4)*l*.55+cos(b.th)*l*b.b+ey*.15;
   const col=mixc(K[i%3],[92,84,50],dry*.3);c.fillStyle=rgb(mixc(col,[22,20,8],.6));ribbon(c,cx,cy,qx,qy,tx,ty,.0105*s);
   c.fillStyle=rgb(col);ribbon(c,cx-.0012*s,cy-.0016*s,qx-.0012*s,qy-.0016*s,tx,ty,.0078*s);
   c.strokeStyle=rgba([214,192,110],.3*wet+.14);c.lineWidth=.002*s;c.beginPath();c.moveTo(lerp(cx,qx,.35)-.002*s,lerp(cy,qy,.35)-.003*s);c.quadraticCurveTo(qx-.002*s,qy-.003*s,lerp(qx,tx,.75)-.0015*s,lerp(qy,ty,.75)-.002*s);c.stroke();}
  c.fillStyle='rgb(60,54,22)';dot(c,cx,cy,.013*s);c.fillStyle='rgba(170,152,76,.7)';dot(c,cx-.003*s,cy-.004*s,.005*s);}
 render(){const gl=this.gl;if(!gl)return;const sg=this.surge(),pn=sg[0]>0||sg[2]>0?1:0;
  if(pn!==this.pn)try{this.use(pn);this.fixed();this.sized();}catch(e){console.warn(e);this.sg=0;this.use(0);this.fixed();this.sized();}
  const t=this.t,U=this.U,L=this.L;gl.uniform1f(U.uT,t);gl.uniform1f(U.uL,this.level);{const W=this.wet||(this.wet=new Float32Array(24));let i=0;for(const k in NAMES){const f=this.fpos(k);W[i++]=f[0];W[i++]=f[1];W[i++]=.17*L.cs;W[i++]=this.wl[k]-this.level;}gl.uniform4fv(U.uWet,W);}
  gl.uniform1f(U.uGlare,still?0:1-sm(1.1,3.9,t-(this.landT??-99)));gl.uniform3fv(U.uRip,this.rip);
  const Lt=LIGHT,lxy=hypot(Lt.ld[0],Lt.ld[1])||1,cx=Lt.ld[0]/lxy,cy=Lt.ld[1]/lxy,k=1-1/Lt.cs,s=L.cs,G=this.glow||(this.glow=new Float32Array(18));
  for(const n of['uLd','uSun','uAmb','uSky','uCaust','uCre','uWater','uSpec'])gl.uniform3fv(U[n],Lt[n.slice(1).toLowerCase()]);
  gl.uniform2fv(U.uShadow,Lt.shadow);gl.uniformMatrix2fv(U.uCM,false,[1-k*cx*cx,-k*cx*cy,-k*cx*cy,1-k*cy*cy]);gl.uniform1f(U.uNight,Lt.night);gl.uniform1f(U.uWave,Lt.wave);gl.uniform1f(U.uGlowR,.085*s);
  // night glow sits where a pillar was tended this week
  [['lead',L.star],['body',L.palm],['voice',L.den],['wealth',L.abal],['play',L.anem],['home',this.herm.hb]].forEach(([key,pos],i)=>{G[i*3]=pos[0];G[i*3+1]=pos[1];G[i*3+2]=S.st[key]==='out'?1:S.st[key]==='settled'?.55:0;});gl.uniform3fv(U.uGlow,G);
  const ra=t-this.rueT;gl.uniform4f(U.uRue,L.rue[0]+sin(t*.5)*.01,L.rue[1],sm(0,1.3,ra)*(1-sm(4.4,6,ra)),L.rue[2]);
  if(!this.T)this.camera();const fe=this.ce||0;gl.uniform3f(U.uCam,this.T[0],this.T[1],1/this.cz);if(this.rp>0||this.rv){this.rv=this.rp>0;const b=this.vb,z=this.cz,T=this.T;gl.uniform4f(U.uView,min(b[0],b[0]/z+T[0]),min(b[1],b[1]/z+T[1]),max(b[2],b[2]/z+T[0]),max(b[3],b[3]/z+T[1]));}gl.uniform4f(U.uFoc,this.cF[0],this.cF[1],.12*s,fe);
  if(this.pn)gl.uniform3f(U.uSurge,sg[0],sg[1],sg[2]);
  const mip=fe>0;if(mip!==this.mip){this.mip=mip;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);}
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,this.cr);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.drawArrays(gl.TRIANGLES,0,3);}
 tick(dt){if(!this.vis)return;if(still){if(!this.dirty)return;this.dirty=false;this.step(0);}else{this.t+=dt;this.step(dt);
   this.ema=lerp(this.ema,dt,.04);if(this.ema>.034&&this.qs>.55&&this.t>26){this.qs-=.15;this.ema=.016;this.resize();}}
  this.draw();this.render();}
}

let checkRect=()=>null;
function tend(k){store.tend(k,clock.date);revive(k);}
// Coming back is generous: water flows in around the creature at once.
function revive(k){const v=views[0];if(!v||still)return;const f=v.fpos(k);for(let i=0;i<3;i++)setTimeout(()=>{if(!v.dead)v.ripple(f[0],f[1]);},i*420);}
const SAY=l=>l==='dormant'?'asleep':l;   // the word she reads
const stateLine=k=>{const V=S.V.p[k];return SAY(V.look)+((V.look==='resting'||V.look==='dormant')&&V.since?' since '+V.since:'');};
// The surface reads the store for the clock's date.
function refreshS(){const T=store.today(clock.date),V=store.vital(clock.date);S.V=V;S.lv=V.level;S.full=V.full&&!(S.ov&&Object.keys(S.ov).length);S.small=store.small(clock.date);S.tide=S.small?0:1;S.anchor=!!(T.anchor&&T.anchor.done);S.A=T.anchor;S.card=store.anchors(clock.date);
 for(const k in NAMES){const l=(S.ov&&S.ov[k])||V.p[k].look;S.look[k]=l;S.st[k]=l==='thriving'?'out':l==='steady'?'settled':'tucked';}}
// No anchor yet: set one by hand, right on the paper card (the Sunday scene will do this too).
// Where the left column sits, for the panel and the ritual strip (measured at the surface, not while the page is scrolled).
function measure(){const v=views[0];if(!v||scrollY>0)return;
 // the anchor card must stay clear of the creature labels: tighten it if it reaches one
 const card=v.el.querySelector('.anchor');if(v.name==='desk'){card.classList.remove('tight');const c=card.getBoundingClientRect();for(const k in v.tg){const t=v.tg[k].getBoundingClientRect();if(c.bottom>t.top-10&&c.right>t.left-6&&c.top<t.bottom){card.classList.add('tight');break;}}}
 const h=v.el.querySelector('.rockhead').getBoundingClientRect(),R=document.documentElement.style,pw=max(320,min(500,innerWidth*.36)),cx=max(8,h.left-12);
 // the glass column (panel, ritual card) hangs 12px left of the title so its tiles line up with the headline: left 44, 500 wide at 1440
 R.setProperty('--colx',cx+'px');R.setProperty('--coly',h.bottom+'px');R.setProperty('--pw',pw+'px');focus.x0=cx+pw;}
// Glass takes its light from the hour: the theme names the colors, and the lit edge, wash and caustic
// follow the same sun direction the shader gets (uLd), so the glass and the pool always agree.
function relight(){const R=document.documentElement,l=LIGHT.ld,n=hypot(l[0],l[1])||1,cx=-l[0]/n,cy=-l[1]/n;R.dataset.theme=LIGHT.theme;
 R.style.setProperty('--tp-cx',cx.toFixed(3));R.style.setProperty('--tp-cy',cy.toFixed(3));R.style.setProperty('--tp-wash-angle',(Math.atan2(cx,-cy)*180/PI).toFixed(1)+'deg');
 paintGlass(LIGHT.glass);} // sea glass shards take their hue from the same hour
function sync(){relight();for(const v of views){const el=v.el,low=S.small;el.dataset.tide=low?'small':'mid';
  el.querySelectorAll('.tide button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.t===S.tide)));
  const rt=rituals(clock.date);el.dataset.rituals=Object.keys(rt).filter(k=>rt[k]).join(' ');el.dataset.phase=LIGHT.phase;el.classList.toggle('dim',LIGHT.paper<.995);el.style.setProperty('--paper-dim',LIGHT.paper.toFixed(3));
  const A=S.A,hd=S.head?S.head:low?['Small day.','Still counts.']:A?(A.head||[A.text.replace(/[.!]$/,'')+'.','The rest can float today.']):S.card&&S.card.ahead&&S.card.state==='set'?['Next week is set.','Today can float.']:store.isEmpty()?['Your pool is new.','One line wakes it.']:Object.values(store.vital(clock.date).p).some(x=>x.today)?['Tended today.','The rest can float.']:['Nothing set yet.','The pool can wait.'];el.querySelector('.h-a').textContent=hd[0];el.querySelector('.h-b').textContent=!S.head&&!low&&A&&A.done?'Done. The rest can float.':hd[1];
  const card=el.querySelector('.anchor'),html=anchorHTML(S.card,{small:low,stretch:null,names:NAMES,sunday:clock.date.getDay()===0,ritual:ritualLabel()});
  if(card._h!==html&&!card.querySelector('input')){card._h=html;card.innerHTML=html;}card.dataset.state=S.card.state;
  stillBtn.setAttribute('aria-pressed',String(still));stillBtn2.setAttribute('aria-pressed',String(still));stillBtn2.textContent=still?'Let the pool move':'Hold the pool still';for(const k in NAMES){v.tg[k].dataset.st=S.st[k];v.tg[k].querySelector('i').textContent=SAY(S.look[k]);}smallBtn.setAttribute('aria-pressed',String(S.small));v.dirty=true;}measure();focusPaint();paintToday();}

const app=document.getElementById('app');let cur=null;
const pick=()=>innerWidth<640||innerWidth/innerHeight<.86?'phone':'desk';
const setStill=on=>{still=on;document.body.classList.toggle('is-still',on);for(const v of views)v.dirty=true;sync();};
function mount(name){document.body.dataset.layout=name;for(const v of views)v.dispose();views.length=0;cur=name;app.className='dev '+name;app.dataset.layout=name;app.replaceChildren(document.getElementById('t-'+name).content.cloneNode(true));
 try{views.push(new View(app))}catch(e){console.error(e);app.classList.add('nogl')}
 sync();}
// The clock relights the pool. Preview is a sandbox: what changes there is put back on returning to now.
await store.load();store.sandbox(clock.mode==='preview');refreshS();
store.on(()=>{refreshS();sync();});
clock.on(()=>{LIGHT=lightAt(clock.date);store.sandbox(clock.mode==='preview');refreshS();sync();});
initNav({store,names:NAMES,looks:()=>S.look,tended:()=>{const o={};for(const k in NAMES)o[k]=S.st[k]==='out';return o;},due:()=>!!rituals(clock.date).tide&&!store.finished(clock.date,'check'),checkIn:()=>openRitual('check'),tendOne:k=>tendIn(k),look:m=>m?openLook(m):closeWeek(true),lookMode:()=>lookMode()});
// Small day lives in the nav bar: how Beth says she has less to give.
const smallBtn=document.createElement('button');smallBtn.type='button';smallBtn.className='smallb tog';smallBtn.textContent='Small day';smallBtn.title='Less to give today: smallest versions, and nothing fades';smallBtn.setAttribute('aria-pressed','false');
document.querySelector('#chrome .when .quiet').append(smallBtn);smallBtn.addEventListener('click',()=>store.setSmall(clock.date,!S.small));
const stillBtn=document.createElement('button');stillBtn.type='button';stillBtn.className='stillb tog';stillBtn.textContent='Still';stillBtn.title='Hold the pool still (reduced motion)';stillBtn.setAttribute('aria-pressed','false');
document.querySelector('#chrome .when .quiet').append(stillBtn);
// Labels: the paper names on the pool, off unless she turns them on. Remembered on this device.
{let lab=false;try{lab=localStorage.getItem('tidepool.labels')==='1';}catch(_){}
 const b=document.createElement('button');b.type='button';b.className='labelb tog';b.textContent='Labels';b.title='Show each creature\'s name on the pool';
 const set=on=>{lab=on;document.body.classList.toggle('labels-on',on);b.setAttribute('aria-pressed',String(on));try{localStorage.setItem('tidepool.labels',on?'1':'0');}catch(_){}};
 set(lab);b.addEventListener('click',()=>set(!lab));document.querySelector('#chrome .when .quiet').append(b);}
// Sliding the pool by the rock, and its plain buttons: Slide aside in the time strip, and Center the pool, which shows only while it is moved.
{const a=document.createElement('button');a.type='button';a.className='asideb tog';a.textContent='Slide aside';a.title='Move the pool so every creature is clear of the panel';a.setAttribute('aria-pressed','false');
 const c=document.createElement('button');c.type='button';c.className='centerb';c.textContent='Center the pool';c.hidden=true;let off=false,sea=false;
 const o=document.createElement('button');o.type='button';o.className='seab tog';o.textContent='The ocean';o.title='Slide the pool down to see the ocean above it';o.setAttribute('aria-pressed','false');
 o.addEventListener('click',()=>{const v=views[0];if(!v)return;if(sea)v.panTo(0,0);else{v.panSea();closeNav();}});
 a.addEventListener('click',()=>{const v=views[0];if(v)off&&!sea?v.panTo(0,0):v.panAside();});c.addEventListener('click',()=>{const v=views[0];if(v)v.panTo(0,0);});
 document.addEventListener('pool-moved',e=>{({off,sea}=e.detail);c.hidden=!off;a.setAttribute('aria-pressed',String(off&&!sea));o.setAttribute('aria-pressed',String(sea));});
 document.querySelector('#chrome .when .quiet').append(a,o);document.querySelector('#chrome').append(c);}stillBtn.addEventListener('click',()=>setStill(!still));
initDataMenu(store);
initMeet({names:NAMES});initShortcuts(); // the field guide: a nav button, and a data menu entry where the nav bar is tight
// On phones the nav bar keeps the clock, Small day, the ritual and the data button; Still moves into the data menu.
const stillBtn2=document.createElement('button');stillBtn2.type='button';stillBtn2.className='dm-still';stillBtn2.textContent='Hold the pool still';stillBtn2.setAttribute('aria-pressed','false');
{const dm=document.querySelector('#chrome .dmenu'),at=dm&&dm.querySelector('.dm-confirm');if(dm){dm.insertBefore(stillBtn2,at);stillBtn2.addEventListener('click',()=>setStill(!still));}}
checkRect=initCheckin({tend:()=>openTend(),sunday:()=>openSunday(),store,names:NAMES,still:()=>still,wave:()=>wave(),look:k=>S.look[k],vital:k=>S.V.p[k],revive,lit:k=>{const v=views[0];if(v)for(const q in v.tg)v.tg[q].classList.toggle('lit',q===k);},dirty:()=>{for(const v of views)v.dirty=true;}});
initFocus({revive,strip:()=>stripHTML(S.card,S.tide===0),model:k=>store.panel(k,clock.date),edit:(k,f,v)=>store.edit(k,f,v,clock.date),addLine:(k,v)=>store.addLine(k,v,clock.date),log:id=>{for(const k of store.log(id,clock.date))revive(k);},names:NAMES,tips:TIPS,state:k=>stateLine(k),looks:()=>S.look,still:()=>still,fpos:k=>views[0]?views[0].fpos(k):[0,0],tend:k=>{const v=views[0];v&&v.tapTend(k);},
 tag:k=>views[0]&&k?views[0].tg[k]:null,dirty:()=>{for(const v of views)v.dirty=true;},cut:()=>{app.classList.remove('cut');void app.offsetWidth;app.classList.add('cut');}});
// What a scene may do to the pool without touching the store: move the camera with no panel, show a creature at
// another look, and put its own words in the title zone. end() gives everything back.
// The week begins again: a wave fills the pool, whatever last week looked like. Looks a scene had put on are washed off.
const fill=d=>{if(S.ov)S.ov={};store.refill(d||clock.date);refreshS();sync();};
const wave=()=>{const v=views[0],d=clock.date;return v?v.wave(()=>fill(d)):(fill(d),Promise.resolve());};
const scene={
 begin(){hold(true);S.ov={};if(views[0])views[0].warm();},
 look(k,dur){lookAt(k,dur);},
 setLook(k,l){S.ov=S.ov||{};if(l)S.ov[k]=l;else delete S.ov[k];refreshS();sync();},
 head(a,b){S.head=a==null?null:[a,b||''];sync();},
 end(){S.ov=null;S.head=null;hold(false);refreshS();sync();},
 wave,fill,revive:k=>revive(k),still:()=>still,view:()=>views[0],looks:()=>S.look,real:k=>S.V.p[k].look,
};
initSunday({store,clock,scene});
initWeek({revive,store,names:NAMES,enter:k=>focusEnter(k),plan:k=>planIn(k),ritual:id=>openRitual(id),sunday:()=>openSunday()});
initToday({names:NAMES,enter:k=>focusEnter(k),ritual:id=>openRitual(id),sunday:()=>openSunday(),revive,tag:k=>views[0]&&views[0].tg[k]});
window.__tidepool={views,S,clock,store,scene,focus,openSunday}; // handle for tests and reference captures
mount(pick());addEventListener('resize',()=>{const n=pick();if(n!==cur)mount(n);else measure();});if(still)setStill(true);
const st=document.createElement('style');st.textContent='.is-still .float{animation:none}';document.head.appendChild(st);
// The opening (loader.js) is an overlay; the pool draws its first frame under it, then rests until the field starts to clear.
let drawn=null;const firstFrame=new Promise(r=>drawn=r);
startLoader({mode:loaderMode({demo:DEMO}),rm:still,light:glassAt(LIGHT.glass),ready:firstFrame});
let last=0,frames=0;function frame(now){const dt=min((now-last)/1000,.05)||0;last=now;if(!document.hidden&&!(frames>1&&loaderCovers())){for(const v of views)v.tick(dt);if(++frames===2)drawn();}requestAnimationFrame(frame);}
requestAnimationFrame(frame);
