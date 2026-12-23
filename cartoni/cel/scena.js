// cel/scena.js — ep01, «CRACK / Sei piccola»: la regia. fotogramma = f(t), come sempre.
const C=document.getElementById('c'),X=C.getContext('2d'),LA=tela(1920,1080),LX=LA.getContext('2d'),RI=tela(1920,1080),RX=RI.getContext('2d'),PI=tela(480,270),PX=PI.getContext('2d');
const VOCI=[['r',14.84,'044305888876786642000'],['r',28.72,'0343888741885113588765552000'],['z',33.50,'03358888645678886387876654520'],['r',36.10,'03688885438888875300'],['r',39.77,'046688885013776400'],['z',41.51,'5887688888787767500']];
const bocca=(chi,t)=>{for(const[q,a,b]of VOCI)if(q===chi&&t>=a-.04&&t<a+b.length/25+.05){const i=(t-a)*25,k=Math.floor(i);const v=j=>+(b[clamp(j,0,b.length-1)])/8;return clamp((v(k)*.6+v(k+1)*.25+v(k-1)*.15)*.95)}return 0};
const batti=(t,L)=>{let m=0;for(const a of L){const u=t-a;if(u>0&&u<.32)m=Math.max(m,u<.09?u/.09:u<.15?1:1-(u-.15)/.17)}return clamp(m)};
const TZ=[1080,1190],XR0=1955,XR1=1862;
const CRACK=9.75;
// ---- vento nell'erba davanti alle zampe
const ERBA=(()=>{const r=caso(77),L=[];for(let i=0;i<620;i++){const x=300+r()*2400,v=r();L.push([x,1196+v*46,20+r()*30+v*16,r()*TAU,r(),2.4+r()*2.6,v])}return L.sort((a,b)=>a[1]-b[1])})();
const raffica=(x,t)=>Math.sin(x*.004-t*1.9)*.5+Math.sin(x*.0091-t*2.7+1)*.25+.35;
function erba(c,t,z){for(const[x,y,h,f,k,w]of ERBA){const v=raffica(x,t)*h*.42+Math.sin(t*3+f)*1.5;const col=mix(mix('#5d8240','#a9a045',clamp((x-500)/2000)),k<.5?'#e9dc8c':'#46662f',k<.5?k:(k-.5)*.9);c.fillStyle=col;c.beginPath();c.moveTo(x-w/2,y);c.quadraticCurveTo(x+v*.3-w*.3,y-h*.55,x+v,y-h);c.quadraticCurveTo(x+v*.3+w*.5,y-h*.5,x+w/2,y);c.fill()}}
// sfocato davanti all'obiettivo
const DAV=(()=>{const k=tela(900,520),c=k.getContext('2d'),r=caso(8);c.filter='blur(9px)';for(let i=0;i<46;i++){const x=120+r()*660,h=180+r()*300,a=(r()-.5)*260;c.fillStyle=mix(r()<.5?'#4f7436':'#8f963f','#e8d27a',r()*.4);c.beginPath();c.moveTo(x-12,520);c.quadraticCurveTo(x+a*.2,520-h*.6,x+a,520-h);c.quadraticCurveTo(x+a*.2+20,520-h*.5,x+14,520);c.fill()}return k})();
function ramo(c,t){const u=t-CRACK,rot=u>0;const y=1258;
  const pezzoR=(P,W)=>{const F=new Forma();const Q=curva(P,6);F.catena(Q.map((q,i)=>[q[0],q[1],lerp(W[0],W[1],i/(Q.length-1))+(rot||W[0]<7?0:4*Math.sin(i/(Q.length-1)*Math.PI))+Math.sin(i*2.1)*1.2]));pezzo(c,F,{base:'#9b7a58',w:2.6,ink:'#3a2822',luce:[4,-6],deco:c=>{for(let i=0;i<5;i++)tratto(c,Q.slice(i*2,i*2+6).map(q=>[q[0],q[1]+(i%3-1)*4]),1.6,'rgba(70,45,30,.6)')}});return F};
  const sc=(P,ox,oy,a)=>P.map(([x,y])=>{const dx=x-ox,dy=y-oy;return[ox+dx*Math.cos(a)-dy*Math.sin(a),oy+dx*Math.sin(a)+dy*Math.cos(a)]});
  const s=rot?molla(u,0,.7):0,al=rot?Math.max(0,Math.sin(clamp(u/.42)*Math.PI))*46:0;
  let A=[[1610,y+6],[1690,y-4],[1770,y+3],[1832,y-2]],B=[[1836,y-2],[1900,y+5],[1970,y-3],[2040,y+4]],T=[[1690,y-4],[1672,y-34],[1650,y-48]];
  if(rot){const a=-.2*s;A=sc(A,1630,y,a*.9).map(p=>[p[0]-84*s,p[1]-al]);T=sc(T,1630,y,a*.9).map(p=>[p[0]-84*s,p[1]-al]);B=sc(B,2020,y,.14*s).map(p=>[p[0]+78*s,p[1]-al*.6])}
  pezzoR(T,[6,2.5]);if(rot){pezzoR(A,[9,13]);pezzoR(B,[13,8])}else pezzoR(A.concat(B.slice(1)),[9,10]);
  if(rot)for(const[P,d]of[[A[A.length-1],1],[B[0],-1]])for(let i=0;i<4;i++)tratto(c,[[P[0],P[1]-9+i*6],[P[0]+d*(8+i%2*8),P[1]-12+i*7],[P[0]+d*(16+i%2*12),P[1]-13+i*7]],7,'#e8cf9f',[1,0]);
}
function schegge(c,t){const u=t-CRACK;if(u<0||u>1.3)return;const r=caso(91);for(let i=0;i<30;i++){const a=-Math.PI*(.08+r()*.84),v=420+r()*760,x=1835+(r()-.5)*70+Math.cos(a)*v*u,y=1246+Math.sin(a)*v*u+1500*u*u,l=9+r()*24,g=r()*TAU+u*(r()-.5)*24;if(y>1290)continue;tratto(c,[[x-Math.cos(g)*l,y-Math.sin(g)*l],[x,y],[x+Math.cos(g)*l,y+Math.sin(g)*l]],7,r()<.5?'#e8cf9f':'#8a6848',[.4,.4])}
  for(let i=0;i<12;i++){const x=1835+(r()-.5)*260*(1+u*1.5),y=1256-r()*50*u-14;c.fillStyle=`rgba(240,222,176,${.34*(1-u/1.3)})`;c.beginPath();c.ellipse(x,y,(20+r()*30)*(.5+u*1.4),(12+r()*16)*(.5+u*1.4),0,0,TAU);c.fill()}}
