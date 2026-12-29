// Peta acak "Poolrooms" utuh, disalin dari Poolrooms_acak.html (peta & tekstur: That one larry, Sketchfab, CC BY 4.0)
export function buatKolam(T, grup, HP) {
const N=88,C=4,OFF=N*C/2;
const S=new T.Group();S.position.set(-OFF,0,-OFF);grup.add(S);
S.add(new T.HemisphereLight(0xf4fffb,0x3f7f86,.5*Math.PI));
const L=Array.from({length:HP?2:6},()=>{const l=new T.PointLight(0xfff6e6,HP?8:6,18,1);S.add(l);return l});
const BLOK=9*C; // peta dipotong per blok 36 m supaya yang di luar pandangan kamera tidak digambar
const tl=new T.TextureLoader(),tx=(u,c)=>{const t=tl.load(u);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=HP?1:8;if(c)t.colorSpace=T.SRGBColorSpace;return t};
// HP memakai Lambert: jauh lebih murah daripada material PBR
const std=o=>{const p=Object.assign({side:T.DoubleSide},o);if(!HP)return new T.MeshStandardMaterial(p);delete p.roughness;delete p.metalness;delete p.normalMap;return new T.MeshLambertMaterial(p)};
// permukaan air: PBR di desktop, Phong di HP
const air=o=>{const p=Object.assign({side:T.DoubleSide},o);if(!HP)return new T.MeshStandardMaterial(p);delete p.roughness;delete p.metalness;return new T.MeshPhongMaterial(Object.assign(p,{shininess:90,specular:0x556666,combine:T.MixOperation,reflectivity:.4}))};
const wn=tx('./tekstur/kolam0.jpg');
const M={tile:std({map:tx('./tekstur/kolam1.jpg',1),normalMap:tx('./tekstur/kolam2.jpg'),roughness:.35}),plaster:std({map:tx('./tekstur/kolam3.jpg',1),roughness:.9}),
glow:new T.MeshBasicMaterial({color:0xfffdf2,side:T.DoubleSide,fog:false}),pink:new T.MeshBasicMaterial({color:0xff72e5,side:T.DoubleSide}),
dark:new T.MeshBasicMaterial({color:0x05090a,side:T.DoubleSide}),
water:air({color:0x58bfc4,transparent:true,opacity:.48,roughness:.08,metalness:.25,normalMap:wn,depthWrite:false})};
M.tile.vertexColors=true;
M.abyss=air({color:0x01161c,transparent:true,opacity:.9,roughness:.05,metalness:.3,normalMap:wn,depthWrite:false});
const can=(bg,draw)=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,256,256);draw(g);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
for(const[k,c]of Object.entries({blue:0x1668b8,orange:0xe8661c,yellow:0xf2c318,red:0xd42a24,green:0x1f9a48,purple:0x7a3aa8,cyan:0x18a8c8,metal:0x4a5254}))M[k]=std({color:c,roughness:.22,metalness:.15});
M.blue.map=M.orange.map=M.tile.map;
M.beige=std({map:M.tile.map,color:0xb89474,roughness:.45});
M.net=std({map:can('#8fd0d6',g=>{g.strokeStyle='#17404a';g.lineWidth=5;for(let i=32;i<256;i+=64)for(const v of[0,1]){g.beginPath();for(let s=0;s<=256;s+=8){const o=i+Math.sin(s*Math.PI/64)*13;v?g.lineTo(o,s):g.lineTo(s,o)}g.stroke()}}),roughness:.3});
M.slat=std({map:can('#c4ccd0',g=>{g.fillStyle='#39444a';for(let i=0;i<256;i+=64)g.fillRect(0,i,256,4)}),roughness:.5});
M.wave=air({color:0x3fa9c4,transparent:true,opacity:.62,roughness:.05,metalness:.35,normalMap:wn});
const WD=new Uint8Array(N*N*4),wt=new T.DataTexture(WD,N,N),U={uT:{value:0},uW:{value:wt}};
const rumusKilau=`float caus(vec2 p){vec2 i=p;float c=1.;for(int n=0;n<4;n++){float t=uT*(1.-3.5/float(n+1));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)*200.),p.y/(cos(i.y+t)*200.)));}c=1.17-pow(c/4.,1.4);return clamp(pow(abs(c),8.),0.,1.);}`;
if(HP){const R=128,data=new Uint8Array(R*R*4),t=4;for(let y=0;y<R;y++)for(let x=0;x<R;x++){const px=x/R*6.2832-250,py=y/R*6.2832-250;let ix=px,iy=py,c=1;
 for(let n=0;n<4;n++){const s=t*(1-3.5/(n+1)),a=px+Math.cos(s-ix)+Math.sin(s+iy),b=py+Math.sin(s-iy)+Math.cos(s+ix);ix=a;iy=b;c+=1/Math.hypot(px/(Math.sin(ix+s)*200),py/(Math.cos(iy+s)*200))}
 data.set([Math.min(1,Math.abs(1.17-Math.pow(c/4,1.4))**8)*255,0,0,255],(y*R+x)*4)}
 const tk=new T.DataTexture(data,R,R);tk.wrapS=tk.wrapT=T.RepeatWrapping;tk.magFilter=tk.minFilter=T.LinearFilter;tk.needsUpdate=true;U.uC={value:tk}}
