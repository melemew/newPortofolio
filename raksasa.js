// Makhluk raksasa (dipindahkan dari karakter-makhluk.html, three r128 -> r160)
export function buatRaksasa(THREE, HP, TINGGI = 23) {
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:new THREE.Color(c),roughness:.85,...o});
function add(p,g,m,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const box=(p,m,x,y,z,w,h,d)=>add(p,new THREE.BoxGeometry(w,h,d),m,x,y,z);

// koordinat gambar (piksel 597x335) + kedalaman -> posisi dunia
const at=(px,py,d)=>V((px-298)/322*d,2+(230-py)/322*d,-d);

// ---- makhluk: satu kulit utuh dari medan jarak (bentuk dilebur), lalu dijadikan mesh ----
const mon=new THREE.Group();
const col=c=>new THREE.Color(c),SKIN=col('#5a221c'),NAVY=col('#1d1e42'),DARK=col('#1a0e12');
const skin0=new THREE.MeshBasicMaterial({color:0x000000,fog:false});
const caps=[],W=p=>at(p[0],p[1],p[2]),rw=p=>p[3]*p[2]/322;
const cap=(c,a,b,ra,rb,k=.07)=>caps.push({a,b,ra:Math.max(ra,.034),rb:Math.max(rb,.034),c,k});
// tiap ruas diberi otot di tengah dan bonggol di sendi
function chain(c,pts,muscle=1.18){for(let i=1;i<pts.length;i++){const A=pts[i-1],B=pts[i],a=W(A),b=W(B),m=a.clone().lerp(b,.38),ra=rw(A),rb=rw(B);
 cap(c,a,m,ra*.82,(ra+rb)/2*muscle);cap(c,m,b,(ra+rb)/2*muscle,rb*.72);cap(c,b,b,rb*1.05,rb*1.05,.05)}}
chain(SKIN,[[213,82,5.9,29],[215,108,6.2,18]],1);
chain(NAVY,[[215,108,6.2,18],[220,130,6.4,10],[222,146,6.5,16]],1);
for(const s of[-1,1]){const x=213+s*3;
 chain(SKIN,[[x,80,5.75,15],[213+s*37,68,5.75,13]]);                       // bahu
 cap(SKIN,at(x+s*3,84,5.5),at(x+s*20,79,5.55),.22,.15);                    // dada
 for(let i=0;i<4;i++)cap(SKIN,at(x,96+i*7,5.82+i*.08),at(213+s*(23-i*3),89+i*8,5.95+i*.08),.045,.035,.03); // rusuk
}
for(let i=0;i<7;i++){const p=at(214+i,62+i*11,6.25+i*.04);cap(SKIN,p,p,.11,.11,.04)} // tulang belakang
chain(SKIN,[[180,68,5.75,13],[108,110,5.8,8]]);chain(NAVY,[[108,110,5.8,8],[124,196,5.3,7],[140,210,5.1,11]]);
chain(SKIN,[[250,68,5.75,13],[284,76,5.1,9]]);chain(NAVY,[[284,76,5.1,9],[268,126,4.2,8],[287,115,3.9,14]]);
// leher berurat, tengkorak, alis, pipi, rahang
chain(DARK,[[213,76,5.8,9],[210,58,5.4,8]]);
for(const s of[-1,1])cap(SKIN,at(210+s*9,57,5.3),at(213+s*16,77,5.7),.06,.08);
cap(SKIN,at(207,46,5.35),at(214,45,5.35),.26,.26);
cap(SKIN,at(197,51,5.1),at(223,51,5.1),.08,.08,.05);
for(const s of[-1,1])cap(SKIN,at(210+s*13,61,5.12),at(210+s*5,70,5.1),.09,.06);
cap(DARK,at(204,70,5.08),at(216,70,5.08),.085,.085,.05);
// jari 3 ruas; ujungnya cakar runcing terpisah
const claw=mat('#d8b890',{roughness:.35});
for(const[h,f]of[[[140,210,5.1],[[[163,204],[172,216]],[[168,219],[166,232]],[[153,232],[142,239]],[[132,226],[126,238]]]],
                 [[287,115,3.9],[[[294,94],[308,91]],[[309,106],[314,123]],[[301,124],[300,138]],[[271,100],[268,88]]]]])
 for(const[k,t]of f){const d=h[2],a=at(h[0],h[1],d),b=at(k[0],k[1],d-.15),c=at(t[0],t[1],d-.2),m=a.clone().lerp(b,.55);
  cap(SKIN,a,m,.075,.055,.04);cap(SKIN,m,b,.055,.06,.02);cap(SKIN,b,c,.06,.036,.02);
  const dir=c.clone().sub(b).normalize(),o=add(mon,new THREE.ConeGeometry(.038,.2,8),claw);o.position.copy(c).addScaledVector(dir,.09);o.quaternion.setFromUnitVectors(V(0,1,0),dir)}

// sulur bercabang tak beraturan (acak berbenih, jadi bentuknya tetap)
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function tendril(a,dir,len,r,depth){let p=a;const d=dir.clone().normalize();
 for(let i=0;i<5;i++){d.x+=(rnd()-.5)*.9;d.y+=(rnd()-.5)*.9;d.z+=(rnd()-.5)*.6;d.normalize();
  const q=p.clone().addScaledVector(d,len/5),r0=r*(1-i/5),r1=r*(1-(i+1)/5);cap(SKIN,p,q,r0,r1,.03);
  if(depth&&i===2)tendril(q,V(d.y,-d.x,d.z),len*.55,r1,depth-1);p=q}}
for(const[px,py,d,dx,dy,len]of[[196,66,5.8,-1,.8,1.5],[232,64,5.8,.6,1,1.4],[214,90,6.2,1,.3,1.3],[214,100,6.3,-1,0,1.2],[220,130,6.5,1,-.5,1.3],
  [220,140,6.5,-.8,-.8,1.2],[208,42,5.4,-.2,1,.9],[220,44,5.4,.5,.8,.8],[108,110,5.8,-1,.2,.9],[284,76,5.1,1,.5,.9]])
 tendril(at(px,py,d),V(dx,dy,-.3),len*1.45,.13,1);
for(let i=0;i<9;i++)tendril(at(208+i*4,140+(i%3)*5,6.5),V((i-4)*.16,-1,(rnd()-.5)*.5),.6+rnd()*.75,.14,1);
function skinMesh(S){const lo=V(1e9,1e9,1e9),hi=lo.clone().negate();
 for(const c of caps)for(const p of[c.a,c.b]){const r=Math.max(c.ra,c.rb)+.15;lo.min(p.clone().subScalar(r));hi.max(p.clone().addScalar(r))}
 const nx=Math.ceil((hi.x-lo.x)/S)+1,ny=Math.ceil((hi.y-lo.y)/S)+1,nz=Math.ceil((hi.z-lo.z)/S)+1,N=nx*ny*nz,step=[1,nx,nx*ny];
 const F=new Float32Array(N).fill(1),near=new Float32Array(N).fill(1),C=new Uint16Array(N);
 caps.forEach((c,n)=>{const{a,b,ra,rb,k}=c,ab=b.clone().sub(a),L=ab.lengthSq()||1,r=Math.max(ra,rb)+k+S*2;
  const i0=['x','y','z'].map(q=>Math.max(0,Math.floor((Math.min(a[q],b[q])-r-lo[q])/S))),i1=['x','y','z'].map((q,j)=>Math.min([nx,ny,nz][j]-1,Math.ceil((Math.max(a[q],b[q])+r-lo[q])/S)));
  for(let z=i0[2];z<=i1[2];z++)for(let y=i0[1];y<=i1[1];y++)for(let x=i0[0];x<=i1[0];x++){
   const px=lo.x+x*S-a.x,py=lo.y+y*S-a.y,pz=lo.z+z*S-a.z,h=Math.max(0,Math.min(1,(px*ab.x+py*ab.y+pz*ab.z)/L));
   const d=Math.hypot(px-ab.x*h,py-ab.y*h,pz-ab.z*h)-(ra+(rb-ra)*h),i=x+y*nx+z*nx*ny,e=Math.max(k-Math.abs(F[i]-d),0)/k;
   if(d<near[i]){near[i]=d;C[i]=n}F[i]=Math.min(F[i],d)-e*e*k*.25}});
 const id=new Int32Array(N).fill(-1),pos=[],clr=[],idx=[],off=[0,1,2,3,4,5,6,7].map(m=>(m&1)+(m>>1&1)*nx+(m>>2&1)*nx*ny);
 const wob=(x,y,z)=>Math.sin(x*31+Math.sin(y*17)*2)*Math.sin(y*29+Math.sin(z*19)*2)*Math.sin(z*37+Math.sin(x*23)*2);
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){const i=x+y*nx+z*nx*ny;let sx=0,sy=0,sz=0,m=0;
  for(let a=0;a<8;a++)for(let j=0;j<3;j++){const b=a|1<<j;if(a===b)continue;const u=F[i+off[a]],v=F[i+off[b]];if(u<0===v<0)continue;const t=u/(u-v);
   sx+=(a&1)+(j===0?t:0);sy+=(a>>1&1)+(j===1?t:0);sz+=(a>>2&1)+(j===2?t:0);m++}
  if(!m)continue;const p=[lo.x+(x+sx/m)*S,lo.y+(y+sy/m)*S,lo.z+(z+sz/m)*S],w=wob(...p);id[i]=pos.length/3;pos.push(...p);
  let n=i;for(const o of off)if(near[i+o]<near[n])n=i+o;const c=caps[C[n]].c,s=1+w*.45+wob(p[2]*.4,p[0]*.4,p[1]*.4)*.3;clr.push(c.r*s,c.g*s,c.b*s)}
 for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){const i=x+y*nx+z*nx*ny;
  for(let a=0;a<3;a++){const u=F[i]<0;if(u===F[i+step[a]]<0)continue;const b=step[(a+1)%3],c=step[(a+2)%3],q=[id[i-b-c],id[i-c],id[i],id[i-b]];
   if(q.includes(-1))continue;if(!u)q.reverse();idx.push(q[0],q[1],q[2],q[0],q[2],q[3])}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(clr,3));g.setIndex(idx);g.computeVertexNormals();return g}
