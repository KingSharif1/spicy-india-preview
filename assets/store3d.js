// Exact-replica 3D Spicy India storefront. Lights on when open.
(function(){
var host=document.querySelector("[data-store-replica]"); if(!host||!window.THREE) return;
host.innerHTML='<div id="store3d" style="width:100%;height:min(62vw,520px);border-radius:18px;overflow:hidden;touch-action:pan-y"></div><span class="store-status" data-store-status>Checking hours…</span>';
var el=document.getElementById("store3d");
var scene=new THREE.Scene(); scene.background=new THREE.Color(0x9fc7e8);
var cam=new THREE.PerspectiveCamera(42,el.clientWidth/el.clientHeight,.1,200);
cam.position.set(11,4.2,19); cam.lookAt(0,2,0);
var ren=new THREE.WebGLRenderer({antialias:true}); ren.setSize(el.clientWidth,el.clientHeight);
ren.setPixelRatio(Math.min(devicePixelRatio,2)); ren.shadowMap.enabled=true; el.appendChild(ren.domElement);
var sun=new THREE.DirectionalLight(0xffffff,1.15); sun.position.set(12,18,10); sun.castShadow=true; scene.add(sun);
scene.add(new THREE.AmbientLight(0xffffff,.55));
var interior=new THREE.PointLight(0xffb84d,0,18); interior.position.set(1,3,3); scene.add(interior);
function mat(c,r){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?.85:r});}
function box(w,h,d,c,x,y,z,ry){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.castShadow=m.receiveShadow=true;scene.add(m);return m;}
function tex(txt,bg,fg,w,h,font){var c=document.createElement("canvas");c.width=w||1024;c.height=h||256;var g=c.getContext("2d");
g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle=fg;g.textAlign="center";g.textBaseline="middle";
g.font=font||"900 120px Georgia";g.fillText(txt,c.width/2,c.height/2);var t=new THREE.CanvasTexture(c);return t;}
function plane(w,h,texture,x,y,z){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:texture,roughness:.7}));
m.position.set(x,y,z);scene.add(m);return m;}
// Ground + parking lot with yellow lines (exact: asphalt front, striped bays)
box(34,.2,22,0x6f9a4e,0,-.1,-2);
box(30,.22,9,0x2e2e33,0,0,6.5);
for(var i=-4;i<=4;i++){var l=box(.14,.24,6.5,0xf2c230,i*3.1,.02,6.8);l.rotation.y=.32;}
box(30,.24,.16,0xf2c230,0,.02,3.4);
// Building: long orange-brick block, exact proportions from photo
box(17,3.6,6,0xf08a5c,0,1.8,-1);                 // orange brick walls
box(17.4,.35,6.4,0xd96a30,0,3.75,-1);            // parapet trim
// Sloped standing-seam metal roof (grey-tan, big overhang like photo)
var roof=new THREE.Mesh(new THREE.BoxGeometry(18.4,.18,8.6),mat(0xc9a87c,.65));
roof.position.set(0,4.85,-.6);roof.rotation.x=.30;roof.castShadow=true;scene.add(roof);
for(var s=-8;s<=8;s+=1.15){var seam=new THREE.Mesh(new THREE.BoxGeometry(.07,.1,8.6),mat(0x847d72,.6));
seam.position.set(s,4.93,-.6);seam.rotation.x=.30;scene.add(seam);}
// Real facade texture from Street View/storefront photo (exact replica)
new THREE.TextureLoader().load((location.pathname.includes("/menu/")||location.pathname.includes("/visit/")?"../":"")+"assets/storefront.jpg",function(tx){
 var f=new THREE.Mesh(new THREE.PlaneGeometry(16.8,3.55),new THREE.MeshStandardMaterial({map:tx,roughness:.85}));
 f.position.set(0,1.78,2.04);scene.add(f);});
