// cel/mondo.js — la Soglia dipinta: ogni strato è fatto di migliaia di pennellate, una volta sola.
function pennellata(c,x,y,l,w,a,col,r,al=.8){ // setole: 4-6 fili paralleli, colore che varia
  c.save();c.translate(x,y);c.rotate(a);c.lineCap='round';const n=5;for(let i=0;i<n;i++){const o=(i/(n-1)-.5)*w;c.strokeStyle=mix(col,r()<.5?'#ffffff':'#1d2430',r()*.09);c.globalAlpha=al*(.6+r()*.4);c.lineWidth=w/n*1.7;const s=(r()-.5)*l*.25;c.beginPath();c.moveTo(-l/2+s,o);c.quadraticCurveTo(0,o+(r()-.5)*w*.6,l/2+s*.6,o);c.stroke()}c.restore()}
const RIVA=()=>curva([[1510,OR],[1420,OR+22],[1335,OR+44],[1395,OR+78],[1300,OR+112],[1190,OR+150],[1230,OR+205],[1130,OR+260],[1060,OR+430]],8);
const MW=3000,MH=1700,OR=930; // la tela e l'orizzonte
function grad(st,u){for(let i=0;i<st.length-1;i++)if(u<=st[i+1][0])return mix(st[i][1],st[i+1][1],clamp((u-st[i][0])/(st[i+1][0]-st[i][0])));return st[st.length-1][1]}
function cielo(){const k=tela(MW,MH),c=k.getContext('2d'),r=caso(11);
  const A=[[0,'#3f86c4'],[.35,'#74acd6'],[.7,'#b6d3dc'],[1,'#f4e3bd']],B=[[0,'#6fa3c6'],[.35,'#b9cdc8'],[.7,'#f3dba4'],[1,'#ffd98c']];
  const col=(x,y)=>mix(grad(A,clamp(y/OR)),grad(B,clamp(y/OR)),liscio((x/MW-.35)/.65));
  for(let y=0;y<OR+60;y+=10)for(let x=0;x<MW;x+=60){c.fillStyle=col(x,y);c.fillRect(x,y,61,11)}
  for(let i=0;i<5200;i++){const x=r()*MW,y=r()*(OR+40);pennellata(c,x,y,90+r()*120,16+r()*22,(r()-.5)*.25,col(x+r()*160-80,y+r()*50-25),r,.35)}
  return k}
function nuvole(){const k=tela(MW,MH),c=k.getContext('2d'),r=caso(23);
  const nube=(cx,cy,W,H,s)=>{const q=caso(s),L=[];for(let i=0;i<26;i++){const u=q()*2-1,h=Math.pow(1-u*u,.8);L.push([cx+u*W,cy-q()*h*H,(.16+.2*h*q()+.08)*H+18])}
    L.sort((a,b)=>a[1]-b[1]); // prima le cime, poi giù
    const giro=(f,col,al)=>{for(const[x,y,R]of L)for(let j=0;j<R*.9;j++){const a=q()*TAU,d=Math.sqrt(q())*R;const px=x+Math.cos(a)*d,py=Math.min(cy+8,y+Math.sin(a)*d*.85);f(px,py,x,y,R,col,al)}};
    giro((x,y,X,Y,R)=>{const v=clamp((y-(cy-H*1.15))/(H*1.25));pennellata(c,x,y,R*.55,R*.28,q()*TAU,mix('#cfd6e2','#a9b7cf',v),q,.5)});
    giro((x,y,X,Y,R)=>{const l=((x-X)*.75-(y-Y))/R+.05-(y-cy+H*.4)/H*.35;if(l>.1)pennellata(c,x,y,R*.42,R*.22,q()*TAU,l>.62?'#fffaf0':mix('#f3e3d0','#fff3dc',clamp(l*1.4)),q,.62)});
    for(let i=0;i<W*.5;i++)pennellata(c,cx+(q()*2-1)*W*.98,cy-2+q()*14,40+q()*70,7+q()*7,(q()-.5)*.3,mix('#b4c1d3','#e3d6c6',q()),q,.16)};
  nube(560,770,330,300,3);nube(1180,800,250,170,9);nube(1760,700,420,380,14);nube(2500,790,330,240,21);nube(150,640,170,120,33);nube(2150,360,240,90,41);nube(900,330,260,80,44);
  return k}
