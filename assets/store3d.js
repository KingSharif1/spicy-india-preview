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
box(17,3.6,6,0xe8763a,0,1.8,-1);                 // orange brick walls
box(17.4,.35,6.4,0xd96a30,0,3.75,-1);            // parapet trim
// Sloped standing-seam metal roof (grey-tan, big overhang like photo)
var roof=new THREE.Mesh(new THREE.BoxGeometry(18.4,.18,8.6),mat(0x9a938a,.6));
roof.position.set(0,4.85,-.6);roof.rotation.x=.30;roof.castShadow=true;scene.add(roof);
for(var s=-8;s<=8;s+=1.15){var seam=new THREE.Mesh(new THREE.BoxGeometry(.07,.1,8.6),mat(0x847d72,.6));
seam.position.set(s,4.93,-.6);seam.rotation.x=.30;scene.add(seam);}
// Real facade texture from Street View/storefront photo (exact replica)
new THREE.TextureLoader().load((location.pathname.includes("/menu/")||location.pathname.includes("/visit/")?"../":"")+"assets/storefront.jpg",function(tx){
 var f=new THREE.Mesh(new THREE.PlaneGeometry(16.8,3.55),new THREE.MeshStandardMaterial({map:tx,roughness:.85}));
 f.position.set(0,1.78,2.04);scene.add(f);});
// Sign band: white spicy india + orange ADD SPICE TO LIFE (exact signage)
plane(8.6,1.25,tex("spicy  india","#f6f1e7","#c22f4e",1024,150,"italic 900 105px Georgia"),-1.6,4.15,2.06);
plane(3.4,1.25,tex("ADD SPICE\nTO LIFE","#e8763a","#ffffff",512,190,"900 62px Arial"),4.5,4.15,2.06);
plane(2.2,1.0,tex("ADD SPICE\nTO LIFE","#e8763a","#ffffff",512,230,"900 58px Arial"),-7.1,4.05,2.06);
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
// Neon OPEN sign on door — lights on when open
var neonMat=new THREE.MeshBasicMaterial({map:tex("OPEN","#1a0505","#ff4b3e",512,160,"900 105px Arial"),transparent:true,opacity:.25});
var neon=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.36),neonMat);neon.position.set(.4,2.35,2.16);scene.add(neon);
// Open-hours logic
function check(){var now=new Date(new Date().toLocaleString("en-US",{timeZone:"America/Chicago"}));
var d=now.getDay(),m=now.getHours()*60+now.getMinutes();
var open=d!==2&&((m>=660&&m<900)||(m>=1020&&m<1320));
interior.intensity=open?2.2:0; neonMat.opacity=open?1:.22;
scene.background=new THREE.Color(open?0x9fc7e8:0x2b3550); sun.intensity=open?1.15:.35;
var st=host.querySelector("[data-store-status]");
if(st)st.textContent=open?"● Open now — lights on":"● Closed — lights off, opens "+(d===2?"Wed 11 AM":m<660?"today 11 AM":m<1020?"today 5 PM":"tomorrow 11 AM");
host.classList.toggle("is-open",open);host.classList.toggle("is-closed",!open);}
check();setInterval(check,60000);
// Drag rotate + gentle idle sway
var ang=.62,vel=0,drag=false,lx=0;
el.addEventListener("pointerdown",function(e){drag=true;lx=e.clientX;});
addEventListener("pointerup",function(){drag=false;});
addEventListener("pointermove",function(e){if(!drag)return;vel=(e.clientX-lx)*.00012;ang+=(e.clientX-lx)*.005;lx=e.clientX;});
var t0=0;
(function loop(t){requestAnimationFrame(loop);
if(!drag){ang+=vel;vel*=.94;ang+=Math.sin(t*.00035)*.00045;}
ang=Math.max(-.15,Math.min(1.35,ang));
cam.position.set(Math.sin(ang)*21,4.6,Math.cos(ang)*21);cam.lookAt(0,2.4,0);
if(neonMat.opacity>.9)neonMat.opacity=.92+Math.random()*.08;
ren.render(scene,cam);})(0);
addEventListener("resize",function(){cam.aspect=el.clientWidth/el.clientHeight;cam.updateProjectionMatrix();ren.setSize(el.clientWidth,el.clientHeight);});
})();