const kilau=HP?'uniform sampler2D uC;float caus(vec2 p){vec2 u=(p+250.)/6.2832;return (texture2D(uC,u+uT*vec2(.07,.05)).r+texture2D(uC,u.yx-uT*vec2(.06,.08)).r)*.6;}':rumusKilau;
for(const k of['tile','plaster','beige','net','blue','slat']){ M[k].onBeforeCompile=s=>{Object.assign(s.uniforms,U);
s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
s.fragmentShader=`varying vec3 vW;uniform float uT;uniform sampler2D uW;
${kilau}
`+s.fragmentShader.replace('#include <tonemapping_fragment>',`vec2 q=vW.xz+normalize(cameraPosition.xz-vW.xz)*.15;
float w=texture2D(uW,q/float(${N*C})+.5).r,y=vW.y+.12,k=y<0.?.9*exp(y*.3):.45*exp(-y*.3);
gl_FragColor.rgb+=w*k*caus(mod((vW.xz+vW.y*.7)*1.7,6.2832)-250.)*vec3(.55,.92,1.);
#include <tonemapping_fragment>`)}}
const env=can('#5f8f98',g=>{g.fillStyle='#e8fbff';for(let x=8;x<256;x+=48)for(let y=12;y<100;y+=36)g.fillRect(x,y,20,12)});env.mapping=T.EquirectangularReflectionMapping;
for(const k of['water','wave','abyss']){M[k].envMap=env;M[k].envMapIntensity=k=='abyss'?.35:.9;M[k].normalScale.set(.4,.4)}
const halo=new T.PointsMaterial({size:4.5,map:can('#000',g=>{const d=g.createRadialGradient(128,128,0,128,128,128);d.addColorStop(0,'#fff');d.addColorStop(.25,'#667');d.addColorStop(1,'#000');g.fillStyle=d;g.fillRect(0,0,256,256)}),blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.55});
M.sea=new T.ShaderMaterial({uniforms:{uT:U.uT},side:T.DoubleSide,
vertexShader:'varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
fragmentShader:`varying vec3 vW;uniform float uT;
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
float W(vec2 p){float t=uT*3.;return N(p*.12+t*.4)*1.6+N(p*.35-t*.7)*.6${HP?'':'+N(p*1.1+t)*.18'};}
vec3 sky(vec3 d){vec3 c=mix(vec3(.74,.83,.86),vec3(.27,.49,.72),pow(clamp(d.y,0.,1.),.5));
vec2 q=d.xz/(d.y+.12);float k=smoothstep(.45,.85,N(q*1.3+uT*.05)*.65+N(q*4.)*.35);return mix(c,vec3(.93),k*.75);}
void main(){vec3 d=normalize(vW-cameraPosition),c;
if(d.y>-.002)c=sky(d);else{float t=(cameraPosition.y+7.)/-d.y;vec2 p=cameraPosition.xz+d.xz*t;float e=.3,a=W(p);
vec3 n=normalize(vec3(a-W(p+vec2(e,0)),e*1.6,a-W(p+vec2(0,e))));n=normalize(mix(n,vec3(0,1,0),clamp(t/250.,0.,.92)));
vec3 rf=reflect(d,n);rf.y=abs(rf.y);float fr=.04+.96*pow(1.-max(dot(-d,n),0.),5.);
c=mix(vec3(.01,.11,.16),sky(rf),fr)+pow(max(dot(rf,normalize(vec3(.4,.35,.8))),0.),120.)*.8;
c=mix(c,vec3(.74,.83,.86),smoothstep(60.,600.,t));}
gl_FragColor=vec4(c,1.);}`});
const soft=can('#000',g=>{const d=g.createRadialGradient(128,128,0,128,128,128);d.addColorStop(0,'#fff');d.addColorStop(.5,'#999');d.addColorStop(1,'#000');g.fillStyle=d;g.fillRect(0,0,256,256)});
const NP=HP?150:900,jets=(HP?[0,1]:[0,1,2,3]).map(i=>{const g=new T.BufferGeometry(),p=new Float32Array(NP*3).fill(-99);g.setAttribute('position',new T.BufferAttribute(p,3));
const group=new T.Group();for(const[size,opacity]of HP?[[.16,.85]]:[[.13,.85],[.7,.09]]){const o=new T.Points(g,new T.PointsMaterial({color:0xe6fbff,size,alphaMap:soft,transparent:true,opacity,depthWrite:false}));o.frustumCulled=false;group.add(o)}S.add(group);
return{g,p,group,v:new Float32Array(NP*3),hit:new Uint8Array(NP),wait:1+i*3,on:0,o:[0,0,0],d:[0,0,0]}});
function startJet(j){for(let k=0;k<40;k++){const a=-yaw+(Math.random()-.5)*1.6,l=5+Math.random()*13,x=pos.x+Math.sin(a)*l,z=pos.z-Math.cos(a)*l,c=at(Math.floor(x/C),Math.floor(z/C));if(!c||c.wl||pos.y<-3)continue;
const y=Math.max(c.f,-.12),type=Math.random()*3|0;j.on=2.5+Math.random()*3;j.type=type;
if(type==0){j.o=[x,y,z];j.d=[0,Math.min(10,Math.sqrt(19.6*(c.h-y))*.95),0]}
else if(type==1){j.o=[x,c.h-.05,z];j.d=[0,-3,0]}
else{const dir=[[1,0],[-1,0],[0,1],[0,-1]][Math.random()*4|0];let wx=x,wz=z,n=0;while(at(Math.floor((wx+dir[0]*.2)/C),Math.floor((wz+dir[1]*.2)/C))&&n++<200){wx+=dir[0]*.2;wz+=dir[1]*.2}
j.o=[wx,Math.min(c.h-.5,2.6),wz];j.d=[-dir[0]*6,1.2,-dir[1]*6]}
return}}
function spray(d){for(const j of jets){if(j.on>0){j.on-=d;if(j.on<=0)j.wait=1+Math.random()*7}else if((j.wait-=d)<0)startJet(j);
let born=j.on>0?Math.ceil(NP*d*.8):0;const p=j.p,v=j.v;
for(let i=0;i<NP;i++){const a=i*3;if(p[a+1]<-50){if(born<=0)continue;born--;j.hit[i]=0;const s=j.type==1?.35:.12,q=Math.random()*d;
for(let k=0;k<3;k++){v[a+k]=j.d[k]*(.85+Math.random()*.25)+(Math.random()-.5)*(j.type==0?1.3:.5);p[a+k]=j.o[k]+(Math.random()-.5)*s+v[a+k]*q}}
v[a+1]-=9.8*d;for(let k=0;k<3;k++)p[a+k]+=v[a+k]*d;
const c=at(Math.floor(p[a]/C),Math.floor(p[a+2]/C));if(!c){p[a+1]=-99;continue}
const y=Math.max(c.f,-.12);if(p[a+1]<y&&v[a+1]<0){if(j.hit[i])p[a+1]=-99;else{j.hit[i]=1;p[a+1]=y;v[a+1]=Math.random()*2.6;v[a]=(Math.random()-.5)*3;v[a+2]=(Math.random()-.5)*3}}}
j.g.attributes.position.needsUpdate=true}}
let AC,bus,wetBus,lp,noise,mute=0,drip=1,step=0,lx=0,lz=0;
function startAudio(){if(AC)return AC.resume();AC=new(window.AudioContext||window.webkitAudioContext)();const sr=AC.sampleRate;
bus=AC.createGain();bus.gain.value=mute?0:.8;lp=AC.createBiquadFilter();lp.frequency.value=18000;bus.connect(lp);lp.connect(AC.destination);
const rv=AC.createConvolver(),ir=AC.createBuffer(2,sr*4,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3)}rv.buffer=ir;
wetBus=AC.createGain();wetBus.gain.value=.7;wetBus.connect(rv);rv.connect(bus);
noise=AC.createBuffer(1,sr*2,sr);const n=noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),o=AC.createOscillator(),og=AC.createGain();s.buffer=noise;s.loop=true;f.type='bandpass';f.frequency.value=380;f.Q.value=.8;g.gain.value=.05;o.frequency.value=.23;og.gain.value=.03;o.connect(og);og.connect(g.gain);s.connect(f);f.connect(g);g.connect(bus);g.connect(wetBus);s.start();o.start()}
function play(src,vol,att,dur,pan){const g=AC.createGain(),t=AC.currentTime,p=AC.createStereoPanner?AC.createStereoPanner():AC.createGain();if(p.pan)p.pan.value=pan||0;
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.001,t+dur);src.connect(g);g.connect(p);p.connect(bus);p.connect(wetBus);src.start(t);src.stop(t+dur+.1)}
function tone(f0,f1,vol,att,dur,pan){const o=AC.createOscillator(),t=AC.currentTime;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*.7);play(o,vol,att,dur,pan)}
function splash(vol,freq,dur,pan){const s=AC.createBufferSource(),f=AC.createBiquadFilter();s.buffer=noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=.7;s.connect(f);play(s,vol,.02,dur,pan)}
const bm=new T.MeshBasicMaterial({color:0x000608,transparent:true,opacity:0,fog:false,side:T.DoubleSide}),bg=new T.CylinderGeometry(1,1,1,12,32,true);bg.rotateX(Math.PI/2);
const beast=new T.Mesh(bg,bm),base=bg.attributes.position.array.slice();beast.frustumCulled=false;beast.renderOrder=3;beast.visible=false;S.add(beast);
const B0={t:3,on:0,x:0,z:0,y:0,rad:4,a:0,len:7,dir:1,fade:0};
const deepAt=(x,z)=>{const c=at(Math.floor(x/C),Math.floor(z/C));return c&&c.f<-2?c:null};
function lurk(d,t,under){const b=B0;b.t-=d;
if(b.t<0){if(b.on){b.on=0;b.t=3+Math.random()*6}else{const list=[];cells.forEach((c,i)=>{if(!c||c.f>-2)return;const x=(i%N)*C+2,z=(i/N|0)*C+2,q=Math.hypot(x-pos.x,z-pos.z);if(q<34&&q>3)list.push([x,z,c])});
 if(!list.length){b.t=1}else{const[x,z,c]=list[Math.random()*list.length|0],pit=!!c.wl;b.x=pit?c.px+16:x;b.z=pit?c.pz+16:z;b.y=pit?-17.5:-2.6;b.rad=pit?7:2+Math.random()*3;b.len=pit?13:7;b.a=Math.random()*6.3;b.dir=Math.random()<.5?1:-1;b.on=1;b.t=10+Math.random()*10;if(AC)tone(95,42,.3,1.2,4.5)}}}
b.a+=b.dir*d*2.2/b.rad;
const hx=b.x+Math.cos(b.a)*b.rad,hz=b.z+Math.sin(b.a)*b.rad,want=b.on&&deepAt(hx,hz)?1:0;b.fade+=(want-b.fade)*Math.min(1,d*1.2);
beast.visible=b.fade>.02;if(!beast.visible)return;bm.opacity=b.fade*(under?.75:.5);bm.color.setHex(under?0x17363c:0x000608);
const p=bg.attributes.position;for(let i=0;i<p.count;i++){const u=base[i*3+2]+.5,s=1-u,a=b.a-b.dir*s*b.len/b.rad,w=b.rad+Math.sin(s*9-t*.004)*s*.9,rr=b.len*.085*Math.pow(Math.sin(Math.PI*Math.min(.97,u*.92+.05)),.8)*(.25+.75*u);
p.setXYZ(i,b.x+Math.cos(a)*(w+base[i*3]*rr),b.y+base[i*3+1]*rr*.7+Math.sin(t*.0009)*.5,b.z+Math.sin(a)*(w+base[i*3]*rr))}p.needsUpdate=true}
function life(d,t){const c=at(pos.x/C|0,pos.z/C|0),wl=c&&c.wl||-.12,under=pos.y<wl,moved=Math.hypot(pos.x-lx,pos.z-lz);lx=pos.x;lz=pos.z;lurk(d,t,under);
if(!AC)return;lp.frequency.value=under?450:18000;
if((drip-=d)<0){drip=.3+Math.random()*2;const f=700+Math.random()*900;tone(f,f*2.2,.12+Math.random()*.12,.005,.18,Math.random()*2-1)}
if(c&&c.f<0&&pos.y<wl+1.9&&moved>.01&&moved<2&&(step-=moved)<0){step=1.7;splash(under?.15:.3,500+Math.random()*700,.45,Math.random()-.5)}
for(const j of jets){if(j.on>0&&!j.snd){const q=Math.hypot(j.o[0]-pos.x,j.o[2]-pos.z);splash(.9/(1+q*.15),1400,Math.min(3,j.on),0)}j.snd=j.on>0}}
let roomsG,waves=[],cells,pil,lamps,world,pos=new T.Vector3(),yaw=0,pitch=0,seed,lt=9,ot=0;
const at=(x,z)=>x>=0&&z>=0&&x<N&&z<N?cells[z*N+x]:null;
function build(sd){
seed=sd>>>0;let a=seed;const rnd=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296},ri=(l,h)=>l+Math.floor(rnd()*(h-l+1));
if(world){S.remove(world);world.traverse(o=>o.geometry&&o.geometry.dispose())}
world=new T.Group();S.add(world);L.forEach(l=>S.add(l));cells=Array(N*N).fill(null);pil=[];lamps=[];
const rooms=[];
for(let i=0;i<9000&&rooms.length<100;i++){const type=['tabung','tangga','jembatan','gelombang','seluncur','sumur','kolam','sumur','aula','pilar'][rooms.length%10],big=type=='aula',SZ={tabung:[7,7],jembatan:[11,11],gelombang:[10,8],seluncur:[3,7],tangga:[10,10]}[type],w=SZ?SZ[0]:big?ri(8,10):ri(4,7),d=SZ?SZ[1]:big?ri(8,10):ri(4,7),x=ri(1,N-w-1),z=ri(1,N-d-1);
if(rooms.some(r=>x<r.x+r.w+1&&x+w+1>r.x&&z<r.z+r.d+1&&z+d+1>r.z))continue;rooms.push({x,z,w,d,type,h:type=='tangga'?10:type=='tabung'?18:type=='jembatan'?4.4:type=='gelombang'?6.5:type=='seluncur'?4:big?12:type=='sumur'?8:[4.4,5.6,8][ri(0,2)],holes:rnd()<.5,pink:!SZ&&type!='sumur'&&rnd()<.1})}
rooms.forEach((r,id)=>{const pool=r.type=='kolam'||r.type=='aula';for(let z=r.z;z<r.z+r.d;z++)for(let x=r.x;x<r.x+r.w;x++){const inner=x>r.x&&z>r.z&&x<r.x+r.w-1&&z<r.z+r.d-1;
cells[z*N+x]={wl:r.type=='tangga'&&inner?-15:0,px:(r.x+1)*C,pz:(r.z+1)*C,type:r.type,br:r.type=='jembatan'&&inner?((z-r.z)%4==1?1:0)|((x-r.x)%5==0?2:0):0,wm:r.type=='seluncur'?'blue':0,fm:r.type=='seluncur'?'beige':r.type=='gelombang'?'net':0,h:r.h,f:r.type=='tangga'?(inner?-30:0):r.type=='jembatan'?(inner?-18:0):r.type=='seluncur'?(x==r.x+1&&z>r.z&&z<r.z+r.d-2?-1.2:0):r.type=='tabung'||r.type=='gelombang'?(inner?-1.2:0):inner&&(r.type=='sumur'&&(!r.holes||(x-r.x)%3&&(z-r.z)%3)||r.type!='sumur'&&rnd()<.12)?-18:pool&&inner?-1.2:0,room:id,pink:r.pink};
if((x-r.x)%2==1&&(z-r.z)%2==1&&(rnd()<.6))lamps.push([x*C+2,r.h,z*C+2,r.pink,['tabung','jembatan','gelombang','seluncur'].includes(r.type)])}
if(r.type=='pilar'||r.type=='aula')for(let z=r.z+1;z<r.z+r.d;z+=2)for(let x=r.x+1;x<r.x+r.w;x+=2)if(rnd()<.6)pil.push([x*C,z*C,r.h])});
function link(p,q){let x=p.x+(p.w>>1),z=p.z+(p.d>>1);const ex=q.x+(q.w>>1),ez=q.z+(q.d>>1),xf=rnd()<.5,wet=rnd()<.85;let n=0;
while(x!=ex||z!=ez){if(x!=ex&&(xf||z==ez))x+=Math.sign(ex-x);else z+=Math.sign(ez-z);
if(!cells[z*N+x]){cells[z*N+x]={h:3.2,f:wet?-.3:0,room:-1};if(n++%3==1)lamps.push([x*C+2,3.2,z*C+2])}}}
const done=[rooms[0]];rooms.slice(1).forEach(r=>{const near=done.reduce((b,o)=>Math.hypot(o.x-r.x,o.z-r.z)<Math.hypot(b.x-r.x,b.z-r.z)?o:b);link(near,r);done.push(r)});
for(let i=0;i<40;i++)link(rooms[ri(0,rooms.length-1)],rooms[ri(0,rooms.length-1)]);
cells.forEach(c=>{if(c&&c.f==0&&c.type!='seluncur'&&c.type!='jembatan'&&c.type!='tangga'&&rnd()<.5)c.f=-.25});
WD.fill(0);cells.forEach((c,i)=>{if(c&&(c.f<0)&&!c.wl)WD.set([255,255,255,255],i*4)});wt.needsUpdate=true;
const B={};
let qw=0;const quad=(k,a,b,c,d,uv)=>{const key=k+'|'+Math.floor((a[0]+c[0])/2/BLOK)+'_'+Math.floor((a[2]+c[2])/2/BLOK),H=B[key]||(B[key]={p:[],u:[],c:[]});
let n=0;for(const v of[a,b,c,a,c,d]){const q=[0,1,2,0,2,3][n++];H.p.push(...v);const dy=v[1]-qw,sh=dy<-.3?Math.max(.02,Math.pow(1+dy/(qw?11:7),2)*(dy>(qw?-11:-7))):1;H.c.push(sh,sh,sh);const s=1/1.6;
const flatY=a[1]==b[1]&&b[1]==c[1],sx=a[0]==b[0]&&b[0]==c[0];H.u.push(...(uv?uv[q]:[(sx?v[2]:v[0])*s,(flatY?v[2]:v[1])*s]))}};
const flat=(k,x0,z0,x1,z1,y)=>quad(k,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]);
const wall=(k,x0,z0,x1,z1,y0,y1)=>{if(y0<-2&&y1>y0+1.5){wall(k,x0,z0,x1,z1,y0+1.5,y1);y1=y0+1.5}quad(k,[x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0])};
for(let z=0;z<N;z++)for(let x=0;x<N;x++){const c=at(x,z);if(!c)continue;const X=x*C,Z=z*C;qw=c.wl||0;
flat(c.fm||'tile',X,Z,X+C,Z+C,c.f);flat(c.type=='gelombang'?'slat':'plaster',X,Z,X+C,Z+C,c.h);
if(c.type=='jembatan'){for(const a of[1,3])for(const b of[1,3])flat('glow',X+a-.45,Z+b-.45,X+a+.45,Z+b+.45,c.h-.02);
 for(const[bit,x0,z0,x1,z1]of[[1,X,Z+1.3,X+C,Z+2.7],[2,X+1.3,Z,X+2.7,Z+C]])if(c.br&bit){flat('tile',x0,z0,x1,z1,bit/1000);
  if(bit==1){wall('tile',x0,z0,x1,z0,-.9,0);wall('tile',x0,z1,x1,z1,-.9,0)}else{wall('tile',x0,z0,x0,z1,-.9,0);wall('tile',x1,z0,x1,z1,-.9,0)}}}
if(c.f<0&&!c.wl&&!(c.type=='gelombang'&&c.f==-1.2))flat(c.f<-2?'abyss':'water',X,Z,X+C,Z+C,c.wl||-.12);

for(const[dx,dz,x0,z0,x1,z1]of[[1,0,X+C,Z,X+C,Z+C],[-1,0,X,Z,X,Z+C],[0,1,X,Z+C,X+C,Z+C],[0,-1,X,Z,X+C,Z]]){
const n=at(x+dx,z+dz);
if(!n){wall(c.wm||'tile',x0,z0,x1,z1,c.f,c.h);
 const at2=(t,y,s,k)=>{const e=.04,px=x0+(x1-x0)*t-dx*e,pz=z0+(z1-z0)*t-dz*e,ux=(x1-x0)/C*s,uz=(z1-z0)/C*s;wall(k,px-ux,pz-uz,px+ux,pz+uz,y-s,y+s)};
 if(c.room>=0&&c.h>3.5&&!['tabung','gelombang','seluncur'].includes(c.type)&&rnd()<.22){const q=(k,a,b,y0,y1,e)=>wall(k,x0+(x1-x0)*a-dx*e,z0+(z1-z0)*a-dz*e,x0+(x1-x0)*b-dx*e,z0+(z1-z0)*b-dz*e,y0,y1);
  q('sea',.12,.88,.8,3.2,.03);q('metal',.1,.9,.68,.8,.06);q('metal',.1,.9,3.2,3.32,.06);for(const a of[.1,.49,.88])q('metal',a,a+.02,.8,3.2,.06)}
 if(c.type=='tabung')for(let y=2.5;y<c.h-1;y+=3.6)at2(.5,y,.8,'glow');
 if(c.type=='gelombang')for(let y=.8;y<c.h-.5;y+=1)for(let t=.125;t<1;t+=.25)at2(t,y,.14,(Math.round(y+t*4))%3?'glow':'dark');
 if(c.pink)wall('pink',x0-dx*.03,z0-dz*.03,x1-dx*.03,z1-dz*.03,3,3.08);continue}
if(n.f>c.f&&!c.wl)wall('tile',x0,z0,x1,z1,c.f,n.f);
if(c.h>n.h){wall('tile',x0,z0,x1,z1,n.h,c.h);
 if(n.room<0&&!at(x+dx+dz,z+dz+dx)&&!at(x+dx-dz,z+dz-dx)){
  const P=(t,y,e)=>[x0+(x1-x0)*t+dx*e,y,z0+(z1-z0)*t+dz*e],D=.6,A=.125,W=1-2*A,Y=v=>1.4+1.5*Math.sqrt(Math.max(0,1-(2*v-1)**2));
  for(const e of[-.01,D]){for(const[s,t]of[[0,A],[1-A,1]])quad('tile',P(s,n.f,e),P(t,n.f,e),P(t,n.h,e),P(s,n.h,e));
   for(let i=0;i<24;i++){const v=(1-Math.cos(Math.PI*i/24))/2,w=(1-Math.cos(Math.PI*(i+1)/24))/2;quad('tile',P(A+v*W,Y(v),e),P(A+w*W,Y(w),e),P(A+w*W,n.h,e),P(A+v*W,n.h,e))}}
  for(let i=0;i<24;i++){const v=(1-Math.cos(Math.PI*i/24))/2,w=(1-Math.cos(Math.PI*(i+1)/24))/2;quad('tile',P(A+v*W,Y(v),0),P(A+w*W,Y(w),0),P(A+w*W,Y(w),D),P(A+v*W,Y(v),D))}
  for(const t of[A,1-A])quad('tile',P(t,n.f,0),P(t,n.f,D),P(t,1.4,D),P(t,1.4,0));
  for(const t of[0,1]){const q=P(t,0,.3);pil.push([q[0],q[2],0])}}}}}