function stormo(c,t){const u=t-9.98;if(u<0||u>7)return;const r=caso(63);for(let i=0;i<54;i++){const d=r()*.9,q=u-d*.7,x0=260+r()*620,vx=70+r()*230,vy=190+r()*210,f=r()*TAU,k=.62+r()*.8;if(q<0)continue;const x=x0+vx*q+Math.sin(q*1.6+f)*34,y=1010-vy*q+16*q*q+Math.sin(q*2.3+f)*14;const al=Math.sin(q*17+f),s=17*k;
    const w=(d)=>{const P=curva([[x,y],[x+d*s*.9,y-al*s*.75-s*.2],[x+d*s*2.1,y-al*s*1.25+s*.35]],6);tratto(c,P,s*.52,'#4b5563',[1,0])};w(-1);tratto(c,[[x-s*.9,y+s*.22],[x,y],[x+s*.95,y-s*.12]],s*.72,'#f3ede0',[.2,.3]);tratto(c,[[x-s*.9,y+s*.1],[x,y-s*.14],[x+s*.95,y-s*.2]],s*.36,'#5b6470',[.2,.3]);w(1)}}
// ---- inquadrature: [inizio, fine, camera da, camera a]  camera=[x,y,zoom]
const SH=[
 [0,3.55,[1500,800,.74],[1500,795,.79]],[3.55,5.85,[2010,1075,1.75],[1850,1075,1.75]],[5.85,8.6,[1850,650,1.36],[1810,630,1.5]],
 [8.6,10.35,[1850,1090,1.5],[1850,1090,1.56]],[10.35,14.4,[1470,790,.74],[1470,810,.79]],[14.4,20.2,[1560,680,1.24],[1545,665,1.36]],
 [20.2,28.4,[1230,850,1.22],[1170,830,1.36]],[28.4,33.2,[1525,690,1.3],[1535,680,1.4]],[33.2,35.9,[985,840,1.6],[985,825,1.72]],
 [35.9,41.2,[1835,655,1.45],[1850,650,1.52]],[41.2,43.3,[990,825,1.7],[990,820,1.76]],[43.3,49.2,[1470,830,.92],[1490,795,.72]]];
