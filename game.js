(()=>{
const $=id=>document.getElementById(id);
if(!window.THREE){$('msg').textContent='3D engine did not load. Connect to the internet and reload.';return}
const T=THREE,LW=2.4,R=Math.random;
const renderer=new T.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));
renderer.shadowMap.enabled=false;renderer.shadowMap.type=T.PCFShadowMap;
renderer.toneMapping=T.LinearToneMapping;renderer.toneMappingExposure=1.45;
renderer.outputEncoding=T.LinearEncoding;
document.body.prepend(renderer.domElement);
const scene=new T.Scene();
scene.fog=new T.Fog(0x8a5a72,30,115);
const cam=new T.PerspectiveCamera(65,1,.1,400);
function resize(){renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?74:60;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();

function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.encoding=T.LinearEncoding;return t}
// sky that changes with the scenery
const themes=[
 {name:'City',sky:['#2E6F73','#7FB3B8','#EADCC8'],fog:0x7FB3B8,ground:0x64748B,sun:.55,ring:0x050505},
 {name:'Forest',sky:['#3F778C','#8FA9B5','#CBDCED'],fog:0x8FA9B5,ground:0x38524C,sun:.55,ring:0x0b5d1e},
 {name:'Mountains',sky:['#5B3FB3','#CBB7F6','#F8F7FF'],fog:0xC9C2E3,ground:0xE2E8F0,sun:.55,ring:0x008c99},
 {name:'Village',sky:['#FB7185','#FDBA74','#FFF7F9'],fog:0xFDBA74,ground:0xA88462,sun:.55,ring:0x7a3410},
 {name:'Desert',sky:['#2E6F73','#7FB3B8','#FDE1E7'],fog:0xEADCC8,ground:0xD5C4AE,sun:.55,ring:0xb8860b},
 {name:'Candy',sky:['#F472B6','#FDE1E7','#FFF7F9'],fog:0xFDE1E7,ground:0xF9A8D4,sun:.55,ring:0xE11D48},
 {name:'Lava',sky:['#5A3B8C','#FB7185','#FDBA74'],fog:0xE08868,ground:0x8a5a4a,sun:.55,ring:0xff5a00},
 {name:'Space',sky:['#0E0B1D','#2D1B69','#8B6FD4'],fog:0x4a3a80,ground:0x64748B,sun:.55,ring:0x8B6FD4},
 {name:'Snowfall',sky:['#64748B','#94A3B8','#F8FAFC'],fog:0xE2E8F0,ground:0xF8FAFC,sun:.5,ring:0x7FB3B8},
 {name:'Temple',sky:['#3F778C','#FDBA74','#EADCC8'],fog:0xE8CFA8,ground:0xA88462,sun:.55,ring:0xC6601F},
 {name:'Haunted Village',sky:['#0E0B1D','#3A3A52','#5A3B8C'],fog:0x3A3A52,ground:0x323D42,sun:.3,ring:0x38524C},
 {name:'Haveli',sky:['#5B3FB3','#FB7185','#FDBA74'],fog:0xF0B090,ground:0xD5C4AE,sun:.55,ring:0xE11D48}];
let theme=0,mapD=0,stun=0,ride=0,night=false,portalDue=false,portalSet=false,portalAt=450,variant=0;
const VARS=[['Din',0xffffff,0,1],['Subah',0xffd9a0,.3,1],['Shaam',0xff7a45,.4,.85],['Raat',0x0a1038,.65,.65],['Dhundh',0xc8d0d8,.6,.95],['Sunehri',0xffc43a,.35,1],['Gulabi',0xff6fae,.35,1],['Neeli',0x2a6fff,.35,.9],['Toofani',0x39424e,.55,.75]]
const skyC=document.createElement('canvas');skyC.width=4;skyC.height=256;
const skyT=new T.CanvasTexture(skyC);skyT.encoding=T.LinearEncoding;scene.background=skyT;
const cur=themes[0].sky.map(c=>new T.Color(c));
function paintSky(){const g=skyC.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);cur.forEach((c,i)=>gr.addColorStop([0,.38,.5][i],'#'+c.getHexString()));g.fillStyle=gr;g.fillRect(0,0,4,256);skyT.needsUpdate=true}
paintSky();
const hemi=new T.HemisphereLight(0xf8fafc,0xA88462,.9);scene.add(hemi);
const sun=new T.DirectionalLight(0xffb27a,1.5);sun.position.set(-12,18,8);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-11,right:11,top:20,bottom:-20,far:60});sun.shadow.bias=-.001;scene.add(sun);

let pace=0,res=1.25;
const mat=(color,rough=.7,metal=0,extra={})=>new T.MeshLambertMaterial({color,...extra});
const glow=c=>new T.MeshBasicMaterial({color:c});
function mesh(geo,m,x=0,y=0,z=0,parent=scene){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
const box=(w,h,d,m,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);

// ground with gravel grain
const gravel=canvasTex(512,512,g=>{g.fillStyle='#8a857c';g.fillRect(0,0,512,512);for(let i=0;i<2600;i++){const x=R()*512,z=R()*512,r=3+R()*6,v=75+R()*95|0;g.fillStyle='#1A120E';g.beginPath();g.arc(x+2,z+2,r,0,7);g.fill();g.fillStyle=`rgb(${v+8},${v},${v-7})`;g.beginPath();g.arc(x,z,r,0,7);g.fill();g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x-r*.5,z-r*.5,r*.6,r*.4)}});
gravel.wrapS=gravel.wrapT=T.RepeatWrapping;gravel.repeat.set(1.6,53);gravel.anisotropy=renderer.capabilities.getMaxAnisotropy();
const grain=canvasTex(128,128,g=>{g.fillStyle='#e8e8e8';g.fillRect(0,0,128,128);for(let i=0;i<1400;i++){const v=170+R()*85|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(R()*128,R()*128,2+R()*4,2+R()*4)}});
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(16,53);grain.anisotropy=renderer.capabilities.getMaxAnisotropy();
const groundMat=mat(0xffffff,1,0,{map:grain});mesh(new T.PlaneGeometry(90,300),groundMat,0,-.04,-120).rotation.x=-Math.PI/2;
mesh(new T.PlaneGeometry(9,300),mat(0xffffff,.95,0,{map:gravel}),0,0,-120).rotation.x=-Math.PI/2;
// clouds
const puff=canvasTex(128,64,g=>{for(const [x,y,r] of [[40,38,24],[66,30,28],[92,40,20]]){const q=g.createRadialGradient(x,y,2,x,y,r);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,64)}});
for(let i=0;i<9;i++){const c=new T.Sprite(new T.SpriteMaterial({map:puff,fog:false,transparent:true,depthWrite:false}));c.position.set((i-4)*34+R()*20,32+R()*24,-190-R()*60);c.scale.set(36,18,1);scene.add(c)}

const steel=mat(0xCBDCED,.25,.9),wood=mat(0x3A2418,.8);
for(const l of [-1,0,1])for(const s of [-.65,.65])box(.09,.14,300,steel,l*LW+s,.14,-120);
const scroll=[];
const ties=new T.InstancedMesh(new T.BoxGeometry(7.4,.08,.35),wood,110),mx4=new T.Matrix4();
for(let i=0;i<110;i++)ties.setMatrixAt(i,mx4.makeTranslation(0,.05,10-i*1.4));
ties.receiveShadow=true;ties.frustumCulled=false;scene.add(ties);

// side scenery: one set per map
const facades=['#b5654a','#cdb89a','#7d8fa6'].map(base=>{const t=canvasTex(256,512,g=>{g.fillStyle=base;g.fillRect(0,0,256,512);
 for(let i=0;i<2500;i++){g.fillStyle=R()<.5?'rgba(0,0,0,.08)':'rgba(255,255,255,.07)';g.fillRect(R()*256,R()*512,6,3)}
 for(let y=20;y<420;y+=62){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,y+46,256,5);for(let x=16;x<240;x+=60){g.fillStyle='#eee6d8';g.fillRect(x-4,y-4,44,48);const q=g.createLinearGradient(x,y,x+36,y+40);q.addColorStop(0,R()<.3?'#ffd58a':'#a9d4ee');q.addColorStop(1,'#1d2f4a');g.fillStyle=q;g.fillRect(x,y,36,40);g.fillStyle='#eee6d8';g.fillRect(x+17,y,3,40);g.fillRect(x-7,y+42,50,5)}}
 g.fillStyle='#2a2420';g.fillRect(0,440,256,72);for(let x=8;x<250;x+=84){g.fillStyle=['#E11D48','#2E6F73','#C6601F'][x%3];g.fillRect(x,440,76,16);g.fillStyle='#9fc6d8';g.fillRect(x+6,462,64,50)}});return mat(0xffffff,.6,.1,{map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.25})});
