// Oceano + atmosfera fisica. g++ -O3 -march=native -ffast-math -shared -fPIC
#include <cmath>
#include <vector>
#include <algorithm>
#include <cstdint>
using namespace std;
struct V{float x,y,z;};
static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V operator*(V a,float s){return{a.x*s,a.y*s,a.z*s};} static inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V nrm(V a){return a*(1/sqrtf(dot(a,a)));}
static inline V vexp(V a){return{expf(a.x),expf(a.y),expf(a.z)};} static inline V mixv(V a,V b,float t){return a*(1-t)+b*t;}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;} static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static uint32_t rs=1; static inline float rnd(){rs^=rs<<13;rs^=rs>>17;rs^=rs<<5;return (rs>>8)*(1.f/16777216);}
// ---- atmosfera (km) ----
const float RE=6360,RT=6440; const V BR={5.8e-3f,13.5e-3f,33.1e-3f}; const float BM=5e-3f; const V BO={0.65e-3f,1.88e-3f,0.085e-3f};
static float ray_sph(V o,V d,float R){float b=dot(o,d),c=dot(o,o)-R*R,D=b*b-c; if(D<0)return -1; D=sqrtf(D); return -b-D>0?-b-D:-b+D;}
static bool hitE(V o,V d){float b=dot(o,d); if(b>0)return false; float c=dot(o,o)-RE*RE; return b*b-c>0;}
static V dens(float h){return{expf(-h/8),expf(-h/1.2f),max(0.f,1-fabsf(h-25)/15)};}
static V tau(V o,V d,int n){float T=ray_sph(o,d,RT),p=0; V s={0,0,0}; for(int i=0;i<n;i++){float a=(i+1.f)/n; a=a*a*T; V q=o+d*((a+p)/2); s=s+dens(sqrtf(dot(q,q))-RE)*(a-p); p=a;} return BR*s.x+V{1,1,1}*(BM*1.1f*s.y)+BO*s.z;}
static V sunT(V o,V sd){ // penumbra suave de la sombra terrestre
  float r=sqrtf(dot(o,o)),mu=dot(o,sd)/r,mh=-sqrtf(max(0.f,1-RE*RE/(r*r))); float f=ss(-.006f,.006f,mu-mh); if(f<=0)return{0,0,0};
  if(hitE(o,sd)){ V u=o*(1/r); V t=nrm(sd-u*mu); float m=mh+.0005f; sd=u*m+t*sqrtf(1-m*m);} return vexp(tau(o,sd,14)*-1.f)*f;}
const int TA=128,TE=72; static V tab[TE][TA]; static const float AZ=2.6f; // azimut -AZ..AZ
static V sky0(V d,V sd){V o={0,RE+.05f,0}; if(d.y<.001f){d.y=.001f;d=nrm(d);} float T=ray_sph(o,d,RT),p=0; V L={0,0,0},od={0,0,0}; float mu=dot(d,sd);
  float pr=.0597f*(1+mu*mu),g=.78f,pm=.0796f*(1-g*g)/powf(1+g*g-2*g*mu,1.5f); const int n=30;
  for(int i=0;i<n;i++){float a=(i+1.f)/n;a=a*a*T;float dt=a-p;V q=o+d*((a+p)/2);p=a;V de=dens(sqrtf(dot(q,q))-RE)*dt;
    V hd=de*.5f; od=od+hd; V tv=vexp((BR*od.x+V{1,1,1}*(BM*1.1f*od.y)+BO*od.z)*-1.f); od=od+hd; V st=sunT(q,sd);
    L=L+tv*st*(BR*(de.x*(pr+.022f))+V{1,1,1}*(BM*de.y*(pm+.02f)));} return L*20.f;}
