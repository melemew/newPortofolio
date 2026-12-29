// Map "Desa Bukit Acak" (dipindahkan dari desa-bukit-acak.html, three r128 -> r160)
export function buatDesa(THREE, renderer, dunia, HP) {
let benih=1;const acak=()=>(benih=benih*16807%2147483647)/2147483647;
const JUMLAH_RUMPUT=7500;let tebal=HP?.4:1; // kerapatan rumput diatur menu kualitas
const R=(a,b)=>a+acak()*(b-a), pick=a=>a[acak()*a.length|0];
const scene=new THREE.Group();
const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
function noise(x,y,p){const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),h=(m,n)=>hash((m%p+p)%p,(n%p+p)%p);
 return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b}
function fbm(x,y,p){let t=0,a=.5;for(let o=0;o<5;o++){t+=a*noise(x,y,p);x*=2;y*=2;p*=2;a*=.5}return t}
function canvas(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),d=g.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,q=fn(x,y);d.data[i]=q[0];d.data[i+1]=q[1];d.data[i+2]=q[2];d.data[i+3]=255}g.putImageData(d,0,0);return c}
function texture(c){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const S=512,grain=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++)grain[y*S+x]=fbm(x/64,y/64,8)*.7+fbm(x/4,y/4,128)*.3;
function surface(rgb,shade,rough=.85,bump=.04){const T=256,H=new Float32Array(T*T),gr=(x,y)=>grain[y*2*S+x*2];for(let y=0;y<T;y++)for(let x=0;x<T;x++)H[y*T+x]=shade(x,y)+gr(x,y)*.12;
 const at=(x,y)=>H[((y+T)%T)*T+(x+T)%T],k=bump*22.5;
 const map=texture(canvas(T,T,(x,y)=>{const v=(.5+.5*Math.min(1.15,shade(x,y)))*(.78+.44*gr(x,y));return rgb.map(c=>c*v)}));
 const nm=texture(canvas(T,T,(x,y)=>{const a=(at(x-1,y)-at(x+1,y))*k,b=(at(x,y+1)-at(x,y-1))*k,l=Math.hypot(a,b,1);return[128+127*a/l,128+127*b/l,128+127/l]}));
 const rm=texture(canvas(T,T,(x,y)=>{const v=255*Math.min(1,rough+(gr(x,y)-.5)*.5);return[v,v,v]}));nm.colorSpace=rm.colorSpace=THREE.NoColorSpace;
 return new THREE.MeshStandardMaterial({map,normalMap:nm,roughnessMap:rm,roughness:1})}
const planks=(x,y)=>(y%32<2?.45:.9+.2*hash(y/32|0,3))*(.9+.2*noise(x/64,y/3,4));
const M={
 wall:surface([196,190,172],(x,y)=>y%24<3?.6:.88+.14*(y%24)/24,.8,.03),
 trim:surface([236,234,228],()=>1,.6,.008),
 roof:surface([104,100,100],(x,y)=>{const r=y/32|0;return y%32<3||(x+r*21)%42<2?.55:.8+.35*hash((x+r*21)/42|0,r)},.9,.08),
 red:surface([150,58,45],(x,y)=>y%32<3?.6:.9+.2*hash(x/21|0,y/32|0),.8,.06),
 wood:surface([150,108,72],planks,.65),dark:surface([96,70,52],planks,.6),
 cloth:surface([78,104,140],(x,y)=>.9+.2*hash(x,y),1,.01),
 leaf:surface([64,110,70],(x,y)=>.9+.2*hash(x,y),1,.01),
 stone:surface([138,134,126],(x,y)=>{const r=y/48|0;return y%48<4||(x+r*40)%85<4?.55:.8+.4*hash((x+r*40)/85|0,r)},.95,.1),
 lamp:new THREE.MeshStandardMaterial({color:0xfff0c0,emissive:0xffc864,emissiveIntensity:.8})};

const walls=[M.wall,...[[222,212,184],[150,170,180],[176,112,92],[214,213,208]].map(c=>surface(c,(x,y)=>y%24<3?.6:.88+.14*(y%24)/24,.8,.03))];
// langit berawan, juga dipantulkan kaca
const sky=texture(canvas(1024,512,(x,y)=>{const e=Math.max(0,1-y/256),c=Math.min(1,Math.max(0,(fbm(x/128,y/64,8)-.5)*3.2))*Math.min(1,e*5);
 return [190-120*e,212-90*e,232-42*e].map(v=>v+(248-v)*c)}));
sky.mapping=THREE.EquirectangularReflectionMapping;
M.glass=new THREE.MeshStandardMaterial({color:0xbcd4de,metalness:.65,roughness:.03,transparent:true,opacity:.3,depthWrite:false,envMapIntensity:2.5});
M.pane=new THREE.MeshStandardMaterial({color:0x2c3d4c,metalness:.8,roughness:.08});
M.plaster=surface([228,220,204],()=>1,.95,.004);
M.linen=surface([226,222,212],(x,y)=>.95+.05*((x|0)+(y|0))%2,.95,.008);
M.metal=new THREE.MeshStandardMaterial({color:0x8a7650,metalness:.9,roughness:.35});
M.rope=new THREE.MeshStandardMaterial({color:0x8a6a3f,roughness:1});
M.shade=new THREE.MeshStandardMaterial({color:0xe9dcc0,emissive:0x6b5530,side:THREE.DoubleSide,roughness:.9});
const hemi=new THREE.HemisphereLight(0xbfd8ff,0x5a5236,.55);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe2bd,2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;sun.shadow.radius=3.5;scene.add(sun,sun.target);
function shadowSize(r){const c=sun.shadow.camera;c.left=c.bottom=-r;c.right=c.top=r;c.far=600;c.updateProjectionMatrix()}

const soilH=new Float32Array(S*S),peb=new Float32Array(S*S);
for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,cx=x>>5,cy=y>>5;
 if(hash(cx+17,cy+5)>.45){const r=3+9*hash(cx,cy+31),dx=(x%32)-16-(hash(cx,cy)-.5)*8,dy=(y%32)-16-(hash(cy,cx+9)-.5)*8,d=(dx*dx+dy*dy*1.6)/(r*r);if(d<1)peb[i]=Math.sqrt(1-d)}
 soilH[i]=fbm(x/32,y/32,16)*1.1+fbm(x/8,y/8,64)*.6+grain[i]*.25+hash(x,y)*.07+peb[i]*.45}
const groundTex=texture(canvas(S,S,(x,y)=>{const i=y*S+x,d=Math.min(1,Math.max(0,(fbm(x/64,y/64,8)-.42)*4)),k=.35+.55*soilH[i]+.3*(hash(x,y)-.5),
  straw=noise(x/2,y/11,256)>.72||noise(x/13,y/2,256)>.76;
 const c=peb[i]>.6?[150,160,112]:straw?[152,208,82]:[92+38*d,172-6*d,62+6*d];return c.map(v=>Math.min(255,v*k))}));