const lamp=glow(0xffe0a8),pole=mat(0x0F172A,.4,.8),trunk=mat(0x6B4A2E,.9),leaf=mat(0x38524C,.8),sand=mat(0xA88462,.95),cactus=mat(0x2E6F73,.8),snow=mat(0xF8FAFC,.8),rock=mat(0x64748B,.95),wall=mat(0xEADCC8,.9),roof=mat(0xC6601F,.8),grass=mat(0x3F778C,.9);
const cyl=(a,b,h,m,x,y,z,p,n=10)=>mesh(new T.CylinderGeometry(a,b,h,n),m,x,y,z,p);
const scenery=[],ink2=mat(0x1a1d24),pine=mat(0x2E6F73),gilt=mat(0xE8B23A),dusk=mat(0x4a4458),dusk2=mat(0x241f30),eerie=glow(0xffc45a),brick=mat(0xb5553c),pave=mat(0xb9b2a6);
const sweet=[0xF472B6,0x7FB3B8,0xFDBA74].map(c=>mat(c,.35)),char1=mat(0x5a4a52,.95),magma=glow(0xff6a1a),neon=[glow(0x7FE7FF),glow(0xCBB7F6)];
for(let i=0;i<20;i++)for(const s of [-1,1]){
 const g=new T.Group(),sets=themes.map(()=>{const q=new T.Group();g.add(q);return q}),h=8+R()*18,w=5+R()*4,x=s*(7+R()*3);
 const [c,f,m,v,d,candy,lava,space,snowy,temple,haunt,haveli]=sets;
 for(const tz of [-2,2.5]){cyl(.15,.2,1.5,trunk,x,.75,tz,snowy);cyl(0,1.6,3,pine,x,2.6,tz,snowy,8);cyl(0,1,1.6,snow,x,3.9,tz,snowy,8)}box(3,2.4,3.4,wall,s*12,1.2,0,snowy);cyl(0,2.9,1.6,snow,s*12,3.2,0,snowy,4);
 const tx2=s*11;for(let k=0;k<4;k++)box(5-k,1.3,5-k,k%2?sand:rock,tx2,.65+k*1.3,0,temple);cyl(0,1.2,2.4,gilt,tx2,6.4,0,temple,8);for(const pz of [-3,3]){cyl(.35,.4,4,wall,s*6.8,2,pz,temple);box(1,.3,1,gilt,s*6.8,4.15,pz,temple)}
 box(3.4,3,3.6,dusk,s*10,1.5,0,haunt);cyl(0,3,2.4,dusk2,s*10.2,4.1,0,haunt,4).rotation.z=.12;for(const wz of [-.8,.8])box(.08,.7,.6,eerie,s*8.28,1.8,wz,haunt);cyl(.1,.28,4.5,dusk2,x,2.2,3,haunt,5);box(.1,.12,2,dusk2,x,3.6,3,haunt).rotation.x=.6;box(.2,.9,.7,rock,s*6,.45,-2.5,haunt);
 box(4,6,7.6,brick,s*11,3,0,haveli);box(4.4,.4,8,wall,s*11,6.2,0,haveli);for(const az of [-2.4,0,2.4]){box(.1,1.6,1.3,eerie,s*8.96,1.4,az,haveli);box(.7,.18,1.8,wall,s*8.8,3.4,az,haveli);box(.1,1.2,1,dusk,s*8.96,4.2,az,haveli);const dm=mesh(new T.SphereGeometry(.75,10,8,0,Math.PI*2,0,Math.PI/2),gilt,s*10,6.4,az,haveli);dm.scale.y=1.2}
 const cm=sweet[i%3];cyl(.15,.15,4,snow,x,2,0,candy);mesh(new T.SphereGeometry(1.3,14,10),cm,x,4.8,0,candy).scale.z=.4;mesh(new T.SphereGeometry(2+R(),12,8),sweet[(i+1)%3],s*(13+R()*6),.5,3,candy);cyl(0,1.4,2.6,sweet[(i+2)%3],s*8.5,1.3,-3,candy);
 const vh=6+R()*10,vx=s*(16+R()*8);cyl(1.4,vh*.8,vh,char1,vx,vh/2,0,lava,8);cyl(1.2,1.4,.5,magma,vx,vh,0,lava,8);mesh(new T.DodecahedronGeometry(1+R(),0),char1,x,.6,2,lava);box(1.2,.05,6,magma,s*6,.05,0,lava);
 mesh(new T.OctahedronGeometry(1+R()),neon[i%2],x,2+R()*5,0,space).scale.y=2;if(i%3===0){const py=10+R()*14,px2=s*(18+R()*10);mesh(new T.SphereGeometry(3+R()*2,16,12),neon[(i+1)%2],px2,py,0,space);mesh(new T.TorusGeometry(6,.25,8,32),snow,px2,py,0,space).rotation.x=1.2}box(.2,5,.2,snow,s*6,2.5,0,space);ball(.35,neon[0],s*6,5.2,0,space);
 const bx=s*(9+w/2);box(w,h,7,facades[i%3],bx,h/2,0,c);box(w*.7,3,5,facades[(i+1)%3],bx,h+1.5,0,c);box(w*.75,.25,5.4,wall,bx,h+3.1,0,c);
 for(let fy=4.4;fy<h-1.5;fy+=3){const bz=(fy*7+i)%2>1?-1.7:1.7;box(.9,.16,2.4,wall,s*8.6,fy,bz,c);box(.06,.06,2.4,pole,s*8.18,fy+.85,bz,c);for(let r=-1.1;r<=1.1;r+=.44)box(.05,.8,.05,pole,s*8.18,fy+.44,bz+r,c);box(.35,.45,.7,rock,s*8.85,fy+1.6,-bz,c)}
 for(const az of [-2,1.8]){const aw=box(1.2,.12,2.6,sweet[(i+(az>0?1:0))%3],s*8.5,2.9,az,c);aw.rotation.z=s*.35;box(.12,2.3,1.9,dusk2,s*8.98,1.15,az,c);box(.14,1.8,1.5,eerie,s*8.94,1.3,az,c)}
 box(3.2,.14,8,pave,s*7.3,.05,0,c);box(.25,.24,8,wall,s*5.7,.1,0,c);
 if(i%2===0){cyl(.08,.1,5,pole,s*5.4,2.5,0,c);box(1,.1,.15,pole,s*4.9,5,0,c);mesh(new T.SphereGeometry(.18),lamp,s*4.5,4.9,0,c)}
 for(const dx of [0,4+R()*4]){const tx=x+s*dx,th=3+R()*3,z=R()*4;cyl(.2,.35,th,trunk,tx,th/2,z,f);for(let k=0;k<3;k++)mesh(new T.IcosahedronGeometry(1.4+R(),1),leaf,tx+R()-.5,th+k*.8,z+R()-.5,f)}
 const mh=14+R()*16,mx=s*(24+R()*8);cyl(0,mh*.7,mh,rock,mx,mh/2,0,m,7);cyl(0,mh*.21,mh*.3,snow,mx,mh*.86,0,m,7);cyl(0,1.4,3.5,leaf,x,2.2,2,m,8);
 if(i%2===0){box(3.6,2.6,4,wall,s*10,1.3,0,v);cyl(0,3.4,2,roof,s*10,3.6,0,v,4).rotation.y=Math.PI/4;box(.1,1.4,.9,trunk,s*8.2,.7,0,v)}
 else{cyl(.2,.3,2.4,trunk,x,1.2,0,v);mesh(new T.IcosahedronGeometry(1.6,1),grass,x,3,0,v)}
 box(.12,.8,7,wall,s*5.8,.4,0,v);
 cyl(.3,.35,2+R()*2,cactus,x,1.5,0,d);cyl(.16,.16,1,cactus,x+.55,1.9,0,d);mesh(new T.IcosahedronGeometry(4+R()*4,1),sand,s*(18+R()*5),0,0,d).scale.y=.7+R()*.7;
 box(w+.4,.5,7.4,wall,bx,h+.2,0,c);cyl(.8,.8,1.4,trunk,bx,h+4,1,c);
 for(const q of [c,f,v]){for(let k=0;k<3;k++)mesh(new T.IcosahedronGeometry(.4+R()*.35,1),k%2?leaf:grass,s*(5.9+R()*.6),.3,-3+k*3+R(),q).scale.y=.75;box(.3,.9,7.8,rock,s*7,.45,0,q)}
 for(const q of [c,m,d,v]){if(i%3===0){cyl(.09,.13,7,pole,s*4.9,3.5,0,q);box(1.7,.08,.08,pole,s*4.1,6.7,0,q)}box(.03,.03,8.05,ink2,s*3.5,6.6,0,q)}
 for(let k=0;k<5;k++){mesh(new T.DodecahedronGeometry(.18+R()*.25,0),rock,s*(4.8+R()),.1,R()*8-4,m);mesh(new T.DodecahedronGeometry(.15+R()*.2,0),sand,s*(4.8+R()*1.6),.08,R()*8-4,d)}
 sets.forEach((q,k)=>{merge(q);q.visible=k===0;q.children.forEach(o=>o.castShadow=false)});
 g.position.z=-i*8+10;scene.add(g);const e={o:g,len:160,sets};scroll.push(e);scenery.push(e);
}