// distorsi besar agar anatominya menjadi abstrak
const g=skinMesh(HP?.05:.036),P0=g.attributes.position,N0=g.attributes.normal;
for(let i=0;i<P0.count;i++){const x=P0.getX(i),y=P0.getY(i),z=P0.getZ(i),w=Math.sin(x*9+y*4)*Math.sin(y*11-z*5)*Math.sin(z*8+x*3),
 k=w*.07+Math.pow(Math.max(0,Math.sin(x*23)*Math.sin(y*19)*Math.sin(z*21)),3)*.16;
 const tw=Math.sin(y*5.3+z*2)*.11;
 P0.setXYZ(i,x+N0.getX(i)*k*1.5+tw,y+N0.getY(i)*k*1.5,z+N0.getZ(i)*k*.6+tw*.4)}
g.computeVertexNormals();add(mon,g,skin0);
// wajah: topeng pucat tak simetris dengan rongga mata kosong dan mulut menganga
const fc=document.createElement('canvas');fc.width=512;fc.height=768;{const g=fc.getContext('2d');
 const oval=(x,y,rx,ry,r,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,r,0,7);g.fill()};
 g.fillStyle='#c9c2b4';g.beginPath();[[250,14],[390,70],[455,210],[420,330],[440,470],[350,640],[275,755],[180,690],[95,500],[105,370],[50,230],[120,75]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill();
 g.globalCompositeOperation='source-atop';
 const sh=g.createRadialGradient(256,300,90,256,350,430);sh.addColorStop(0,'#0000');sh.addColorStop(1,'#000e');g.fillStyle=sh;g.fillRect(0,0,512,768);
 // rongga mata: besar sebelah, dengan titik cahaya yang tidak sejajar
 oval(155,225,88,66,.35,'#3a2a2a');oval(155,228,74,54,.35,'#000');oval(355,255,54,96,-.2,'#3a2a2a');oval(355,258,42,84,-.2,'#000');
 oval(176,218,9,9,0,'#fff');oval(347,300,4,4,0,'#fff');oval(262,120,20,9,.2,'#000');oval(266,120,4,4,0,'#eee');
 // mulut terlalu lebar dan panjang
 oval(262,525,118,178,.12,'#3d1512');oval(262,530,102,164,.12,'#050000');
 g.fillStyle='#d8cfa8';for(let i=0;i<30;i++){const a=i/30*6.283,c=Math.cos(.12),n=Math.sin(.12),ex=Math.cos(a)*103,ey=Math.sin(a)*165,
  x=262+ex*c-ey*n,y=530+ex*n+ey*c,l=.16+.34*((i*7)%5)/5,w=a+1.57;
  g.beginPath();g.moveTo(x+Math.cos(w)*9,y+Math.sin(w)*9);g.lineTo(x+(262-x)*l,y+(530-y)*l);g.lineTo(x-Math.cos(w)*9,y-Math.sin(w)*9);g.fill()}
 // retakan dan lelehan gelap dari mata
 g.strokeStyle='#120c0c';for(let i=0;i<34;i++){let x=60+(i*97)%390,y=40+(i*53)%300;g.lineWidth=1+i%3;g.beginPath();g.moveTo(x,y);
  for(let j=0;j<5;j++){x+=Math.sin(i*3+j*5)*24;y+=18+Math.cos(i+j)*12;g.lineTo(x,y)}g.stroke()}
 for(const[x,y,l]of[[120,275,170],[180,285,90],[350,340,200],[375,330,120]]){g.lineWidth=9;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+14,y+l/2,x-4,y+l);g.stroke()}}