const at=(x,y)=>soilH[((y+S)%S)*S+(x+S)%S];
const groundNm=texture(canvas(S,S,(x,y)=>{const a=(at(x-1,y)-at(x+1,y))*5,b=(at(x,y+1)-at(x,y-1))*5,l=Math.hypot(a,b,1);return[128+127*a/l,128+127*b/l,128+127/l]}));
groundNm.colorSpace=THREE.NoColorSpace;groundTex.repeat.set(180,180);
const BOX=new THREE.BoxGeometry(1,1,1);
// rumpun rumput di sekitar pemain
const bp=[],bn=[],bc=[];
for(let i=0;i<7;i++){const a=i*2.4,r=.02+i*.018,h=.2+.22*hash(i,1),lean=.06+.16*hash(i,2),dir=a+hash(i,3)*2-1,
  dx=Math.cos(dir),dz=Math.sin(dir),ox=Math.cos(a)*r,oz=Math.sin(a)*r,dry=hash(i,4)*.35;
 const v=(t,side)=>{const w=.013*(1-t*t)*side,c=.2+1.15*t;
  return{p:[ox+dx*lean*t*t-dz*w,h*(t-.18*t*t*t),oz+dz*lean*t*t+dx*w],n:[dx*.35*t-dz*side*.25,1,dz*.35*t+dx*side*.25],c:[c*(1+dry*t),c,c*(1-dry*t)]}};
 for(const q of[v(0,-1),v(0,1),v(.55,1),v(0,-1),v(.55,1),v(.55,-1),v(.55,-1),v(.55,1),v(1,0)]){bp.push(...q.p);bn.push(...q.n);bc.push(...q.c)}}
const tuft=new THREE.BufferGeometry();for(const[k,a]of[['position',bp],['normal',bn],['color',bc]])tuft.setAttribute(k,new THREE.Float32BufferAttribute(a,3));
const grass=new THREE.InstancedMesh(tuft,new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,side:THREE.DoubleSide,roughness:.82,envMapIntensity:.5}),JUMLAH_RUMPUT);
grass.frustumCulled=false;grass.receiveShadow=true;scene.add(grass);
// angin sepoi: hembusan merambat melintasi bukit
const wind={value:0};
function sway(m,amp,h){m.onBeforeCompile=sh=>{sh.uniforms.wt=wind;sh.uniforms.amp={value:amp};sh.uniforms.bh={value:h};
 sh.vertexShader='uniform float wt,amp,bh;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 {vec3 ip=instanceMatrix[3].xyz;float ph=dot(ip.xz,vec2(.21,.13));
  float g=.55+.45*sin(wt*.7-ph*.6),w=(sin(wt*1.9-ph)*.6+sin(wt*3.7-ph*2.3)*.25+.5)*g*amp;
  float k=bh>0.?pow(clamp(position.y/bh,0.,1.),2.):1.;vec3 off=vec3(.86,0.,.5)*w*k,ax=instanceMatrix[0].xyz,az=instanceMatrix[2].xyz;
  transformed.x+=dot(ax,off)/dot(ax,ax);transformed.z+=dot(az,off)/dot(az,az);}`)}}
sway(grass.material,.1,.36);
function sss(m,tag,power){const base=m.onBeforeCompile;m.customProgramCacheKey=()=>tag;
 m.onBeforeCompile=(sh,r)=>{base.call(m,sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 #if NUM_DIR_LIGHTS>0
 {vec3 L=directionalLights[0].direction;float nl=dot(normal,L),sh=1.;
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS>0
  DirectionalLightShadow s0=directionalLightShadows[0];sh=getShadow(directionalShadowMap[0],s0.shadowMapSize,s0.shadowBias,s0.shadowRadius,vDirectionalShadowCoord[0]);
  #endif
  float wrap=max(0.,(nl+.6)/1.6)-max(0.,nl),back=pow(max(dot(normalize(vViewPosition),-L),0.),4.);
  reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*(wrap*vec3(.7,.55,.2)+back*vec3(.5,.75,.12))*mix(.35,1.,sh)*${power.toFixed(2)};}
 #endif`)}}
// dua sisi bilah memakai normal yang sama agar sisi belakang tidak hitam, plus warna tembus cahaya
{const base=grass.material.onBeforeCompile;grass.material.onBeforeCompile=sh=>{base(sh);
 sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 normal*=gl_FrontFacing?1.:-1.;nonPerturbedNormal=normal;`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance+=diffuseColor.rgb*.07;`)}}
sss(grass.material,'rumput',.6);
let gx=1e9,gz=1e9;const O=new THREE.Object3D();
function growGrass(px,pz){gx=px;gz=pz;let n=0,fl=0;const step=.42,R0=19;
 for(let i=Math.floor((px-R0)/step);i<(px+R0)/step;i++)for(let j=Math.floor((pz-R0)/step);j<(pz+R0)/step&&n<JUMLAH_RUMPUT;j++){
  const x=(i+hash(i,j))*step,z=(j+hash(j,i))*step,d=Math.hypot(x-px,z-pz);
  if(d>R0||hash(i+3,j+11)>tebal||roadCells.has(cell(x,z))||houses.some(p=>Math.abs(x-p.x)<4.7&&Math.abs(z-p.z)<4.7))continue;
  const k=(.6+.9*noise(x/3,z/3,999))*Math.min(1,(R0-d)/7);
  O.position.set(x,terrain(x,z),z);O.rotation.y=hash(i+9,j)*6.3;const tall=noise(x/7+50,z/7,999)>.66?2.1:1,dry=noise(x/9,z/9+70,999);O.scale.set(k,k*tall,k);O.updateMatrix();
  tint.setHSL(.27-dry*.13+hash(i,j+3)*.02,.45,.27+dry*.12).convertSRGBToLinear();grass.setColorAt(n,tint);grass.setMatrixAt(n++,O.matrix);
  if(fl<900&&hash(i+5,j+7)>.8&&noise(x/5,z/5+30,999)>.66){O.position.y+=.32*k;O.scale.setScalar(1);O.updateMatrix();
   tint.set(['#f4f1e6','#f2c53d','#b98ad6','#e8736b'][noise(x/15,z/15,999)*7&3]);flower.setColorAt(fl,tint);flower.setMatrixAt(fl++,O.matrix)}}
 for(const[m,c]of[[grass,n],[flower,fl]]){m.count=c;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
const flower=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.035,0),new THREE.MeshStandardMaterial({roughness:.7}),900);
flower.frustumCulled=false;sway(flower.material,.09,0);scene.add(flower);
const tint=new THREE.Color(),roadCells=new Set(),cell=(x,z)=>Math.round(x)+','+Math.round(z);
const asphalt=surface([78,78,80],(x,y)=>.75+.4*hash(x,y)+.2*noise(x/20,y/20,99),.95,.02);
asphalt.polygonOffset=true;asphalt.polygonOffsetFactor=-2;
const paint=new THREE.MeshStandardMaterial({color:0xd9c36a,roughness:.8,polygonOffset:true,polygonOffsetFactor:-4});
function ribbon(pts,off,w,lift,m,dashed){const pos=[],uv=[],idx=[],N=dashed?1:5;let len=0;
 pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l;
  if(i)len+=Math.hypot(p.x-pts[i-1].x,p.z-pts[i-1].z);
  for(let k=0;k<=N;k++){const o=off+(k/N-.5)*w,x=p.x+nx*o,z=p.z+nz*o;pos.push(x,terrain(x,z)+lift,z);uv.push(k/N*w/3,len/3)}
  if(i&&!(dashed&&i%5>2))for(let k=0;k<N;k++){const c=i*(N+1)+k,d=c-N-1;idx.push(d,d+1,c,d+1,c+1,c)}});
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.setIndex(idx);q.computeVertexNormals();
 const o=new THREE.Mesh(q,m);o.receiveShadow=true;o.userData.keep=1;world.add(o)}