function camera(t){let k=SH.findIndex(s=>t<s[1]);if(k<0)k=SH.length-1;const[a,b,p,q]=SH[k],u=k==6||k==11?liscio((t-a)/(b-a)):(t-a)/(b-a);let c=p.map((v,i)=>lerp(v,q[i],u));const s=t-CRACK;if(s>0&&s<.7){const f=Math.exp(-s*6)*20;c[1]+=Math.sin(s*70)*f/c[2];c[0]+=Math.sin(s*53+1)*f*.6/c[2]}
  c[0]+=Math.sin(t*.7)*2.2;c[1]+=Math.sin(t*.9+1)*1.8;return{k,x:c[0],y:c[1],z:c[2]}}
function strato(img,cam,p,dx=0){const z0=.66,z=Math.max(.645,z0*Math.pow(cam.z/z0,p)),hw=960/z,hh=540/z;const cx=clamp(lerp(1500,cam.x,p)-dx,hw,MW-hw),cy=clamp(lerp(860,cam.y,p),hh,MH-hh);X.drawImage(img,(cx-hw)/MW*img.width,(cy-hh)/MH*img.height,2*hw/MW*img.width,2*hh/MH*img.height,0,0,1920,1080);return[cx,cy,z]}
const mettiCam=(c,k)=>c.setTransform(k.z,0,0,k.z,960-k.x*k.z,540-k.y*k.z);
function figura(cam,f,{bordo=.85,ombra=null,sera=0}={}){LX.setTransform(1,0,0,1,0,0);LX.clearRect(0,0,1920,1080);mettiCam(LX,cam);f(LX);LX.setTransform(1,0,0,1,0,0);
  if(ombra){LX.globalCompositeOperation='source-atop';ombra(LX);LX.globalAlpha=1;LX.globalCompositeOperation='source-over'}
  const d=3.2+cam.z*3.2;RX.globalCompositeOperation='copy';RX.drawImage(LA,0,0);RX.globalCompositeOperation='destination-out';RX.drawImage(LA,-d,d*.75);RX.globalCompositeOperation='source-in';RX.fillStyle=sera>.5?'#ffcf86':'#ffe9b0';RX.fillRect(0,0,1920,1080);
  X.setTransform(1,0,0,1,0,0);X.drawImage(LA,0,0);X.globalAlpha=bordo;X.drawImage(RI,0,0);X.globalAlpha=1}
