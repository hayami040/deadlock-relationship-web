// 关系线的画法。坐标都是世界单位：s 沿线方向，v 横向。每种关系一种材质，靠近看能看出是什么做的。
export const VERT = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) in vec2 a_pos; layout(location=1) in vec2 a_nrm; layout(location=2) in vec3 a_sv; // s, side, edge
uniform vec3 u_cam; uniform vec2 u_ctr, u_vp; uniform sampler2D u_meta, u_state; uniform int u_pass; uniform float u_k0;
out float v_s, v_v; flat out float v_len, v_seed, v_h, v_a, v_rev, v_dir, v_w, v_px, v_sc, v_hb, v_imp, v_mat, v_focus; flat out int v_type; flat out vec3 v_col;
void main(){
  int e=int(a_sv.z+.5);
  vec4 m0=texelFetch(u_meta,ivec2(e,0),0), m1=texelFetch(u_meta,ivec2(e,1),0), st=texelFetch(u_state,ivec2(e,0),0);
  v_type=int(m0.x+.5); v_w=m0.y; v_len=m0.z; v_seed=m0.w; v_col=m1.rgb; v_dir=m1.a>1.5?-1.:m1.a; v_imp=m1.a<0.?1.:0.;
  v_dir=m1.a<0.?(abs(m1.a)>2.5?0.:(abs(m1.a)>1.5?-1.:1.)):v_dir;
  v_h=st.x; v_a=st.y; v_rev=st.z; v_focus=st.w;
  float k=u_cam.z, px=1./k; v_px=px;
  // 底态：细线，按重要程度分三档粗细；放大时慢慢变粗
  float basePx=(v_w>4.5?1.7:v_w>3.5?1.25:.7)*pow(max(k/u_k0,1.),.5);
  v_hb=basePx*px;
  float close=smoothstep(.70,.80,k); // 拉近以后，不用指也能看清材质
  v_mat=max(v_h, close*(v_w>4.5?.9:v_w>3.5?.82:.62));
  v_sc=mix(.6,1.,v_h);
  float R=mix(v_hb+px*1.5, 26.*v_sc+px*1.5, step(.004,v_mat));
  bool hide=(u_pass>0 && v_h<.004) || (v_a<.004 && v_h<.004);
  vec2 off=u_pass==1?vec2(5.,9.)*v_h:vec2(0.);
  if(u_pass==1) R+=8.;
  vec2 w=a_pos+a_nrm*a_sv.y*R+off;
  v_s=a_sv.x; v_v=a_sv.y*R;
  vec2 p=(w-u_cam.xy)*k+u_ctr; p=p/u_vp*2.-1.;
  gl_Position=hide?vec4(2.,2.,2.,1.):vec4(p.x,-p.y,0.,1.);
}`;

export const FRAG = `#version 300 es
precision highp float; precision highp int;
in float v_s, v_v; flat in float v_len, v_seed, v_h, v_a, v_rev, v_dir, v_w, v_px, v_sc, v_hb, v_imp, v_mat, v_focus; flat in int v_type; flat in vec3 v_col;
uniform float u_time; uniform int u_pass; out vec4 o;
#define PI 3.14159265
#define TAU 6.2831853
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h11(i),h11(i+1.),f);}
float ns2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float px; float aa(float d){return clamp(.5-d/px,0.,1.);}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,r=b-a;return length(q-r*clamp(dot(q,r)/dot(r,r),0.,1.));}
void over(inout vec4 c,vec3 rgb,float a){c=vec4(mix(c.rgb,rgb,a/(a+c.a*(1.-a)+1e-5)),a+c.a*(1.-a));}
vec3 tone(vec3 c,float l){return l<1.?c*l:mix(c,vec3(1.,.97,.9),(l-1.)*.75);}
// 一股线：圆柱明暗加斜纹
void strand(inout vec4 c,float v,float y,float r,float s,vec3 col,float tw){
  float t=(v-y)/r, a=aa(abs(v-y)-r); if(a<=0.)return;
  float l=.42+.78*sqrt(max(0.,1.-(t+.25)*(t+.25)*.8)); l*=.86+.2*step(.5,fract((s*tw+(v-y)*1.6)/5.));
  over(c,tone(col,l),a); }
