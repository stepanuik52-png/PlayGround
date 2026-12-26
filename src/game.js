import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';

const byId=id=>document.getElementById(id);
const ui={
  loading:byId('loading'),clock:byId('match-clock'),blue:byId('blue-score'),red:byId('red-score'),
  objective:byId('objective-state'),health:byId('health-value'),healthBar:byId('health-bar'),
  stamina:byId('stamina-value'),staminaBar:byId('stamina-bar'),ammo:byId('ammo-value'),
  toast:byId('toast'),hit:byId('hit-marker'),heading:byId('heading')
};
const isMobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||matchMedia('(pointer: coarse)').matches;
if(isMobile)document.body.classList.add('mobile');

const canvas=byId('view');
const renderer=new THREE.WebGLRenderer({canvas,antialias:!isMobile,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,isMobile?1.25:1.7));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=!isMobile;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.08;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x91a99a);
scene.fog=new THREE.FogExp2(0x91a087,.012);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.05,160);
camera.position.set(0,1.68,12);camera.rotation.order='YXZ';

const hemi=new THREE.HemisphereLight(0xbfd9d1,0x4b4430,2.15);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe7b5,3.4);sun.position.set(-28,35,-20);
sun.castShadow=!isMobile;sun.shadow.mapSize.set(isMobile?1024:2048,isMobile?1024:2048);
sun.shadow.camera.left=-38;sun.shadow.camera.right=38;sun.shadow.camera.top=38;sun.shadow.camera.bottom=-38;scene.add(sun);

function mat(color,rough=.85,metal=0){return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});}
const groundMat=mat(0x54703b,.95),barkMat=mat(0x5a3a24,.92),woodMat=mat(0x9a7043,.82),leafMat=mat(0x416f35,.9);
const arena=new THREE.Mesh(new THREE.CircleGeometry(34,64),groundMat);arena.rotation.x=-Math.PI/2;arena.receiveShadow=true;scene.add(arena);

// Forest floor: clumped grass and mottled soil patches.
for(let i=0;i<(isMobile?220:420);i++){const r=24*Math.sqrt(Math.random()),a=Math.random()*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r;
 const g=new THREE.Mesh(new THREE.ConeGeometry(.09+Math.random()*.08,.3+Math.random()*.55,3),mat(Math.random()>.5?0x66813f:0x7b8a48,.95));g.position.set(x,.12,z);g.rotation.z=(Math.random()-.5)*.18;g.rotation.y=Math.random()*6;scene.add(g);
}
for(let i=0;i<30;i++){const m=new THREE.Mesh(new THREE.CircleGeometry(.5+Math.random()*1.2,9),mat(Math.random()>.5?0x6a6041:0x7c744d,.95));m.rotation.x=-Math.PI/2;m.position.set((Math.random()-.5)*54,.012,(Math.random()-.5)*54);scene.add(m)}

function makeTree(x,z,scale=1){const g=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.25*scale,.48*scale,5.4*scale,7),barkMat);trunk.position.y=2.7*scale;trunk.castShadow=!isMobile;g.add(trunk);
 const rings=4+Math.floor(Math.random()*2);for(let i=0;i<rings;i++){const cone=new THREE.Mesh(new THREE.ConeGeometry((2.2-i*.28)*scale,(3.3-i*.32)*scale,9),leafMat);cone.position.y=(4.2+i*1.05)*scale;cone.castShadow=!isMobile;g.add(cone)}g.position.set(x,0,z);g.userData.wind=Math.random()*6;scene.add(g);}
for(let i=0;i<(isMobile?38:58);i++){let a=Math.random()*Math.PI*2,r=26+Math.random()*11;makeTree(Math.cos(a)*r,Math.sin(a)*r,.75+Math.random()*.7)}
for(let i=0;i<16;i++){const a=i/16*Math.PI*2,r=20+Math.random()*3;makeTree(Math.cos(a)*r,Math.sin(a)*r,.65+Math.random()*.45)}

// Rough pine fort with logs, flag, and objective clearing.
const fort=new THREE.Group();scene.add(fort);fort.position.set(0,0,-3);
for(const side of [-1,1]){for(let i=-3;i<=3;i++){const log=new THREE.Mesh(new THREE.CylinderGeometry(.28,.35,3.8,8),woodMat);log.rotation.z=Math.PI/2;log.position.set(i*1.25,side*2.2,0);log.castShadow=!isMobile;fort.add(log)}}
for(let i=-3;i<=3;i++){for(const side of [-1,1]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.18,.22,3.8,7),barkMat);post.position.set(i*1.25,1.9,side*3.25);post.castShadow=!isMobile;fort.add(post)}}
const platform=new THREE.Mesh(new THREE.BoxGeometry(8,0.35,7),woodMat);platform.position.y=.18;platform.receiveShadow=true;fort.add(platform);
const flag=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1),mat(0xaed0e5,.7));flag.position.set(0,4.6,-3.2);fort.add(flag);