waves=[];
const add=(g,k,x,y,z)=>{const o=new T.Mesh(g,M[k]||k);o.position.set(x,y,z);world.add(o);return o};
const box=(k,x,y,z,a,b,c)=>add(new T.BoxGeometry(a,b,c),k,x,y,z);
const tube=(k,pts,rad)=>{const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));add(new T.TubeGeometry(cv,HP?24:60,rad,HP?8:16),k,0,0,0);
for(let i=0;i<=12;i++){const o=add(new T.TorusGeometry(rad*1.04,rad*.09,HP?4:8,HP?10:20),k,0,0,0);o.position.copy(cv.getPointAt(i/12));o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),cv.getTangentAt(i/12))}};
rooms.forEach(r=>{const x0=r.x*C,z0=r.z*C,W=r.w*C,D=r.d*C,cx=x0+W/2,cz=z0+D/2;
if(r.type=='tabung'){['blue','green','red','cyan'].forEach((k,i)=>{const y=6+i*2.6,z=z0+D*(.2+.2*i),s=i%2?-1:1,a=cx-s*W/2,b=cx+s*W/2;
 tube(k,[[a,y+2,z],[a+s*6,y+2,z+1],[cx-s*3,y-1,cz+(i-1.5)*3],[cx+s*3,y+1,cz-(i-1.5)*3],[b-s*6,y-2,z],[b,y-2,z]],.9);
 for(const t of[-3,3])box('metal',cx+t,(r.h+y)/2,cz+(i-1.5)*t,.05,r.h-y,.05)})}
if(r.type=='gelombang'){const g=new T.PlaneGeometry(W-2*C,D-2*C,HP?18:70,HP?14:56);g.rotateX(-Math.PI/2);add(g,'wave',cx,-.15,cz).userData.ombak=true;waves.push({g,x:cx,z:cz});
 for(let i=1;i<r.w;i+=2){add(new T.CircleGeometry(1.2,32),'glow',x0+i*C,r.h-.03,cz).rotation.x=Math.PI/2}
 add(new T.SphereGeometry(.4,24,16),'yellow',x0+C*2.5,.2,cz-2);
 [[x0+W-9,cz-5,'blue'],[x0+W-9,cz+5,'red']].forEach(([x,z,k],i)=>{for(const a of[-1,1])for(const b of[-1,1])box(k,x+a,1,z+b,.18,4.4,.18);
 box('yellow',x,3,z,2.4,.2,2.4);add(new T.ConeGeometry(2,1.3,8),'purple',x,4.8,z);
 tube(i?'cyan':'red',[[x,3.3,z],[x-2,2.8,z+2],[x-4,1.8,z],[x-3,1,z-2],[x-5,0,z-3]],.45);
 tube(i?'yellow':'green',[[x,3.3,z],[x+1,2,z-2],[x-1,1,z-3],[x-3,0,z-1]],.4)})}
if(r.type=='seluncur'){const x=x0+C*1.5,ze=z0+D-.05,zp=z0+(r.d-2)*C;
 wall('orange',x0,ze,x0+W,ze,0,r.h);
 const P=t=>[zp-.5+t*4.5,-.1+2.6*t*t];for(let i=0;i<20;i++){const[a,b]=P(i/20),[c,d]=P((i+1)/20);quad('yellow',[x-.8,b,a],[x+.8,b,a],[x+.8,d,c],[x-.8,d,c])}
 for(const s of[-.85,.85])tube('yellow',[0,.25,.5,.75,1].map(t=>[x+s,P(t)[1]+.15,P(t)[0]]),.16);
 ['purple','green','blue','red','yellow','green'].forEach((k,i)=>{const s=i<1?-1:1,o=i<1?2:1.5+(i-1)*.5;box(k,x+s*o,1.2+i*.08,zp+4.5-i*.45,.4,2.4+i*.16,1.4)});
 for(let z=z0+4;z<z0+D;z+=7){box('glow',x,r.h-.1,z,.5,.15,2.4)}
 for(const s of[-2,2])box('metal',x+s,.04,(z0+C+zp)/2,.18,.08,zp-z0-C)}
});
const hg=new T.BufferGeometry();hg.setAttribute('position',new T.Float32BufferAttribute(lamps.filter(l=>!l[4]).flatMap(l=>[l[0],l[1]-.25,l[2]]),3));world.add(new T.Points(hg,halo));
rooms.filter(r=>r.type=='tangga').forEach(r=>{const cx=(r.x+5)*C,cz=(r.z+5)*C,Q=15.5,I=12,TAU=Math.PI*2;qw=-15;
const P=(a,d,y)=>[cx+Math.cos(a)*d,y,cz+Math.sin(a)*d],U=(u,y)=>[u/1.6,y/1.6];
for(let i=0;i<64;i++){const a=i*TAU/64,b=(i+1)*TAU/64,e=t=>16/Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t)));
 quad('tile',P(a,Q,0),P(a,e(a),0),P(b,e(b),0),P(b,Q,0));
 for(let y=-30;y<0;y+=1.5)quad('tile',P(a,Q,y),P(b,Q,y),P(b,Q,y+1.5),P(a,Q,y+1.5),[U(a*Q,y),U(b*Q,y),U(b*Q,y+1.5),U(a*Q,y+1.5)])}
