// cartoni/cel/solido/pennelli.ts — i programmi della scheda video: come si dipinge un punto, e come si finisce il quadro.
//
// Prima passata: ogni punto prende colore, grana del pennello e luce. Seconda: dal quadro si ricavano le righe d'inchiostro
// (dove cambia pezzo o dove la forma fa un gradino), poi l'aria, la nebbia, il cielo. Una mano sola per tutto il mondo.

const RUMORE = `
float caso(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float rumore(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(caso(i),caso(i+vec3(1,0,0)),f.x),mix(caso(i+vec3(0,1,0)),caso(i+vec3(1,1,0)),f.x),f.y),
mix(mix(caso(i+vec3(0,0,1)),caso(i+vec3(1,0,1)),f.x),mix(caso(i+vec3(0,1,1)),caso(i+vec3(1,1,1)),f.x),f.y),f.z);}
float piatto(vec2 p){return rumore(vec3(p,7.3));}
`;

/** Il vento piega erba e foglie: vale per il quadro e per le ombre. */
const VENTO = `
uniform float tempo;uniform vec3 vento;
vec3 soffia(vec3 p,vec3 r,float k){
  if(k>11.5&&k<12.5){float h=r.y;float s=sin(tempo*1.7+p.x*.9+p.z*.7)+.6*sin(tempo*3.1+p.x*2.3+p.z*1.7);return p+vec3(vento.x,0.,vento.z)*(.5+.4*s)*h*h*2.2;}
  if(k>6.5&&k<7.5){float s=sin(tempo*1.3+p.x*.5+p.y*.8)+.5*sin(tempo*2.9+p.z*1.9+p.y*2.);return p+vec3(vento.x,.25*length(vento),vento.z)*s*.05;}
  return p;}
`;

export const VERTICI = `#version 300 es
precision highp float;
layout(location=0)in vec3 posto;layout(location=1)in vec3 nor;layout(location=2)in vec3 rip;layout(location=3)in vec3 col;layout(location=4)in vec2 che;
uniform mat4 vp;uniform mat4 vs;${VENTO}
out vec3 W;out vec3 N;out vec3 R;out vec3 C;flat out vec2 K;out vec3 S;
void main(){W=soffia(posto,rip,che.x);N=nor;R=rip;C=col;K=che;vec4 s=vs*vec4(W,1.);S=s.xyz*.5+.5;gl_Position=vp*vec4(W,1.);}`;

export const OMBRA_V = `#version 300 es
precision highp float;
layout(location=0)in vec3 posto;layout(location=2)in vec3 rip;layout(location=4)in vec2 che;
uniform mat4 vs;${VENTO}
void main(){gl_Position=vs*vec4(soffia(posto,rip,che.x),1.);}`;
export const OMBRA_F = `#version 300 es
precision highp float;void main(){}`;