const ft=new THREE.CanvasTexture(fc);ft.colorSpace=THREE.SRGBColorSpace;
const glow=new THREE.MeshBasicMaterial({map:ft,transparent:true,alphaTest:.5,side:THREE.DoubleSide,fog:false});
const fg=new THREE.PlaneGeometry(52*4.65/322,80*4.65/322,12,16),fp=fg.attributes.position;
for(let i=0;i<fp.count;i++){const x=fp.getX(i);fp.setZ(i,-x*x*1.4)}
const fm=add(mon,fg,glow,at(211,69,4.65).x,at(211,69,4.65).y,-4.65);fm.rotation.z=-.14;fm.castShadow=false;

// serpihan melayang di sekeliling tubuh
for(let i=0;i<170;i++){const p=at(80+rnd()*270,10+rnd()*220,5+rnd()*2),o=add(mon,new THREE.TetrahedronGeometry(.02+rnd()*rnd()*.13),skin0,p.x,p.y,p.z);
 o.rotation.set(rnd()*6,rnd()*6,rnd()*6);o.scale.y=1+rnd()*2.5}
mon.traverse(o=>{if(o.isMesh&&o.material!==glow)o.material=skin0});
mon.scale.setScalar(3.8);mon.position.set(0,0,0);mon.updateMatrixWorld(true);
const box3=new THREE.Box3().setFromObject(mon),mid=box3.getCenter(new THREE.Vector3()),r=box3.getSize(new THREE.Vector3()).length()/2;
const J=(x,y,d)=>mon.localToWorld(at(x,y,d)),v3=()=>[V(0,0,0),V(0,0,0)];
const S0=[J(180,68,5.75),J(250,68,5.75)],E0=[J(108,110,5.8),J(284,76,5.1)],H0=[J(140,210,5.1),J(287,115,3.9)];
const s=mon.scale.x,L1=1.6*s,L2=2.1*s,ground=box3.min.y-r*.03;
const wajah=at(211,69,4.65).multiplyScalar(s);
const shaderJalan=U=>sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=`uniform float t,rad,sc;uniform vec3 off,mid,S[2],E[2],H[2],En[2],Hn[2];
 float seg(vec3 p,vec3 a,vec3 b){vec3 ab=b-a;return distance(p,a+ab*clamp(dot(p-a,ab)/dot(ab,ab),0.,1.));}
 // pindahkan titik dari ruas lama (a-b) ke ruas baru (c-d)
 vec3 bone(vec3 p,vec3 a,vec3 b,vec3 c,vec3 d){float la=length(b-a),lb=length(d-c);vec3 u=(b-a)/la,w=(d-c)/lb;
  float h=dot(p-a,u),k=dot(u,w);vec3 q=p-a-u*h,v=cross(u,w);
  q=q*k+cross(v,q)+v*dot(v,q)/max(1.+k,.02);
  float n=h<0.?h:(h<la?h*lb/la:lb+h-la);return c+w*n+q;}
 vec3 creep(vec3 wp){vec3 p=wp-off,res=p;float arm=0.;
  for(int i=0;i<2;i++){
   float along=clamp(dot(p-S[i],E[i]-S[i])/dot(E[i]-S[i],E[i]-S[i]),0.,1.);
   float a=(1.-smoothstep(.3*sc,.62*sc,seg(p,S[i],E[i])))*smoothstep(.02,.4,along);
   float b=max(1.-smoothstep(.3*sc,.62*sc,seg(p,E[i],H[i])),1.-smoothstep(.65*sc,.9*sc,distance(p,H[i])));
   float m=max(a,b);
   if(m>0.){vec3 n=(bone(p,S[i],E[i],S[i],En[i])*a+bone(p,E[i],H[i],En[i],Hn[i])*b)/(a+b);res=mix(res,n,m);arm=max(arm,m);}}
  vec3 q=(p-mid)/rad;float low=1.-smoothstep(-.8,.1,q.y),e=min(length(q.xy),1.2),free=1.-arm;
  res.z-=free*low*low*rad*.16;res.x+=free*low*sin(t*1.6+q.y*5.+q.x*3.)*rad*.04;
  res+=free*e*e*rad*.012*vec3(sin(t*1.7+p.y*1.1),sin(t*1.4+p.x*1.3),sin(t*1.9+p.x*.8+p.y*.7));
  return res+off;}
`+sh.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=modelViewMatrix*vec4(creep(transformed),1.);gl_Position=projectionMatrix*mvPosition;')};
// panggang semua mesh menjadi dua: badan hitam dan wajah
const kulit=[];let muka;
mon.traverse(o=>{if(!o.isMesh)return;const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld);
 if(o.material===glow)muka=q;else kulit.push(q)});
