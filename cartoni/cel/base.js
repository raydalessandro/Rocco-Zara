// cel/base.js — i ferri del mestiere: caso seminato, volumi proiettati, inchiostro, ombre piatte.
const TAU=Math.PI*2, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
const liscio=t=>{t=clamp(t);return t*t*(3-2*t)};
const rampa=(t,a,b)=>liscio((t-a)/(b-a));
const molla=(t,a,d=.5)=>{const u=clamp((t-a)/d);if(u<=0)return 0;return 1-Math.exp(-6*u)*Math.cos(9*u)*(1-u*.0)};
function caso(s){s=(s*2654435761)>>>0;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
const rumore=(t,s=0)=>Math.sin(t*1.7+s*3.1)*.5+Math.sin(t*2.9+s*1.3)*.3+Math.sin(t*4.3+s*5.7)*.2;
const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return'#'+A.map((x,i)=>Math.round(clamp(lerp(x,B[i],t),0,255)).toString(16).padStart(2,'0')).join('')};

// ---- una terna: orientamento + origine + scala. x destra, y giù, z verso chi guarda
function terna(o,{yaw=0,pitch=0,roll=0,s=1,sx=1,sy=1}={}){
  const cy=Math.cos(yaw),sy_=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
  const gira=p=>{let[x,y,z]=p;let y1=y*cp+z*sp,z1=-y*sp+z*cp;let x2=x*cy+z1*sy_,z2=-x*sy_+z1*cy;return[(x2*cr-y1*sr)*sx,(x2*sr+y1*cr)*sy,z2]};
  const pro=p=>{const q=gira(p),k=s*(1+q[2]/1500);return[o[0]+q[0]*k,o[1]+q[1]*k,(o[2]||0)+q[2]*s,k]};
  return{pro,gira,s,o};
}
// guscio convesso di cerchi [x,y,r]
function guscio(cc){
  const P=[];for(const[x,y,r]of cc){const n=Math.round(clamp(r*.9,10,110));for(let i=0;i<n;i++){const a=i/n*TAU;P.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}}
  P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const L=[];for(const p of P){while(L.length>1&&cr(L[L.length-2],L[L.length-1],p)<=0)L.pop();L.push(p)}
  const U=[];for(const p of P.reverse()){while(U.length>1&&cr(U[U.length-2],U[U.length-1],p)<=0)U.pop();U.push(p)}
  L.pop();U.pop();return L.concat(U);
}
class Forma{ // unione di pezzi, col suo riquadro
  constructor(){this.p=new Path2D();this.b=[1e9,1e9,-1e9,-1e9]}
  poli(P){P.forEach((q,i)=>{i?this.p.lineTo(q[0],q[1]):this.p.moveTo(q[0],q[1]);const b=this.b;b[0]=Math.min(b[0],q[0]);b[1]=Math.min(b[1],q[1]);b[2]=Math.max(b[2],q[0]);b[3]=Math.max(b[3],q[1])});this.p.closePath();return this}
  gusci(cc){return this.poli(guscio(cc))}
  arto(cc,n=5){const R=curva3(cc,n);return this.catena(R)} // catena morbida, senza spigoli
  catena(cc){for(let i=0;i+1<cc.length;i++)this.gusci([cc[i],cc[i+1]]);return this}
}
function curva3(P,n){const R=[],N=P.length,g=i=>P[clamp(i,0,N-1)];for(let i=0;i<N-1;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;R.push([0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}R.push(P[N-1]);return R}
const palla=(T,p,r)=>{const q=T.pro(p);return[q[0],q[1],r*q[3]]};
// curva morbida per punti
function curva(P,n=8,chiusa=false){const R=[];const N=P.length,g=i=>chiusa?P[(i+N)%N]:P[clamp(i,0,N-1)];
  for(let i=0;i<(chiusa?N:N-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;R.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}
  if(!chiusa)R.push(P[N-1]);return R}
// un tratto di pennino: grosso in mezzo, sottile in punta. w può essere funzione(u)
function pennino(P,w,punta=[0,0]){const n=P.length;if(n<2)return null;const A=[],B=[];
  for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;const u=i/(n-1);
    const k=typeof w==='function'?w(u):w*(Math.pow(Math.sin(Math.PI*clamp(lerp(.5*punta[0],1-.5*punta[1],u))),.7));
    dx/=l;dy/=l;A.push([P[i][0]-dy*k/2,P[i][1]+dx*k/2]);B.push([P[i][0]+dy*k/2,P[i][1]-dx*k/2])}
  const f=new Path2D();A.concat(B.reverse()).forEach((q,i)=>i?f.lineTo(...q):f.moveTo(...q));f.closePath();return f}
const tratto=(c,P,w,col,punta)=>{const f=pennino(curva(P),w,punta);if(f){c.fillStyle=col;c.fill(f)}};
let _m=null;
// un pezzo di figura: inchiostro attorno all'unione, colore piatto, decori, ombra netta
function pezzo(c,F,{base,ombra='rgb(190,158,164)',luce=[14,-16],ink='#3b2820',w=3,deco=null,sfuma=null,forza=1,W}){
  c.save();c.lineJoin='round';c.lineCap='round';
  if(w>0){let s=ink;if(sfuma){s=c.createLinearGradient(sfuma[0],sfuma[1],sfuma[2],sfuma[3]);s.addColorStop(0,'rgba(59,40,32,0)');s.addColorStop(1,ink)}
    c.strokeStyle=s;c.lineWidth=w*2;c.stroke(F.p);c.translate(-w*.4,w*.45);c.stroke(F.p);c.translate(w*.4,-w*.45)}
  c.clip(F.p);c.fillStyle=base;c.fill(F.p);if(deco)deco(c);
  if(forza>0){const[x0,y0,x1,y1]=F.b,m=c.getTransform();
    if(!_m)_m=tela(1920,1080);const mc=_m.getContext('2d');
    const k=m.a,X0=Math.max(0,Math.floor(x0*k+m.e)-4),Y0=Math.max(0,Math.floor(y0*k+m.f)-4),X1=Math.min(1920,Math.ceil(x1*k+m.e)+4),Y1=Math.min(1080,Math.ceil(y1*k+m.f)+4);
    if(X1>X0&&Y1>Y0){mc.setTransform(1,0,0,1,0,0);mc.globalCompositeOperation='copy';mc.fillStyle=ombra;mc.save();mc.beginPath();mc.rect(X0,Y0,X1-X0,Y1-Y0);mc.clip();mc.globalCompositeOperation='source-over';mc.clearRect(X0,Y0,X1-X0,Y1-Y0);mc.fillRect(X0,Y0,X1-X0,Y1-Y0);
      mc.setTransform(m);mc.translate(luce[0],luce[1]);mc.globalCompositeOperation='destination-out';mc.fillStyle='#000';mc.fill(F.p);mc.restore();
      c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';c.globalAlpha=forza;c.drawImage(_m,X0,Y0,X1-X0,Y1-Y0,X0,Y0,X1-X0,Y1-Y0)}}
  c.restore();
}
// un occhio sulla superficie: centro p, assi u,v nello spazio della testa
function occhio(c,T,p,u,v,o){
  const P=(a,b)=>T.pro([0,1,2].map(i=>p[i]+u[i]*a+v[i]*b));const n=T.gira([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]);
  const nl=Math.hypot(...n);n[2]/=nl;const vis=Math.abs(n[2]);if(n[2]<.1)return;
  const{chiuso=0,gx=0,gy=0,iride,iride2,pup=.5,ink='#2b1a16',pelle,w=3,felice=0,sotto=0,irr=.82}=o,k=T.s;
  const giro=(R,ox=0,oy=0,ry=R)=>{const f=new Path2D();for(let i=0;i<=36;i++){const a=i/36*TAU,q=P(ox+Math.cos(a)*R,oy+Math.sin(a)*ry);i?f.lineTo(q[0],q[1]):f.moveTo(q[0],q[1])}f.closePath();return f};
  if(chiuso>.92){const s=felice?-1:1,A=[];for(let i=0;i<=10;i++){const a=-1.08+i/10*2.16;A.push(P(a,s*(.42*(1-a*a))+(felice?.3:.25)))}tratto(c,A,w*2.1,ink,[.1,.1]);return}
  c.save();c.fillStyle='#fffaf0';const E=giro(1);c.fill(E);c.clip(E);
  c.fillStyle='rgba(120,90,110,.28)';c.fill(giro(1,0,-1.45,1));
  const ix=gx*.3,iy=gy*.24+.03;
  c.fillStyle=mix(iride2,'#1c1210',.35);c.fill(giro(irr+.05,ix,iy));
  const a=P(ix,iy-irr),b=P(ix,iy+irr),g=c.createLinearGradient(a[0],a[1],b[0],b[1]);g.addColorStop(.1,iride2);g.addColorStop(.95,iride);c.fillStyle=g;c.fill(giro(irr-.05,ix,iy));
  c.fillStyle='#1d120f';c.fill(giro(irr*pup,ix,iy));
  c.fillStyle='rgba(255,240,200,.35)';c.fill(giro(irr*.5,ix+.1,iy+irr*.55,irr*.24));
  const h=P(ix+.28,iy-.36),r=Math.sqrt(vis)*.25*Math.hypot(...u)*T.pro(p)[3];c.fillStyle='#fff';c.beginPath();c.ellipse(h[0],h[1],r,r*1.15,0,0,TAU);c.fill();
  const h2=P(ix-.32,iy+.34);c.beginPath();c.arc(h2[0],h2[1],r*.42,0,TAU);c.fill();
  // palpebre
  const L=[];for(let i=0;i<=12;i++){const x=-1.15+i/12*2.3;L.push(P(x,lerp(-1.02,.8,chiuso)*Math.sqrt(Math.max(0,1.35-x*x))/1.16+chiuso*.12+ (o.rabbia||0)*x*.35*(p[0]>0?-1:1)))}
  const up=[P(1.4,-1.7),P(-1.4,-1.7)];c.fillStyle=pelle;c.beginPath();curva(L).concat(up).forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.fill();
  if(sotto>0){const S=[];for(let i=0;i<=8;i++){const x=-1.2+i/8*2.4;S.push(P(x,lerp(1.1,.35,sotto)-.25*(1-x*x)*sotto+ .1))}c.beginPath();S.concat([P(1.4,1.8),P(-1.4,1.8)]).forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.fill()}
  c.restore();
  // la riga delle ciglia, spessa sopra
  const lid=[];for(let i=0;i<=14;i++){const x=-1.06+i/14*2.12;lid.push(P(x,lerp(-1.02,.8,chiuso)*Math.sqrt(Math.max(0,1.22-x*x))/1.1+chiuso*.12+(o.rabbia||0)*x*.35*(p[0]>0?-1:1)))}
  tratto(c,lid,w*2.3,ink,[.15,.15]);
  const est=p[0]>0?1:-1;if(o.ciglia)for(const q of[.82,1.02]){const A=P(q*est,-.55+chiuso*.9),B=P((q+.38)*est,-.95+chiuso*1.1);tratto(c,[A,[(A[0]+B[0])/2,(A[1]+B[1])/2+1],B],w*1.2,ink,[1,0])}
  const lo=[];for(let i=0;i<=10;i++){const a=.5+i/10*(Math.PI-1);lo.push(P(Math.cos(a)*1.0,Math.sin(a)*1.0*(1-sotto*.5)))}tratto(c,lo,w*.75,ink);
}