export const PUNTI = `#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 W;in vec3 N;in vec3 R;in vec3 C;flat in vec2 K;in vec3 S;
layout(location=0)out vec4 tinta;layout(location=1)out vec4 forma;
uniform vec3 occhio;uniform vec3 sole;uniform vec3 cLuce;uniform vec3 cOmbra;uniform vec3 cTerra;uniform float tempo;
uniform sampler2DShadow buio;uniform float passoBuio;uniform float conBuio;uniform sampler2D visi;
uniform vec4 lumeP[4];uniform vec3 lumeC[4];
uniform vec4 piedi[12];uniform int quantiPiedi;
uniform vec3 dx;uniform vec3 su;
${RUMORE}
float grana(vec3 p,float f){vec3 q=p*f;float w=length(fwidth(q));return (rumore(q)-.5)*clamp(1.35-w*.8,0.,1.);}
void main(){
  vec3 n=normalize(N);vec3 v=normalize(occhio-W);
  if(dot(n,v)<0.&&!gl_FrontFacing)n=-n;
  float k=K.x;vec3 c=C;float lucido=0.;float mosso=0.;float fascia=.34;
  if(k<.5){c*=1.+.10*grana(R,38.);c*=1.+.09*grana(R*vec3(1,.4,1),160.);}
  else if(k<1.5){float g=grana(R,22.)*.7+grana(R,75.)*.9+grana(R,210.)*.9;c*=1.+.30*g;float w=length(fwidth(R*95.));float f=rumore(R*vec3(95.,80.,95.)+3.*rumore(R*40.))-.5;c*=1.-.13*(1.-smoothstep(.0,.055+w*.12,abs(f)))*clamp(1.4-w,0.,1.);c=mix(c,c*1.25+.05,smoothstep(.16,.36,grana(R,140.))*.5);}
  else if(k<2.5){float g=grana(R*vec3(1.,.07,1.),120.)+.8*grana(R*vec3(1.,.05,1.),300.);c*=1.+.62*g;c=mix(c,c*1.35+.03,smoothstep(.12,.45,grana(R*vec3(1.,.06,1.),70.))*.55);}
  else if(k<3.5){c*=1.+.05*grana(R,5.);c*=1.+.05*grana(R,26.);
    // il viso è dipinto davanti alla testa: R è il posto sulla testa, in mezze facce; il riquadro lo dice C.r in più di 2
    float posto=floor(K.y-240.+.5);
    if(R.z>-.05){vec2 q=vec2(R.x/2.7+.5,(R.y+1.45)/2.7);if(q.x>.002&&q.x<.998&&q.y>.002&&q.y<.998){vec4 f=texture(visi,vec2((q.x+mod(posto,2.))*.5,(q.y+floor(posto/2.))*.5));float a=f.a*smoothstep(-.05,.18,R.z);c=c*(1.-a)+f.rgb*smoothstep(-.05,.18,R.z);}}
  }
  else if(k<4.5){float g=grana(W,.35)*.5+grana(W,1.7)*.7+grana(W,7.)*.8+grana(W,31.)*.6;c*=1.+.34*g;c=mix(c,c*vec3(1.12,1.06,.82),smoothstep(-.1,.5,grana(W,.8)));}
  else if(k<5.5){float g=grana(R,2.2)+grana(R*vec3(1,2.2,1),6.)+.8*grana(R,24.)+.5*grana(R,90.);c*=1.+.36*g;float m=smoothstep(.12,.3,grana(R,3.1)+.35*(n.y-.55));c=mix(c,c*vec3(.86,.98,.66),m*.55);}
  else if(k<6.5){float g=grana(R*vec3(9.,.5,9.),7.)+.7*grana(R*vec3(9.,.4,9.),22.);c*=1.+.42*g;}
  else if(k<7.5){float g=grana(R,5.)+grana(R,17.)+.8*grana(R,48.);c*=1.+.52*g;fascia=.6;}
  else if(k<8.5){float g=grana(R,1.3)*.8+grana(R,7.)*.6+grana(R*vec3(1,1.6,1),32.)*.5;c*=1.+.20*g;}
  else if(k<9.5){mosso=1.;vec2 q=W.xz*.35+vec2(tempo*.10,tempo*.07);float o=piatto(q)+.6*piatto(q*2.7+tempo*.2)+.35*piatto(q*7.);n=normalize(vec3((o-.97)*.22,1.,(piatto(q+9.)-.5)*.22));c*=.86+.26*o;float r=max(0.,dot(reflect(-v,n),sole));lucido=smoothstep(.985,1.,r)+.12*smoothstep(1.25,1.4,o);}
  else if(k<10.5){tinta=vec4(c*(1.+.1*grana(W,20.)),1.);forma=vec4(.5,.5,K.y/255.,1.);return;}
  else if(k<11.5){float riga=R.y*5.5;float fila=floor(riga);float col=R.x*4.6+.5*mod(fila,2.);vec2 q=vec2(fract(col)-.5,fract(riga));float bordo=q.y+.55*q.x*q.x*4.*.35;float w=fwidth(riga);float t=1.-smoothstep(.0,.16+w,bordo-.06)*1.;c*=1.+.26*(caso(vec3(floor(col),fila,3.))-.5)+.22*grana(R,30.);c*=1.-.42*t*clamp(1.6-w*1.6,0.,1.);}
  else {c*=1.+.22*grana(W,2.3);fascia=.8;n=normalize(mix(n,vec3(0,1,0),.75));}

  // la luce: una fascia morbida fra chiaro e scuro, col bordo che trema come il pigmento
  float ndl=dot(n,sole);
  float bordo=(k>2.5&&k<3.5)?.05:.16*(rumore(W*(k<3.5?55.:6.))-.5);
  float t=smoothstep(-.12-bordo,fascia-bordo,ndl);
  if(conBuio>0.&&ndl>-.2){
    vec3 s=S;s.z-=.0011+.0016*(1.-max(0.,ndl));
    if(all(greaterThan(s,vec3(.004)))&&all(lessThan(s,vec3(.996)))){
      float o=0.;float g=6.2832*caso(floor(W*400.));
      for(int i=0;i<6;i++){float a=float(i)*2.4;float r=sqrt((float(i)+.5)/6.)*4.2;o+=texture(buio,vec3(s.xy+vec2(cos(a),sin(a))*r*passoBuio,s.z));}
      vec2 m=abs(S.xy-.5)*2.;float fuori=smoothstep(.86,.99,max(m.x,m.y));
      o=mix(o/6.,1.,fuori);t*=(k>2.5&&k<3.5)?.7+.3*o:o;
    }
  }
  vec3 amb=mix(cTerra,cOmbra,n.y*.5+.5);
  vec3 L=mix(amb,cLuce,t);
  // il contatto: sotto chi poggia è scuro
  if(k>3.5&&k<6.5||k>10.5||k>7.5&&k<8.5)for(int i=0;i<quantiPiedi;i++){vec3 q=W-piedi[i].xyz;q.y*=2.5;float d=length(q)/piedi[i].w;L*=1.-.52*exp(-d*d*1.6);}
  for(int i=0;i<4;i++)if(lumeP[i].w>0.){vec3 q=lumeP[i].xyz-W;float d=length(q);float f=max(0.,1.-d/lumeP[i].w);L+=lumeC[i]*f*f*(.35+.65*max(0.,dot(n,q/d)+.25));}
  c*=L;c+=lucido*cLuce*.55;
  // un filo di luce sul bordo di chi sta fra noi e il sole
  if(k<3.5)c*=mix(k>2.5?.94:.76,1.,smoothstep(.0,.62,dot(n,v)));
  if(k<3.5)c+=cLuce*C*.22*pow(1.-max(0.,dot(n,v)),3.)*max(0.,dot(-v,sole)*.5+.5);
  tinta=vec4(sqrt(max(c,0.)),1.);
  forma=vec4(dot(n,dx)*.5+.5,dot(n,su)*.5+.5,K.y/255.,mosso);
}`;