// people: rounded bodies with jointed limbs
const skin=mat(0xc98f6a,.65),hair=mat(0x17100d,.9),shoe=mat(0xf2f2f2,.4),dark=mat(0x14161c,.6),brass=mat(0xffc62e,.3,1);
function ball(r,m,x,y,z,p){return mesh(new T.SphereGeometry(r,20,14),m,x,y,z,p)}
function human(shirt,pants,shoes,police){
 const root=new T.Group(),body=new T.Group();root.add(body);scene.add(root);
 const V=(x,y)=>new T.Vector2(x,y);
 mesh(new T.LatheGeometry([V(0,0),V(.22,.02),V(.2,.22),V(.27,.48),V(.32,.64),V(.22,.76),V(0,.8)],24),shirt,0,.98,0,body).scale.z=.68;
 ball(.22,pants,0,1,0,body).scale.set(1,.7,.75);
 cyl(.08,.1,.18,skin,0,1.83,0,body);
 ball(.2,skin,0,2.04,0,body).scale.set(.92,1.12,.95);
 ball(.21,hair,0,2.09,.025,body).scale.set(.95,.95,1);
 for(const x of [-.185,.185])ball(.045,skin,x,2.02,0,body);
 ball(.04,skin,0,2.01,-.19,body);for(const x of [-.07,.07])ball(.022,dark,x,2.07,-.18,body);
 if(police){cyl(.23,.2,.13,shirt,0,2.27,0,body,24);box(.3,.03,.2,dark,0,2.22,-.22,body);ball(.04,brass,0,2.29,-.22,body);cyl(.23,.23,.09,dark,0,1.08,0,body,24).scale.z=.7;
  const t=canvasTex(256,64,g=>{g.fillStyle='#fff';g.font='bold 52px Arial';g.textAlign='center';g.fillText('POLICE',128,50)});
  mesh(new T.PlaneGeometry(.46,.12),new T.MeshBasicMaterial({map:t,transparent:true}),0,1.5,.235,body)}
 else{box(.38,.46,.2,dark,0,1.42,.27,body);box(.3,.18,.08,shirt,0,1.3,.39,body)}
 function limb(x,y,r,len,m1,m2,leg){const a=new T.Group();a.position.set(x,y,0);body.add(a);ball(r,m1,0,0,0,a);cyl(r,r*.78,len,m1,0,-len/2,0,a,14);
  const b=new T.Group();b.position.y=-len;a.add(b);ball(r*.78,m2,0,0,0,b);cyl(r*.78,r*.52,len,m2,0,-len/2,0,b,14);
  if(leg){ball(.12,shoes,0,-len,-.07,b).scale.set(.95,.7,1.7);box(.22,.04,.42,dark,0,-len-.08,-.07,b)}else ball(.075,skin,0,-len-.03,0,b).scale.y=1.3;return[a,b]}
 return{root,body,legs:[-.14,.14].map(x=>limb(x,.98,.13,.46,pants,pants,true)),arms:[-.36,.36].map(x=>limb(x,1.64,.095,.36,shirt,skin))}
}
const me=human(mat(0xe8502f,.8),mat(0x273a5e,.9),shoe);
const cop=human(mat(0x8a7a4a,.8),mat(0x2b2f3a,.85),dark,true);cop.root.scale.setScalar(1.15);cop.body.visible=false;
const lion=new T.Group(),paws=[],trunkL=new T.Group(),fur=mat(0xE0A23E),furL=mat(0xF6DBA6),maneM=mat(0x8a4314),maneD=mat(0x5c2a0c),ink=mat(0x1a0d06);cop.root.add(lion);
const lp=(r,m,x,y,z,q=trunkL,sx=1,sy=1,sz=1)=>{const o=mesh(new T.SphereGeometry(r,18,12),m,x,y,z,q);o.scale.set(sx,sy,sz);return o};
const tube=(r1,r2,h,m,x,y,z,q,rx=0)=>{const o=mesh(new T.CylinderGeometry(r1,r2,h,14),m,x,y,z,q);o.rotation.x=rx;return o};
// chest, waist, hips, belly and neck
lp(.45,fur,0,1,-.3,trunkL,1,1.08,1.05);tube(.38,.42,.8,fur,0,.98,.2,trunkL,Math.PI/2);lp(.43,fur,0,1,.6,trunkL,1,1,1.05);lp(.34,furL,0,.82,.12,trunkL,.8,.6,2);tube(.26,.34,.55,fur,0,1.25,-.6,trunkL,-.85);
// mane in layers, then the face
for(const [r,z,n,sz,m] of [[.43,-.62,14,.2,maneD],[.38,-.76,14,.18,maneM],[.31,-.89,12,.14,maneM]])for(let k=0;k<n;k++){const q=k/n*Math.PI*2,c=mesh(new T.ConeGeometry(sz,sz*2.6,7),m,Math.cos(q)*r,1.47+Math.sin(q)*r,z,trunkL);c.rotation.z=q-Math.PI/2;c.rotation.x=.35}
lp(.36,maneD,0,1.45,-.7);lp(.29,fur,0,1.5,-.96,trunkL,1,1,.92);lp(.15,furL,-.085,1.39,-1.2);lp(.15,furL,.085,1.39,-1.2);lp(.11,furL,0,1.27,-1.14);lp(.075,ink,0,1.47,-1.33,trunkL,1.3,.8,.8);tube(.012,.012,.12,ink,0,1.39,-1.345,trunkL);lp(.08,ink,0,1.25,-1.24,trunkL,1.4,.35,.6);
for(const x of [-.125,.125]){lp(.058,glow(0xffd21f),x,1.6,-1.2,trunkL,1.2,.85,.5);lp(.026,ink,x,1.6,-1.232);tube(.022,.022,.15,maneD,x,1.675,-1.2,trunkL,0).rotation.z=Math.PI/2+(x<0?-.25:.25)}
for(const x of [-.25,.25]){lp(.11,fur,x,1.79,-.9,trunkL,1,1.1,.55);lp(.065,ink,x,1.78,-.955,trunkL,1,1.1,.4)}
lion.add(merge(trunkL));
// jointed legs with big paws
for(const z of [-.4,.65])for(const x of [-.27,.27]){const g=new T.Group(),q=new T.Group();g.position.set(x,.95,z);lion.add(g);
 lp(.2,fur,0,-.06,0,q,.85,1.25,1.1);tube(.14,.095,.45,fur,0,-.3,0,q);lp(.1,fur,0,-.52,0,q);tube(.095,.085,.36,fur,0,-.68,-.02,q);lp(.14,fur,0,-.86,-.08,q,1,.65,1.35);for(const t of [-.07,0,.07])lp(.045,furL,t,-.89,-.25,q);g.add(merge(q));paws.push(g)}
const tail2=new T.Group();tail2.position.set(0,1.15,.98);lion.add(tail2);
[[0,0,0],[0,-.08,.25],[0,-.1,.5],[0,0,.72],[0,.18,.86],[0,.38,.92]].forEach((v,n,all)=>{if(!n)return;const u=all[n-1],dy=v[1]-u[1],dz=v[2]-u[2];tube(.045,.055,Math.hypot(dy,dz)+.05,fur,0,(u[1]+v[1])/2,(u[2]+v[2])/2,tail2,Math.atan2(dz,dy))});lp(.12,maneD,0,.5,.93,tail2,1,1.5,1);cop.body.scale.x=1.35;
cop.arms[0][0].children[1].material.color.set(0x7fa65a);cop.legs[0][0].children[1].material.color.set(0x6B4A2E);
cop.body.children.filter(o=>o.geometry&&(o.geometry.type==='PlaneGeometry'||o.position.y>2.15)).forEach(o=>o.visible=false);
const flame=new T.Group();me.body.add(flame);for(const x of [-.12,.12])mesh(new T.ConeGeometry(.09,.7,12),glow(0xffa020),x,.85,.38,flame).rotation.x=Math.PI;flame.visible=false;
function pose(h,phase,run,air,sl){
 h.legs.forEach(([a,b],n)=>{const w=phase+n*Math.PI;a.rotation.x=sl?1.3:air?(n?.9:-.35):(.22+Math.sin(w)*1.05)*run;b.rotation.x=sl?-1.6:air?-1.2:-(.25+Math.max(0,Math.cos(w))*1.75)*run});
 h.arms.forEach(([a,b],n)=>{const w=phase+n*Math.PI;a.rotation.x=sl?-.5:air?.5:(-Math.sin(w)*1.05-.1)*run;a.rotation.z=0;b.rotation.x=sl?1.6:1.65*run});
 h.body.rotation.y=sl?0:Math.sin(phase)*.025*run;
 const a=sl?-(1-Math.max(0,slide)/.7)*Math.PI*2:-.34*run,c=.62;
 h.body.scale.y=sl?.6:1;h.body.scale.z=sl?.85:1;h.body.rotation.x=a;
 h.body.position.set(0,sl?c-c*Math.cos(a):Math.abs(Math.cos(phase))*.11*run,sl?-c*Math.sin(a):0);
}
let hist=[],copZ=2.7,onGround=true,camY=0,mag=0,star=0,fly=0,ghost=0,rows=0,jbuf=0,coy=0,avg=.016,low=false,bt=0,tick=0,boots=0,jet=0,dj=false;

// obstacles
const glass=mat(0x0d1a2a,.08,.9),red=mat(0xE11D48,.5,.3),white=mat(0xFFF7F9,.5),yellow=mat(0xC6601F,.5,.4),wheel=mat(0x15161a,.5,.8);
const paints=[0xEADCC8,0x2E6F73,0xC6601F].map(c=>mat(c,.3,.7));
// join all parts that share a material into one mesh: far fewer draw calls
function merge(root){root.updateMatrixWorld(true);const by=new Map();
 root.traverse(o=>{if(o.isMesh){if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(o)}});
 const out=[];
 by.forEach((list,m)=>{const data={position:[],normal:[],uv:[]};
  for(const o of list){const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrixWorld);for(const k in data){const v=q.attributes[k].array;for(let n=0;n<v.length;n++)data[k].push(v[n])}q.dispose()}
  const g=new T.BufferGeometry();for(const k in data)g.setAttribute(k,new T.Float32BufferAttribute(data[k],k==='uv'?2:3));
  const x=new T.Mesh(g,m);x.castShadow=list[0].castShadow;x.receiveShadow=true;out.push(x)});
 root.clear();out.forEach(x=>root.add(x));return root}
// what you climb on each map. Every top is flat at about 3.4
function buildSkin(n){const g=new T.Group();
 if(n===0){const c=paints[R()*3|0];for(const z of [-2.3,2.3]){box(2.05,1.3,4.3,c,0,1.2,z,g);box(1.9,1,2.8,glass,0,2.35,z-.2,g);box(2,.55,3,c,0,3.12,z-.2,g);
   for(const x of [-.95,.95])for(const dz of [-1.4,1.4])cyl(.5,.5,.3,wheel,x,.5,z+dz,g,16).rotation.z=Math.PI/2;
   for(const x of [-.6,.6]){box(.4,.22,.08,lamp,x,1.4,z+2.17,g);box(.4,.22,.08,red,x,1.4,z-2.17,g)}}}
 else if(n===1){for(const z of [-3.2,0,3.2]){cyl(.45,.65,2.7,trunk,0,1.35,z,g);for(const x of [-.55,.55])mesh(new T.IcosahedronGeometry(.8,1),leaf,x,2.5,z+R()-.5,g)}
   box(2.05,.75,9,leaf,0,3,0,g);for(let z=-4;z<=4;z+=1.3)for(const x of [-.75,.75])mesh(new T.IcosahedronGeometry(.5+R()*.15,0),grass,x,2.9,z,g)}
 else if(n===2){box(1.9,3,9,rock,0,1.5,0,g);box(2.06,.4,9,snow,0,3.22,0,g);for(let z=-4;z<=4;z+=1.6)for(const x of [-.75,.75]){const r=mesh(new T.DodecahedronGeometry(.6+R()*.3,0),rock,x,.7+R()*1.5,z,g);r.rotation.set(R()*3,R()*3,0)}}
 else if(n===3){box(2,2.9,9,wall,0,1.45,0,g);box(2.15,.5,9,roof,0,3.18,0,g);for(const x of [-1.02,1.02])for(let z=-3;z<=3;z+=3){box(.06,.8,1,glass,x,1.9,z,g);box(.08,.12,1.2,trunk,x,1.45,z,g)}box(.9,1.7,.08,trunk,0,.85,4.52,g);box(.7,.6,.08,glass,0,2.3,4.52,g)}
 else if(n===8){box(2,3,9,mat(0x64748B),0,1.5,0,g);box(2.1,.4,9,snow,0,3.22,0,g);for(const z of [-3,0,3])box(2.06,.7,1.4,glass,0,2,z,g)}
 else if(n===9){for(let z=-3;z<4;z+=3){box(2,3,2.9,sand,0,1.5,z,g);box(2.15,.4,3,gilt,0,3.2,z,g)}}
 else if(n===10){box(2,3,9,dusk,0,1.5,0,g);box(2.15,.4,9,dusk2,0,3.2,0,g);for(let z=-3;z<4;z+=2)box(2.06,.7,.7,eerie,0,1.8,z,g)}
 else if(n===11){box(2,3,9,brick,0,1.5,0,g);box(2.15,.4,9,wall,0,3.2,0,g);for(let z=-3;z<4;z+=3)box(2.06,1.6,1.2,dusk2,0,1.3,z,g)}
 else if(n===5){for(let z=-3.6;z<4;z+=1.8)box(2.05,3.35,1.75,sweet[Math.abs(z*10|0)%3],0,1.72,z,g)}
 else if(n===6){box(1.9,3.3,9,char1,0,1.65,0,g);for(let z=-3.5;z<4;z+=2.3)box(1.96,.14,1.2,magma,0,.7+R()*2,z,g)}
 else if(n===7){box(2,3.2,9,mat(0xCBDCED,.3,.6),0,1.75,0,g);for(const y of [1,2.6])box(2.06,.16,9.02,neon[0],0,y,0,g)}
 else{const q=new T.Shape();[[-1.5,0],[1.5,0],[1.02,3.4],[-1.02,3.4]].forEach((v,i)=>q[i?'lineTo':'moveTo'](v[0],v[1]));
   mesh(new T.ExtrudeGeometry(q,{depth:9,bevelEnabled:false}),sand,0,0,-4.5,g);for(let z=-4;z<=4;z+=2)for(const x of [-1.2,1.2])mesh(new T.IcosahedronGeometry(.45+R()*.3,0),sand,x,.3,z+R(),g)}
 return g}