static V look(V d){float az=atan2f(d.x,d.z),el=asinf(cl(d.y,.0f,1)); float u=cl((az/AZ*.5f+.5f)*(TA-1),0,TA-1.001f),v=cl(sqrtf(el/1.571f)*(TE-1),0,TE-1.001f);
  int i=u,j=v;u-=i;v-=j; return mixv(mixv(tab[j][i],tab[j][i+1],u),mixv(tab[j+1][i],tab[j+1][i+1],u),v);}
// ---- texturas periodicas ----
static const float*NT; static int NN; static inline float ntex(float x,float y){x=x-floorf(x);y=y-floorf(y);x*=NN;y*=NN;int i=(int)x%NN,j=(int)y%NN;float u=x-(int)x,v=y-(int)y;int i2=(i+1)%NN,j2=(j+1)%NN;
  return (NT[j*NN+i]*(1-u)+NT[j*NN+i2]*u)*(1-v)+(NT[j2*NN+i]*(1-u)+NT[j2*NN+i2]*u)*v;}
// ---- cielo con nubes en panorama ----
const int PW=2000,PH=760; static vector<V> pano; static const float PA=1.15f,PE=1.05f; static V SD,SC; static float COV,CT; 
static float cden(float x,float y){float w=ntex(x*.013f+.3f,y*.013f)-.5f; float a=ntex(x*.021f+w*.12f,y*.034f+w*.1f+.4f),b=ntex(x*.093f+w*.3f,y*.125f+.1f),c=ntex(x*.41f+.7f,y*.47f),e=ntex(x*1.7f,y*1.9f+.2f);
  float f=a*.54f+b*.27f+c*.13f+e*.06f; return ss(1-COV,1-COV+.24f,f);}
static float clow(float x,float y){float w=ntex(x*.013f+.3f,y*.013f)-.5f;float a=ntex(x*.021f+w*.12f,y*.034f+w*.1f+.4f),b=ntex(x*.093f+w*.3f,y*.125f+.1f);return ss(1-COV-.05f,1-COV+.30f,a*.62f+b*.28f+.05f);}
static V skyc(V d,V sun,V amb){V b=look(d); if(d.y<.004f)return b; float k=5.5f/(d.y+.045f); float x=d.x*k+CT,y=d.z*k-CT*.35f; float q=cden(x,y); if(q<.003f)return b;
  float sh=0; V s2=nrm(V{SD.x,0,SD.z}); for(int i=1;i<=4;i++)sh+=clow(x+s2.x*i*.7f,y+s2.z*i*.7f); sh=sh/4*.75f+q*.25f;
  float mu=dot(d,SD); float ph=.32f+1.5f*powf(max(0.f,mu),7)+3.f*powf(max(0.f,mu),60); V lit=sun*(ph*expf(-2.3f*sh*(.4f+.6f*q)))*1.05f+amb*(.75f-.25f*q);
  float a=(1-expf(-2.6f*q))*.93f*(1-expf(-d.y*11)); return mixv(b,lit,a);}
static V sky(V d){float az=atan2f(d.x,d.z),el=asinf(cl(d.y,0,1)); if(fabsf(az)>=PA||el>=PE)return look(d); float u=(az/PA*.5f+.5f)*(PW-1),v=sqrtf(el/PE)*(PH-1);int i=u,j=v; if(i>PW-2)i=PW-2;if(j>PH-2)j=PH-2;u-=i;v-=j;
  V*p=&pano[j*PW+i]; return mixv(mixv(p[0],p[1],u),mixv(p[PW],p[PW+1],u),v);}