export const FOGLIO_V = `#version 300 es
in vec2 p;out vec2 q;void main(){q=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

export const FINITURA = `#version 300 es
precision highp float;precision highp sampler2D;
in vec2 q;out vec4 esce;
uniform sampler2D tinta;uniform sampler2D forma;uniform sampler2D fondo;
uniform vec3 occhio;uniform vec3 dx;uniform vec3 su;uniform vec3 av;uniform vec2 apre;uniform vec2 px;uniform float riga;
uniform vec3 sole;uniform vec3 cLuce;uniform vec3 cAlto;uniform vec3 cBasso;uniform vec4 cNuvole;uniform vec4 aria;uniform float alone;
uniform vec4 nebbia;uniform vec2 nebbiaQ;uniform float tempo;uniform vec2 piani;
${RUMORE}
float lontano(vec2 u){float z=texture(fondo,u).r*2.-1.;return 2.*piani.x*piani.y/(piani.y+piani.x-z*(piani.y-piani.x));}
vec3 cielo(vec3 r){
  float h=max(r.y,0.);vec3 c=mix(cBasso,cAlto,1.-exp(-h*3.4));
  // nuvole ad acquerello: larghe, basse, col bordo che si perde
  vec2 p=r.xz/(h+.16);vec2 m=vec2(tempo*.006,tempo*.002);
  float n=piatto(p*.8+m)*.55+piatto(p*2.1+m*1.6)*.28+piatto(p*5.3+m*2.)*.17;
  float f=smoothstep(1.-cNuvole.a*.72,1.18-cNuvole.a*.45,n+.12)*smoothstep(.0,.09,h);
  c=mix(c,cNuvole.rgb,f*.85);c*=1.+.05*(piatto(p*9.)-.5)+.03*(rumore(r*240.)-.5);
  float a=max(0.,dot(r,sole));c+=cLuce*alone*(.55*pow(a,900.)*2.+.32*pow(a,42.)+.20*pow(a,7.));
  return c;}