// ---- la recitazione
function posaRocco(t,w){const E={s:1.65,w,yaw:-.85,testaYaw:-.8,testaPitch:.16,gx:-.4,gy:.45,sorriso:.15,resp:Math.sin(t*1.9)};
  const V=rumore(t*.6,2);E.testaRoll=V*.02;E.orecchie=[rumore(t*.9,1)*.08,rumore(t*.8,5)*.08];
  E.chiuso=Math.max(.06,batti(t,[1.6,4.9,7.9,12.6,13.0,16.4,19.3,24.6,27.7,31.0,32.6,37.2,38.4,40.9,44.6,47.2]));
  let x=XR0;
  // nasconde il corno, poi gli scappa un'occhiata
  const via=t<8.6?(t<5.85?1:1-rampa(t,6.0,6.9)+rampa(t,7.7,8.4)*.75):0;
  E.testaYaw=lerp(-.72,.42,via);E.gx=lerp(-.5,-.9,via);E.gy=lerp(.4,.35,via);E.pena=.45+.3*via;E.orecchie[0]+=.18*via;E.orecchie[1]+=.18*via;E.sorriso=.05;
  if(t>3.5&&t<5.9){E.zampaAlta=Math.max(0,Math.sin((t-4.2)*4.2))*.5*(t>4.2&&t<4.95?1:0);}
  // il passo
  const p=rampa(t,9.0,9.62);x=lerp(XR0,XR1,p);if(t>8.6&&t<9.75){E.zampaAlta=Math.sin(clamp((t-8.85)/.9)*Math.PI*.98)*2.1;E.testaPitch=.16+.06*p}
  if(t>=CRACK){const s=molla(t,CRACK,.6),st=1-rampa(t,12.4,14.2);E.pena=1;E.orecchie=E.orecchie.map((o,i)=>o+lerp(.12,.75,st)*s);E.pup=lerp(.5,.36,st);E.testaPitch=.16-.16*st+(t<10.6?-.08*Math.exp(-(t-CRACK)*4):0);E.gx=lerp(-.3,-.75,rampa(t,10.9,11.4));E.gy=lerp(.5,-.85,rampa(t,10.7,11.2));E.testaYaw=-.72;E.sorriso=-.55}
  if(t>=14.4){const giu=rampa(t,16.1,16.5)*(1-rampa(t,17.0,17.4)),su=rampa(t,17.0,17.5)*(1-rampa(t,18.3,18.7)),lei=rampa(t,18.3,18.8);
    E.gx=-.1-.3*su-.5*lei;E.gy=.35+.6*giu-1.2*su+.1*lei;E.testaPitch=.14+.2*giu-.2*su+.08*lei;E.testaYaw=-.5+.12*giu-.16*su-.14*lei;E.testaRoll=-.06*giu+.07*lei;E.pena=1-.25*lei;E.sorriso=-.35+.75*lei;E.orecchie=[.55+.1*giu-.5*su-.15*lei,.55+.1*giu-.45*su-.1*lei];E.pup=.5;E.testaPitch-=.1*Math.exp(-Math.pow((t-14.95)*5,2))}
  if(t>=20.2){E.pena=.5;E.sorriso=.1;E.gx=-.6;E.gy=.6;E.testaYaw=-.75;E.testaPitch=.2;E.orecchie=[.2,.2];x=lerp(XR1,XR1-42,rampa(t,22.3,23.2));E.zampaAlta=Math.sin(rampa(t,22.3,23.2)*Math.PI)*.6}
  if(t>=28.4){const n=rampa(t,30.2,31.0);E.testaYaw=-.55;E.testaRoll=lerp(.0,.13,rampa(t,28.4,28.9))-.05*n;E.testaPitch=.18+.04*Math.sin((t-28.7)*5)*(t<29.9?1:0);E.gx=-.55;E.gy=.5;E.pena=.3;E.sorriso=.1+.3*n;E.orecchie=[.0,.1];E.pup=.54}
  if(t>=35.9){const g=rampa(t,38.0,38.7),pk=rampa(t,39.3,39.7);E.testaYaw=lerp(-.55,.5,g)-.22*pk;E.testaRoll=-.05*g;E.testaPitch=.14+.1*g;E.gx=lerp(-.5,.4,g)-1.25*pk*g;E.gy=.42;E.pena=.35+.5*g;E.sorriso=.35-.1*g+.25*rampa(t,40.5,41);E.orecchie=[.1+.3*g,.1+.3*g]}
  if(t>=43.3){const f=rampa(t,45.2,46);E.testaYaw=-.75;E.testaPitch=.22;E.gx=-.5;E.gy=.5;E.pena=.15;E.sorriso=.4+.6*f;E.felice=f;E.chiuso=Math.max(E.chiuso,(t>46.0&&t<47.0)?rampa(t,46,46.2)*(1-rampa(t,46.8,47)):0);E.orecchie=[.02,.05];E.testaRoll=.05*f}
  E.bocca=bocca('r',t);return[[x,1190,t],E]}