// cabo con faro (silueta en el infinito)
static float FA,LAMP; static float ridge(float az){float u=(FA-az)/.42f; if(u<=0)return 0; float e=ss(0,.16f,u)*.012f+ss(.1f,1.f,u)*.034f; return e*(.82f+.36f*ntex(az*.9f,.33f))+ .0022f*(ntex(az*9,.6f)-.5f)*ss(0,.1f,u)+.0009f*(ntex(az*41,.1f)-.5f)*ss(0,.1f,u);}
static bool tower(float az,float el){float c=FA-.062f,b=ridge(c)-.001f,h=el-b; if(h<0||h>.0185f)return false; float w=h<.0135f?.0019f-.045f*h: h<.0142f?.0020f: h<.0168f?.00105f:.0012f*(1-(h-.0168f)/.0017f); return fabsf(az-c)<w;}
static V full(V d,bool sun,float blur){V L=sky(d); float az=atan2f(d.x,d.z),el=asinf(cl(d.y,-1,1));
  if(sun){float c=dot(d,SD); float sq=.84f+.16f*ss(.0f,.07f,SD.y); float ex=atan2f(d.x,d.z)-atan2f(SD.x,SD.z),ey=(asinf(cl(d.y,-1,1))-asinf(SD.y))/sq; float an=sqrtf(ex*ex+ey*ey); float r=.0052f; if(an<r*1.1f&&d.y>0){float m=sqrtf(max(0.f,1-an*an/(r*r))); L=L+SC*(900*(.4f+.6f*m)*ss(r*1.1f,r*.93f,an));}}
  float c=FA-.062f,rd=ridge(az); if(rd>1e-5f&&el<rd+blur){ V hz=look(nrm(V{d.x,.012f,d.z})); V land=hz*V{.085f,.105f,.15f}; float f=blur>0?ss(rd+blur,rd-blur,el):1; L=mixv(L,land,f);} else if(tower(az,el)) L=look(nrm(V{d.x,.012f,d.z}))*V{.12f,.13f,.17f};
  float lx=(az-c),ly=el-(ridge(c)+.0145f),r2=lx*lx+ly*ly; L=L+V{1,.80f,.48f}*(LAMP*(1.6f*expf(-r2/6e-7f)+.05f*expf(-sqrtf(r2)/.0035f)+.006f*expf(-sqrtf(r2)/.018f))); return L;}
// ---- mar ----
struct Mip{vector<vector<float>> d; int n;}; // canales: h,sx,sz,ss
static Mip mp[3]; static float LL[3];
static void smp(int c,float x,float z,float lod,float*o){Mip&m=mp[c]; int M=m.d.size(); lod=cl(lod,0,M-1.001f); int l=lod; float f=lod-l; for(int k=0;k<4;k++)o[k]=0;
  for(int q=0;q<2;q++){int n=m.n>>(l+q); float w=q?f:1-f; if(w<=0)continue; float u=x/LL[c],v=z/LL[c]; u=(u-floorf(u))*n-.5f; v=(v-floorf(v))*n-.5f; int i=floorf(u),j=floorf(v); u-=i;v-=j; int a=(i+n)%n,b=(i+1)%n,e=(j+n)%n,g=(j+1)%n; float*D=m.d[l+q].data();
    for(int k=0;k<4;k++)o[k]+=w*((D[(e*n+a)*4+k]*(1-u)+D[(e*n+b)*4+k]*u)*(1-v)+(D[(g*n+a)*4+k]*(1-u)+D[(g*n+b)*4+k]*u)*v);}}