for(let i=0;i<180;i++){const a=i*TAU/60,b=(i+1)*TAU/60,y=-(i+1)/6;
 quad('tile',P(a,I,y),P(a,Q,y),P(b,Q,y),P(b,I,y));quad('tile',P(a,I,y),P(a,Q,y),P(a,Q,y+1/6),P(a,I,y+1/6));
 quad('tile',P(a,I,y-.7),P(b,I,y-.7),P(b,I,y),P(a,I,y),[U(a*I,y-.7),U(b*I,y-.7),U(b*I,y),U(a*I,y)]);quad('plaster',P(a,I,y-.7),P(a,Q,y-.7),P(b,Q,y-.7),P(b,I,y-.7))}
for(let i=0;i<24;i++){const a=i*2.4,y=-3-i*.65;quad('glow',P(a,Q-.04,y),P(a+.06,Q-.04,y),P(a+.06,Q-.04,y+.5),P(a,Q-.04,y+.5));if(i%3==0)lamps.push([...P(a,Q-2,y+1),false,true])}
for(const a of[0,1,2,3])lamps.push([...P(a*TAU/4+.7,8,r.h),false,false]);
const g=new T.CircleGeometry(Q,HP?32:64);g.rotateX(-Math.PI/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/1.6,p.getZ(i)/1.6);add(g,'abyss',cx,-15,cz)});
for(const[x,y,z,p,hd]of lamps){if(!hd)flat(p?'pink':'glow',x-1,z-1,x+1,z+1,y-.02)}
for(const k in B){if(!B[k].p.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(B[k].p,3));g.setAttribute('uv',new T.Float32BufferAttribute(B[k].u,2));g.setAttribute('color',new T.Float32BufferAttribute(B[k].c,3));g.computeVertexNormals();world.add(new T.Mesh(g,M[k.split('|')[0]]))}
for(const[x,z,h]of pil){if(!h)continue;const g=new T.CylinderGeometry(.55,.55,h+1.2,HP?10:24,1,true),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*2,u.getY(i)*(h+1.2)/1.6);g.setAttribute('color',new T.Float32BufferAttribute(new Array(u.count*3).fill(1),3));const m=new T.Mesh(g,M.tile);m.position.set(x,(h-1.2)/2,z);world.add(m)}
satukan();
roomsG=rooms;const r=rooms[0];pos.set(r.x*C+2,1.65,r.z*C+2);yaw=Math.atan2(-r.w,-r.d);pitch=0;
for(const j of jets){j.on=0;j.p.fill(-99);j.g.attributes.position.needsUpdate=true}}
// gabungkan benda bermaterial sama dalam satu blok: draw call jauh berkurang, blok di luar kamera dilewati
function satukan(){const kumpul=new Map();
for(const o of[...world.children]){if(!o.isMesh||o.userData.ombak)continue;o.updateMatrix();
 const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);g.computeBoundingBox();
 const b=g.boundingBox,key=o.material.uuid+'|'+Math.floor((b.min.x+b.max.x)/2/BLOK)+'_'+Math.floor((b.min.z+b.max.z)/2/BLOK);
 if(!kumpul.has(key))kumpul.set(key,{mat:o.material,list:[]});kumpul.get(key).list.push(g);o.geometry.dispose();world.remove(o)}
