import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
const $=id=>document.getElementById(id);
const toast=m=>{const e=$('toast');e.textContent=m;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2500)};
$('year').textContent=new Date().getFullYear();
$('menuToggle').onclick=()=>$('mainNav').classList.toggle('open');
document.querySelectorAll('#mainNav a').forEach(a=>a.onclick=()=>$('mainNav').classList.remove('open'));

// 3D editor
const viewport=$('viewport'),scene=new THREE.Scene();scene.background=new THREE.Color(0x0b0b18);
const camera=new THREE.PerspectiveCamera(45,1,.1,150);camera.position.set(7,6,9);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;viewport.appendChild(renderer.domElement);
const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;
scene.add(new THREE.HemisphereLight(0xc8baff,0x25213c,2));const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(5,9,6);scene.add(sun);scene.add(new THREE.GridHelper(16,16,0x55427e,0x29233e));
const transform=new TransformControls(camera,renderer.domElement);scene.add(transform);transform.addEventListener('dragging-changed',e=>orbit.enabled=!e.value);
const parts=[];let selected=null;
function resize3d(){const w=viewport.clientWidth,h=viewport.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}new ResizeObserver(resize3d).observe(viewport);resize3d();
function geo(t){switch(t){case'sphere':return new THREE.SphereGeometry(.65,28,20);case'cylinder':return new THREE.CylinderGeometry(.55,.55,1.25,28);case'cone':return new THREE.ConeGeometry(.65,1.25,4);case'torus':return new THREE.TorusGeometry(.55,.18,12,36);case'roof':return new THREE.ConeGeometry(.9,.65,4);case'wall':return new THREE.BoxGeometry(1.8,1.2,.18);case'window':return new THREE.BoxGeometry(.9,.9,.12);default:return new THREE.BoxGeometry(1.2,1.2,1.2)}}
function addPart(type){const mat=new THREE.MeshStandardMaterial({color:$('objectColor').value,roughness:.42,metalness:.12});const mesh=new THREE.Mesh(geo(type),mat);mesh.position.set((parts.length%4-1.5)*1.35,.7,Math.floor(parts.length/4)*1.3);mesh.userData={type,name:type[0].toUpperCase()+type.slice(1)};scene.add(mesh);parts.push(mesh);choose(mesh);count()}
function choose(m){selected=m;transform.attach(m);$('objectName').value=m.userData.name;$('objectColor').value='#'+m.material.color.getHexString();$('objectScale').value=m.scale.x;$('scaleOut').value=m.scale.x.toFixed(1)}
function count(){$('sceneCount').textContent=parts.length+' PART'+(parts.length===1?'':'S')}
document.querySelectorAll('[data-shape]').forEach(b=>b.onclick=()=>addPart(b.dataset.shape));
$('objectName').onchange=()=>{if(selected)selected.userData.name=selected.name=$('objectName').value};
$('objectColor').oninput=()=>{if(selected)selected.material.color.set($('objectColor').value)};
$('objectScale').oninput=()=>{if(selected){const n=+$('objectScale').value;selected.scale.setScalar(n);$('scaleOut').value=n.toFixed(1)}};
$('moveMode').onclick=()=>transform.setMode('translate');$('rotateMode').onclick=()=>transform.setMode('rotate');$('scaleMode').onclick=()=>transform.setMode('scale');
$('deleteObject').onclick=()=>{if(!selected)return;transform.detach();scene.remove(selected);parts.splice(parts.indexOf(selected),1);selected=parts.at(-1)||null;if(selected)choose(selected);count()};
$('resetScene').onclick=()=>{transform.detach();parts.splice(0).forEach(p=>scene.remove(p));selected=null;count();toast('Workspace cleared.')};
renderer.domElement.addEventListener('pointerdown',e=>{if(transform.dragging)return;const r=renderer.domElement.getBoundingClientRect(),p=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);const ray=new THREE.Raycaster();ray.setFromCamera(p,camera);const hit=ray.intersectObjects(parts)[0];if(hit)choose(hit.object)});
function sceneData(){return parts.map(p=>({type:p.userData.type,name:p.userData.name,color:'#'+p.material.color.getHexString(),pos:p.position.toArray(),rot:p.rotation.toArray(),scale:p.scale.toArray()}))}
function loadScene(data){transform.detach();parts.splice(0).forEach(p=>scene.remove(p));data.forEach(d=>{const m=new THREE.Mesh(geo(d.type),new THREE.MeshStandardMaterial({color:d.color,roughness:.42,metalness:.12}));m.userData={type:d.type,name:d.name};m.name=d.name;m.position.fromArray(d.pos);m.rotation.fromArray(d.rot);m.scale.fromArray(d.scale);scene.add(m);parts.push(m)});selected=parts[0]||null;if(selected)choose(selected);count()}
$('saveProject').onclick=()=>{const p={name:$('projectName').value||'My project',parts:sceneData(),circuit:readCircuit(),saved:new Date().toISOString()};localStorage.setItem('hbStudioProjectV2',JSON.stringify(p));$('saveState').textContent='Saved in this browser';toast('Project saved on this device.')};
$('loadProject').onclick=()=>{try{const p=JSON.parse(localStorage.getItem('hbStudioProjectV2'));if(!p)throw 0;$('projectName').value=p.name;loadScene(p.parts||[]);if(p.circuit)restoreCircuit(p.circuit);toast('Project loaded.')}catch{toast('No saved project found in this browser.')}};
$('exportModel').onclick=()=>{if(!parts.length){toast('Add a part before exporting.');return}const exportGroup=new THREE.Group();parts.forEach(p=>exportGroup.add(p.clone()));new GLTFExporter().parse(exportGroup,result=>{const blob=new Blob([result],{type:'model/gltf-binary'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='hb-studio-building.glb';a.click();URL.revokeObjectURL(url);toast('GLB model exported.')},{binary:true})};
addPart('box');

// Circuit sandbox — visual educational logic demo
const board=$('circuitBoard');let circuitParts=[],dragging=null,offset={x:0,y:0},serial=0;
function makeCircuitPart(type,x,y){const el=document.createElement('div');el.className='cpart '+(type==='button'?'button-part':type);el.dataset.type=type;el.dataset.id=++serial;el.textContent=type==='led'?'LED':type==='resistor'?'220Ω':type==='button'?'PUSH':'WIRE';el.style.left=x+'px';el.style.top=y+'px';if(type==='led')el.style.setProperty('--led',$('ledColor').value);board.append(el);circuitParts.push(el);selectCircuit(el);el.addEventListener('pointerdown',startDrag);el.addEventListener('click',()=>selectCircuit(el));return el}
function selectCircuit(el){document.querySelectorAll('.cpart').forEach(p=>p.classList.remove('selected'));el.classList.add('selected')}
function startDrag(e){if(e.button!==0)return;dragging=e.currentTarget;selectCircuit(dragging);const r=dragging.getBoundingClientRect();offset={x:e.clientX-r.left,y:e.clientY-r.top};dragging.setPointerCapture(e.pointerId)}
board.addEventListener('pointermove',e=>{if(!dragging)return;const r=board.getBoundingClientRect();dragging.style.left=Math.max(0,Math.min(board.clientWidth-dragging.offsetWidth,e.clientX-r.left-offset.x))+'px';dragging.style.top=Math.max(0,Math.min(board.clientHeight-dragging.offsetHeight,e.clientY-r.top-offset.y))+'px'});
board.addEventListener('pointerup',()=>dragging=null);board.addEventListener('pointercancel',()=>dragging=null);
document.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>{const n=circuitParts.length;makeCircuitPart(b.dataset.part,Math.min(board.clientWidth-75,270+(n%3)*65),Math.min(board.clientHeight-50,35+Math.floor(n/3)*55))});
$('ledColor').onchange=()=>document.querySelectorAll('.cpart.led').forEach(p=>p.style.setProperty('--led',$('ledColor').value));
function readCircuit(){return circuitParts.map(p=>({type:p.dataset.type,left:p.style.left,top:p.style.top}))}
function restoreCircuit(data){circuitParts.forEach(p=>p.remove());circuitParts=[];data.forEach(p=>makeCircuitPart(p.type,parseFloat(p.left)||20,parseFloat(p.top)||20))}
$('runCircuit').onclick=()=>{const types=circuitParts.map(p=>p.dataset.type),powered=$('circuitPower').checked,ok=powered&&types.includes('led')&&types.includes('resistor')&&types.includes('button');document.querySelectorAll('.cpart.led').forEach(p=>p.classList.toggle('on',ok));$('circuitStatus').textContent=ok?'SIMULATED: LED ON':'CHECK COMPONENTS';toast(ok?'Demo running: LED illuminated.':'Add an LED, resistor and push button, then enable supply.')};
$('resetCircuit').onclick=()=>{circuitParts.forEach(p=>p.remove());circuitParts=[];$('circuitStatus').textContent='READY';toast('Circuit board reset.')};
makeCircuitPart('led',270,45);makeCircuitPart('resistor',365,120);makeCircuitPart('button',455,205);

// Coding lessons and safe preview
const examples={
 html:'<!doctype html>\n<html>\n<body>\n  <h1>Welcome to HB STUDIO!</h1>\n  <p>My first web page.</p>\n</body>\n</html>',
 css:'body {\n  font-family: Arial;\n  background: #17122b;\n  color: white;\n  text-align: center;\n  padding: 40px;\n}\nh1 { color: #b79cff; }',
 js:'document.body.innerHTML = `<main style=\"font-family:Arial;text-align:center;padding:40px\"><h1>HB STUDIO</h1><button id=\"hello\">Click me</button><p id=\"msg\"></p></main>`;\ndocument.querySelector(\"#hello\").onclick=()=>document.querySelector(\"#msg\").textContent=\"Keep creating!\";',
 python:'# Python basics\nname = \"HB STUDIO\"\nprint(\"Hello, \" + name)\n\nfor number in range(1, 4):\n    print(number)\n\n# Try changing the name or numbers.'
};
let language='html';
function setLanguage(l){language=l;document.querySelectorAll('.lang-tab').forEach(b=>b.classList.toggle('active',b.dataset.lang===l));$('editorLabel').textContent=l.toUpperCase()+' EDITOR';$('codeEditor').value=examples[l];$('codeOutput').textContent=l==='python'?'Python lesson ready. Press Run to load the browser Python runtime.':'Ready. Edit the code and press Run.';if(l==='html')runCode();else if(l==='css')runCode();else if(l==='js')runCode()}
document.querySelectorAll('.lang-tab').forEach(b=>b.onclick=()=>setLanguage(b.dataset.lang));
document.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>setLanguage(b.dataset.lesson));
function runCode(){const code=$('codeEditor').value;if(language==='python')return runPython(code);let html;if(language==='html')html=code;else if(language==='css')html=`<!doctype html><html><head><style>${code}</style></head><body><h1>HB STUDIO</h1><p>Style this page with CSS.</p><button>Explore</button></body></html>`;else html=`<!doctype html><html><body><script>${code.replace(/<\/script/gi,'<\\/script')}<\/script></body></html>`;$('livePreview').srcdoc=html;$('codeOutput').textContent='Preview updated.'}
$('runCode').onclick=runCode;$('resetCode').onclick=()=>{setLanguage(language);toast('Example restored.')};
let pyodidePromise=null;
async function runPython(code){$('codeOutput').textContent='Loading Python runtime…';try{if(!pyodidePromise){pyodidePromise=(async()=>{await new Promise((resolve,reject)=>{if(window.loadPyodide)return resolve();const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js';s.onload=resolve;s.onerror=reject;document.head.append(s)});return await window.loadPyodide()})();}const py=await pyodidePromise;let output='';py.setStdout({batched:s=>output+=s+'\n'});await py.runPythonAsync(code);$('codeOutput').textContent=output||'Python ran successfully (no printed output).'}catch(e){$('codeOutput').textContent='Python error: '+e.message}}
setLanguage('html');

// Worldwide weather and air quality
function aqiLabel(v){if(v==null)return'Unavailable';if(v<=50)return'Good';if(v<=100)return'Moderate';if(v<=150)return'Sensitive groups';if(v<=200)return'Unhealthy';if(v<=300)return'Very unhealthy';return'Hazardous'}
async function fetchReadings(lat,lon,name){$('weatherMessage').textContent='Loading current readings…';const wu=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto`,au=`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10`;const [wr,ar]=await Promise.all([fetch(wu),fetch(au)]);if(!wr.ok)throw Error('Weather unavailable');const w=await wr.json(),a=ar.ok?await ar.json():{},c=w.current||{},ac=a.current||{};$('temperature').textContent=c.temperature_2m??'--';$('humidity').textContent=c.relative_humidity_2m??'--';$('wind').textContent=c.wind_speed_10m??'--';$('aqi').textContent=ac.us_aqi??'--';$('aqiLabel').textContent=aqiLabel(ac.us_aqi);$('pm25').textContent=ac.pm2_5??'--';$('pm10').textContent=ac.pm10??'--';$('locationName').textContent='Location: '+name;$('updatedAt').textContent='Updated: '+new Date().toLocaleString();$('weatherMessage').textContent='Readings loaded from Open-Meteo.'}
async function searchCity(){const q=$('citySearch').value.trim();if(!q){toast('Enter a city name.');return}$('searchCity').disabled=true;try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en&format=json`);if(!r.ok)throw Error();const p=(await r.json()).results?.[0];if(!p){toast('City not found.');return}await fetchReadings(p.latitude,p.longitude,[p.name,p.admin1,p.country].filter(Boolean).join(', '))}catch{$('weatherMessage').textContent='Could not load city data. Check your internet connection.'}finally{$('searchCity').disabled=false}}
$('searchCity').onclick=searchCity;$('citySearch').addEventListener('keydown',e=>{if(e.key==='Enter')searchCity()});searchCity();

// Quiz bank
const questions=[
 {q:'Which part of a 3D object controls its overall size?',a:['Scale','Colour','Name','Light'],c:0,e:'Scale changes the size of an object.'},
 {q:'What does HTML mainly define?',a:['Page structure','Electrical current','3D lighting','Internet speed'],c:0,e:'HTML describes the structure and content of a web page.'},
 {q:'Which component is commonly used to limit current in a simple LED circuit?',a:['Resistor','Speaker','Motor','Screen'],c:0,e:'A resistor is used to limit current. Real circuits need correct calculations and supervision.'},
 {q:'Which language is commonly used to add interaction to web pages?',a:['JavaScript','HTML only','SQL only','Markdown'],c:0,e:'JavaScript adds behaviour and interaction to web pages.'},
 {q:'What does a browser preview help you do?',a:['See how a page renders','Charge a battery','Export a 3D printer','Measure temperature'],c:0,e:'A live preview shows how your web code appears in a browser.'}
];
let qi=0,score=0,answered=false,best=Number(localStorage.getItem('hbQuizBest')||0);
function showQuestion(){answered=false;const q=questions[qi];$('quizProgress').textContent=`QUESTION ${qi+1} / ${questions.length}`;$('quizScore').textContent='BEST SCORE: '+best;$('quizQuestion').textContent=q.q;$('quizFeedback').textContent='Choose an answer to continue.';$('nextQuestion').disabled=true;$('nextQuestion').textContent=qi===questions.length-1?'Restart quiz':'Next question';$('quizAnswers').innerHTML='';q.a.forEach((a,i)=>{const b=document.createElement('button');b.textContent=a;b.onclick=()=>answer(i,b);$('quizAnswers').append(b)})}
function answer(i,btn){if(answered)return;answered=true;const q=questions[qi];[...$('quizAnswers').children].forEach((b,j)=>{b.disabled=true;if(j===q.c)b.classList.add('correct')});if(i===q.c)score++;else btn.classList.add('wrong');$('quizFeedback').textContent=(i===q.c?'Correct. ':'Not quite. ')+q.e;$('nextQuestion').disabled=false}
$('nextQuestion').onclick=()=>{if(qi===questions.length-1){best=Math.max(best,score);localStorage.setItem('hbQuizBest',best);$('quizScore').textContent='BEST SCORE: '+best;toast(`Quiz complete: ${score}/${questions.length}`);qi=0;score=0;showQuestion()}else{qi++;showQuestion()}};showQuestion();

// render
function animate(){requestAnimationFrame(animate);orbit.update();renderer.render(scene,camera)}animate();