// Sign band: white spicy india + orange ADD SPICE TO LIFE (exact signage)
plane(8.6,1.25,tex("spicy  india","#f6f1e7","#c22f4e",1024,150,"italic 900 105px Georgia") ,-1.6,3.55,2.35);
plane(3.4,1.25,tex("ADD SPICE\nTO LIFE","#e8763a","#ffffff",512,190,"900 62px Arial"),4.5,3.55,2.35);
plane(2.2,1.0,tex("ADD SPICE\nTO LIFE","#e8763a","#ffffff",512,230,"900 58px Arial"),-7.1,3.5,2.35);
// Awning over windows
var awn=new THREE.Mesh(new THREE.BoxGeometry(15,.14,1.7),mat(0x8f887d,.65));
awn.position.set(0,3.05,2.75);awn.rotation.x=.38;awn.castShadow=true;scene.add(awn);
// Windows with food posters (red/mandala posters like photo)
var posterCols=["#b52a2a","#8a1f2d","#c1440e","#7a1f3d"];
[-6.2,-3.4,3.6,6.4].forEach(function(x,i){
  box(2.3,1.9,.1,0x3a3a3a,x,1.75,2.02);
  plane(2.05,1.65,tex(i%2?"🍛":"🍗",posterCols[i],"#ffffff",256,200,"120px Arial"),x,1.75,2.09);
});
// Glass double door centre, 243 above, Reddy poster on glass
box(1.9,2.7,.12,0x222831,.4,1.35,2.03);
plane(.8,2.2,tex("WELCOME","#f3e2c7","#8a3a12",200,520,"900 44px Arial"),-.05,1.3,2.11);
plane(.8,2.2,tex("👳","#ffffff","#333333",200,520,"150px Arial"),.85,1.3,2.11);
plane(1.2,.4,tex("243","#222831","#ffffff",256,84,"900 60px Arial"),.4,2.95,2.1);
// Drive Thru sign right side (exact yellow sign)
plane(1.7,.55,tex("Drive Thru ↓","#f2c230","#7a2d12",512,160,"900 64px Arial"),8.35,3.1,2.4);
// Side wall sign + small orange annex left
box(2.6,2.2,2.2,0xe8763a,-6.8,1.1,2.6);
plane(2.0,.6,tex("SPICY INDIA RESTAURANT","#222831","#f2c230",1024,120,"900 52px Arial"),-6.8,1.7,3.72);
// Trees + sky sun disc
[[-11,-2],[11.5,-1],[13,3]].forEach(function(p){
  box(.3,1.6,.3,0x6b4a2a,p[0],.8,p[1]);
  var t=new THREE.Mesh(new THREE.SphereGeometry(1.35,18,14),mat(0x4e7d3a));t.position.set(p[0],2.5,p[1]);t.castShadow=true;scene.add(t);});