// Branch Buster toy weapon.
const weapon=new THREE.Group();const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,1.25,8),woodMat);barrel.rotation.x=Math.PI/2;weapon.add(barrel);
const grip=new THREE.Mesh(new THREE.BoxGeometry(.16,.5,.18),barkMat);grip.position.set(0,-.28,.35);grip.rotation.x=-.28;weapon.add(grip);
const band=new THREE.Mesh(new THREE.TorusGeometry(.12,.025,6,12),mat(0x3d4e38,.6));band.rotation.x=Math.PI/2;band.position.z=.45;weapon.add(band);
camera.add(weapon);weapon.position.set(.35,-.32,-.75);weapon.visible=false;scene.add(camera);

const keys={};let running=false,paused=true,gameOver=false,matchSeconds=480,blueScore=0,redScore=0;
let player={x:0,z:12,team:'blue',alive:true,health:100};let health=100,stamina=100,ammo=6,reserve=24,reloading=false,kick=0;
let headYaw=0,headPitch=0,fireHeld=false,lastFire=0,lastFootstep=0,captureProgress=0,captureTick=0,toastTimer=0;
let audioCtx=null,masterGain=null,soundOn=true;
function initAudio(){if(audioCtx)return;audioCtx=new (window.AudioContext||window.webkitAudioContext)();masterGain=audioCtx.createGain();masterGain.gain.value=.34;masterGain.connect(audioCtx.destination)}

const actors=[];
function createBot(team,i){const color=team==='blue'?0x718fa1:0xaa6251,skin=0xc79a70,group=new THREE.Group();
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.24,.65,4,7),mat(color,.85));body.position.y=1.05;body.castShadow=!isMobile;group.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),mat(skin,.9));head.position.y=1.72;group.add(head);
 const a={group,team,alive:true,health:100,x:team==='blue'?-9+i*5:8-i*4,z:team==='blue'?8-i*2:-8+i*2,respawn:0,fire:Math.random()*2,phase:Math.random()*6};actors.push(a);scene.add(group);resetActor(a)}
for(let i=0;i<3;i++)createBot('blue',i);for(let i=0;i<4;i++)createBot('red',i);actors.push({group:null,team:'blue',alive:true,health:100,x:0,z:12,player:true});

function resetActor(a){a.alive=true;a.health=100;if(a.team==='blue'){a.x=-12+Math.random()*7;a.z=10+Math.random()*7}else{a.x=8+Math.random()*8;a.z=-11+Math.random()*7}a.respawn=0}

function moveBot(a,dt,time){const target=a.team==='blue'?{x:0,z:-3}:{x:0,z:-3};let dx=target.x-a.x,dz=target.z-a.z;const d=Math.hypot(dx,dz);
 if(d>5){a.x+=(dx/d)*dt*(a.team==='blue'?1.1:1.28);a.z+=(dz/d)*dt*(a.team==='blue'?1.1:1.28)}
 if(a.team==='red'){const pdx=camera.position.x-a.x,pdz=camera.position.z-a.z,pd=Math.hypot(pdx,pdz);a.fire-=dt;if(pd<12&&a.fire<=0&&running){a.fire=1.5+Math.random()*2;damage(Math.floor(3+Math.random()*5))}}
 a.group.position.set(a.x,0,a.z);a.group.rotation.y=Math.atan2(camera.position.x-a.x,camera.position.z-a.z)+(a.team==='blue'?Math.PI:0);
 a.group.children.forEach((c,i)=>{if(i===0)c.rotation.z=Math.sin(time*3+a.phase)*.035});
}

function damage(amount){if(!running)return;health=Math.max(0,health-amount);updateHud();if(health<=0){health=100;showToast('BACK UP · KEEP PLAYING',1.5);camera.position.set(0,1.68,12);player.x=0;player.z=12}}
function shootSound(){if(!audioCtx||!soundOn)return;const t=audioCtx.currentTime,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='square';o.frequency.setValueAtTime(180,t);o.frequency.exponentialRampToValueAtTime(70,t+.08);g.gain.setValueAtTime(.11,t);g.gain.exponentialRampToValueAtTime(.001,t+.11);o.connect(g).connect(masterGain);o.start();o.stop(t+.12)}
function fire(){if(!running||reloading||ammo<=0)return;const now=performance.now();if(now-lastFire<180)return;lastFire=now;ammo--;kick=.08;shootSound();updateHud();
 const origin=new THREE.Vector3();camera.getWorldPosition(origin);const dir=new THREE.Vector3();camera.getWorldDirection(dir);const ray=new THREE.Raycaster(origin,dir,.1,45);const targets=actors.filter(a=>a.alive&&a.group&&a.team==='red').map(a=>a.group);const hit=ray.intersectObjects(targets,true)[0];
 if(hit){let obj=hit.object;while(obj.parent&&obj.parent!==scene)obj=obj.parent;const a=actors.find(v=>v.group===obj);if(a){a.health-=34;ui.hit.classList.add('show');setTimeout(()=>ui.hit.classList.remove('show'),100);if(a.health<=0){a.alive=false;a.respawn=5;redScore++;showToast('RIVAL FLAGGED · CEDAR DOWN',1.2)}}}}