function lontano(){const k=tela(MW,MH),c=k.getContext('2d'),r=caso(31);
  const cresta=(pts,y0,col,col2,n,w,s,al)=>{const P=curva(pts,20);const alt=x=>{for(let i=1;i<P.length;i++)if(P[i][0]>=x){const u=(x-P[i-1][0])/(P[i][0]-P[i-1][0]||1);return lerp(P[i-1][1],P[i][1],u)}return y0};
    c.save();c.beginPath();c.moveTo(pts[0][0],y0);P.forEach(p=>c.lineTo(...p));c.lineTo(pts[pts.length-1][0],y0);c.closePath();c.fillStyle=col;c.fill();c.clip();
    for(let i=0;i<n;i++){const x=lerp(pts[0][0],pts[pts.length-1][0],r()),a=alt(x),y=a+r()*(y0-a);const v=(y-a)/(y0-a+1);const sl=(alt(x+12)-alt(x-12))/24;pennellata(c,x,y,w*(1+r()),w*.45,Math.atan(sl)+(r()-.5)*.8,mix(mix(col2,col,clamp(v*1.3)),r()<.5?'#f6dfa4':'#33506a',r()*.16),r,al)}c.restore();return alt};
  cresta([[-20,OR-70],[260,OR-190],[520,OR-150],[800,OR-235],[1080,OR-130],[1380,OR-60],[1700,OR-5]],OR+6,'#8fb0c4','#a9c3cd',900,40,1,.4);
  cresta([[-20,OR-150],[180,OR-120],[420,OR-90],[700,OR-120],[980,OR-50],[1220,OR-2]],OR+12,'#5f8f94','#7fa99a',1000,30,2,.5);
  // il lago (e sotto, ancora acqua: nei primi piani l'inquadratura ci arriva)
  {const g=c.createLinearGradient(0,OR+380,0,OR+640);g.addColorStop(0,'#5a92b4');g.addColorStop(1,'#3f7597');c.fillStyle=g;c.fillRect(0,OR+380,1500,MH-OR-380)}
  const L=[[0,'#c9dde0'],[.25,'#8fbcd2'],[1,'#4c86ad']];c.save();c.beginPath();c.moveTo(-10,OR);RIVA().forEach(p=>c.lineTo(...p));c.lineTo(-10,OR+420);c.closePath();c.fillStyle='#8fbcd2';c.fill();c.fillStyle='#d9bb66';c.fillRect(1080,OR+2,500,420);c.beginPath();c.moveTo(-10,OR);RIVA().forEach(p=>c.lineTo(...p));c.lineTo(-10,OR+420);c.closePath();c.fillStyle='#8fbcd2';c.fill();c.clip();
  for(let i=0;i<2600;i++){const y=OR+Math.pow(r(),1.4)*400,x=r()*1500;pennellata(c,x,y,60+r()*150,3+(y-OR)*.04+r()*4,0,mix(grad(L,(y-OR)/260),r()<.25?'#fff4d6':'#5d93a8',r()*.35),r,.5)}
  for(let i=0;i<520;i++){const x=r()*1150;pennellata(c,x,OR+8+r()*70*(1-x/1300),40+r()*50,5,0,mix('#5f8f94','#486f78',r()),r,.35)}c.restore();
  // la sponda col bosco
  const bosco=(x0,x1,y,h,s)=>{for(let i=0;i<(x1-x0)*.55;i++){const u=r(),x=lerp(x0,x1,u),hh=h*(1-.75*u)*(.6+.5*Math.sin(x*.05+s)*.5+.25*Math.sin(x*.13));const v=r();const yy=y-v*hh;pennellata(c,x,yy,18+r()*14,9,r()*TAU,mix(v>.62?'#8fae66':'#3f6f5c',r()<.4?'#d9c46c':'#2d5752',r()*.3),r,.75)}};
  bosco(-10,620,OR+34,120,1);bosco(-10,330,OR+80,90,3);
  // l'Aperto: erba corta fino in fondo all'aria
  c.save();c.beginPath();c.moveTo(1060,MH);RIVA().reverse().forEach(p=>c.lineTo(...p));c.lineTo(MW,OR-4);c.lineTo(MW,MH);c.closePath();c.fillStyle='#d9bb66';c.fill();c.clip();
  for(let i=0;i<5200;i++){const v=Math.pow(r(),1.6),y=OR+v*500,x=1080+r()*(MW-1080);pennellata(c,x,y,60+v*130*r()+30,3+v*16,(r()-.5)*.06,mix(mix('#f6dc98','#c9a94f',clamp(v*1.6)),r()<.4?'#8fa04e':'#fff0bc',r()*.4),r,.55)}
  c.restore();
  // la riva: canne e spiaggetta, così acqua ed erba si toccano davvero
  const RV=RIVA();for(let i=0;i<1500;i++){const q=RV[r()*RV.length|0],v=clamp((q[1]-OR)/260),y=q[1]+(r()-.5)*(8+v*30),x=q[0]+(r()-.4)*(26+v*70);const f=pennino([[x,y],[x+(r()-.5)*4,y-10-v*26],[x+3+r()*8,y-(18+v*46)]],1.6+v*3,[.7,0]);c.globalAlpha=.85;c.fillStyle=mix(r()<.5?'#7f9b52':'#c9ab55','#f3dc98',r()*.4);c.fill(f)}c.globalAlpha=1;c.save();
  // mandrie come sassi in cammino
  for(let i=0;i<16;i++){const x=1900+r()*600,y=OR+16+r()*22;c.fillStyle='rgba(96,84,82,.7)';c.beginPath();c.ellipse(x,y,7+r()*4,4,0,0,TAU);c.fill()}c.restore();
  // foschia sull'orizzonte
  const g=c.createLinearGradient(0,OR-120,0,OR+110);g.addColorStop(0,'rgba(255,240,205,0)');g.addColorStop(.52,'rgba(255,240,205,.5)');g.addColorStop(1,'rgba(255,240,205,0)');c.globalCompositeOperation='source-atop';c.fillStyle=g;c.fillRect(0,OR-120,MW,230);
  return k}