const signs=['AWAS SAPI LEWAT','PUTAR BALIK','JALAN BUNTU?','DESA ANGIN 2 KM','PELAN-PELAN','BUKAN JALAN PINTAS','MENARA \u2191','RUMAH NOMOR 0','AWAS ANGSA','ENTAH KE MANA','KIRI \u2190 KANAN \u2192','DILARANG NYASAR','SELAMAT DATANG','KM 404'];
const signMats=signs.map((t,i)=>{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),[bg,fg]=[['#f2c200','#111'],['#14603a','#fff'],['#f4f4f0','#a11'],['#7a5433','#f7ead0']][i%4];
 g.fillStyle=bg;g.fillRect(0,0,512,256);g.strokeStyle=fg;g.lineWidth=12;g.strokeRect(16,16,480,224);g.fillStyle=fg;g.font='bold 54px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
 const w=t.split(' '),h=Math.ceil(w.length/2);[w.slice(0,h),w.slice(h)].filter(a=>a.length).forEach((a,j,all)=>g.fillText(a.join(' '),256,128+(j-(all.length-1)/2)*70,450));
 return new THREE.MeshStandardMaterial({map:texture(c),roughness:.7})});
const PLANE=new THREE.PlaneGeometry(1.6,.8);
const nearHouse=(x,z,r)=>houses.some(p=>Math.hypot(x-p.x,z-p.z)<r);
function sign(x,z){if(nearHouse(x,z,8))return;const g=new THREE.Group(),y=terrain(x,z);g.position.set(x,y,z);g.rotation.set(0,R(0,6.3),R(-.12,.12));world.add(g);
 box(g,M.dark,0,.9,0,.12,1.9,.12);box(g,M.dark,0,2,0,1.66,.86,.07);const m=pick(signMats);
 for(const i of[1,-1]){const q=new THREE.Mesh(PLANE.clone(),m);q.position.set(0,2,i*.045);q.rotation.y=i>0?0:Math.PI;g.add(q)}
 solids.push({x1:x-.1,x2:x+.1,z1:z-.1,z2:z+.1,y1:y,y2:y+2.4})}
function roads(){roadCells.clear();
 for(let r=0;r<18;r++){let x=R(-260,260),z=R(-260,260),a=R(0,6.3);const c=[];
  for(let i=0;i<14;i++){c.push(new THREE.Vector3(x,0,z));a+=R(-1.3,1.3);if(Math.hypot(x,z)>290)a=Math.atan2(-z,-x);x+=Math.cos(a)*28;z+=Math.sin(a)*28}
  const curve=new THREE.CatmullRomCurve3(c),pts=curve.getSpacedPoints(Math.ceil(curve.getLength()));
  for(const p of pts)for(const h of houses){const d=Math.hypot(p.x-h.x,p.z-h.z);if(d<13){p.x=h.x+(p.x-h.x)*13/(d||1);p.z=h.z+(p.z-h.z)*13/(d||1)}}
  ribbon(pts,0,4.6,.13+r*.004,asphalt);ribbon(pts,0,.16,.17+r*.004,paint,true);
  for(const p of pts)for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<=9)roadCells.add(cell(p.x+i,p.z+j));
  for(let i=15;i<pts.length;i+=35){const p=pts[i],q=pts[i-1],l=Math.hypot(p.x-q.x,p.z-q.z)||1,side=pick([-1,1])*3.4;sign(p.x-(p.z-q.z)/l*side,p.z+(p.x-q.x)/l*side)}}
 for(let i=0;i<90;i++)sign(R(-300,300),R(-300,300));
 const rock=new THREE.DodecahedronGeometry(1,0);
 for(let i=0;i<1400;i++){const x=R(-330,330),z=R(-330,330);if(nearHouse(x,z,9)||roadCells.has(cell(x,z)))continue;
  const k=acak()<.05?R(.8,1.6):R(.12,.45),sz=R(.7,1.3),ry=R(0,6.3);
  // angka acak & batu besar (bertabrakan) sama di semua perangkat; HP hanya melewati kerikil hiasan
  if(HP&&i>=500&&k<=.6)continue;
  const o=new THREE.Mesh(rock.clone(),M.stone);o.position.set(x,terrain(x,z)+k*.2,z);o.scale.set(k,k*.6,k*sz);o.rotation.y=ry;world.add(o);
  if(k>.6)solids.push({x1:x-k*.8,x2:x+k*.8,z1:z-k*.8,z2:z+k*.8,y1:o.position.y-1,y2:o.position.y+k})}}
// gabungkan mesh per material agar ringan
function bake(){world.updateMatrixWorld(true);const by=new Map(),v=new THREE.Vector3();
 world.traverse(o=>{if(o.isMesh&&!o.userData.keep){v.setFromMatrixPosition(o.matrixWorld);const k=o.material.uuid+Math.floor(v.x/120)+','+Math.floor(v.z/120);if(!by.has(k))by.set(k,[]);by.get(k).push(o)}});
 for(const list of by.values()){const m=list[0].material,qs=list.map(o=>{const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrixWorld);o.geometry.dispose();o.parent.remove(o);return q}),G=new THREE.BufferGeometry();
  for(const[k,n]of[['position',3],['normal',3],['uv',2]]){const a=new Float32Array(qs.reduce((t,q)=>t+q.attributes[k].array.length,0));let p=0;for(const q of qs){a.set(q.attributes[k].array,p);p+=q.attributes[k].array.length}G.setAttribute(k,new THREE.BufferAttribute(a,n))}
  const mesh=new THREE.Mesh(G,m);mesh.receiveShadow=true;mesh.castShadow=!m.transparent&&m!==mirage;world.add(mesh)}}