for(const{mat,list}of kumpul.values()){const hasil=new T.BufferGeometry(),jumlah=list.reduce((n,g)=>n+g.attributes.position.count,0);
 for(const[nama,isi]of[['position',3],['normal',3],['uv',2],['color',3]]){if(nama=='color'&&!mat.vertexColors)continue;
  const data=new Float32Array(jumlah*isi);let di=0;for(const g of list){const a=g.attributes[nama];if(a)data.set(a.array,di);else if(nama=='color')data.fill(1,di,di+g.attributes.position.count*3);di+=g.attributes.position.count*isi}
  hasil.setAttribute(nama,new T.BufferAttribute(data,isi))}
 for(const g of list)g.dispose();world.add(new T.Mesh(hasil,mat))}}
const fl=(x,z)=>{const c=at(Math.floor(x/C),Math.floor(z/C));if(!c)return 0;if(c.wl){const du=x-c.px-16,dv=z-c.pz-16,d=Math.hypot(du,dv);if(d>=15.5)return 0;if(d>=12){const t=(Math.atan2(dv,du)/(Math.PI*2)+1)%1;for(let k=0;k<3;k++){const s=-(t+k)*10;if(pos.y>s-.8)return s}}return c.f}
const a=x%C,b=z%C;return(c.br&1&&Math.abs(b-2)<.7)||(c.br&2&&Math.abs(a-2)<.7)?0:c.f};
const free=(x,z)=>[[-.35,-.35],[.35,-.35],[-.35,.35],[.35,.35]].every(([a,b])=>at(Math.floor((x+a)/C),Math.floor((z+b)/C))&&!(pos.y<.3&&fl(x+a,z+b)>pos.y-.3))&&!pil.some(p=>Math.hypot(p[0]-x,p[1]-z)<.9);