const pool={};
const livery=['#C6601F','#2E6F73','#5A3B8C'].map(base=>mat(0xffffff,.45,.2,{map:canvasTex(512,144,q=>{q.fillStyle=base;q.fillRect(0,0,512,144);q.fillStyle='#ffffff';q.fillRect(0,96,512,10);q.fillStyle='#14213d';q.fillRect(0,118,512,26);
 for(let x=14;x<500;x+=84){q.fillStyle='#dfe8f2';q.fillRect(x,18,62,60);const gr=q.createLinearGradient(x,20,x+56,74);gr.addColorStop(0,'#8fe3ff');gr.addColorStop(1,'#16335c');q.fillStyle=gr;q.fillRect(x+5,23,52,50)}})}));
function makeObstacle(type,real){const skin=type==='train'&&!real?theme:-1,key=type+skin,a=pool[key]||(pool[key]=Array.from({length:type==='train'?3:1},()=>merge(skin<0?buildObstacle(type):buildSkin(skin))));return a[R()*a.length|0].clone()}
function buildObstacle(type){const g=new T.Group();
 if(type==='mid'){for(const x of [-1,1])box(.14,1.5,.14,pole,x,.75,0,g);box(2.1,.4,.22,mat(0x5B3FB3,.5),0,1.15,0,g);for(const x of [-.6,0,.6])box(.22,.42,.24,white,x,1.15,0,g).rotation.z=.6;return g}
 if(type==='pole'){cyl(.2,.26,4.6,pole,0,2.3,0,g);for(let y=.4;y<2.4;y+=.6)cyl(.27,.27,.3,(y*10|0)%12<6?yellow:red,0,y,0,g);box(1.5,.7,.25,dark,0,4.6,0,g);for(const x of [-.45,.45])ball(.2,glow(0xff2211),x,4.6,.15,g);return g}
 if(type==='train'){const p=paints[R()*3|0];box(2.05,2.6,9,p,0,1.85,0,g);
  const roof=mesh(new T.CylinderGeometry(1,1,9,24),p,0,3.1,0,g);roof.rotation.x=Math.PI/2;roof.scale.set(1.02,1,.35);
  box(1.7,.95,.06,glass,0,2.5,4.52,g);box(2.07,.18,9.02,yellow,0,1.45,0,g);
  for(const q of [-1,1])mesh(new T.PlaneGeometry(9,2.5),livery[R()*3|0],q*1.046,1.85,0,g).rotation.y=q*Math.PI/2;
  for(const x of [-.65,.65]){ball(.13,lamp,x,1,4.5,g);for(const z of [-3.2,3.2]){const w=cyl(.38,.38,.2,wheel,x,.55,z,g);w.rotation.z=Math.PI/2}}}
 else if(type==='barrier'){for(const x of [-.85,.85])box(.14,1.1,.3,pole,x,.55,0,g);box(2,.45,.15,red,0,.85,0,g);for(let x=-.7;x<=.7;x+=.47)box(.2,.45,.17,white,x,.85,0,g).rotation.z=-.4}
 else{for(const x of [-1.05,1.05])box(.14,2.5,.14,pole,x,1.25,0,g);box(2.25,.7,.2,yellow,0,1.95,0,g);for(const x of [-.6,0,.6])box(.25,.72,.22,dark,x,1.95,0,g).rotation.z=.5;ball(.12,glow(0xff3322),0,2.45,0,g)}
 return g}
const coinGeo=new T.CylinderGeometry(.4,.4,.1,24).rotateX(Math.PI/2),gold=mat(0xffc62e,.2,1,{emissive:0x6a4300});

let items=[],mode='menu',score=0,coins=0,speed=16,gap=0,px=0,lane=0,y=0,vy=0,slide=0,t=0,actx;
function beep(f,d=.07){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;g.gain.setValueAtTime(.06,actx.currentTime);g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+d);o.connect(g);g.connect(actx.destination);o.start();o.stop(actx.currentTime+d)}catch(e){}}
function add(o,type,l,z,h){o.position.set(l*LW,h,z);scene.add(o);items.push({o,type,l})}
let rampT;
function addRamp(){const g=items[items.length-1];g.ramp=true;if(!rampT){rampT=new T.Group();box(2,.16,6.05,yellow,0,1.68,7,rampT).rotation.x=.6;for(let z=5;z<9.4;z+=.8)box(1.9,.06,.12,dark,0,3.4*(9.5-z)/5+.12,z,rampT)}g.o.add(rampT.clone())}
const powers={},types=['magnet','gift','boots','lion','star','board','jet','key','magnet','boots','rocket','gift'];
let halo2;
function buildPower(type){const g=new T.Group(),paint=(c,s=70)=>new T.MeshPhongMaterial({color:c,shininess:s,specular:0x999999,emissive:c,emissiveIntensity:.18});
 const gm=paint(0xffc62e,110),silver=paint(0xd9e0ea,130),black=paint(0x16181d,30),glass=paint(0x7fd8ff,150);
 const V=(x,y)=>new T.Vector2(x,y),lathe=(pts,m,p=g)=>mesh(new T.LatheGeometry(pts.map(v=>V(v[0],v[1])),24),m,0,0,0,p);
 const ex=(pts,d,m,p=g)=>{const q=new T.Shape();pts.forEach((v,n)=>q[n?'lineTo':'moveTo'](v[0],v[1]));return mesh(new T.ExtrudeGeometry(q,{depth:d,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:3}),m,0,0,-d/2,p)};
 if(type==='rocket'){const body=paint(0x146b32);lathe([[0,-.62],[.2,-.6],[.27,-.25],[.27,.25],[.2,.55]],body);lathe([[.2,.55],[.11,.75],[0,.86]],silver);
  for(const y of [-.38,.32])mesh(new T.TorusGeometry(.265,.035,8,28),silver,0,y,0,g).rotation.x=Math.PI/2;
  mesh(new T.TorusGeometry(.11,.03,8,20),gm,0,.08,.27,g);ball(.1,glass,0,.08,.23,g);
  for(let k=0;k<4;k++){const f=new T.Group();f.rotation.y=k*Math.PI/2;g.add(f);ex([[.22,-.15],[.6,-.62],[.6,-.82],[.2,-.55]],.06,body,f)}
  cyl(.15,.2,.14,black,0,-.69,0,g);cyl(.17,0,.5,glow(0xff8a1e),0,-1,0,g);cyl(.09,0,.32,glow(0xfff2a0),0,-.92,0,g);g.rotation.z=-.4;g.scale.setScalar(1.15)}
 else if(type==='magnet'){const red=paint(0xb0101f,90),s=new T.Shape();s.absarc(0,0,.55,0,Math.PI,false);s.lineTo(-.55,-.4);s.lineTo(-.24,-.4);s.lineTo(-.24,0);s.absarc(0,0,.24,Math.PI,0,true);s.lineTo(.24,-.4);s.lineTo(.55,-.4);s.lineTo(.55,0);
  mesh(new T.ExtrudeGeometry(s,{depth:.22,bevelEnabled:true,bevelSize:.04,bevelThickness:.05,bevelSegments:4,curveSegments:24}),red,0,.05,-.11,g);for(const x of [-.395,.395])box(.37,.26,.31,silver,x,-.5,0,g);g.scale.setScalar(1.15)}
 else if(type==='boots'){const leather=paint(0x5a2d12,35);for(const x of [-.34,.34]){const b=new T.Group();b.position.x=x;g.add(b);cyl(.18,.15,.56,leather,0,.22,.06,b);ball(.2,leather,0,-.12,.04,b);box(.34,.2,.36,leather,0,-.14,-.12,b);ball(.17,leather,0,-.14,-.32,b).scale.y=.65;box(.38,.09,.76,black,0,-.28,-.1,b);box(.38,.08,.2,black,0,-.36,.15,b);
   mesh(new T.TorusGeometry(.18,.04,8,20),gm,0,.5,.06,b).rotation.x=Math.PI/2;for(let k=0;k<4;k++)box(.2,.025,.03,gm,0,.04+k*.1,-.1,b)}g.scale.setScalar(1.15)}
 else if(type==='jet'){const blue=paint(0x14278f);for(const x of [-.27,.27]){cyl(.22,.22,.74,blue,x,0,0,g);ball(.22,blue,x,.37,0,g);mesh(new T.TorusGeometry(.225,.03,8,24),silver,x,.12,0,g).rotation.x=Math.PI/2;cyl(.1,.18,.22,silver,x,-.48,0,g);cyl(.13,0,.42,glow(0xff8a1e),x,-.78,0,g)}box(.34,.52,.14,black,0,0,0,g);for(const x of [-.1,.1])box(.07,.7,.05,gm,x,0,.12,g)}
 else if(type==='board'){const d=paint(0x6b23a0),o=new T.Group();g.add(o);box(1,.11,.44,d,0,0,0,o);for(const x of [-.5,.5])cyl(.22,.22,.11,d,x,0,0,o);box(.9,.02,.1,gm,0,.07,0,o);for(const x of [-.4,.4]){box(.12,.1,.34,silver,x,-.1,0,o);for(const z of [-.2,.2])cyl(.09,.09,.08,black,x,-.17,z,o).rotation.x=Math.PI/2}o.rotation.set(.5,0,.3)}
 else if(type==='star'){const pts=[];for(let n=0;n<10;n++){const a=n*Math.PI/5+Math.PI/2,r=n%2?.36:.82;pts.push([Math.cos(a)*r,Math.sin(a)*r])}ex(pts,.24,paint(0xffc400,120))}
 else if(type==='lion'){ball(.34,gm,0,-.12,0,g).scale.set(1.15,1,.5);for(const [x,y] of [[-.42,.2],[-.16,.42],[.16,.42],[.42,.2]])ball(.15,gm,x,y,0,g).scale.z=.5;g.scale.setScalar(1.2)}
 else if(type==='gift'){const p=paint(0x6a1b9a);box(.76,.6,.76,p,0,-.05,0,g);box(.86,.18,.86,p,0,.32,0,g);box(.88,.8,.15,gm,0,.04,0,g);box(.15,.8,.88,gm,0,.04,0,g);for(const x of [-.17,.17]){const r=mesh(new T.TorusGeometry(.16,.055,10,20),gm,x,.52,0,g);r.rotation.y=x*2}}
 else{mesh(new T.TorusGeometry(.24,.085,12,24),gm,0,.35,0,g);cyl(.065,.065,.7,gm,0,-.2,0,g);for(const y of [-.35,-.5])box(.24,.08,.08,gm,.14,y,0,g)}
 halo2=halo2||canvasTex(128,128,q=>{const r=q.createRadialGradient(64,64,8,64,64,62);r.addColorStop(0,'rgba(255,255,220,.75)');r.addColorStop(1,'rgba(255,220,120,0)');q.fillStyle=r;q.fillRect(0,0,128,128)});
 const sp=new T.Sprite(new T.SpriteMaterial({map:halo2,transparent:true,depthWrite:false}));sp.scale.set(2.6,2.6,1);g.add(sp);return g}