let doors,near=null;
// PBR kota ilusi: albedo, normal, roughness+metalness, dan lampu jendela (4x4 jendela per ubin)
const mirage=(()=>{const N=256,win=(x,y)=>x%64>9&&x%64<55&&y%64>12&&y%64<56&&Math.abs(x%64-32)>1;
 const H=(x,y)=>{x=(x+N)%N;y=(y+N)%N;return(win(x,y)?0:y%64<5?1.5:1)+grain[y*S+x]*.15};
 const tex=(fn,linear)=>{const t=texture(canvas(N,N,fn));if(linear)t.colorSpace=THREE.NoColorSpace;return t};
 const map=tex((x,y)=>{const g=grain[y*S+x],v=.8+.35*g;return win(x,y)?[44,66,92].map(c=>c*(.8+.5*hash(x>>6,y>>6))):[206,198,182].map(c=>c*v)});
 const normalMap=tex((x,y)=>{const a=(H(x-1,y)-H(x+1,y))*1.6,b=(H(x,y+1)-H(x,y-1))*1.6,l=Math.hypot(a,b,1);return[128+127*a/l,128+127*b/l,128+127/l]},true);
 const orm=tex((x,y)=>{const g=grain[y*S+x];return win(x,y)?[255,18+30*g,225]:[255,150+90*g,25]},true);
 const emissiveMap=tex((x,y)=>win(x,y)&&hash((x>>5)+3,(y>>6)+7)>.68?[255,190,105]:[0,0,0]);
 return new THREE.MeshStandardMaterial({map,normalMap,roughnessMap:orm,metalnessMap:orm,roughness:1,metalness:1,emissive:0xffffff,emissiveMap,emissiveIntensity:.15,envMapIntensity:1.8})})();
// UV mengikuti ukuran gedung agar jendela tidak melar; atap dan alas polos
function tower(w,h){const g=new THREE.BoxGeometry(w,h,w),u=g.attributes.uv;
 for(let i=0;i<u.count;i++){if(i>=8&&i<16)u.setXY(i,.01,.01);else u.setXY(i,u.getX(i)*Math.max(1,Math.round(w/2.6))/4,u.getY(i)*Math.max(1,Math.round(h/3.2))/4)}return g}
function skyCity(){const cx=0,cz=-60,top=132;
 const part=(geo,x,y,z,m=mirage)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);world.add(o)};
 for(let i=0;i<70;i++){const a=R(0,6.3),d=Math.sqrt(acak())*75,h=R(22,66)*(1.4-d/90),w=R(7,14),x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;
  part(tower(w,h),x,top+h/2,z);if(h>30){part(tower(w*.6,7),x,top+h+3.5,z);part(new THREE.CylinderGeometry(.15,.15,12,5),x,top+h+13,z,M.metal)}}
 // tali tambang dari tanah ke kota: dua untai yang dipilin
 const y0=terrain(cx,cz),H=top+4-y0;
 const rm=M.rope.clone();rm.onBeforeCompile=sh=>{sh.uniforms.wt=wind;sh.uniforms.y0={value:y0};sh.uniforms.len={value:H};
  sh.vertexShader='uniform float wt,y0,len;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  float q=clamp((position.y-y0)/len,0.,1.),b=sin(q*3.14159);
  transformed.x+=b*(sin(wt*.9-q*5.)*1.3+sin(wt*2.1-q*13.)*.3);transformed.z+=b*sin(wt*.7-q*4.)*.8;`)};
 for(const s of[0,Math.PI]){const pts=[];for(let i=0;i<=500;i++){const t=i/500,a=t*H*2.2+s;pts.push(new THREE.Vector3(cx+Math.cos(a)*.3+Math.sin(t*Math.PI)*3,y0+t*H,cz+Math.sin(a)*.3))}
  const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),600,.32,5),rm);o.userData.keep=1;world.add(o)}
 box(world,M.dark,cx,y0+.5,cz,.5,1.4,.5);box(world,M.stone,cx,y0+.05,cz,2.2,.3,2.2)}
const sunDir=new THREE.Vector3(),sunCol=new THREE.Color(),horizon=new THREE.Color(),zenith=new THREE.Color();
const dome=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
 uniforms:{sd:{value:sunDir},sc:{value:sunCol},hz:{value:horizon},zn:{value:zenith},map:{value:null},use:{value:0},rot:{value:0},expo:{value:1}},
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 sd,sc,hz,zn;uniform sampler2D map;uniform float use,rot,expo;varying vec3 d;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float fb(vec2 p){float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*n(p);p=p*2.13+3.1;a*=.5;}return f;}
 void main(){vec3 v=normalize(d);
  if(use>.5){vec2 q=vec2(fract((atan(v.z,v.x)-rot)/6.28318+.5),asin(clamp(v.y,-1.,1.))/3.14159+.5);
   gl_FragColor=vec4(min(texture2D(map,q).rgb*expo,vec3(40.)),1.);}
  else{float y=max(v.y,0.),m=max(dot(v,sd),0.);vec3 c=mix(hz,zn,pow(y,.45));
   c+=sc*(pow(m,6.)*.18+pow(m,60.)*.5);
   c+=sc*smoothstep(.99955,.9998,m)*35.;
   vec2 p=v.xz/(y+.12)*1.5,t=sd.xz*.14;float f=fb(p),cov=smoothstep(.47,.75,f)*smoothstep(.02,.18,y);
   float lit=clamp((f-fb(p+t))*5.+.5,0.,1.);
   vec3 cc=(hz*.45+zn*.35)+sc*(lit*.95+pow(m,8.)*(1.-cov)*1.6);
   c=mix(c,cc,cov*.95);
   c=mix(c,hz*.55,smoothstep(0.,-.25,v.y));gl_FragColor=vec4(c,1.);}
 #include <colorspace_fragment>
 }`}));