// Blender-style glTF model
if(window.THREE&&THREE.GLTFLoader){new THREE.GLTFLoader().load((location.pathname.includes("/visit/")?"../":"")+"assets/store.glb",function(g){scene.add(g.scene);});}
// Exact details from Street View photos
box(3.2,2.2,1.2,0xf08a5c,-.6,1.1,2.5); // centre bump-out
var bumpRoof=new THREE.Mesh(new THREE.BoxGeometry(3.8,.14,1.9),mat(0xc9a87c,.65));
bumpRoof.position.set(-.6,2.45,2.6);bumpRoof.rotation.x=.35;scene.add(bumpRoof);
plane(2.4,.45,tex("• OPEN • FRESH •","#111111","#ffd94d",512,96,"900 52px monospace"),-.6,1.55,3.12); // LED ticker
// Tall pole sign right (exact)
box(.22,7,.22,0x222222,10.2,3.5,5);
box(3.8,2,.5,0x333333,10.2,6.8,5);
plane(3.6,1.8,tex("spicy india\nADD SPICE TO LIFE","#fdf6ee","#c22f4e",1024,512,"italic 900 120px Georgia"),10.2,6.8,5.27);
// Sleep Inn behind left + tower
box(10,4.5,4,0xd9c39a,-13,2.25,-9);box(2,2,2,0xd9c39a,-10,5.5,-9);
plane(1.6,1.2,tex("Sleep","#4b2a6b","#ffffff",256,190,"italic 900 80px Georgia"),-10,5.5,-7.95);
// Mailbox 243 + fire hydrant + dumpster + trailer
box(.12,1,.12,0xdddddd,9.5,.5,7.5);box(.7,.4,.45,0xffffff,9.5,1.15,7.5);
plane(.65,.35,tex("243","#ffffff","#c22f2f",200,110,"900 64px Arial"),9.5,1.15,7.74);
var hyd=new THREE.Mesh(new THREE.CylinderGeometry(.18,.22,.65,12),mat(0xb5452f));hyd.position.set(10.6,.33,7);scene.add(hyd);
box(1.8,1.2,1.1,0x3a3f35,-11,.6,1); // dumpster left
box(3.4,1.9,1.6,0xf2f2f2,12.5,.95,-.5); // white trailer right
// Handicapped bay yellow hatch + blue symbol
for(var hI=0;hI<5;hI++){var hb=box(.14,.26,3.4,0xf2c230,3.4+hI*.55,.03,5.2);hb.rotation.y=.6;}
plane(1,1,tex("♿","#2a5faa","#ffffff",200,200,"140px Arial"),6.2,.16,6.2).rotation.x=-Math.PI/2;
// Drive-thru window right wall + yellow bollards
box(1.1,1.1,.1,0x222831,7.6,1.8,2.04);
[-9.5,-8.8].forEach(function(x){var b=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,1,10),mat(0xf2c230));b.position.set(x,.5,2.6);scene.add(b);});
// Neon OPEN sign on door — lights on when open
var neonMat=new THREE.MeshBasicMaterial({map:tex("OPEN","#1a0505","#ff4b3e",512,160,"900 105px Arial"),transparent:true,opacity:.25});
var neon=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.36),neonMat);neon.position.set(.4,2.35,2.16);scene.add(neon);
// Open-hours logic
function check(){var now=new Date(new Date().toLocaleString("en-US",{timeZone:"America/Chicago"}));
var d=now.getDay(),m=now.getHours()*60+now.getMinutes();
var open=d!==2&&((m>=660&&m<900)||(m>=1020&&m<1320));
interior.intensity=open?2.2:0; neonMat.opacity=open?1:.22;

var st=host.querySelector("[data-store-status]");
if(st)st.textContent=open?"● Open now — lights on":"● Closed — lights off, opens "+(d===2?"Wed 11 AM":m<660?"today 11 AM":m<1020?"today 5 PM":"tomorrow 11 AM");
host.classList.toggle("is-open",open);host.classList.toggle("is-closed",!open);}
check();setInterval(check,60000);
// Weather + day/night animation (Abilene, Open-Meteo, no key)
var rain=null,clouds=[];
fetch("https://api.open-meteo.com/v1/forecast?latitude=32.45&longitude=-99.73&current=weather_code,is_day").then(function(r){return r.json();}).then(function(d){
 var code=d.current.weather_code,day=d.current.is_day===1;
 scene.background=new THREE.Color(day?(code>=51?0x7d8fa3:0x9fc7e8):0x1e2745);
 sun.intensity=day?(code>=51?.6:1.15):.3;
 if(code>=51){ // rain particles
  var n=900,pos=new Float32Array(n*3);
  for(var i=0;i<n;i++){pos[i*3]=(Math.random()-.5)*34;pos[i*3+1]=Math.random()*14;pos[i*3+2]=(Math.random()-.5)*22+4;}
  var g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  rain=new THREE.Points(g,new THREE.PointsMaterial({color:0xbcd6ff,size:.09,transparent:true,opacity:.75}));
  scene.add(rain);}
 if(code>=2){for(var c=0;c<6;c++){var cl=new THREE.Mesh(new THREE.SphereGeometry(1.6+Math.random(),14,10),
   new THREE.MeshStandardMaterial({color:day?0xffffff:0x44506e,transparent:true,opacity:.85}));
   cl.scale.y=.45;cl.position.set(-14+c*5.5,10+Math.random()*2,-8);scene.add(cl);clouds.push(cl);}}
 // sun or moon
 var orb=new THREE.Mesh(new THREE.SphereGeometry(.9,20,16),
  new THREE.MeshBasicMaterial({color:day?0xffd94d:0xf2f0e6}));
 orb.position.set(-11,10,-10);scene.add(orb);
 var st=host.querySelector("[data-store-status]");
 if(st&&code>=51)st.textContent+=" · raining in Abilene";
}).catch(function(){});
setInterval(function(){if(rain){var a=rain.geometry.attributes.position;
 for(var i=0;i<a.count;i++){var y=a.getY(i)-.55;if(y<0)y=14;a.setY(i,y);}a.needsUpdate=true;}
 clouds.forEach(function(c){c.position.x+=.008;if(c.position.x>17)c.position.x=-17;});},50);

var ang=.62;var t0=0;
(function loop(t){requestAnimationFrame(loop);
ang=.62+Math.sin(t*.00012)*.05;
ang=Math.max(-.15,Math.min(1.35,ang));
cam.position.set(Math.sin(ang)*26,5.4,Math.cos(ang)*26);cam.lookAt(0,2.4,0);
if(neonMat.opacity>.9)neonMat.opacity=.92+Math.random()*.08;
ren.render(scene,cam);})(0);
addEventListener("resize",function(){cam.aspect=el.clientWidth/el.clientHeight;cam.updateProjectionMatrix();ren.setSize(el.clientWidth,el.clientHeight);});
})();