static vector<vector<vector<float>>> hm[2];
static inline float h1(int c,float x,float z,int l){int M=hm[c][0].size(); l=l<0?0:l>=M?M-1:l; int n=256>>l; const float*D=hm[c][0][l].data(); float u=x/LL[c],v=z/LL[c]; u=(u-floorf(u))*n+n-.5f; v=(v-floorf(v))*n+n-.5f; int i=u,j=v; u-=i;v-=j; int m=n-1,a=i&m,b=(i+1)&m,e=(j&m)*n,g=((j+1)&m)*n; return (D[e+a]*(1-u)+D[e+b]*u)*(1-v)+(D[g+a]*(1-u)+D[g+b]*u)*v;}
static inline int il2(float x){union{float f;int i;}w={x};return ((w.i>>23)&255)-127;}
static inline float hgt(float x,float z,float t){return h1(0,x,z,il2(t*.00165f*256/LL[0]+1e-6f))+h1(1,x,z,il2(t*.00165f*256/LL[1]+1e-6f));}
extern "C" void frame(const float*F0,const float*F1,const float*F2,int n,const float*Ls,const float*noise,int nn,const float*P,int W,int H,int spp,int seed,float*out){
  NT=noise;NN=nn; const float*FF[3]={F0,F1,F2}; for(int c=0;c<3;c++){LL[c]=Ls[c];mp[c].n=n;mp[c].d.clear();mp[c].d.emplace_back(FF[c],FF[c]+n*n*4); for(int m=n/2;m>=1;m/=2){vector<float>&a=mp[c].d.back();vector<float> b(m*m*4); for(int j=0;j<m;j++)for(int i=0;i<m;i++)for(int k=0;k<4;k++)b[(j*m+i)*4+k]=.25f*(a[(2*j*2*m+2*i)*4+k]+a[(2*j*2*m+2*i+1)*4+k]+a[((2*j+1)*2*m+2*i)*4+k]+a[((2*j+1)*2*m+2*i+1)*4+k]); mp[c].d.push_back(b);} if(c<2){hm[c].assign(1,{}); for(auto&L:mp[c].d){vector<float> q(L.size()/4); for(size_t i=0;i<q.size();i++)q[i]=L[i*4]; hm[c][0].push_back(q);}}}
  float camh=P[0],yaw=P[1],pit=P[2],foc=P[3],sel=P[4],saz=P[5]; COV=P[6];CT=P[7];FA=P[8];LAMP=P[9]; float cx=P[10],cz=P[11],night=P[12],roll=P[13];
  SD={sinf(saz)*cosf(sel),sinf(sel),cosf(saz)*cosf(sel)}; V NB={.35f,.55f,1.f}; 
  for(int j=0;j<TE;j++)for(int i=0;i<TA;i++){float el=j/(TE-1.f);el=el*el*1.571f;float az=(i/(TA-1.f)*2-1)*AZ;V d={sinf(az)*cosf(el),sinf(el),cosf(az)*cosf(el)};tab[j][i]=sky0(d,SD)+NB*(night*(1+.9f*expf(-el*5)));}
  V o0={0,RE+.01f,0}; SC=sunT(o0,SD); V cs=sunT(V{0,RE+5.5f,0},SD)*1.6f; V amb=look(nrm(V{0,1,.4f}))*.5f+look(nrm(V{SD.x,.25f,SD.z}))*.3f;
  pano.resize(PW*PH); for(int j=0;j<PH;j++)for(int i=0;i<PW;i++){float el=j/(PH-1.f);el=el*el*PE;float az=(i/(PW-1.f)*2-1)*PA;pano[j*PW+i]=skyc(V{sinf(az)*cosf(el),sinf(el),cosf(az)*cosf(el)},cs,amb);}
  V fw={sinf(yaw)*cosf(pit),sinf(pit),cosf(yaw)*cosf(pit)},rt={cosf(yaw),0,-sinf(yaw)},up={-sinf(yaw)*sinf(pit),cosf(pit),-cosf(yaw)*sinf(pit)}; float cr=cosf(roll),sr=sinf(roll);
  float px=1/(foc*H); V up0=look(nrm(V{0,1,.3f})); V body=V{.0035f,.014f,.017f}*(up0+look(nrm(V{SD.x,.3f,SD.z}))*.5f)*3.f; float hmx=0; for(int c=0;c<2;c++){float m=0;for(float q:hm[c][0][0])m=max(m,fabsf(q));hmx+=m;} hmx=min(hmx*.9f,camh-.1f); rs=seed*7919u+13;
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){V S={0,0,0}; int ns=spp; for(int s=0;s<ns;s++){float a=(x+rnd()-W*.5f)*px,b=-(y+(s+rnd())/ns-H*.5f)*px; float a2=a*cr-b*sr,b2=a*sr+b*cr; V d=nrm(fw+rt*a2+up*b2);
    if(d.y>-.0004f){V c=full(d,true,0); S=S+c; if(s==0&&d.y>.12f){S=c*(float)ns;break;} continue;}
    float t=camh/-d.y; if(t<900){float t0=max(.3f,(camh-hmx)/-d.y),t1=(camh+hmx)/-d.y; int N=t<60?26:34; float r=powf(t1/t0,1.f/N),tp=t0,q=t0; bool ok=false; float fade; float jt=rnd(); q=t0*powf(r,jt);
        for(int i=0;i<=N;i++){float yy=camh+d.y*q; fade=1-ss(400,900,q); if(yy<hgt(cx+d.x*q,cz+d.z*q,q)*fade){ok=true;break;} tp=q;q*=r;}
        if(ok){float lo=tp,hi=q;for(int i=0;i<6;i++){float m=.5f*(lo+hi);fade=1-ss(400,900,m);if(camh+d.y*m<hgt(cx+d.x*m,cz+d.z*m,m)*fade)hi=m;else lo=m;} t=hi;}else t=t1;}
    float wx=cx+d.x*t,wz=cz+d.z*t; float gz=max(.02f,-d.y); float fp=t*px/sqrtf(gz)*.8f; float sx=0,sz=0,var=.0022f,cr1=0; for(int c=0;c<3;c++){float o[4];smp(c,wx,wz,log2f(fp*mp[c].n/LL[c]+1e-6f),o);sx+=o[1];sz+=o[2];var+=max(0.f,o[3]-o[1]*o[1]-o[2]*o[2])*.5f; if(c<2)cr1+=o[0];}
    V v=d*-1.f; float g1=sqrtf(-2*logf((((s*2)%ns+(ns%2==0&&s*2>=ns))+rnd())/ns+1e-9f)),g2=6.2832f*rnd(); float sg=sqrtf(var); V n=nrm(V{-(sx+sg*g1*cosf(g2)),1,-(sz+sg*g1*sinf(g2))}); float nv=dot(n,v); if(nv<.02f){n=nrm(n+v*(.04f-nv));nv=dot(n,v);} V r=n*(2*nv)-v; if(r.y<.003f){r.y=.003f+.25f*fabsf(r.y);} r=nrm(r);
    float fr=.02f+.98f*powf(1-cl(nv,0,1),5)*(1/(1+4*sg)); V R=full(r,false,.002f);
    V nm=nrm(V{-sx,1,-sz}); V L=mixv(body*(1+.5f*cl(cr1,-1,1.5f)),R,cl(fr,0,1));
    if(SD.y>-.006f){V h=nrm(v+SD); float hy=max(.02f,h.y); float hx=-h.x/hy-sx,hz=-h.z/hy-sz; float vv=var+.00001f; float D=expf(-(hx*hx+hz*hz)/(2*vv))/(6.2832f*vv*hy*hy*hy*hy); float fh=.02f+.98f*powf(1-cl(dot(v,h),0,1),5); float nl=max(.03f,dot(nm,SD)),nv2=max(.05f,dot(nm,v)); float gl=D*fh/(4*nv2)*.6f/(1+.0f*nl); L=L+SC*(gl*.26f*ss(-.006f,.008f,SD.y)*1.3f);
      float tr=powf(max(0.f,dot(d,SD)),4)*ss(.0f,1.f,cr1)*max(0.f,1-nv); L=L+V{.02f,.09f,.07f}*SC*(tr*.35f);}
    float hz=1-expf(-t/2400); L=mixv(L,look(nrm(V{d.x,.01f,d.z}))*.9f,hz); S=S+L; }
    float*q=out+(y*W+x)*3; float k=1.f/ns; q[0]=S.x*k;q[1]=S.y*k;q[2]=S.z*k;}
}