scene.add(dome);
const pmrem=new THREE.PMREMGenerator(renderer),envScene=new THREE.Scene();envScene.add(new THREE.Mesh(dome.geometry,dome.material));let env;
// warna matahari dan langit dihitung dari tinggi matahari (hamburan Rayleigh)
function setTime(t){const a=(t-6)/12*Math.PI,el=.05+Math.sin(a)*1;sunDir.set(Math.cos(a)*Math.cos(el),Math.sin(el),Math.cos(el)*(.35+.6*Math.sin(a))).normalize();
 const br=[.058,.135,.331],mass=1/(Math.max(sunDir.y,0)+.05),T=br.map(b=>Math.exp(-b*mass*.55));
 const sky=m=>br.map((b,i)=>T[i]*(1-Math.exp(-b*m*1.3))*.9+.015*(i+1));
 sunCol.setRGB(...T);zenith.setRGB(...sky(1).map((v,i)=>v*[.55,.75,1][i]));horizon.setRGB(...sky(5).map((v,i)=>v*.7+T[i]*.12));
 mirage.emissiveIntensity=sunDir.y<.3?1.3:.12;sun.color.copy(sunCol);sun.intensity=2.4;hemi.color.copy(zenith).lerp(new THREE.Color(1,1,1),.35);hemi.intensity=.25+.2*sunDir.y;
 if(env)env.dispose();env=pmrem.fromScene(envScene,0,.1,1000);dunia.environment=env.texture}

let world,solids,floors,hills,houses,big;

function raw(x,z){let h=0;for(const k of hills)h+=k.h*Math.exp(-((x-k.x)**2+(z-k.z)**2)/(k.s*k.s));return h}
const GS=361;let HG=null;
function terrain(x,z){if(!HG)return height(x,z);const u=Math.max(0,Math.min(359.999,(x+360)/2)),v=Math.max(0,Math.min(359.999,(z+360)/2)),i=u|0,j=v|0,a=u-i,b=v-j,k=j*GS+i;
 return (HG[k]*(1-a)+HG[k+1]*a)*(1-b)+(HG[k+GS]*(1-a)+HG[k+GS+1]*a)*b}
function height(x,z){let h=raw(x,z);for(const p of houses){const d=Math.hypot(x-p.x,z-p.z);if(d<18){const t=Math.min(1,(18-d)/8);h+=(p.y-h)*t*t*(3-2*t)}}return h}

function box(p,m,x,y,z,w,h,d){const q=BOX.clone(),u=q.attributes.uv,dim=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
 for(let i=0;i<24;i++){const s=dim[i/4|0];u.setXY(i,u.getX(i)*s[0]/2,u.getY(i)*s[1]/2)}
 const o=new THREE.Mesh(q,m);o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o}
// ubah kotak lokal rumah menjadi koordinat dunia (rotasi kelipatan 90°)
function area(H,x1,x2,z1,z2){let a=[x1,z1],b=[x2,z2];for(let i=0;i<H.k;i++){a=[a[1],-a[0]];b=[b[1],-b[0]]}return{x1:H.x+Math.min(a[0],b[0]),x2:H.x+Math.max(a[0],b[0]),z1:H.z+Math.min(a[1],b[1]),z2:H.z+Math.max(a[1],b[1])}}
const solid=(H,x1,x2,z1,z2,y1,y2)=>solids.push({...area(H,x1,x2,z1,z2),y1:H.y+y1,y2:H.y+y2});
const floor=(H,x1,x2,z1,z2,h)=>floors.push({...area(H,x1,x2,z1,z2),h});
function wall(H,x,y,z,w,h,d,m){box(H.g,m||M.wall,x,y,z,w,h,d);solid(H,x-w/2,x+w/2,z-d/2,z+d/2,y-h/2,y+h/2)}
function win(p,x,y,z,ry){const o=new THREE.Group();o.position.set(x,y,z);o.rotation.y=ry;p.add(o);
 for(const i of[-.53,.53])box(o,M.trim,i,0,0,.1,1.56,.42);for(const i of[-.73,.73])box(o,M.trim,0,i,0,1,.1,.42);
 box(o,M.trim,0,-.83,0,1.34,.08,.56);box(o,M.trim,0,.83,0,1.3,.09,.48);
 box(o,M.glass,0,0,0,.98,1.38,.012);box(o,M.trim,0,0,0,.045,1.38,.05);for(const v of[-.35,0,.35])box(o,M.trim,0,v,0,.98,v?.035:.08,.06)}
// dinding dengan bukaan: holes = [posisi, tinggi tengah, lebar, tinggi]
function punch(g,m,alongX,p,a,b,th,holes){const xs=[a,b];for(const h of holes)xs.push(h[0]-h[2]/2,h[0]+h[2]/2);xs.sort((u,v)=>u-v);
 for(let i=1;i<xs.length;i++){const u=xs[i-1],v=xs[i],c=(u+v)/2;if(v-u<.01)continue;let y=0;
  const cut=holes.filter(h=>Math.abs(c-h[0])<h[2]/2).sort((q,r)=>q[1]-r[1]);
  for(const h of[...cut,[0,6,0,0]]){const top=h[1]-h[3]/2;if(top-y>.01)alongX?box(g,m,c,(y+top)/2,p,v-u,top-y,th):box(g,m,p,(y+top)/2,c,th,top-y,v-u);y=h[1]+h[3]/2}}}
const rug=()=>pick([M.red,M.cloth,M.leaf]);
function rounded(p,m,x,y,z,w,h,d,r){const q=new THREE.BoxGeometry(w,h,d,...Array(3).fill(Math.max(w,h,d)<.5?2:4)),P=q.attributes.position,v=new THREE.Vector3(),c=new THREE.Vector3(),e=[w/2-r,h/2-r,d/2-r];
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);c.set(...[v.x,v.y,v.z].map((n,k)=>Math.max(-e[k],Math.min(e[k],n))));v.sub(c).setLength(r).add(c);P.setXYZ(i,v.x,v.y,v.z)}
 q.computeVertexNormals();const o=new THREE.Mesh(q,m);o.position.set(x,y,z);p.add(o);return o}