function posaZara(t,w){const E={s:1.5,w,yaw:.66,testaYaw:.62,testaPitch:-.2,gx:.45,gy:-.5,sorriso:.0,orecchie:[0,0],coda:0};
  E.testaRoll=rumore(t*.6,7)*.02;E.chiuso=Math.max(.05,batti(t,[2.4,11.9,13.4,21.3,24.6,28.0,35.2,42.75,44.2,47.6]));E.orecchie=[rumore(t,3)*.07,rumore(t*1.1,9)*.07];
  if(t<3.6){E.rabbia=.35;E.orecchie=[.12,.1]}
  if(t>=CRACK&&t<20){const s=molla(t,CRACK,.5),st=1-rampa(t,12.6,14);E.sorpresa=st*s;E.pup=lerp(.42,.26,st);E.orecchie=E.orecchie.map(o=>o+.95*st*s);E.schiaccia=st*s*1.3;E.gonfia=.55*st*s;E.coda=1.6*st*s;E.sorriso=-.6*st;const seg=rampa(t,11.1,11.7)*(1-rampa(t,13.2,13.8));E.testaYaw=lerp(.62,-.2,seg);E.gx=lerp(.45,-.4,seg);E.gy=lerp(-.4,-.8,seg);E.testaPitch=lerp(-.12,-.3,seg)}
  if(t>=20.2&&t<33.2){const o=rampa(t,22.6,23.4),cu=rampa(t,25.5,26.0)*(1-rampa(t,27.4,27.7));E.testaPitch=-.24+.12*o-.1*cu;E.gy=lerp(-.7,-.5,o);E.pup=lerp(.36,.56,o);E.sorpresa=.3*rampa(t,22.8,23.2)*(1-rampa(t,24,24.6));E.chiuso=Math.max(E.chiuso,cu);E.felice=0;E.sorriso=.05+.4*cu;E.orecchie=[.05+.1*cu,.08+.1*cu];E.testaRoll=.04*cu}
  if(t>=33.2&&t<41){const g=molla(t,33.3,.6)*(1-rampa(t,35.4,36.4));E.gonfia=g;E.testaPitch=-.18-.17*g;E.rabbia=.75*g;E.chiuso=Math.max(E.chiuso,.12*g);E.testaYaw=.5;E.gx=.45;E.gy=-.25;E.sorriso=-.15;E.orecchie=[.1*g,.1*g];E.coda=1*g;E.testaRoll=-.03*g}
  if(t>=41){const f=rampa(t,42.1,42.7);E.testaYaw=.5;E.testaPitch=-.18;E.gx=.45;E.gy=-.45;E.sorriso=.1+.5*f;E.felice=.35*f;E.pup=.5;E.testaRoll=.03+.03*f}
  if(t>=43.3){const f=rampa(t,46.6,47.3);E.testaYaw=.66;E.testaPitch=-.22;E.sorriso=.5+.4*f;E.felice=.5+.4*f}
  E.bocca=bocca('z',t);return[[TZ[0],TZ[1],t],E]}