function reload(){if(!running||reloading||ammo===6||reserve<=0)return;reloading=true;showToast('REFITTING WOODEN DARTS',.7);setTimeout(()=>{const n=Math.min(6-ammo,reserve);ammo+=n;reserve-=n;reloading=false;updateHud()},900)}

function setOverlay(id,show){const el=byId(id);el.classList.toggle('hidden',!show)}
function startGame(){initAudio();if(audioCtx?.state==='suspended')audioCtx.resume();running=true;paused=false;gameOver=false;setOverlay('start-screen',false);setOverlay('pause-screen',false);setOverlay('end-screen',false);weapon.visible=true;if(!isMobile)canvas.requestPointerLock?.()}
function pauseGame(){if(!running||gameOver)return;running=false;paused=true;setOverlay('pause-screen',true);if(document.pointerLockElement)document.exitPointerLock()}
function resumeGame(){if(gameOver)return;running=true;paused=false;setOverlay('pause-screen',false);if(!isMobile)canvas.requestPointerLock?.()}
byId('start-button').onclick=startGame;byId('resume-button').onclick=resumeGame;byId('again-button').onclick=()=>location.reload();
byId('sound-toggle').onclick=()=>{soundOn=!soundOn;byId('sound-toggle').textContent=soundOn?'♪':'×'};

window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape'){paused?resumeGame():pauseGame()}if(e.code==='KeyR')reload();if(e.code==='KeyP')pauseGame()});window.addEventListener('keyup',e=>keys[e.code]=false);
canvas.addEventListener('mousedown',e=>{if(e.button===0&&running){initAudio();fireHeld=true;fire()}});window.addEventListener('mouseup',()=>fireHeld=false);
canvas.addEventListener('click',()=>{if(running&&!isMobile&&!document.pointerLockElement)canvas.requestPointerLock?.()});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&running){headYaw-=e.movementX*.0022;headPitch-=e.movementY*.0018;headPitch=THREE.MathUtils.clamp(headPitch,-1.15,1.15)}});

let touchMove={x:0,y:0},touchSprint=false,lookPointer=null,lastLookX=0,lastLookY=0,lastTouchFire=0;
const zone=byId('stick-zone'),knob=byId('stick-knob');
function moveStick(e){const r=zone.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,x0=e.clientX-cx,y0=e.clientY-cy,d=Math.hypot(x0,y0),max=r.width*.32,s=Math.min(d,max)/d||0,x=x0*s,y=y0*s;touchMove={x:x/max,y:y/max};knob.style.transform=`translate(${x}px,${y}px)`}
zone.addEventListener('pointerdown',e=>{zone.setPointerCapture(e.pointerId);moveStick(e)});zone.addEventListener('pointermove',e=>{if(e.buttons)moveStick(e)});zone.addEventListener('pointerup',()=>{touchMove={x:0,y:0};knob.style.transform='translate(0,0)'});
const lookZone=byId('look-zone');lookZone.addEventListener('pointerdown',e=>{lookPointer=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;lookZone.setPointerCapture(e.pointerId)});lookZone.addEventListener('pointermove',e=>{if(e.pointerId!==lookPointer||!running)return;headYaw-=(e.clientX-lastLookX)*.004;headPitch-=(e.clientY-lastLookY)*.003;headPitch=THREE.MathUtils.clamp(headPitch,-1.15,1.15);lastLookX=e.clientX;lastLookY=e.clientY});lookZone.addEventListener('pointerup',()=>lookPointer=null);
byId('touch-fire').addEventListener('pointerdown',e=>{e.preventPrevent?0:e.preventDefault();initAudio();fireHeld=true;fire()});byId('touch-fire').addEventListener('pointerup',()=>fireHeld=false);byId('touch-fire').addEventListener('pointercancel',()=>fireHeld=false);
byId('touch-reload').addEventListener('pointerdown',e=>{e.preventDefault();reload()});byId('touch-sprint').addEventListener('pointerdown',e=>{e.preventDefault();touchSprint=true});byId('touch-sprint').addEventListener('pointerup',()=>touchSprint=false);byId('touch-sprint').addEventListener('pointercancel',()=>touchSprint=false);