vec4 yarn(float s,float v,vec3 col){ // 家人：两股红毛线，隔一段打个结
  vec4 c=vec4(0); float a=s/34.*TAU,y=sin(a)*3.4,z=cos(a);
  vec3 c2=mix(col,vec3(.98,.86,.62),.45);
  if(z>0.){strand(c,v,-y,4.,s,c2,1.);strand(c,v,y,4.,s,col,1.);}else{strand(c,v,y,4.,s,col,1.);strand(c,v,-y,4.,s,c2,1.);}
  float k=mod(s+90.,180.)-90.; float d=length(vec2(k,v))-8.2; if(d<px){float l=.55+.6*sqrt(max(0.,1.-dot(vec2(k+2.,v+2.),vec2(k+2.,v+2.))/70.));l*=.85+.25*step(.5,fract((k*.8+v*1.4)/5.));over(c,tone(col,l),aa(d));
    over(c,tone(col,.7),aa(seg(vec2(k,v),vec2(5.,5.),vec2(15.,13.))-1.5)*step(0.,v)); }
  return c; }
vec4 ribbon(float s,float v,vec3 col){ // 恋人：拧着的绸带，间隔一朵玫瑰
  vec4 c=vec4(0); float q=s/62.*PI,w=8.5*abs(cos(q))+1.1,f=cos(q);
  float a=aa(abs(v)-w); float l=f>0.?1.02-.35*abs(v)/w:.55+.15*abs(v)/w; l+=.35*smoothstep(.85,1.,abs(f))*(1.-abs(v)/w);
  over(c,tone(col,l),a); over(c,tone(col,.45),aa(abs(abs(v)-w+1.1)-.55)*a);
  float k=mod(s+124.,248.)-124.; vec2 p=vec2(k,v); float r=length(p),an=atan(p.y,p.x);
  if(r<17.){ vec2 g=p; float lf=min(length(vec2((abs(g.x)-12.)*.55,g.y+4.*sign(g.x)))-3.2,20.); over(c,vec3(.32,.5,.3),aa(lf));
    float R=9.6+.9*cos(an*5.); float sp=abs(fract(r/3.4-an/TAU+.15)-.5)*3.4; over(c,tone(vec3(.86,.16,.24),.75+.45*(1.-r/R)),aa(r-R)); over(c,vec3(.36,.03,.08),aa(.55-sp+.35)*aa(r-R+1.)*.85); }
  return c; }
vec4 braid(float s,float v,vec3 col){ // 朋友：三股金绳
  vec4 c=vec4(0); float a=s/46.*TAU; vec3 zz=vec3(cos(2.*a),cos(2.*(a+TAU/3.)),cos(2.*(a+2.*TAU/3.))); vec3 y=5.4*vec3(sin(a),sin(a+TAU/3.),sin(a+2.*TAU/3.));
  for(int p=0;p<3;p++){ int i=zz.x<=zz.y&&zz.x<=zz.z?0:(zz.y<=zz.z?1:2); strand(c,v,y[i],3.5,s,tone(col,i==1?1.12:i==2?.86:1.),1.3); zz[i]=9.; }
  return c; }
vec4 laurel(float s,float v,vec3 col,float dir){ // 师承：一枝月桂，叶尖指向徒弟
  vec4 c=vec4(0); if(dir<0.)s=-s; float cell=15.; over(c,tone(col,.62),aa(abs(v)-1.15));
  for(int i=-1;i<=1;i++){ float id=floor(s/cell)+float(i), x=s-(id+.5)*cell, sd=mod(id,2.)<.5?1.:-1.; vec2 p=vec2(x+5.,v*sd-1.); float an=.62; p=mat2(cos(an),-sin(an),sin(an),cos(an))*p; 
    float L=15.,w=3.9; float t=clamp(p.x/L,0.,1.); float d=abs(p.y)-w*sin(PI*pow(t,.8))*1.02; d=max(d,max(-p.x,p.x-L)); float a=aa(d); over(c,tone(col,p.y>0.?1.12:.78),a); over(c,tone(col,.5),aa(abs(p.y)-.4)*a); }
  return c; }