function addPower(l){const type=types[(rows/3|0)%types.length];add((powers[type]||(powers[type]=buildPower(type))).clone(),type,l,-88,1.3)}
const level=()=>1+(score/8000|0);
function coin(l,z,h){add(new T.Mesh(coinGeo,gold),'coin',l,z,h)}
function spawnRow(){const lv=level(),[a1,b1,c1]=[-1,0,1].sort(()=>R()-.5);
 if(++rows%3===2)addPower(a1);
 const put=(type,l,z=-100,real)=>add(makeObstacle(type,real),type,l,z,0),low=()=>['barrier','overhead','mid'][R()*3|0],line=(l,y)=>{for(let k=0;k<5;k++)coin(l,-93-k*1.8,y)},r=R();
 if(r<.12){put('train',b1);if(R()<.5)addRamp();put('train',c1);line(a1,1.1)}
 else if(r<.2){put('train',b1,-160,true);const it=items[items.length-1];it.k=1.6;for(const x of [-.65,.65])ball(.24,lamp,x,1,4.55,it.o);put(R()<.5?'pole':low(),c1);beep(220,.3)}
 else if(r<.3){put('pole',b1);put(low(),c1);put(low(),a1)}
 else{const n=5+(R()*3|0);for(let k=0;k<n;k++){const z=-100-k*9.4;put('train',b1,z);if(k===0)addRamp();else put('train',c1,z);for(let q=0;q<3;q++)coin(b1,z+3-q*3,4.5)}put('pole',c1);line(a1,1.1);gap+=(n-1)*9.4}}
// stations and special stretches
let seg='normal',segN=5,lastSpecial='',station;
function buildStation(){const g=new T.Group(),stone=mat(0x9a9ea8,.85),edge=mat(0xd9a400,.6),steelR=mat(0x2b3a55,.4,.7),canopy=mat(0x8a1f24,.55,.3);
 for(const x of [-1,1]){box(2.6,.8,40,stone,x*5.3,.4,0,g);box(.2,.04,40,edge,x*4.05,.83,0,g);
  for(let z=-18;z<=18;z+=9){box(.22,3.6,.22,steelR,x*6,2.6,z,g);box(1.4,.12,.5,edge,x*5.4,1.35,z+4,g);box(.1,.5,.5,steelR,x*5.4,1.05,z+4,g)}
  box(3.2,.22,40,canopy,x*5.4,4.45,0,g);for(let z=-16;z<=16;z+=8)box(.3,.08,1.6,lamp,x*4.6,4.3,z,g)}
 box(12.6,.5,2.4,steelR,0,6.6,0,g);for(const x of [-6,6])box(.4,6.6,.4,steelR,x,3.3,0,g);
 const t=canvasTex(512,96,q=>{q.fillStyle='#0b2a66';q.fillRect(0,0,512,96);q.fillStyle='#fff';q.font='bold 60px Arial';q.textAlign='center';q.fillText('CENTRAL STATION',256,70)});
 mesh(new T.PlaneGeometry(6,1.1),new T.MeshBasicMaterial({map:t}),0,6.6,1.23,g);return merge(g)}
function spawn(){
 if(portalDue){portalDue=false;const l=(R()*3|0)-1;addPortal(l);for(let k=0;k<6;k++)coin(l,-93-k*2,1.1);gap+=12;return}
 if(--segN<0){if(seg==='normal'){const c=['trains','trains','trains','trains','trains','trains','slalom','station'].filter(x=>x!==lastSpecial);seg=lastSpecial=c[R()*c.length|0];segN={slalom:0,coins:0,open:1,trains:2,station:0}[seg]}else{seg='normal';segN=0}}
 if(seg==='normal')return spawnRow();
 const l=(R()*3|0)-1;
 if(seg==='slalom'){let side=R()<.5?-1:1;for(let k=0;k<4;k++){add(makeObstacle('pole'),'pole',0,-100-k*30,0);if(k<3){const z=-(115+k*30)*1.6;add(makeObstacle('train',true),'train',side,z,0);const it=items[items.length-1];it.k=1.6;for(const x of [-.65,.65])ball(.24,lamp,x,1,4.55,it.o);for(let c=0;c<4;c++)coin(-side,-110-k*30-c*2.5,1.1);side=-side}}gap+=92}
 else if(seg==='coins'){for(const c of [-1,0,1])for(let k=0;k<9;k++)coin(c,-96-k*2.2,1.1);rows+=3;addPower(l);gap+=22}
 else if(seg==='open'){for(let k=0;k<14;k++)coin(Math.round(Math.sin(k/2.5)),-92-k*2.4,1.1);gap+=30}
 else if(seg==='station'){add((station||(station=buildStation())).clone(),'deco',0,-118,0);const side=R()<.5?-1:1;add(makeObstacle('train'),'train',side,-118,0);for(let k=0;k<10;k++)coin(0,-104-k*2.6,1.1);gap+=38}
 else{const n=12+(R()*5|0),side=l===0?(R()<.5?-1:1):0;
  for(let k=0;k<n;k++){const z=-100-k*9.4;add(makeObstacle('train'),'train',l,z,0);if(k===0)addRamp();else add(makeObstacle('train'),'train',side,z,0);if(k>1&&k%3===2&&R()<.85)add(makeObstacle('barrier'),'barrier',R()<.6?l:side,z,3.4);for(let c=0;c<3;c++)coin(k%4<2?l:k?side:l,z+3-c*3,4.5)}
  gap+=(n-1)*9.4;rows+=3;addPower(l);const pw=items[items.length-1].o.position;pw.y=4.5;pw.z=-118}}
function start(){items.forEach(i=>scene.remove(i.o));items=[];score=coins=lane=px=y=vy=slide=0;speed=28;gap=0;rec=Math.max(S.best||0,oldBest);told=false;onGround=true;camY=0;mag=star=fly=ghost=rows=jbuf=coy=boots=jet=stun=ride=0;cop.root.position.z=3.6;cop.root.visible=true;hist=[];copZ=2.7;t=0;bag=[];seg='normal';segN=0;setTheme(0);mode='run';bt=0;$('cont').hidden=true;$('menu').style.display='none';beep(500);music()}
function end(){mode='over';beep(90,.4);let best=0;try{best=+localStorage.getItem('nrr-best')||0;localStorage.setItem('nrr-best',Math.max(best,score|0))}catch(e){}
 $('title').textContent=cop.root.visible?'Sher ne pakar liya':'Run over';$('msg').textContent=`Score ${score|0}, coins ${coins}, best ${Math.max(best,score|0)}`;$('play').textContent='Run again';save();refresh();setTimeout(()=>$('menu').style.display='flex',1100)}
function setTheme(n,vn){theme=n;variant=vn??(R()*VARS.length|0);const V=VARS[variant];mapD=0;portalDue=portalSet=false;portalAt=350+R()*450;const th=themes[n];const dim=c=>(c.lerp(new T.Color(V[1]),V[2]),night)?c.multiplyScalar(.2):c.lerp(new T.Color(0xffffff),.08);cur.forEach((c,i)=>dim(c.set(th.sky[i])));paintSky();dim(scene.fog.color.set(th.fog));hemi.intensity=(night?.42:.95)*V[3];facades.forEach(m=>m.emissiveIntensity=night?1:.25);groundMat.color.set(th.ground).lerp(new T.Color(V[1]),V[2]*.5);sun.intensity=night?.12:th.sun;scenery.forEach(e=>e.sets.forEach((q,k)=>q.visible=k===n));
 items.forEach(i=>{if(i.type==='train'&&!i.k){i.o.clear();makeObstacle('train').children.slice().forEach(c=>i.o.add(c));if(i.ramp)i.o.add(rampT.clone())}})}
const views=[];
const dk=c=>new T.Color(c);
let bag=[];
function nextMap(){bag=bag.filter(n=>n!==theme);if(!bag.length)bag=themes.map((_,n)=>n).filter(n=>n!==theme);return bag.splice(R()*bag.length|0,1)[0]}
function addPortal(l){const n=nextMap(),dv=R()*VARS.length|0,g=new T.Group(),c=dk(themes[n].ring);
 mesh(new T.TorusGeometry(1.75,.3,14,48),new T.MeshBasicMaterial({color:c,toneMapped:false}),0,0,0,g);
 const spin=new T.Group();g.add(spin);for(let k=0;k<12;k++){const a=k*Math.PI/6;mesh(new T.OctahedronGeometry(k%2?.14:.24),glow(k%2?0xFDBA74:0xFFF7F9),Math.cos(a)*2.2,Math.sin(a)*2.2,0,spin)}
 mesh(new T.TorusGeometry(2.2,.05,8,64),glow(0xFDE1E7),0,0,0,g);mesh(new T.TorusGeometry(1.62,.07,8,64),glow(0xFFF7F9),0,0,.05,g);
 const sign=canvasTex(512,128,q=>{q.fillStyle='#0E0B1D';q.fillRect(0,0,512,128);q.strokeStyle='#FDBA74';q.lineWidth=10;q.strokeRect(5,5,502,118);q.fillStyle='#FFF7F9';q.font='900 44px Arial';q.textAlign='center';q.fillText((VARS[dv][0]+' '+themes[n].name).toUpperCase(),256,90)});
 mesh(new T.PlaneGeometry(3.4,.85),new T.MeshBasicMaterial({map:sign,toneMapped:false}),0,2.95,0,g);
 mesh(new T.CircleGeometry(1.65,48),new T.MeshBasicMaterial({map:views[n].texture,toneMapped:false}),0,0,0,g);
 add(g,'portal',l,-88,1.9);items[items.length-1].dest=n;items[items.length-1].dv=dv;items[items.length-1].spin=spin}