void main(){
  vec2 s=q*2.-1.;vec3 g=av+dx*s.x*apre.x+su*s.y*apre.y;vec3 r=normalize(g);
  vec4 T=texture(tinta,q);vec4 F=texture(forma,q);float d=lontano(q);bool vuoto=texture(fondo,q).r>=.99999;
  vec3 c=T.rgb*T.rgb;vec3 C=cielo(r);
  float metri=d*length(g);
  // l'inchiostro
  float w=riga*(.82+.5*piatto(q/px*.045))*mix(1.,.55,smoothstep(8.,70.,d));
  float segno=0.;
  vec2 giro[4]=vec2[4](vec2(1,0),vec2(0,1),vec2(.707,.707),vec2(.707,-.707));
  for(int i=0;i<4;i++){
    vec2 o=giro[i]*px*w;
    vec4 A=texture(forma,q+o),B=texture(forma,q-o);float a=lontano(q+o),b=lontano(q-o);
    float ia=floor(A.b*255.+.5),ib=floor(B.b*255.+.5),ic=floor(F.b*255.+.5);
    // il segno lo porta chi sta davanti
    float ma=(ia!=ic)?((a<d?ia:ic)>.5?1.:0.):0.;float mb=(ib!=ic)?((b<d?ib:ic)>.5?1.:0.):0.;
    segno=max(segno,max(ma,mb));
    if(ic>.5&&ia==ic&&ib==ic){
      float salto=abs(a+b-2.*d)/d;segno=max(segno,smoothstep(.014,.035,salto)*.8);
      float piega=1.-dot(vec3(A.xy*2.-1.,0.),vec3(B.xy*2.-1.,0.));float dn=length((A.xy-B.xy)*2.);segno=max(segno,smoothstep(.85,1.35,dn)*.45);
    }
  }
  segno*=mix(1.,.25,smoothstep(25.,260.,d));
  segno*=.80+.28*piatto(q/px*.11);
  vec3 nero=c*c*.35+vec3(.055,.032,.022);
  c=mix(c,nero,clamp(segno,0.,1.)*.86);
  if(vuoto)c=mix(C,nero,clamp(segno,0.,1.)*.86*(segno>.0?1.:0.));
  else{
    float f=1.-exp(-metri/aria.a);vec3 colA=mix(aria.rgb,C,.35+.35*f)+cLuce*alone*.16*pow(max(0.,dot(r,sole)),5.);
    c=mix(c,colA,f);
  }
  if(nebbia.a>0.){
    // quanta strada fa lo sguardo dentro la nebbia, che finisce a una quota
    float D=vuoto?6000.:metri;float y0=occhio.y,y1=occhio.y+r.y*D;float somma=0.;
    for(int i=0;i<8;i++){float u=(float(i)+.5)/8.;u*=u;float y=mix(y0,y1,u);vec3 P=occhio+r*D*u;float b=.75+.5*piatto(P.xz*.05+tempo*.12);somma+=smoothstep(nebbiaQ.x+nebbiaQ.y,nebbiaQ.x-nebbiaQ.y,y)*b*(2.*u+.125)*.125;}
    float f=1.-exp(-somma*D/nebbia.a);
    c=mix(c,nebbia.rgb*(1.+.05*(piatto(q*vec2(5.,3.)+tempo*.05)-.5)),clamp(f,0.,1.));
  }
  // la carta
  vec2 z=q/px/riga;c*=1.+.035*(piatto(z*.55)-.5)+.03*(piatto(z*.16)-.5);
  esce=vec4(clamp(c,0.,1.),1.);
}`;
