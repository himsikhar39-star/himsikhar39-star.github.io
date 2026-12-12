import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

const $ = id => document.getElementById(id);
$('year').textContent = new Date().getFullYear();
const toast = message => { const el=$('toast'); el.textContent=message; el.classList.add('show'); setTimeout(()=>el.classList.remove('show'),2600); };
$('menuToggle').addEventListener('click',()=>$('mainNav').classList.toggle('open'));
document.querySelectorAll('#mainNav a').forEach(a=>a.addEventListener('click',()=>$('mainNav').classList.remove('open')));

// Three.js scene
const viewport=$('viewport');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x0b0b18);
const camera=new THREE.PerspectiveCamera(45,1,0.1,100); camera.position.set(5,4,7);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.outputColorSpace=THREE.SRGBColorSpace;
viewport.appendChild(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement); controls.enableDamping=true;
scene.add(new THREE.HemisphereLight(0xc8baff,0x25213c,2));
const light=new THREE.DirectionalLight(0xffffff,2.3); light.position.set(4,7,5); scene.add(light);
const grid=new THREE.GridHelper(12,12,0x55427e,0x29233e); scene.add(grid);
const objects=[]; let selected=null; let serial=0;
const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2();
function resize(){const w=viewport.clientWidth,h=viewport.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
new ResizeObserver(resize).observe(viewport); resize();
function geometry(type){return type==='sphere'?new THREE.SphereGeometry(.8,32,24):type==='cylinder'?new THREE.CylinderGeometry(.65,.65,1.3,32):type==='torus'?new THREE.TorusGeometry(.65,.22,16,48):new THREE.BoxGeometry(1.2,1.2,1.2);}
function addObject(type='box',name){const mesh=new THREE.Mesh(geometry(type),new THREE.MeshStandardMaterial({color:$('objectColor').value,roughness:.42,metalness:.12}));mesh.position.set((objects.length%3-1)*1.5,0.7,Math.floor(objects.length/3)*1.4);mesh.userData={type,name:name||type[0].toUpperCase()+type.slice(1)};scene.add(mesh);objects.push(mesh);select(mesh);updateCount();return mesh;}
function select(mesh){selected=mesh; $('objectName').value=mesh.userData.name;$('objectColor').value='#'+mesh.material.color.getHexString();$('objectScale').value=mesh.scale.x;$('scaleOut').value=mesh.scale.x.toFixed(1);}
function updateCount(){$('sceneCount').textContent=`${objects.length} OBJECT${objects.length===1?'':'S'}`;}
document.querySelectorAll('[data-shape]').forEach(b=>b.addEventListener('click',()=>addObject(b.dataset.shape)));
$('objectName').addEventListener('change',()=>{if(selected){selected.userData.name=$('objectName').value;selected.name=$('objectName').value;}});
$('objectColor').addEventListener('input',()=>{if(selected)selected.material.color.set($('objectColor').value);});
$('objectScale').addEventListener('input',()=>{if(selected){const n=Number($('objectScale').value);selected.scale.setScalar(n);$('scaleOut').value=n.toFixed(1);}});
$('deleteObject').addEventListener('click',()=>{if(!selected)return;scene.remove(selected);objects.splice(objects.indexOf(selected),1);selected=null;updateCount();if(objects[0])select(objects[0]);});
$('resetScene').addEventListener('click',()=>{[...objects].forEach(o=>scene.remove(o));objects.length=0;addObject('box');toast('Scene reset.');});
renderer.domElement.addEventListener('pointerdown',e=>{const r=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(objects);if(hits.length)select(hits[0].object);});
function sceneData(){return objects.map(o=>({type:o.userData.type,name:o.userData.name,color:'#'+o.material.color.getHexString(),position:o.position.toArray(),scale:o.scale.x,rotation:o.rotation.toArray()}));}
function loadData(data){objects.splice(0).forEach(o=>scene.remove(o));data.forEach(d=>{const m=new THREE.Mesh(geometry(d.type),new THREE.MeshStandardMaterial({color:d.color,roughness:.42,metalness:.12}));m.userData={type:d.type,name:d.name};m.name=d.name;m.position.fromArray(d.position);m.scale.setScalar(d.scale);m.rotation.set(d.rotation[0],d.rotation[1],d.rotation[2]);scene.add(m);objects.push(m);});if(objects[0])select(objects[0]);updateCount();}
addObject('box');
$('saveProject').addEventListener('click',()=>{const project={name:$('projectName').value||'My project',objects:sceneData(),savedAt:new Date().toISOString()};localStorage.setItem('hbStudioProject',JSON.stringify(project));$('saveState').textContent='Saved in this browser';toast('Project saved on this device.');});
$('loadProject').addEventListener('click',()=>{const raw=localStorage.getItem('hbStudioProject');if(!raw){toast('No saved project found in this browser.');return;}try{const p=JSON.parse(raw);$('projectName').value=p.name;loadData(p.objects);toast('Project loaded.');}catch{toast('Could not read the saved project.');}});
$('exportModel').addEventListener('click',()=>{if(!objects.length){toast('Add an object before exporting.');return;}new GLTFExporter().parse(scene,result=>{const blob=new Blob([result],{type:'model/gltf-binary'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='hb-studio-model.glb';a.click();URL.revokeObjectURL(url);toast('GLB model exported.');},{binary:true,onlyVisible:true});});

// Worldwide weather + air quality via Open-Meteo (no API key required for normal non-commercial use)
let currentCoords=null,refreshTimer=null;
function aqiLabel(v){if(v==null)return 'Unavailable';if(v<=50)return 'Good';if(v<=100)return 'Moderate';if(v<=150)return 'Sensitive groups';if(v<=200)return 'Unhealthy';if(v<=300)return 'Very unhealthy';return 'Hazardous';}
async function fetchReadings(lat,lon,name){
  $('weatherMessage').textContent='Loading current weather and air-quality data…';
  const weatherUrl=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto`;
  const airUrl=`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10`;
  const [wr,ar]=await Promise.all([fetch(weatherUrl),fetch(airUrl)]);
  if(!wr.ok)throw new Error('Weather service unavailable');const w=await wr.json();const a=ar.ok?await ar.json():{};
  const c=w.current||{},ac=a.current||{};
  $('temperature').textContent=c.temperature_2m??'--';$('humidity').textContent=c.relative_humidity_2m??'--';$('wind').textContent=c.wind_speed_10m??'--';
  $('aqi').textContent=ac.us_aqi??'--';$('aqiLabel').textContent=aqiLabel(ac.us_aqi);$('pm25').textContent=ac.pm2_5??'--';$('pm10').textContent=ac.pm10??'--';
  $('locationName').textContent=`Location: ${name}`;$('updatedAt').textContent=`Updated: ${new Date().toLocaleString()}`;
  $('weatherMessage').textContent='Readings loaded. Data refreshes hourly while this page remains open.';
  currentCoords={lat,lon,name};if(refreshTimer)clearInterval(refreshTimer);refreshTimer=setInterval(()=>fetchReadings(lat,lon,name).catch(()=>{$('weatherMessage').textContent='Automatic refresh failed. Try searching again.';}),60*60*1000);
}
async function searchCity(){
  const q=$('citySearch').value.trim();if(!q){toast('Enter a city name.');return;}
  $('searchCity').disabled=true;
  try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en&format=json`);if(!r.ok)throw new Error();const j=await r.json();const place=j.results?.[0];if(!place){toast('City not found. Try another spelling.');return;}await fetchReadings(place.latitude,place.longitude,[place.name,place.admin1,place.country].filter(Boolean).join(', '));}
  catch{toast('Could not load data. Check your internet connection.');$('weatherMessage').textContent='Unable to load data right now. Please try again.';}
  finally{$('searchCity').disabled=false;}
}
$('searchCity').addEventListener('click',searchCity);$('citySearch').addEventListener('keydown',e=>{if(e.key==='Enter')searchCity();});
searchCity();
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);}animate();