function cyl(p,m,x,y,z,a,b,h,open){const o=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,10,1,!!open),m);o.position.set(x,y,z);p.add(o);return o}
function furniture(H,type,x,z,y){const g=H.g;let w=1.6,d=1.6,h=1;
 if(type==='meja'){d=1;rounded(g,M.wood,x,y+.78,z,1.6,.07,1,.025);for(const i of[-.68,.68])for(const j of[-.38,.38])cyl(g,M.dark,x+i,y+.375,z+j,.045,.028,.75);
  rounded(g,M.wood,x,y+.47,z+.78,.48,.06,.46,.02);for(const i of[-.2,.2]){for(const j of[.6,.96])cyl(g,M.dark,x+i,y+.23,z+j,.025,.02,.46);cyl(g,M.dark,x+i,y+.74,z+.98,.022,.022,.52)}
  for(const v of[.82,.96])rounded(g,M.wood,x,y+v,z+.98,.44,.08,.03,.012);
  cyl(g,M.linen,x-.3,y+.825,z,.15,.12,.025);cyl(g,M.pane,x+.35,y+.93,z-.1,.05,.09,.24)}
 if(type==='kasur'){w=1.5;d=2;h=.65;rounded(g,M.dark,x,y+.27,z,1.56,.22,2.06,.03);for(const i of[-.7,.7])for(const j of[-.95,.95])cyl(g,M.dark,x+i,y+.1,z+j,.05,.04,.2);
  rounded(g,M.wood,x,y+.65,z-1.04,1.6,.9,.08,.035);rounded(g,M.linen,x,y+.48,z,1.46,.24,1.96,.1);rounded(g,M.cloth,x,y+.56,z+.3,1.52,.14,1.4,.065);
  for(const i of[-.36,.36])rounded(g,M.linen,x+i,y+.67,z-.68,.62,.16,.4,.075)}
 if(type==='rak'){w=1.4;d=.5;h=2;for(const i of[-.7,.7])box(g,M.dark,x+i,y+1,z,.05,2,.4);box(g,M.wood,x,y+1,z-.2,1.4,2,.02);
  for(const v of[.05,.55,1.05,1.55,2])box(g,M.dark,x,y+v,z,1.4,.04,.4);
  for(const v of[.07,.57,1.07,1.57])for(let i=-.64;i<.6;){const t=R(.04,.09),k=R(.24,.42);if(acak()<.85)box(g,pick([M.red,M.cloth,M.leaf,M.linen,M.wood]),x+i+t/2,y+v+k/2,z+.02,t,k,.27);i+=t+.006}}
 if(type==='sofa'){w=1.9;d=.9;const m=pick([M.cloth,M.linen,M.leaf]);rounded(g,m,x,y+.27,z,1.9,.26,.86,.08);
  for(const i of[-.42,.42]){rounded(g,m,x+i,y+.47,z+.05,.82,.18,.72,.085);rounded(g,m,x+i,y+.78,z-.26,.8,.5,.2,.095).rotation.x=-.12}
  for(const i of[-.91,.91])rounded(g,m,x+i,y+.47,z,.18,.46,.88,.085);for(const i of[-.85,.85])for(const j of[-.34,.34])cyl(g,M.dark,x+i,y+.07,z+j,.04,.025,.14)}
 if(type==='lampu'){w=d=.4;cyl(g,M.metal,x,y+.02,z,.17,.19,.04);cyl(g,M.metal,x,y+.77,z,.016,.016,1.5);cyl(g,M.shade,x,y+1.56,z,.16,.27,.32,true);rounded(g,M.lamp,x,y+1.5,z,.1,.14,.1,.049)}
 else rounded(g,rug(),x,y+.012,z+.2,Math.max(w,1)+.5,.024,d+.5,.011);
 solid(H,x-w/2,x+w/2,z-d/2,z+d/2,y,y+h)}

function house(H){M.wall=pick(walls);const g=new THREE.Group();g.position.set(H.x,H.y,H.z);g.rotation.y=H.k*Math.PI/2;world.add(g);H.g=g;
 box(g,M.wood,0,.02,0,8,.26,7);floor(H,-4,4,-3.5,3.5,()=>H.y+.15);
 for(const[x,z,w,d]of[[0,-3.55,8.5,.45],[-4.05,0,.45,7.1],[4.05,0,.45,7.1],[-2.4,3.55,3.5,.45],[2.4,3.55,3.5,.45]])box(g,M.stone,x,-.3,z,w,1,d);
 box(g,M.stone,0,-.02,4,1.9,.2,.8);box(g,M.stone,2.4,7.7,-1.8,.75,2.6,.75);box(g,M.stone,2.4,9.05,-1.8,.95,.16,.95);
 solid(H,-4.15,4.15,-3.65,-3.35,0,6);solid(H,-4.15,-3.85,-3.5,3.5,0,6);solid(H,3.85,4.15,-3.5,3.5,0,6);
 solid(H,-4,-.7,3.35,3.65,0,2.4);solid(H,.7,4,3.35,3.65,0,2.4);solid(H,-4,4,3.35,3.65,2.4,6);
 const W=(p,y)=>[p,y,1,1.4],front=[[0,1.2,1.4,2.4],W(-2.5,1.5),W(2.3,1.5),W(-2,4.4),W(2,4.4)],right=[W(-1.5,1.5),W(1.5,1.5),W(-1.5,4.4),W(1.5,4.4)],left=[W(-1.5,4.4),W(1.5,4.4)],back=[W(2,1.5),W(-1.5,4.4),W(1.5,4.4)];
 punch(g,M.wall,1,3.55,-4.15,4.15,.2,front);punch(g,M.plaster,1,3.4,-3.85,3.85,.1,front);
 punch(g,M.wall,1,-3.55,-4.15,4.15,.2,back);punch(g,M.plaster,1,-3.4,-3.85,3.85,.1,back);
 punch(g,M.wall,0,4.05,-3.45,3.45,.2,right);punch(g,M.plaster,0,3.9,-3.35,3.35,.1,right);
 punch(g,M.wall,0,-4.05,-3.45,3.45,.2,left);punch(g,M.plaster,0,-3.9,-3.35,3.35,.1,left);
 box(g,M.plaster,0,5.95,0,7.8,.08,6.8);for(const h of back)win(g,h[0],h[1],-3.5,0);
 const open=new THREE.Group();open.position.set(-.7,0,3.55);g.add(open);box(open,M.dark,.68,1.2,0,1.36,2.35,.08);
 for(const x of[-2.5,2.3])win(g,x,1.5,3.5,0);
 for(const x of[-2,2])win(g,x,4.4,3.5,0);
 for(const h of right)win(g,4,h[1],h[0],Math.PI/2);for(const h of left)win(g,-4,h[1],h[0],Math.PI/2);
 // teras, daun jendela, pot bunga, talang
 box(g,M.red,0,2.75,4.25,2.6,.14,1.5).rotation.x=.16;
 for(const x of[-1.15,1.15]){box(g,M.trim,x,1.3,4.85,.13,2.7,.13);solid(H,x-.08,x+.08,4.77,4.93,0,2.7)}
 for(const[x,y]of[[-2.5,1.5],[2.3,1.5],[-2,4.4],[2,4.4]]){for(const i of[-.82,.82]){box(g,M.leaf,x+i,y,3.69,.36,1.55,.07);for(let v=-.6;v<=.6;v+=.2)box(g,M.dark,x+i,y+v,3.735,.28,.03,.02)}
  box(g,M.wood,x,y-1,3.78,1.25,.22,.26);for(let v=-.52;v<=.52;v+=.065){const k=R(.05,.1),o=new THREE.Mesh(new THREE.IcosahedronGeometry(k,0),acak()<.2?M.red:M.leaf);o.position.set(x+v,y-.87+R(0,.08),3.8+R(-.06,.08));o.rotation.set(R(0,3),R(0,3),0);g.add(o)}}
 for(const x of[-4.95,4.95])box(g,M.stone,x,5.93,0,.16,.14,7.9);
 for(const x of[-4.22,4.22])box(g,M.trim,x,3,3.68,.09,5.9,.09);
 box(g,M.lamp,1.05,2.05,3.72,.16,.26,.14);box(open,M.lamp,1.18,1.15,.08,.08,.08,.08);
 for(let z=4.8;z<9;z+=.75)box(g,M.stone,R(-.15,.15),.02,z,R(.8,1.1),.1,.55);
 open.traverse(o=>{o.userData.keep=1;o.castShadow=o.receiveShadow=true});solid(H,-.7,.7,3.48,3.62,0,2.4);const c=area(H,-.05,.05,3.5,3.6);
 doors.push({pivot:open,s:solids[solids.length-1],x:(c.x1+c.x2)/2,z:(c.z1+c.z2)/2,y:H.y,open:false});
 // lis putih
 for(const z of[-3.55,3.55]){for(const x of[-4.02,4.02])box(g,M.trim,x,3,z,.3,6,.3);box(g,M.trim,0,6,z,8.3,.22,.3)}
 box(g,M.trim,0,3,3.6,8.3,.25,.2);
 // atap pelana
 const s=new THREE.Shape();s.moveTo(-4,0);s.lineTo(4,0);s.lineTo(0,3);
 for(const z of[3.35,-3.65]){const t=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false}),M.wall);const u=t.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/2,u.getY(i)/2);t.position.set(0,6,z);g.add(t)}
 const rm=H.red?M.red:M.roof;
 for(const i of[-1,1]){const a=Math.atan(.75);box(g,rm,i*2.15,7.55,0,5.5,.2,7.8).rotation.z=-i*a;for(const z of[-3.9,3.9])box(g,M.trim,i*2.15,7.55,z,5.55,.28,.15).rotation.z=-i*a}
 // lantai 2 dengan lubang tangga
 for(const[a,b,c,d]of[[-2.3,4,-3.5,3.5],[-4,-2.3,1.5,3.5],[-4,-2.3,-3.5,-2]]){box(g,M.wood,(a+b)/2,2.9,(c+d)/2,b-a,.2,d-c);floor(H,a,b,c,d,()=>H.y+3)}
 for(let i=0;i<12;i++){const h=(i+1)*.25;box(g,M.dark,-3.1,h-.1,1.354-i*.292,1.5,.2,.31)}
 floor(H,-3.9,-2.3,-2,1.5,(x,z)=>{const l=[x-H.x,z-H.z];for(let i=0;i<(4-H.k)%4;i++)l.splice(0,2,l[1],-l[0]);return H.y+.15+2.85*Math.min(1,Math.max(0,(1.5-l[1])/3.5))});
 box(g,M.trim,-2.3,3.9,-.25,.1,.1,3.5);for(let z=-1.9;z<=1.5;z+=.46)box(g,M.trim,-2.3,3.45,z,.08,.9,.08);
 solid(H,-2.38,-2.22,-2,.6,0,4);solid(H,-2.38,-2.22,.6,1.5,3,4);solid(H,-4,-2.3,-2.05,-1.95,0,2);
 // isi rumah diacak
 const t=['meja','rak','sofa','lampu','kasur'].sort(()=>acak()-.5);
 [[2.8,-2.3],[2.8,1.5],[0,-2.5]].forEach((p,i)=>furniture(H,t[i],p[0],p[1],.15));
 [['kasur',2.8,-2.2],[pick(['rak','lampu']),0,-3],[pick(['meja','sofa']),2.6,1.8]].forEach(f=>furniture(H,f[0],f[1],f[2],3));
}