function showToast(text,t=1){ui.toast.textContent=text;ui.toast.classList.add('show');toastTimer=t}
function updateObjective(dt){let blue=0,red=0;for(const a of actors){if(!a.alive)continue;if(Math.hypot(a.x,a.z+3)<8.6)a.team==='blue'?blue++:red++}
 if(blue>red){captureProgress=Math.min(100,captureProgress+dt*10);ui.objective.textContent=`PINES SECURING · ${Math.round(captureProgress)}%`;if(captureProgress>=100){captureTick+=dt;if(captureTick>=10){blueScore++;captureProgress=0;captureTick=0;showToast('FORT HELD · POINT FOR THE PINES',1.8)}}else captureTick=0}
 else if(red>blue){captureProgress=Math.max(0,captureProgress-dt*8);ui.objective.textContent=blue?'CONTESTED · HOLD THE CLEARING':`CEDARS ADVANCING · ${Math.round(100-captureProgress)}%`;captureTick=0}
 else{ui.objective.textContent='CONTESTED · HOLD THE CLEARING';captureTick=0}}

function updateHud(){ui.clock.textContent=`${String(Math.floor(matchSeconds/60)).padStart(2,'0')}:${String(Math.floor(matchSeconds%60)).padStart(2,'0')}`;ui.blue.textContent=String(blueScore).padStart(2,'0');ui.red.textContent=String(redScore).padStart(2,'0');ui.health.textContent=Math.round(health);ui.healthBar.style.width=`${health}%`;ui.stamina.textContent=Math.round(stamina);ui.staminaBar.style.width=`${stamina}%`;ui.ammo.textContent=String(ammo).padStart(2,'0');ui.heading.textContent=`${String(Math.round(((headYaw*180/Math.PI)%360+360)%360)).padStart(3,'0')}°`}
function endMatch(){gameOver=true;running=false;paused=true;setOverlay('end-screen',true);byId('end-title').textContent=blueScore>=redScore?'NICE WORK, PINE.':'THE CEDARS TAKE IT.';byId('end-copy').textContent=blueScore>=redScore?'The clearing belongs to your crew.':'The Cedar crew held the fort this time.';if(document.pointerLockElement)document.exitPointerLock()}

const clock=new THREE.Clock();
function update(dt,time){if(running){matchSeconds-=dt;if(matchSeconds<=0){matchSeconds=0;endMatch();return}
 if(fireHeld&&isMobile&&performance.now()-lastTouchFire>470){fire();lastTouchFire=performance.now()}
 const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-touchMove.y;const side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+touchMove.x;let f=forward,s=side,m=Math.hypot(f,s);if(m>.08){f/=m;s/=m}else{f=0;s=0}
 const moving=m>.08,sprinting=(keys.ShiftLeft||keys.ShiftRight||touchSprint)&&moving&&stamina>0,speed=sprinting?7.3:4.15;if(sprinting)stamina=Math.max(0,stamina-dt*26);else stamina=Math.min(100,stamina+dt*16);
 const sin=Math.sin(headYaw),cos=Math.cos(headYaw);camera.position.x=THREE.MathUtils.clamp(camera.position.x+(s*cos+f*sin)*speed*dt,-20,20);camera.position.z=THREE.MathUtils.clamp(camera.position.z+(s*sin-f*cos)*speed*dt,-20,20);player.x=camera.position.x;player.z=camera.position.z;
 camera.position.y=THREE.MathUtils.lerp(camera.position.y,1.68+(moving?Math.sin(time*(sprinting?13:9))*(sprinting?.045:.025):0),.12);camera.rotation.y=headYaw;camera.rotation.x=headPitch;
 weapon.position.y=-.32+(moving?Math.sin(time*(sprinting?13:9))*.018:0);weapon.position.x=.35+(moving?Math.cos(time*4)*.012:0);weapon.rotation.z=moving?Math.sin(time*5)*.025:0;if(kick>0){weapon.position.z=-.67+kick;kick*=Math.pow(.001,dt);if(kick<.001)kick=0}else weapon.position.z=-.67;
 if(moving&&time-lastFootstep>(sprinting?.32:.52)&&audioCtx&&soundOn){lastFootstep=time;const t=audioCtx.currentTime,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='triangle';o.frequency.value=95+Math.random()*40;g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g).connect(masterGain);o.start();o.stop(t+.1)}
 for(const a of actors){if(a.player)continue;if(a.alive)moveBot(a,dt,time);else{a.respawn-=dt;if(a.respawn<=0)resetActor(a)}}updateObjective(dt);if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)ui.toast.classList.remove('show')}}
 updateHud();}

function animate(){requestAnimationFrame(animate);const dt=Math.min(.05,clock.getDelta()),time=clock.elapsedTime;update(dt,time);renderer.render(scene,camera)}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,isMobile?1.25:1.7))});
updateHud();animate();setTimeout(()=>ui.loading.classList.add('done'),500);