function act(a){if(mode!=='run')return;if(a==='l'&&lane>-1)lane--;if(a==='r'&&lane<1)lane++;if(a==='u')jbuf=.2;if(a==='d'){slide=.7;if(!onGround)vy=-14;beep(240)}}
function pause(){if(mode==='run'){mode='pause';$('pause').textContent='▶'}else if(mode==='pause'){mode='run';$('pause').textContent='Ⅱ'}}
$('play').onclick=start;$('pause').onclick=pause;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='run')pause()});
addEventListener('keydown',e=>{const a={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'u',w:'u',' ':'u',ArrowDown:'d',s:'d'}[e.key];if(a)act(a);if(e.key==='p'||e.key==='Escape')pause()});
let sx=null,sy;const el=renderer.domElement;
el.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});
el.addEventListener('pointermove',e=>{if(sx===null)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;act(Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy<0?'u':'d'));sx=null});

el.addEventListener('pointerup',()=>{if(sx!==null){act('u');sx=null}});
// saved progress, characters, board, keys and gifts
const chars=[{n:'Hussain',price:0,c:[0x7d5a5e,0x6b4c50,0xd9a98a,0x2a1812],a:'mop,mo',s:1.04,w:.92},{n:'Fatima',price:0,c:[0x8a1830,0xc4c6ca,0xdba586,0x24140e],a:'pig',s:0.84},{n:'Usman',price:0,c:[0x5e1a42,0x5e1a42,0xcf9b7c,0x1c1210],a:'topi,kurta',s:0.9},{n:'Chhoti Gudiya',price:0,c:[0x14586a,0x14586a,0xdba586,0x20120c],a:'mop',s:0.8},{n:'Ali',price:0,c:[0xe8502f,0x273a5e,0xc98f6a,0x17100d],a:''},{n:'Sara',price:200,c:[0xff3d9a,0x3b2b75,0xe0a882,0x3a1f12],a:'tail'},{n:'Zara',price:250,c:[0x8b3dff,0xffffff,0xd9a07a,0x241208],a:'tail'},{n:'Bilal',price:300,c:[0x12b85a,0x1c2230,0xb9805c,0x101010],a:'cap'},{n:'Hamza',price:350,c:[0x1f7bff,0x30343f,0xc98f6a,0x17100d],a:'cap'},{n:'Ninja',price:500,c:[0x101218,0x181a22,0xb9805c,0x101010],a:'mask'},{n:'Hero',price:600,c:[0xe01b2b,0x1638a8,0xe0a882,0x101010],a:'cape'},{n:'Raja',price:800,c:[0xffb800,0x7a1020,0xc98f6a,0x17100d],a:'crown'},{n:'Rani',price:800,c:[0x00c2b8,0x6a1b8a,0xe0a882,0x2a140a],a:'crown,tail'},{n:'Zaid',price:400,c:[0xd97b00,0x233a52,0xc98f6a,0x3a2412],a:'cap'},{n:'Cowboy',price:700,c:[0x8a5a2b,0x2f4a78,0xd9a07a,0x3a2010],a:'topi'},{n:'Astronaut',price:1500,c:[0xe8ecf2,0xc8ced8,0xd9a98a,0x222222],a:''},{n:'Robo',price:1000,c:[0x9fb4c8,0x55687c,0xc8d4e0,0x20e0ff],a:'bot',w:1.25},{n:'Alien',price:1200,c:[0x20242c,0x3a3f4a,0x6fe04a,0x0d5a1a],a:'horns'},{n:'Gold',price:2000,c:[0xffd23a,0xc99a10,0xf0c060,0x8a6a00],a:'crown,cape'}];
const boards=[{n:'Classic',price:0,c:0x5b1a8b},{n:'Fire',price:150,c:0xff4a1f},{n:'Lime',price:200,c:0x6aff2a},{n:'Candy',price:300,c:0xff4fd8},{n:'Royal',price:400,c:0x7a3dff},{n:'Ice',price:500,c:0xd8f6ff},{n:'Night',price:700,c:0x1b2040},{n:'Gold',price:1500,c:0xffc400}];
let S={bank:0,keys:1,boards:2,own:[0],sel:0,decks:[0],deck:0};
try{Object.assign(S,JSON.parse(localStorage.getItem('nrr-save'))||{})}catch(e){}
if(S.v!==2){S.v=2;S.sel=0;S.own=[0]}chars.forEach((c,n)=>{if(!c.price&&!S.own.includes(n))S.own.push(n)});
function save(){try{localStorage.setItem('nrr-save',JSON.stringify(S))}catch(e){}}
const my=[me.legs[0][0].children[1].material.clone(),null,skin.clone(),hair.clone()];
const shirtM=me.arms[0][0].children[1].material,pantsM=me.legs[0][0].children[1].material;
my[0]=shirtM;my[1]=pantsM;
me.body.traverse(o=>{if(o.material===skin)o.material=my[2];if(o.material===hair)o.material=my[3]});
const tail=ball(.11,my[3],0,1.98,.24,me.body);tail.scale.y=2;
const deck=box(.62,.08,1.35,mat(0x20e0ff,.3,.5,{emissive:0x0a6070}),0,-.05,0,me.root);
const acc={tail,cap:new T.Group(),crown:new T.Group(),cape:new T.Group(),horns:new T.Group(),mop:new T.Group(),pig:new T.Group(),topi:new T.Group(),kurta:new T.Group()};
for(const k of ['mop','pig','topi','kurta'])me.body.add(acc[k]);
ball(.235,my[3],0,2.1,.035,acc.mop).scale.set(1.04,.98,1.04);box(.34,.2,.14,my[3],0,1.99,.13,acc.mop);
for(const x of [-.25,.25]){ball(.09,my[3],x,2.16,.05,acc.pig).scale.y=1.4;ball(.035,red,x*.8,2.19,.05,acc.pig)}
cyl(.205,.22,.15,dark,0,2.26,0,acc.topi,24);
cyl(.27,.4,.62,my[0],0,.8,0,acc.kurta,20).scale.z=.7;
for(const k of ['cap','crown','cape','horns'])me.body.add(acc[k]);
cyl(.215,.215,.1,my[0],0,2.24,0,acc.cap,20);box(.26,.03,.18,my[0],0,2.21,-.24,acc.cap);
cyl(.19,.17,.12,gold,0,2.3,0,acc.crown,8);for(let n=0;n<6;n++)cyl(0,.045,.14,gold,Math.sin(n*1.047)*.16,2.42,Math.cos(n*1.047)*.16,acc.crown,6);
box(.6,1,.04,mat(0xd01830,.8),0,1.15,.43,acc.cape).rotation.x=-.18;
for(const x of [-.12,.12])cyl(0,.05,.3,my[3],x,2.38,0,acc.horns).rotation.z=-x*2;
const headG=new T.Group();headG.position.y=1.9;
me.body.children.filter(o=>o.isMesh&&o.position.y>=1.93).concat(acc.mop,acc.pig,acc.cap,acc.crown,acc.topi,acc.horns).forEach(o=>{o.position.y-=1.9;headG.add(o)});me.body.add(headG);
for(const k of ['mo','mask','bot'])acc[k]=new T.Group(),headG.add(acc[k]);
for(const x of [-.07,.07]){box(.07,.018,.02,my[3],x,.23,-.195,headG)}box(.085,.02,.02,red,0,.035,-.19,headG);
box(.13,.025,.025,my[3],0,.075,-.205,acc.mo);box(.36,.1,.1,my[3],0,.3,-.13,acc.mop);
box(.4,.17,.4,my[0],0,.05,-.005,acc.mask);
box(.44,.42,.42,mat(0xb8c6d6,.25,.8),0,.15,0,acc.bot);box(.34,.1,.02,glow(0x20e0ff),0,.19,-.22,acc.bot);cyl(.015,.015,.22,dark,0,.47,0,acc.bot);ball(.05,red,0,.6,0,acc.bot);
{const bt2=canvasTex(64,64,q=>{const r=q.createRadialGradient(32,32,4,32,32,30);r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=r;q.fillRect(0,0,64,64)});
 for(const h of [me,cop]){const b=new T.Mesh(new T.PlaneGeometry(1.3,1.3),new T.MeshBasicMaterial({map:bt2,transparent:true,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=-.06;h.root.add(b)}}
function wear(){const c=chars[S.sel];my.forEach((m,n)=>m.color.set(c.c[n]));for(const k in acc)acc[k].visible=c.a.split(',').includes(k);me.root.scale.setScalar((c.s||1)*.82);headG.scale.setScalar((c.s||1)<1?1.3:1);me.body.scale.x=c.w||1;
 my[0].metalness=my[2].metalness=c.n==='Robo'||c.n==='Gold'?.75:0;const b=boards[S.deck].c;deck.material.color.set(b);deck.material.emissive.copy(deck.material.color).multiplyScalar(.3)}
function party(){for(let n=0;n<60;n++){const e=document.createElement('i');e.className='conf';e.style.cssText=`left:${R()*100}%;background:${['#E11D48','#FDBA74','#7FB3B8','#8B6FD4','#F472B6'][n%5]};animation-delay:${R()*.6}s`;document.body.append(e);setTimeout(()=>e.remove(),3200)}}
// music: plevne.mp3 beside the game, or a file picked from the phone
const song=window.Audio?new Audio(window.AS_SONG||'plevne.mp3'):null;if(song){song.loop=true;song.volume=.45}
const list=[window.AS_SONG||'plevne.mp3',window.AS_SONG2||'music2.mp3'];let other=null,playing=song,track=0;
function music(){if(!song)return;
 if(!other){song.loop=false;other=new Audio(list[1]);other.preload='auto';other.muted=true;const u=other.play();if(u)u.then(()=>{if(playing!==other)other.pause();other.muted=false}).catch(()=>{other.muted=false})}
 const both=[song,other];if(S.mute||mode!=='run'){both.forEach(a=>a.pause());return}
 if(playing.ended||playing.error||(playing.duration&&playing.duration-playing.currentTime<2.5)){track=(track+1)%list.length;const n=playing===song?other:song;n.src=list[track];n.muted=false;n.volume=.05;playing=n}
 if(playing.paused&&!playing.ended){const q=playing.play();if(q)q.catch(()=>{})}
 for(const a of both){if(a===playing)a.volume=Math.min(.45,(a.volume||0)+.025);else if(!a.paused){a.volume=Math.max(0,a.volume-.025);if(!a.volume)a.pause()}}}
function look(){night=!!S.dark;setTheme(theme,variant);$('mode').textContent=night?'🌙 Dark':'☀️ Light';$('mute').textContent=S.mute?'🔇 Music off':'🎵 Music on'}
$('mode').onclick=()=>{S.dark=!S.dark;save();look()};$('mute').onclick=()=>{S.mute=!S.mute;save();look();music()};
$('pick').onclick=()=>$('file').click();$('file').onchange=e=>{const f=e.target.files[0];if(f&&song){song.src=URL.createObjectURL(f);S.mute=false;save();look();$('pick').textContent='✅ Gaana lag gaya'}};
setInterval(music,100);
let msgT;function say(m){$('toast').textContent=m;clearTimeout(msgT);msgT=setTimeout(()=>$('toast').textContent='',2200)}
function grid(id,list,own,key){$(id).replaceChildren(...list.map((c,n)=>{const b=document.createElement('button'),dot=document.createElement('i');dot.style.background='#'+(c.c[0]??c.c).toString(16).padStart(6,'0');
  b.append(dot,c.n+(S[own].includes(n)?'':' ●'+c.price));b.className=n===S[key]?'on':'';
  b.onclick=()=>{if(!S[own].includes(n)){if(S.bank<c.price)return say('Coins kam hain');S.bank-=c.price;S[own].push(n)}S[key]=n;save();refresh()};return b}))}
function refresh(){wear();$('bank').textContent=$('pbank').textContent='Bank ● '+S.bank+'   🔑 '+S.keys+'   🛹 '+S.boards;$('board').textContent='🛹 '+S.boards;
 S.up=S.up||{};$('ups').replaceChildren(...Object.entries(UPS).map(([k,n])=>{const lv=S.up[k]||0,cost=300*(lv+1),b=document.createElement('button');b.textContent=n+' '+'●'.repeat(lv)+'○'.repeat(5-lv)+(lv<5?'  '+cost:'  MAX');
  b.onclick=()=>{if(lv>=5)return;if(S.bank<cost)return say('Coins kam hain');S.bank-=cost;S.up[k]=lv+1;save();refresh()};return b}));
 grid('shop',chars,'own','sel');grid('decks',boards,'decks','deck')}
const TASKS=[['Coins jama karein','tc',100],['Jump karein','tj',25],['Ek run mein score','best',10000]];
function claim(){const lv=S.lv||(S.lv=[0,0,0]);TASKS.forEach(([n,k,step],i)=>{if((S[k]||0)>=step*(lv[i]+1)){lv[i]++;S.bank+=200*lv[i];S.keys++;say('🎯 Task mukammal! +'+200*(lv[i]-0)+' coins aur 1 chaabi')}})}
function showTasks(){const lv=S.lv||[0,0,0],today=new Date().toDateString();
 $('list').innerHTML=TASKS.map(([n,k,step],i)=>{const goal=step*(lv[i]+1),v=Math.min(S[k]||0,goal);return `<p>${n}: ${v}/${goal}<progress max="${goal}" value="${v}"></progress>Inaam: ${200*(lv[i]+1)} coins + 🔑</p>`}).join('');
 $('daily').disabled=S.day===today;$('daily').textContent=S.day===today?'Kal naya tohfa milega':'🎁 Aaj ka muft tohfa'}
$('goals').onclick=()=>{showTasks();$('tasks').hidden=false};$('tclose').onclick=()=>$('tasks').hidden=true;
$('daily').onclick=()=>{S.day=new Date().toDateString();reward('gift');showTasks()};
$('open').onclick=()=>{mode='menu';cop.root.visible=false;y=px=0;$('menu').style.display='none';$('panel').hidden=false};
$('close').onclick=()=>{$('panel').hidden=true;$('menu').style.display='flex';$('cont').hidden=true;$('title').textContent='AS Surfers'};
const UPS={magnet:'🧲 Magnet',rocket:'✈️ Rocket',jet:'🎒 Jetpack',boots:'👢 Boots',star:'⭐ Star'},U=k=>((S.up||{})[k]||0)*1.5;
function reward(type){
 if(type==='gift'){const locked=chars.map((c,n)=>n).filter(n=>!S.own.includes(n)),r=R();
  if(r<.08&&locked.length){S.own.push(locked[0]);say('🎁 Naya character: '+chars[locked[0]].n)}
  else if(r<.5){const c=50+(R()*6|0)*50;S.bank+=c;coins+=c;say('🎁 '+c+' coins')}
  else{type=['key','board','magnet','star','boots','jet'][R()*6|0];say('🎁 Inaam: '+type);reward(type)}}
 if(type==='lion'){ride=8;beep(90,.9)}
 if(type==='boots'){boots=12+U('boots');for(let a=0;a<5;a++)for(let k=0;k<5;k++)coin(lane,-18-a*22-k*2.2,1.6+Math.sin((k+.5)/5*Math.PI)*2.4)}if(type==='jet'){jet=5+U('jet');ghost=Math.max(ghost,jet+1.3);for(let n=0;n<32;n++)coin(Math.round(Math.sin(n/5)),-14-n*3,6.1)}
 if(type==='magnet')mag=9+U('magnet');if(type==='star')star=10+U('star');if(type==='rocket'){fly=6+U('rocket');ghost=fly+1.6}
 if(type==='key')S.keys++;if(type==='board')S.boards++;
 save();refresh()}
function useBoard(){if(mode!=='run'||bt>0||S.boards<1)return;S.boards--;bt=15;beep(900,.2);save();refresh()}
$('board').onclick=useBoard;addEventListener('keydown',e=>{if(e.key==='h')useBoard()});
$('cont').onclick=()=>{if(mode!=='over'||S.keys<1)return;S.keys--;save();refresh();
 items=items.filter(i=>{const z=i.o.position.z,keep=z<-30||z>14;if(!keep)scene.remove(i.o);return keep});
 y=vy=0;ghost=2.5;t=Math.max(t,3);hist=[];mode='run';$('menu').style.display='none'};
const endBase=end;end=()=>{S.best=Math.max(S.best||0,score|0);claim();save();endBase();$('cont').hidden=S.keys<1;$('cont').textContent='Continue (🔑 1)'};
refresh();
{const ph=new Map();const white2=mat(0xffffff);
 for(const x of [-.07,.07])ball(.034,white2,x,.17,-.166,headG);
 mesh(new T.TorusGeometry(.225,.035,8,24),dark,0,1.08,0,me.body).rotation.x=Math.PI/2;
 mesh(new T.TorusGeometry(.12,.045,8,20),white2,0,1.76,0,me.body).rotation.x=Math.PI/2;
 for(const x of [-.31,.31])ball(.13,my[0],x,1.64,0,me.body);
 for(const r of [me.root,lion])r.traverse(o=>{if(o.isMesh&&o.material&&o.material.isMeshLambertMaterial){if(!ph.has(o.material))ph.set(o.material,new T.MeshPhongMaterial({color:o.material.color,emissive:o.material.emissive,shininess:22,specular:0x3a3a3a}));o.material=ph.get(o.material)}});
 my.forEach((m,n)=>my[n]=ph.get(m)||m);wear()}
setTheme(0);
const birds=new T.Group(),bm=glow(0x202530);scene.add(birds);
for(let n=0;n<7;n++){const b=new T.Group();b.position.set((n%4)*3-4+R(),R()*2,n*2);for(const x of [-.5,.5])box(1,.06,.3,bm,x,0,0,b);birds.add(b)}
const halo=canvasTex(128,128,g=>{const q=g.createRadialGradient(64,64,10,64,64,62);q.addColorStop(0,'#fff');q.addColorStop(.35,'rgba(255,240,200,.95)');q.addColorStop(1,'rgba(255,220,150,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});
const orb=new T.Sprite(new T.SpriteMaterial({map:halo,fog:false,transparent:true,depthWrite:false}));orb.position.set(55,50,-250);orb.scale.set(46,46,1);scene.add(orb);
const farM=new T.MeshBasicMaterial({color:0x50607a,transparent:true,opacity:.45,fog:false});
for(let n=0;n<30;n++){const h=8+R()*22;mesh(new T.PlaneGeometry(9+R()*8,h),farM,(n-15)*12,h/2-2,-270-R()*10)}
const flakes=new T.Group();scene.add(flakes);for(let n=0;n<70;n++)box(.07,.07,.07,glow(0xffffff),R()*30-15,R()*14,-R()*40,flakes);
// prepare all scenery and obstacles up front so nothing stalls mid-run
// photograph every map once, for the inside of its portal
const pcam=new T.PerspectiveCamera(62,1,.1,300);pcam.position.set(0,3.5,8);pcam.lookAt(0,2.5,-20);
me.root.visible=cop.root.visible=false;
themes.forEach((_,n)=>{setTheme(n,0);const rt=new T.WebGLRenderTarget(384,384);rt.texture.encoding=T.LinearEncoding;renderer.setRenderTarget(rt);renderer.render(scene,pcam);views[n]=rt});
renderer.setRenderTarget(null);me.root.visible=cop.root.visible=true;setTheme(0);
for(let n=0;n<themes.length;n++){theme=n;makeObstacle('train')}theme=0;
types.concat('star').forEach(k=>powers[k]=powers[k]||buildPower(k));station=buildStation();scene.add(station);
Object.values(powers).forEach(o=>{scene.add(o)});renderer.compile(scene,cam);Object.values(powers).forEach(o=>scene.remove(o));scene.remove(station);
const warm0=0;look();
const warm=['train','barrier','overhead','pole','mid'].map(k=>{const o=makeObstacle(k);scene.add(o);return o});
scenery.forEach(e=>e.sets.forEach(q=>q.visible=true));renderer.compile(scene,cam);
scenery.forEach(e=>e.sets.forEach((q,k)=>q.visible=k===0));warm.forEach(o=>scene.remove(o));
let sdt=.016,camX=0,stride=0,rec=0,told=false,oldBest=0;
try{oldBest=+localStorage.getItem('nrr-best')||0}catch(e){}
const clock=new T.Clock(),tmp=new T.Color();let fade=0;
function frame(){requestAnimationFrame(frame);const raw=Math.min(clock.getDelta(),.1);sdt+=(raw-sdt)*.12;const dt=Math.min(sdt,.033);
 if(mode==='run'){avg=avg*.95+raw*.05;pace+=raw;if(pace>2){pace=0;const top=Math.min(devicePixelRatio,1.6),next=avg>.02?Math.max(.8,res-.15):avg<.0172?Math.min(top,res+.1):res;if(next!==res){res=next;renderer.setPixelRatio(res);resize()}}}
 if(mode==='run'){
  t+=dt;speed+=(Math.min(50,28+score*.00025)-speed)*Math.min(1,dt*.6);const d=speed*dt,mult=(star>0?2:1)*(told?2:1);score+=d*mult*12;stun-=dt;if(ride>0){ride-=dt;if(ride<=0){ghost=1.5;stun=0;cop.root.visible=false;cop.root.position.z=3.6}}mapD+=d;if(!portalSet&&mapD>portalAt)portalSet=portalDue=true;if(mapD>1250){setTheme(nextMap());ghost=Math.max(ghost,1);const fl=$('flash');fl.style.transition='none';fl.style.opacity=.9;requestAnimationFrame(()=>requestAnimationFrame(()=>{fl.style.transition='opacity .5s';fl.style.opacity=0}))}mag-=dt;boots-=dt;jet-=dt;star-=dt;fly-=dt;ghost-=dt;bt-=dt;
  
  gap-=d;if(gap<=0){gap=14+speed*.4+Math.max(0,6-level())+R()*5;spawn()}
  gravel.offset.y=(gravel.offset.y+d*53/300)%1;grain.offset.y=gravel.offset.y;ties.position.z=(ties.position.z+d)%1.4;
  for(const s of scroll){s.o.position.z+=d;if(s.o.position.z>14){s.o.position.z-=s.len;if(s.sets)s.sets.forEach((q,k)=>q.visible=k===theme)}}
  px+=(lane*LW-px)*(1-Math.exp(-dt*13));
  let floor=0;for(const i of items){if(i.type!=='train'||Math.abs(px-i.o.position.x)>=1.2)continue;const u=-(i.o.position.z+d*(i.k||1)),h=Math.abs(u)<=4.7?3.4:i.ramp&&u>4.7&&u<9.6?3.4*(9.6-u)/4.9:0;if(h-y<1.7)floor=Math.max(floor,h)}
  if(fly>0||jet>0){y+=((fly>0?8:5)-y)*Math.min(1,dt*4);vy=0;onGround=false}else{coy=onGround?.15:coy-dt;jbuf-=dt;if(onGround)dj=false;else if(jbuf>0&&coy<=0&&!dj&&ride<=0){dj=true;jbuf=0;vy=10;beep(900)}
   if(jbuf>0&&coy>0){vy=boots>0?14:10.5;S.tj=(S.tj||0)+1;slide=0;coy=jbuf=0;beep(650)}vy-=26*dt;y+=vy*dt;if(y<=floor){y=floor;vy=0}onGround=y<=floor+.02}
  slide=Math.max(0,slide-dt);
  for(const i of items){const p=i.o.position;p.z+=d*(i.k||1);if(i.spin)i.spin.rotation.z+=dt*1.6;if(i.type==='deco'){if(p.z>40)i.gone=true;continue}
   const near=Math.abs(px-p.x)<1.2;
   if(i.type!=='train'&&i.type!=='barrier'&&i.type!=='overhead'&&i.type!=='pole'&&i.type!=='mid'){if(i.type!=='portal')i.o.rotation.y+=dt*(i.type==='coin'?5:2);
    if(i.type==='coin'&&mag>0&&p.z>-22&&p.z<3){const k=Math.min(1,dt*12);p.x+=(px-p.x)*k;p.y+=(y+1.1-p.y)*k;p.z-=p.z*k}
    if(Math.abs(px-p.x)<(i.type==='portal'?1.5:1.2)&&Math.abs(p.z)<Math.max(1,d)&&(i.type==='portal'?y<3.5:Math.abs(y+1.1-p.y)<1.5)){i.gone=true;
     if(i.type==='coin'){coins++;S.bank++;S.tc=(S.tc||0)+1;score+=100*mult;}else if(i.type==='portal'){beep(700,.5);setTheme(i.dest,i.dv);ghost=Math.max(ghost,1);const fl=$('flash');fl.style.transition='none';fl.style.opacity=.9;requestAnimationFrame(()=>requestAnimationFrame(()=>{fl.style.transition='opacity .5s';fl.style.opacity=0}))}else{beep(1500,.25);reward(i.type)}}}
   else if(ghost<=0&&near&&Math.abs(p.z)<(i.type==='train'?4.7:Math.max(.4,d*.55))){const safe=i.type==='mid'?y>.75||slide>0:i.type==='pole'?y>4.5:i.type==='train'?y>1.7:i.type==='barrier'?y>p.y+.9:y>2.7||(slide>0&&y<.3);if(ride>0){i.gone=true;beep(80,.2)}else if(!safe&&mode==='run'){if(bt>0){bt=0;ghost=1.6;say('Board toot gaya, aap bach gaye');beep(160,.3)}else if(i.type!=='train'&&stun<=0){stun=6;ghost=1.1;beep(110,.5)}else{cop.root.visible=true;end()}}}
   if(p.z>14)i.gone=true}
  items=items.filter(i=>{if(i.gone)scene.remove(i.o);return!i.gone});
  if(fly>5.9&&!items.some(i=>i.sky))for(let n=0;n<40;n++){const m=new T.Mesh(coinGeo,gold);add(m,'coin',Math.round(Math.sin(n/6)),-14-n*2.6,9.1);items[items.length-1].sky=true}
  if(!told&&rec>0&&score>rec){told=true;party();$('newbest').hidden=false;beep(1200,.4);setTimeout(()=>$('newbest').hidden=true,3000)}
  if(tick%6===0)$('best').textContent='🏆 High score: '+(Math.max(rec,score)|0)+'\n🗺️ '+(variant*themes.length+theme+1)+'/'+(VARS.length*themes.length)+' '+VARS[variant][0]+' '+themes[theme].name;
  if(++tick%6===0)$('score').textContent=(score|0)+'  |  '+(speed*3.6|0)+' km/h  |  Level '+level();$('coins').textContent='● '+coins;
  if(tick%6===0)$('power').textContent=[[mag,'🧲 Magnet'],[star,'⭐ 2x score'],[fly,'🚀 Flying'],[bt,'🛹 Board'],[boots,'👟 Super boots'],[jet,'🎒 Jetpack'],[ride,'🦁 Sher ki sawari']].filter(a=>a[0]>0).map(a=>a[1]+' '+Math.ceil(a[0])+'s').join('   ');
 }
 if(mode!=='pause')stride+=dt*(9+speed*.12);const phase=stride,running=mode==='run'||mode==='pause',air=!onGround,sl=slide>0&&!air;
 pose(me,phase,running?1:0,air,sl);
 if(bt>0&&!sl){me.legs.forEach(([a,b],n)=>{a.rotation.x=n?.35:-.25;b.rotation.x=-.45});me.body.rotation.y=.6;me.body.position.y=-.05}
 deck.visible=bt>0;me.root.rotation.y=mode==='menu'?Math.PI:0;
 if(mode==='over')me.body.rotation.x+=(-1.25-me.body.rotation.x)*.9;
 me.root.position.set(px,y+.1,0);me.root.rotation.z=(px-lane*LW)*.04;
 // police repeats your moves a moment later, so he clears the same obstacles
 let past={px,y,sl,air};
 if(mode==='run'){hist.push({t,px,y,sl,air});while(hist.length>1&&hist[1].t<=t-2.7/speed)hist.shift();past=hist[0]}
 if(mode==='over'){copZ+=(1-copZ)*Math.min(1,dt*3);t+=copZ>1.1?dt:0}
 const side=past.px>.5?-1.3:1.3,cx=mode==='menu'?.9:past.px+side;
 cop.root.position.x+=(cx-cop.root.position.x)*Math.min(1,dt*8);
 cop.root.position.y=(mode==='run'?past.y:0)+.1;cop.root.position.z=mode==='run'?cop.root.position.z+((stun>0?2.3:3.6+Math.max(0,t-2.6)*6)-cop.root.position.z)*Math.min(1,dt*5):copZ;if(mode==='run')cop.root.visible=t<3.5||stun>0;copZ=cop.root.position.z;
 paws.forEach((g,n)=>g.rotation.x=mode==='pause'?0:Math.sin(stride*.85+(n>1?2.3:0)+(n%2?.35:0))*.75);lion.position.y=Math.abs(Math.sin(stride*.85))*.09;tail2.rotation.y=Math.sin(stride*.4)*.4;
 if(ride>0&&mode!=='menu'){cop.root.visible=true;cop.root.position.set(px,y,.15);me.root.position.y=y+.72;me.body.rotation.x=-.2;me.body.position.set(0,lion.position.y,0);
  me.legs.forEach(([a,b],n)=>{a.rotation.x=1.25;a.rotation.z=n?.45:-.45;b.rotation.x=-1.3});me.arms.forEach(([a,b])=>{a.rotation.x=.75;b.rotation.x=.7})}else me.legs.forEach(([a])=>a.rotation.z=0);
 birds.position.set(((stride*.18)%90)-45,17,-75);birds.children.forEach((b,n)=>b.children.forEach((w,k)=>w.rotation.z=(k?1:-1)*Math.sin(stride*.5+n)*.5));
 flakes.visible=theme===8;if(flakes.visible)flakes.children.forEach(o=>{o.position.y-=dt*3;if(o.position.y<0)o.position.y=14});
 flame.visible=(fly>0||jet>0)&&mode!=='menu';flame.scale.y=1+Math.random()*.15;
 pose(cop,stride+1.3,mode==='run'||(mode==='over'&&copZ>1.1)?1:0,mode==='run'&&past.air,mode==='run'&&past.sl);
 camX+=(px-camX)*(1-Math.exp(-dt*8));
 camY+=(y-camY)*Math.min(1,dt*7);cam.position.set(camX*.65,4.2+camY*.85,7);cam.lookAt(camX*.45,1.6+camY*.7,-7);
 const fov=(cam.aspect<1?72:58)+(mode==='run'?(speed-14)*.25:0);if(Math.abs(cam.fov-fov)>.05){cam.fov=fov;cam.updateProjectionMatrix()}
 if(mode==='menu'){cop.root.visible=false;cam.position.set(0,2.2,5.6);cam.lookAt(0,$('panel').hidden?.9:-.4,0)}
 renderer.render(scene,cam);
}
frame();
})();