vec4 tape(float s,float v,vec3 col,float dir){ // 雇佣：打孔电报纸带，往下属那头走
  vec4 c=vec4(0); float ss=s-dir*u_time*16.; float e=6.6+.5*ns(s*.35)-.25; float a=aa(abs(v)-e); if(a<=0.)return c;
  over(c,tone(col,.93+.1*ns2(vec2(ss*.12,v*.4))),a); float cell=7.,id=floor(ss/cell),x=ss-(id+.5)*cell;
  float hole=9.; for(int r=-1;r<=1;r++){ float on=step(.5,h21(vec2(id,float(r)+7.))); hole=min(hole,length(vec2(x,v-float(r)*3.6))-1.35+(1.-on)*9.);} 
  c.rgb=mix(c.rgb,vec3(.08,.07,.07),aa(hole)); over(c,tone(col,.55),aa(abs(abs(v)-e+.5)-.5)*a); return c; }
vec4 chain(float s,float v,vec3 col){ // 契约和债：铁链，链环缝里透紫光
  vec4 c=vec4(0); float P=30.; float id=floor(s/P),x=s-(id+.5)*P; float gl=.55+.45*sin(u_time*1.6+id*.9);
  over(c,col,(.32*gl+.1)*exp(-v*v/46.));
  for(int i=0;i<2;i++){ float xx=i==0?(mod(s,P)-0.>P*.5?mod(s,P)-P:mod(s,P)):x; if(i==0){ float d=seg(vec2(xx,v),vec2(-6.,0.),vec2(6.,0.))-2.3; float l=.5+.8*sqrt(max(0.,1.-pow((v+.7)/2.6,2.))); over(c,tone(vec3(.62,.6,.66),l),aa(d)); }
    else { float d0=seg(vec2(xx,v),vec2(-6.2,0.),vec2(6.2,0.)); float d=abs(d0-5.6)-1.75; float l=.5+.75*clamp(.5-(v*.09)+ .5*(1.-abs(d0-5.2)/1.8),0.,1.2); over(c,tone(vec3(.7,.67,.74),l),aa(d)); } }
  return c; }
vec4 barb(float s,float v,vec3 col){ // 死敌：带刺铁丝，刺尖发红
  vec4 c=vec4(0); float a=s/24.*TAU,y=sin(a)*2.1,z=cos(a); vec3 w1=vec3(.66,.62,.6),w2=vec3(.5,.46,.46);
  over(c,col,.3*exp(-v*v/60.));
  strand(c,v,z>0.?-y:y,1.75,s,z>0.?w2:w1,2.); strand(c,v,z>0.?y:-y,1.75,s,z>0.?w1:w2,2.);
  float P=58.,k=mod(s,P)-P*.5; vec2 p=vec2(k,v); 
  float d=min(min(seg(p,vec2(-2.5,0.),vec2(-9.,16.)),seg(p,vec2(-2.5,0.),vec2(4.5,-17.))),min(seg(p,vec2(2.5,0.),vec2(9.5,15.)),seg(p,vec2(2.5,0.),vec2(-4.,-15.)))); 
  float th=mix(2.,.25,clamp(abs(v)/17.,0.,1.)); vec3 bc=mix(vec3(.78,.74,.72),tone(col,1.15),smoothstep(5.,14.,abs(v))); over(c,bc,aa(d-th));
  float wr=max(abs(k)-5.2,abs(v)-4.4); over(c,tone(vec3(.6,.56,.55),.65+.6*step(.5,fract(k/3.4+v*.06))),aa(wr)); return c; }
vec4 hunt(float s,float v,vec3 col,float dir){ // 追捕：一串箭镞朝目标飞
  vec4 c=vec4(0); if(dir<0.)s=-s; float ss=s-u_time*26.; float P=40.,k=mod(ss,P)-P*.5; 
  over(c,tone(col,.7),aa(abs(v)-.9)*step(.0,abs(k)-9.)); vec2 p=vec2(k,abs(v)); 
  float tip=12.; float d=max(dot(p-vec2(tip,0.),normalize(vec2(1.,1.35))),-dot(p-vec2(-1.,0.),normalize(vec2(1.,1.7)))); over(c,tone(col,v<0.?1.18:.86),aa(d));
  for(int i=0;i<2;i++){float o=-12.-float(i)*5.; float f=seg(p,vec2(o+4.,0.),vec2(o,5.))-.8; over(c,tone(col,.8),aa(f));} return c; }