const GY=1190; // dove poggiano le zampe, sulla tela del prato
const alto=x=>GY-50+Math.pow((x-1500)/1500,2)*150+Math.sin(x*.004)*10;
function prato(){const k=tela(MW,MH),c=k.getContext('2d'),r=caso(47);
  c.beginPath();c.moveTo(0,MH);for(let x=0;x<=MW;x+=20)c.lineTo(x,alto(x));c.lineTo(MW,MH);c.closePath();c.fillStyle='#86953f';c.fill();c.save();c.clip();
  for(let i=0;i<9000;i++){const x=r()*MW,a=alto(x),v=r(),y=a+v*(MH-a);const sole=liscio((x-300)/2300);let col=mix(mix('#6f8f45','#c4b04c',sole*.75),'#4a6a35',clamp(v*.9-.1));if(Math.sin(x*.006+y*.02)+Math.sin(x*.0021-y*.013)>.7)col=mix(col,'#ecd27a',.42);pennellata(c,x,y,40+v*90,9+v*20,(r()-.5)*.35+(x-1500)*.00008,mix(col,r()<.5?'#f2e08c':'#32512f',r()*.22),r,.5)}
  c.restore();
  // ciuffi a pennello
  const ciuffo=(x,y,h,n)=>{for(let i=0;i<n;i++){const a=-Math.PI/2+(r()-.5)*1.1+.12,l=h*(.5+r()*.6),bx=x+(r()-.5)*h*.8;const sole=liscio((x-300)/2300);const f=pennino(curva([[bx,y],[bx+Math.cos(a)*l*.5,y+Math.sin(a)*l*.55],[bx+Math.cos(a)*l+l*.12,y+Math.sin(a)*l]],5),h*.09+1.2,[.8,0]);c.fillStyle=mix(mix('#5f8240','#b8a646',sole*.8),r()<.45?'#f4e79c':'#3c5c30',r()*.5);c.globalAlpha=.9;c.fill(f)}c.globalAlpha=1};
  for(let i=0;i<340;i++){const x=r()*MW;ciuffo(x,alto(x)+4,22+r()*20,7)}
  const Q=[];for(let i=0;i<520;i++){const x=r()*MW,v=Math.pow(r(),1.2);Q.push([x,alto(x)+20+v*430,v])}Q.sort((a,b)=>a[1]-b[1]);
  for(const[x,y,v]of Q){ciuffo(x,y,22+v*62,6+v*6|0);if(r()<.34){const n=1+r()*3|0;for(let j=0;j<n;j++){const fx=x+(r()-.5)*70,fy=y-8-r()*20*(1+v),R=3.4+v*7;const t=r();const col=t<.45?'#fffaf0':t<.8?'#ffd24d':'#a9a4e6';for(let p=0;p<6;p++){const a=p/6*TAU+r();c.fillStyle=mix(col,'#c98a4a',r()*.14);c.beginPath();c.ellipse(fx+Math.cos(a)*R*.8,fy+Math.sin(a)*R*.55,R*.6,R*.42,a,0,TAU);c.fill()}c.fillStyle=t<.45?'#f0b93a':'#d98a2a';c.beginPath();c.arc(fx,fy,R*.42,0,TAU);c.fill()}}}
  // due massi
  const masso=(x,y,w,h,s)=>{const q=caso(s),P=[];for(let i=0;i<9;i++){const a=Math.PI+i/8*Math.PI;P.push([x+Math.cos(a)*w*(.9+q()*.16),y+Math.sin(a)*h*(.82+q()*.3)])}const f=new Path2D();curva(P,6).forEach((p,i)=>i?f.lineTo(...p):f.moveTo(...p));f.closePath();c.fillStyle='rgba(50,60,40,.4)';c.beginPath();c.ellipse(x-w*.18,y+4,w*1.15,h*.17,0,0,TAU);c.fill();c.fillStyle='#8d8d86';c.fill(f);c.save();c.clip(f);for(let i=0;i<500;i++){const px=x+(q()*2-1)*w,py=y-q()*h*1.1;const l=(px-x)/w*.6+(y-py)/h*.7;pennellata(c,px,py,20+q()*30,9,q()*1.2-.6,l>.62?mix('#e2d6b4','#c4bda6',q()):mix('#8d8d88','#5f656c',clamp(.7-l)),q,.55)}for(let i=0;i<26;i++)pennellata(c,x+(q()*2-1)*w*.8,y-h*(.5+q()*.45),24,9,q(),mix('#8a9a4c','#6b8142',q()),q,.6);c.restore();for(let i=0;i<14;i++)ciuffo(x+(q()*2-1)*w,y+6,30,6)};
  masso(620,alto(620)+40,150,120,5);masso(2520,alto(2520)+30,120,86,8);
  return k}
let STR=null,STRs=null;
function dipingi(){STR={cielo:cielo(),nuvole:nuvole(),lontano:lontano(),prato:prato()};
  STRs={};for(const n in STR){const k=tela(MW/2,MH/2),c=k.getContext('2d');c.filter='blur(5px)';c.drawImage(STR[n],0,0,MW/2,MH/2);STRs[n]=k}}