const player={x:0,y:0,z:0,yaw:0,pitch:0};
let lm,V;
function generate(){
 if(world){scene.remove(world);world.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
 world=new THREE.Group();scene.add(world);solids=[];floors=[];houses=[];doors=[];
 big={x:R(-90,90),z:R(-130,-90),h:62,s:52};
 hills=[big];for(let i=0;i<110;i++)hills.push({x:R(-340,340),z:R(-340,340),h:R(5,16),s:R(22,46)});
 const n=55+(acak()*10|0); // harus sama di HP dan PC: rumah menentukan tinggi tanah
 for(let i=0;i<9000&&houses.length<n;i++){const x=R(-275,275),z=R(-275,275);
  if(Math.hypot(x,z+60)<24)continue;
  if(Math.hypot(x-big.x,z-big.z)<72||Math.hypot(raw(x+8,z)-raw(x-8,z),raw(x,z+8)-raw(x,z-8))>5.5||houses.some(p=>Math.hypot(x-p.x,z-p.z)<27))continue;
  houses.push({x,z,y:raw(x,z),k:acak()*4|0,red:acak()<.3})}
 HG=null;const grid=new Float32Array(GS*GS);for(let j=0;j<GS;j++)for(let i=0;i<GS;i++)grid[j*GS+i]=height(i*2-360,j*2-360);HG=grid;
 const geo=new THREE.PlaneGeometry(720,720,360,360);geo.rotateX(-Math.PI/2);
 const P=geo.attributes.position,col=[],c=new THREE.Color();
 for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);P.setY(i,terrain(x,z));
  const y=P.getY(i),steep=Math.hypot(terrain(x+1,z)-y,terrain(x,z+1)-y),n=noise(x/11,z/11,999);
  c.setRGB(.52+n*.24,.78+n*.14,.36).multiplyScalar(.8);
  c.lerp(new THREE.Color(.62,.56,.47),Math.min(1,Math.max(0,(steep-.85)*2.2)));c.convertSRGBToLinear();col.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
 lm?.dispose();lm=new THREE.MeshStandardMaterial({map:groundTex,normalMap:groundNm,normalScale:new THREE.Vector2(1.5,1.5),vertexColors:true,roughness:1,envMapIntensity:.55}),V=new THREE.Vector3();
 lm.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 diffuseColor.rgb*=(.45+1.1*texture2D(map,vMapUv*.083).g)*(.7+.6*texture2D(map,vMapUv*.019).r);`)};
 sss(lm,'tanah',.45);
 for(let tz=0;tz<8;tz++)for(let tx=0;tx<8;tx++){const t=new THREE.BufferGeometry(),ix=[],bb=new THREE.Box3();
  for(const k of['position','normal','uv','color'])t.setAttribute(k,geo.attributes[k]);
  for(let j=tz*45;j<tz*45+45;j++)for(let i=tx*45;i<tx*45+45;i++){const p=j*361+i,q=p+361;ix.push(p,q,p+1,q,q+1,p+1)}
  for(const i of ix)bb.expandByPoint(V.fromBufferAttribute(P,i));
  t.setIndex(ix);t.boundingBox=bb;t.boundingSphere=bb.getBoundingSphere(new THREE.Sphere());
  const land=new THREE.Mesh(t,lm);land.receiveShadow=true;land.userData.keep=1;world.add(land)}
 houses.forEach(house);roads();skyCity();
 // menara putih beratap merah di puncak bukit
 const by=terrain(big.x,big.z);
 for(const[x,z,w,h]of[[0,0,4,11],[-3,1,3,7],[3,1,3,8],[0,0,2.4,14]]){box(world,M.wall,big.x+x,by+h/2-1,big.z+z,w,h,w);box(world,M.trim,big.x+x,by+h-1,big.z+z,w+.3,.25,w+.3);
  const cone=new THREE.Mesh(new THREE.ConeGeometry(w*.8,w*.6,4),M.red);cone.position.set(big.x+x,by+h-1+w*.3,big.z+z);cone.rotation.y=Math.PI/4;world.add(cone);
  for(let v=2;v<h-2;v+=2.6)box(world,M.pane,big.x+x,by+v,big.z+z+w/2,.7,1.1,.12);
  solids.push({x1:big.x+x-w/2,x2:big.x+x+w/2,z1:big.z+z-w/2,z2:big.z+z+w/2,y1:by-3,y2:by+h})}
 // pagar putih di samping rumah
 for(const H of houses){for(let x=4.6;x<11;x+=.5){box(H.g,M.trim,x,.65,3.4,.18,1.3,.08);box(H.g,M.trim,-x,.65,3.4,.18,1.3,.08)}
  for(const s of[-1,1]){for(const y of[.4,1])box(H.g,M.trim,s*7.8,y,3.4,6.6,.12,.05);solid(H,s*7.8-3.3,s*7.8+3.3,3.3,3.5,0,1.3)}}
 // mulai di depan salah satu rumah
 const H=houses[0],a=area(H,-.1,.1,10.9,11.1);
 player.x=(a.x1+a.x2)/2;player.z=(a.z1+a.z2)/2;player.y=terrain(player.x,player.z);player.yaw=H.k*Math.PI/2;player.pitch=.1;
 bake();growGrass(player.x,player.z);
}

function ground(x,z){let h=terrain(x,z);for(const f of floors)if(x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2){const v=f.h(x,z);if(v<=player.y+.6&&v>h)h=v}return h}
const blocked=(x,z)=>solids.some(s=>!s.off&&x>s.x1-.3&&x<s.x2+.3&&z>s.z1-.3&&z<s.z2+.3&&player.y+1.7>s.y1&&player.y+.5<s.y2);


// ---- antarmuka untuk game ----
const sun2=sun;sun2.shadow.camera.near=1;
if(HP)sun.castShadow=false;
let malamKini=null,envSiang,envMalam;
function suasanaWaktu(malam){
 if(malam===malamKini)return;malamKini=malam;
 env=null;setTime(16);const baru=env;
 if(malam){env=null;sunCol.setRGB(.10,.13,.24);zenith.setRGB(.006,.010,.030);horizon.setRGB(.045,.060,.115);
  sunDir.set(-.35,.55,.6).normalize();sun.color.setRGB(.45,.55,.95);sun.intensity=.9;hemi.color.setRGB(.35,.45,.8);hemi.intensity=.55;mirage.emissiveIntensity=1.3;
  env=pmrem.fromScene(envScene,0,.1,1000);dunia.environment=env.texture;envSiang?.dispose();envSiang=baru;envMalam?.dispose();envMalam=env}
 else{sun.intensity=2.4*1.6;hemi.intensity*=2;envSiang?.dispose();envSiang=baru}
 M.shade.emissiveIntensity=malam?2:1;M.lamp.emissiveIntensity=malam?2.2:.8}
let benihPeta=0,pos=[0,0,0];
function bangun(b){
 suasanaWaktu(false);
 if(b===benihPeta)return;benihPeta=b;benih=b%2147483646+1;gx=gz=1e9;generate();
}
function update(dt,cam,malam,waktu){
 wind.value=waktu;suasanaWaktu(malam);dome.position.copy(cam.position);
 const x=cam.position.x,y=cam.position.y,z=cam.position.z;
 sun.target.position.set(x,y,z);sun.position.set(x,y,z).addScaledVector(sunDir,180);shadowSize(45);
 if(Math.hypot(x-gx,z-gz)>5)growGrass(x,z);
 for(const d of doors){d.pivot.rotation.y+=((d.open?1.85:0)-d.pivot.rotation.y)*Math.min(1,dt*7);d.s.off=d.open}
}
// tinggi pijakan: tanah, lantai rumah, atau tangga (maks. naik .6 m)
function pijak(x,z,kaki){player.y=kaki;return ground(x,z)}
function jalan(p,vx,vz,kaki){player.y=kaki;
 const tabrak=(x,z)=>blocked(x,z);
 const nx=Math.max(-340,Math.min(340,p.x+vx)),nz=Math.max(-340,Math.min(340,p.z+vz));
 if(!tabrak(nx,p.z))p.x=nx;if(!tabrak(p.x,nz))p.z=nz}
// titik di halaman rumah: koordinat lokal -> dunia
function titikRumah(i,lx,lz,ly=.15){const H=houses[i],v=new THREE.Vector3(lx,0,lz).applyAxisAngle(new THREE.Vector3(0,1,0),H.k*Math.PI/2);return new THREE.Vector3(H.x+v.x,H.y+ly,H.z+v.z)}
const urutanRumah=()=>{const a=houses[0];return houses.map((h,i)=>[Math.hypot(h.x-a.x,h.z-a.z),i]).sort((p,q)=>p[0]-q[0]).map(p=>p[1])};
const diDalam=(x,z,y)=>houses.some(H=>Math.abs(x-H.x)<(H.k%2?3.5:4)&&Math.abs(z-H.z)<(H.k%2?4:3.5)&&(y===undefined||y<H.y+7));
function pintuDekat(p){return doors.findIndex(d=>Math.hypot(d.x-p.x,d.z-p.z)<2.4&&Math.abs(d.y-(p.y-1.6))<1.8)}
function kualitas(q){sun.castShadow=q.bayang;if(tebal!==q.rumput){tebal=q.rumput;if(houses?.length)growGrass(gx,gz)}}
return{kualitas,grup:scene,bangun,update,pijak,jalan,titikRumah,urutanRumah,diDalam,pintuDekat,tanah:(x,z)=>terrain(x,z),pintu:()=>doors,
 kabut:horizon,env:()=>scene.environment};
}