vec4 blood(float s,float v,vec3 col,float dir){ // 杀害：一道抹开的血，越靠近死者越浓
  vec4 c=vec4(0); float t=clamp(s/v_len,0.,1.); if(dir<0.)t=1.-t; float w=(2.4+6.4*pow(t,1.6))*(.62+.62*ns(s*.045+v_seed))*(.86+.3*ns(s*.21)); float ed=v+2.2*(ns(s*.03+4.)-.5)*2.;
  float streak=ns2(vec2(s*.018,ed*1.15+v_seed)); float d=abs(ed)-w; float a=aa(d)*mix(1.,smoothstep(.18,.5,streak),.72*(1.-t)); 
  over(c,tone(col,.55+.5*streak),a); over(c,vec3(1.,.55,.5),aa(abs(ed+w*.42)-.7)*a*.5*step(.55,ns(s*.05+9.)));
  float P=34.,id=floor(s/P); for(int i=0;i<2;i++){ float r0=h21(vec2(id,float(i)+v_seed)); vec2 q=vec2(mod(s,P)-P*(.2+.6*r0),v-(r0-.5)*38.*(.5+t)); float R=(.7+2.6*h11(id*3.1+float(i)*7.+v_seed))*(.35+t); over(c,tone(col,.8),aa(length(q*vec2(.72,1.))-R)); } return c; }
vec4 zig(float s,float v,vec3 col){ // 较劲：两道互相别着的电光
  vec4 c=vec4(0); float j=floor(u_time*9.); for(int i=0;i<2;i++){ float sg=i==0?1.:-1.; float P=26.; float id=floor(s/P+.5*float(i)),x=fract(s/P+.5*float(i)); float a0=(h21(vec2(id,j+float(i)*3.))-.5)*5.+7.*sg*(mod(id,2.)<.5?1.:-1.), a1=(h21(vec2(id+1.,j+float(i)*3.))-.5)*5.+7.*sg*(mod(id+1.,2.)<.5?1.:-1.);
    float y=mix(a0,a1,x); float d=abs(v-y)*.86; over(c,col,.3*exp(-d*d/16.)); over(c,mix(col,vec3(1.,.98,.86),i==0?.55:.15),aa(d-(i==0?1.7:1.3))); } return c; }
vec4 puppet(float s,float v,vec3 col,float dir){ // 利用：木偶提线
  vec4 c=vec4(0); float sw=sin(u_time*1.3+v_seed*9.); for(int i=-1;i<=1;i++){ float f=float(i); float y=f*6.4+1.8*sin(s*.021+f*2.+sw*.7); over(c,tone(vec3(.93,.9,.84),i==0?1.:.8),aa(abs(v-y)-.72)); }
  float P=132.,k=mod(s+P*.5,P)-P*.5; vec2 p=vec2(k,v); over(c,tone(col,.78+.25*step(0.,k)),aa(max(abs(k)-2.7,abs(v)-14.5))); over(c,tone(col,1.1),aa(max(abs(abs(k)-1.7)-.5,abs(v)-13.5))*.7);
  for(int i=-1;i<=1;i++) over(c,vec3(.1,.07,.1),aa(length(p-vec2(0.,float(i)*6.4))-1.25)); return c; }
vec4 pearls(float s,float v,vec3 col,float dir){ // 仰慕：一串星点
  vec4 c=vec4(0); over(c,tone(col,.6),aa(abs(v)-.6)); if(dir<0.)s=-s; float P=24.,id=floor((s-u_time*7.)/P),k=(s-u_time*7.)-(id+.5)*P; float big=step(.5,mod(id,3.)-1.); vec2 p=abs(vec2(k,v)); float R=mix(4.2,9.,big); float d=(pow(p.x/R,.62)+pow(p.y/R,.62)-1.)*R*.55; over(c,tone(col,1.+.5*big),aa(d)); return c; }