const POL=(()=>{const r=caso(19);return Array.from({length:60},()=>[r()*2100,r()*1080,r()*TAU,.6+r()*1.6,12+r()*26])})();
let sfera=null;
function disegna(t){const tq=Math.floor(t*12+1e-6)/12,cam=camera(t),k=cam.k,pp=[2,5,6,7,8,9,10].includes(k),S=pp||k==1||k==3?STRs:STR;
  const sera=t>43.3?rampa(t,43.8,48.6):0;
  X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.filter='none';
  strato(S.cielo,cam,.12);strato(S.nuvole,cam,.2,-t*3.2-sera*150);strato(S.lontano,cam,.36);
  if(k==4||k==5){X.save();const z=.66*Math.pow(cam.z/.66,.5);X.setTransform(z,0,0,z,960-lerp(1500,cam.x,.5)*z,540-lerp(860,cam.y,.5)*z);if(k==4)stormo(X,t);X.restore();X.setTransform(1,0,0,1,0,0)}
  strato(pp?STRs.prato:STR.prato,cam,1);
  const w=3.5*Math.pow(cam.z,.45)/cam.z;const[ro,Re]=posaRocco(tq,w),[zo,Ze]=posaZara(tq,w);
  if(k==8||k==10)ro[0]+=190;if(k==9||k==3||k==2)zo[0]-=230; // si bara tra uno stacco e l'altro, come si fa sul set
  const avv=rampa(t,22.6,23.5)*(t<43?1:.75);
  // ombre a terra
  X.save();mettiCam(X,cam);X.globalCompositeOperation='multiply';const om=(x,y,a,b,al)=>{const g=X.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(70,84,92,${al})`);g.addColorStop(.72,`rgba(70,84,92,${al*.85})`);g.addColorStop(1,'rgba(70,84,92,0)');X.save();X.translate(x,y);X.scale(a,b);X.fillStyle=g;X.beginPath();X.arc(0,0,1,0,TAU);X.fill();X.restore()};
  om(ro[0]-lerp(120,330,avv)-sera*120,1212,lerp(430,640,avv)+sera*160,62,.62);om(ro[0]+30,1200,300,34,.5);om(zo[0]-90-sera*130,1206,270+sera*140,38,.6);om(zo[0]+10,1196,150,20,.5);X.restore();
  const freddo=c=>{if(t<22.5)return;const u=rampa(t,22.6,23.4);c.save();c.globalAlpha=(t>43?.26:.36);c.fillStyle='rgb(70,78,140)';c.beginPath();const x=lerp(2100,-500,u);c.moveTo(x+260,0);c.lineTo(3000,0);c.lineTo(3000,1080);c.lineTo(x,1080);c.fill();c.restore()};
  figura(cam,c=>zara(c,zo,Ze),{sera,bordo:t<22.6?.9:lerp(.9,.25,avv)*(1),ombra:c=>{c.globalCompositeOperation='source-atop';if(t>22.5){c.globalAlpha=.46;freddo(c)}}});
  figura(cam,c=>rocco(c,ro,Re),{sera,bordo:.95});
  X.save();mettiCam(X,cam);ramo(X,tq);schegge(X,tq);if(!pp)erba(X,tq,cam.z);X.restore();
  // erba sfocata davanti all'obiettivo
  if(k!=3&&k!=1){const o=(cam.x-1400)*.35,sw=Math.sin(tq*1.4)*14;X.globalAlpha=.96;const q=pp?1.0:.8;X.drawImage(DAV,-260-o*.6+sw,1080-300*q,900*q,520*q);X.save();X.translate(1920+230-o*.6+sw,0);X.scale(-1,1);X.drawImage(DAV,0,1080-250*q,900*q,520*q);X.restore();X.globalAlpha=1}
  // luce: raggi, polline, alone
  X.globalCompositeOperation='screen';for(let i=0;i<4;i++){const a=.05+.025*Math.sin(t*.5+i*2),x=1500+i*170;const g=X.createLinearGradient(x,0,x-700,1000);g.addColorStop(0,`rgba(255,226,150,${a*1.5})`);g.addColorStop(1,'rgba(255,226,150,0)');X.fillStyle=g;X.beginPath();X.moveTo(x,-20);X.lineTo(x+90+i*14,-20);X.lineTo(x-560+i*30,1100);X.lineTo(x-820+i*20,1100);X.fill()}
  for(const[x,y,f,r,v]of POL){const px=(x-t*v*1.6+4200)%2100-60,py=y+Math.sin(t*.8+f)*24;X.fillStyle=`rgba(255,238,180,${.35+.3*Math.sin(t*1.7+f)})`;X.beginPath();X.arc(px,py,r*(pp?1.8:1.1),0,TAU);X.fill()}
  X.globalCompositeOperation='source-over';
  if(sera>0){const g=X.createLinearGradient(0,0,0,1080);g.addColorStop(0,`rgba(214,140,170,1)`);g.addColorStop(.5,'rgba(255,170,110,1)');g.addColorStop(1,'rgba(214,150,130,1)');X.globalCompositeOperation='multiply';X.globalAlpha=sera*.8;X.fillStyle=g;X.fillRect(0,0,1920,1080);X.globalCompositeOperation='screen';const h=X.createRadialGradient(1750,560,20,1750,560,900);h.addColorStop(0,'rgba(255,170,80,.7)');h.addColorStop(1,'rgba(255,120,60,0)');X.fillStyle=h;X.fillRect(0,0,1920,1080);X.globalAlpha=1}
  PX.globalCompositeOperation='copy';PX.filter='blur(7px)';PX.drawImage(C,0,0,480,270);PX.filter='none';X.globalCompositeOperation='soft-light';X.globalAlpha=.34;X.drawImage(PI,0,0,1920,1080);X.globalCompositeOperation='screen';X.globalAlpha=.1;X.drawImage(PI,0,0,1920,1080);X.globalAlpha=1;
  X.globalCompositeOperation='multiply';const v=X.createRadialGradient(960,500,560,960,540,1180);v.addColorStop(0,'rgba(255,255,255,1)');v.addColorStop(1,'rgba(196,178,190,1)');X.fillStyle=v;X.fillRect(0,0,1920,1080);X.globalCompositeOperation='source-over';
  const n=Math.max(1-rampa(t,0,.7),rampa(t,47.9,48.9));if(n>0){X.fillStyle=`rgba(12,9,14,${n})`;X.fillRect(0,0,1920,1080)}
}
dipingi();window.pronto=true;