const api={
  N,C,
  bangun(benih){build(benih);return{cells,rooms:roomsG,pil:pil.map(p=>[p[0]-OFF,p[1]-OFF])}},
  lantai(x,z){const c=at(Math.floor((x+OFF)/C),Math.floor((z+OFF)/C));return c?c.f:0},
  // gerak pemain persis seperti aslinya: berjalan, tangga spiral, jembatan, berenang dan menyelam
  gerak(p,ax,az,naik,turun,tinggi,dt){
    pos.set(p.x+OFF,p.y,p.z+OFF);
    if(free(pos.x+ax,pos.z))pos.x+=ax;if(free(pos.x,pos.z+az))pos.z+=az;
    const c=at(pos.x/C|0,pos.z/C|0);const ff=fl(pos.x,pos.z),wl=c&&c.wl||-.12,deep=ff<wl-1.6;
    if(deep)pos.y=pos.y>wl+.6?Math.max(wl+.57,pos.y-14*dt):Math.max(ff+.6,Math.min(wl+.57,pos.y+(turun?-3:naik?3.5:1.2)*dt));
    else pos.y+=(ff+tinggi-pos.y)*Math.min(1,dt*6);
    p.set(pos.x-OFF,pos.y,pos.z-OFF);return deep;
  },
  // animasi, lampu, semburan, makhluk, suara, denah. Mengembalikan kabut sesuai posisi kamera
  update(cam,t,d){
    pos.set(cam.position.x+OFF,cam.position.y,cam.position.z+OFF);yaw=cam.rotation.y;
    const c=at(pos.x/C|0,pos.z/C|0),wet=pos.y<(c&&c.wl||-.12);
    if((lt+=d)>.3){lt=0;lamps.slice().sort((a,b)=>Math.hypot(a[0]-pos.x,a[2]-pos.z)-Math.hypot(b[0]-pos.x,b[2]-pos.z)).slice(0,L.length).forEach((p,i)=>{L[i].position.set(p[0],p[1]-.6,p[2]);L[i].color.set(p[3]?0xff72e5:0xffffff)})}
    if((ot+=d)>(HP?.08:0)){ot=0;const jangkau=HP?40:80;
    for(const{g,x:wx,z:wz}of waves){if(Math.hypot(wx-pos.x,wz-pos.z)>jangkau)continue;const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,Math.sin(x*1.3+t*.002)*.09+Math.sin(z*1.9+x*.5+t*.0027)*.07)}p.needsUpdate=true;if(!HP)g.computeVertexNormals()}}
    U.uT.value=t*.0006;spray(d);life(d,t);wn.offset.set(t*2e-5,t*1.3e-5);
    return{warna:wet?(c&&c.f<-2?0x000b10:0x0d5f6b):0xcfe3e0,dekat:wet?1:HP?8:14,jauh:wet?(c&&c.wl?17:11):HP?40:75};
  },
  tutup(){AC?.close();AC=null},
  suara(nyala){if(!AC)return nyala&&startAudio();if(nyala){if(AC.state!=='running')AC.resume()}else if(AC.state==='running')AC.suspend()}
};
return api;
}