vec4 chalk(float s,float v,vec3 col){ // 旧识：粉笔线
  vec4 c=vec4(0); float n=ns2(vec2(s*.55,v*.9+v_seed*3.)); float w=2.5+1.1*ns(s*.08); float a=aa(abs(v+1.2*(ns(s*.02)-.5))-w)*smoothstep(.28,.62,n); over(c,col,a*.95); return c; }
vec4 suture(float s,float v,vec3 col,float dir){ // 造物：铜线缝合
  vec4 c=vec4(0); over(c,vec3(.13,.07,.06),aa(abs(v+1.1*sin(s*.09))-1.9)); float P=17.,id=floor(s/P),k=s-(id+.5)*P; float tl=(h11(id+v_seed)-.5)*5.; float d=seg(vec2(k,v),vec2(-2.4+tl,-9.5),vec2(2.4+tl,9.5)); float l=.7+.7*sqrt(max(0.,1.-d*d/4.5)); over(c,tone(col,l),aa(d-1.9));
  over(c,vec3(.12,.06,.05),aa(min(length(vec2(k+2.4-tl,v+9.5)),length(vec2(k-2.4-tl,v-9.5)))-1.3)); return c; }
void main(){
  float s=v_s,v=v_v; px=v_px;
  // 从被指的一头往另一头抽出来
  float fr=v_focus<0.?v_len-s:s; float head=v_rev*(v_len+60.)-30.; float shown=v_h>.004?smoothstep(head+14.,head-14.,fr):0.;
  if(u_pass==1){ float d=abs(v); float a=.55*exp(-d*d/70.)*shown*v_h; o=vec4(0.,0.,0.,a); return; }
  float endf=min(s,v_len-s);
  // 底态细线
  float dash=v_imp>.5?smoothstep(-.6*px,.6*px,abs(mod(s,26.)-13.)-4.2):1.;
  float bl=clamp((v_hb-abs(v))/px+.5,0.,1.)*dash; vec4 c=vec4(v_col*.98,bl*v_a);
  float mk=u_pass==2?shown*v_h:v_mat*(1.-v_h)*v_a*1.25;
  if(mk>.003 && abs(v)<26.*v_sc+px){
    float S=s/v_sc,V=v/v_sc; float sp=px; px=px/v_sc; vec4 m; vec3 k=v_col;
    if(v_type==0)m=yarn(S,V,k); else if(v_type==1)m=ribbon(S,V,k); else if(v_type==2)m=braid(S,V,k); else if(v_type==3)m=laurel(S,V,k,v_dir); else if(v_type==4)m=tape(S,V,k,v_dir);
    else if(v_type==5)m=chain(S,V,k); else if(v_type==6)m=barb(S,V,k); else if(v_type==7)m=hunt(S,V,k,v_dir); else if(v_type==8)m=blood(s,V,k,v_dir); else if(v_type==9)m=zig(S,V,k);
    else if(v_type==10)m=puppet(S,V,k,v_dir); else if(v_type==11)m=pearls(S,V,k,v_dir); else if(v_type==13)m=suture(S,V,k,v_dir); else m=chalk(S,V,k);
    if(v_imp>.5) m.a*=mix(.16,1.,smoothstep(-6.,6.,abs(mod(s,150.)-75.)-20.));
    float hot=u_pass==2?exp(-abs(fr-head)/22.)*(1.-smoothstep(.96,1.,v_rev)):0.; m.rgb=mix(m.rgb,vec3(1.,.95,.8),hot*.8); m.a=max(m.a,hot*exp(-v*v/30.));
    px=sp;
    if(u_pass==2) c=vec4(m.rgb,m.a*mk); else { float keep=clamp(1.-v_mat*1.4,0.,1.); c.a*=keep; float A=m.a*mk; c=vec4(mix(c.rgb,m.rgb,A/(A+c.a*(1.-A)+1e-5)),A+c.a*(1.-A)); }
  } else if(u_pass==2) c=vec4(0);
  if(c.a<.003)discard; o=vec4(c.rgb*c.a,c.a);
}`;