const badan=new THREE.BufferGeometry(),isi=new Float32Array(kulit.reduce((n,q)=>n+q.attributes.position.array.length,0));
let p0=0;for(const q of kulit){isi.set(q.attributes.position.array,p0);p0+=q.attributes.position.array.length}
badan.setAttribute('position',new THREE.BufferAttribute(isi,3));
skin0.fog=true;
// badan dan wajah (geometri) dipakai bersama; material dan pose dibuat per makhluk
function salin(fase=0){
const E1=v3(),H1=v3();
const U={t:{value:0},off:{value:V(0,0,0)},mid:{value:mid},rad:{value:r},S:{value:S0},E:{value:E0},H:{value:H0},En:{value:E1},Hn:{value:H1},sc:{value:s}};
const bahan=[skin0,glow].map(asal=>{const m=asal.clone();m.onBeforeCompile=shaderJalan(U);m.customProgramCacheKey=()=>'makhluk';return m});
const dalam=new THREE.Group();
for(const[q,m]of[[badan,bahan[0]],[muka,bahan[1]]]){q.computeBoundingSphere();q.boundingSphere.radius*=q.userData.longgar?1:1.5;q.userData.longgar=true; // longgar: kaki & lengan digerakkan shader
 const o=new THREE.Mesh(q,m);dalam.add(o)}
// telapak di y=0, tengah badan di titik asal, wajah menghadap +Z
const k=TINGGI/(box3.max.y-ground),pusat=new THREE.Group(),grup=new THREE.Group();
pusat.add(dalam);pusat.position.set(-mid.x,-ground,-mid.z);
const skala=new THREE.Group();skala.add(pusat);skala.scale.setScalar(k);grup.add(skala);
const PERIOD=1.82,STANCE=.64,A=Math.min(r*.24,5*STANCE*PERIOD/2/k); // langkah seirama dengan suara kaki (~0,91 dtk)
let walking=true,speed=0,cycle=fase,T=fase*5,tempo=1;
function pose(dt){T+=dt;speed+=((walking?1:0)-speed)*Math.min(1,dt*2.5);cycle+=dt*(walking?Math.max(speed,.15):speed)*tempo/PERIOD;
 const w=cycle*Math.PI*2,off=U.off.value;
 off.set(Math.sin(w)*r*.035,Math.sin(w*2+.6)*r*.022+Math.sin(T*1.1)*r*.006,Math.sin(w*2-.4)*r*.02);
 dalam.position.copy(off);U.t.value=T;
 for(let i=0;i<2;i++){const side=i?1:-1,p=(cycle+i*.5)%1,S=S0[i];let z,up=0;
  if(p<STANCE)z=A-2*A*p/STANCE;                       // telapak menapak, terdorong ke belakang
  else{const q=(p-STANCE)/(1-STANCE),m=-2*A/STANCE*(1-STANCE); // ayun ke depan, kecepatan menyambung mulus
   const q2=q*q,q3=q2*q;z=(2*q3-3*q2+1)*-A+(q3-2*q2+q)*m+(-2*q3+3*q2)*A+(q3-q2)*m;up=Math.pow(Math.sin(Math.PI*q),2)*r*.2}
  z*=speed;up*=speed; // saat diam, kedua kaki menapak sejajar
  // target dalam ruang diam: dikurangi gerak badan agar telapak tidak ikut bergeser
  const world=V(S.x+side*r*.2,ground+r*.05+up,mid.z+r*.12+z),tgt=world.clone().sub(off),u=tgt.clone().sub(S);
  const d=Math.min(u.length(),L1+L2-.05);u.normalize();H1[i].copy(S).addScaledVector(u,d);
  const a=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-a*a)),pole=V(side,.55,-.45);pole.addScaledVector(u,-pole.dot(u)).normalize();
  E1[i].copy(S).addScaledVector(u,a).addScaledVector(pole,h);}
}
const update=(dt,jalan,cepat=1)=>{walking=jalan;tempo=cepat;pose(dt)};
update(0,false);
return{grup,update}}
return{salin,tinggi:TINGGI,fc};
}
