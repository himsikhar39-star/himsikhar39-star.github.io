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
const transform=new TransformControls(camera,renderer.domElement);scene.add(transform.getHelper());transform.setMode('translate');transform.addEventListener('dragging-changed',e=>orbit.enabled=!e.value);
const parts=[];let selected=null;
function resize3d(){const w=viewport.clientWidth,h=viewport.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}new ResizeObserver(resize3d).observe(viewport);resize3d();
function geo(t){switch(t){case'sphere':return new THREE.SphereGeometry(.65,28,20);case'cylinder':return new THREE.CylinderGeometry(.55,.55,1.25,28);case'cone':return new THREE.ConeGeometry(.65,1.25,4);case'torus':return new THREE.TorusGeometry(.55,.18,12,36);case'roof':return new THREE.ConeGeometry(.9,.65,4);case'wall':return new THREE.BoxGeometry(1.8,1.2,.18);case'window':return new THREE.BoxGeometry(.9,.9,.12);default:return new THREE.BoxGeometry(1.2,1.2,1.2)}}
function addPart(type){const mat=new THREE.MeshStandardMaterial({color:$('objectColor').value,roughness:.42,metalness:.12});const mesh=new THREE.Mesh(geo(type),mat);mesh.position.set((parts.length%4-1.5)*1.35,.7,Math.floor(parts.length/4)*1.3);mesh.userData={type,name:type[0].toUpperCase()+type.slice(1)};scene.add(mesh);parts.push(mesh);choose(mesh);count()}
function choose(m){selected=m;transform.attach(m);$('objectName').value=m.userData.name;$('objectColor').value='#'+m.material.color.getHexString();$('objectScale').value=m.scale.x;$('scaleOut').value=m.scale.x.toFixed(1)}
function count(){$('sceneCount').textContent=parts.length+' PART'+(parts.length===1?'':'S')}
document.querySelectorAll('[data-shape]').forEach(b=>b.onclick=()=>addPart(b.dataset.shape));
$('objectName').onchange=()=>{if(selected)selected.userData.name=selected.name=$('objectName').value};
$('objectColor').oninput=()=>{if(selected)selected.material.color.set($('objectColor').value)};
$('objectScale').oninput=()=>{if(selected){const n=+$('objectScale').value;selected.scale.set(n,n,n);$('scaleOut').value=n.toFixed(1)}};
transform.addEventListener('objectChange',()=>{if(selected){const average=(selected.scale.x+selected.scale.y+selected.scale.z)/3;$('objectScale').value=Math.max(.2,Math.min(3,average));$('scaleOut').value=average.toFixed(1)}});
$('moveMode').onclick=()=>transform.setMode('translate');$('rotateMode').onclick=()=>transform.setMode('rotate');$('scaleMode').onclick=()=>transform.setMode('scale');
$('deleteObject').onclick=()=>{if(!selected)return;transform.detach();scene.remove(selected);parts.splice(parts.indexOf(selected),1);selected=parts.at(-1)||null;if(selected)choose(selected);count()};
$('resetScene').onclick=()=>{transform.detach();parts.splice(0).forEach(p=>scene.remove(p));selected=null;count();toast('Workspace cleared.')};
renderer.domElement.addEventListener('pointerdown',e=>{if(transform.dragging||e.target!==renderer.domElement)return;const r=renderer.domElement.getBoundingClientRect(),p=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);const ray=new THREE.Raycaster();ray.setFromCamera(p,camera);const hit=ray.intersectObjects(parts)[0];if(hit)choose(hit.object)});
function sceneData(){return parts.map(p=>({type:p.userData.type,name:p.userData.name,color:'#'+p.material.color.getHexString(),pos:p.position.toArray(),rot:p.rotation.toArray(),scale:p.scale.toArray()}))}
function loadScene(data){transform.detach();parts.splice(0).forEach(p=>scene.remove(p));data.forEach(d=>{const m=new THREE.Mesh(geo(d.type),new THREE.MeshStandardMaterial({color:d.color,roughness:.42,metalness:.12}));m.userData={type:d.type,name:d.name};m.name=d.name;m.position.fromArray(d.pos);m.rotation.fromArray(d.rot);m.scale.fromArray(d.scale);scene.add(m);parts.push(m)});selected=parts[0]||null;if(selected)choose(selected);count()}
$('saveProject').onclick=()=>{const p={name:$('projectName').value||'My project',parts:sceneData(),circuit:readCircuit(),saved:new Date().toISOString()};localStorage.setItem('hbStudioProjectV2',JSON.stringify(p));$('saveState').textContent='Saved in this browser';toast('Project saved on this device.')};
$('loadProject').onclick=()=>{try{const p=JSON.parse(localStorage.getItem('hbStudioProjectV2'));if(!p)throw 0;$('projectName').value=p.name;loadScene(p.parts||[]);if(p.circuit)restoreCircuit(p.circuit);toast('Project loaded.')}catch{toast('No saved project found in this browser.')}};
$('exportModel').onclick=()=>{if(!parts.length){toast('Add a part before exporting.');return}const exportGroup=new THREE.Group();parts.forEach(p=>exportGroup.add(p.clone()));new GLTFExporter().parse(exportGroup,result=>{const blob=new Blob([result],{type:'model/gltf-binary'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='hb-studio-building.glb';a.click();URL.revokeObjectURL(url);toast('GLB model exported.')},{binary:true})};
addPart('box');

// Circuit sandbox — visual educational logic demo
const board=$('circuitBoard');let circuitParts=[],dragging=null,offset={x:0,y:0},serial=0;
function makeCircuitPart(type,x,y){const el=document.createElement('div');el.className='cpart '+(type==='button'?'button-part':type);el.dataset.type=type;el.dataset.id=++serial;const labels={led:'LED',resistor:'220Ω',button:'PUSH',wire:'WIRE',potentiometer:'POT',buzzer:'BUZZER',photoresistor:'LDR',servo:'SERVO',sensor:'SENSOR',switch:'SWITCH',motor:'MOTOR',diode:'DIODE'};el.textContent=labels[type]||type.toUpperCase();el.style.left=x+'px';el.style.top=y+'px';if(type==='led')el.style.setProperty('--led',$('ledColor').value);if(type==='wire')el.classList.add('wire-part');board.append(el);circuitParts.push(el);selectCircuit(el);el.addEventListener('pointerdown',startDrag);el.addEventListener('click',()=>selectCircuit(el));return el}
function selectCircuit(el){document.querySelectorAll('.cpart').forEach(p=>p.classList.remove('selected'));el.classList.add('selected')}
function startDrag(e){if(e.button!==0)return;dragging=e.currentTarget;selectCircuit(dragging);const r=dragging.getBoundingClientRect();offset={x:e.clientX-r.left,y:e.clientY-r.top};dragging.setPointerCapture(e.pointerId)}
board.addEventListener('pointermove',e=>{if(!dragging)return;const r=board.getBoundingClientRect();dragging.style.left=Math.max(0,Math.min(board.clientWidth-dragging.offsetWidth,e.clientX-r.left-offset.x))+'px';dragging.style.top=Math.max(0,Math.min(board.clientHeight-dragging.offsetHeight,e.clientY-r.top-offset.y))+'px'});
board.addEventListener('pointerup',()=>dragging=null);board.addEventListener('pointercancel',()=>dragging=null);
document.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>{const n=circuitParts.length;makeCircuitPart(b.dataset.part,Math.min(board.clientWidth-75,270+(n%3)*65),Math.min(board.clientHeight-50,35+Math.floor(n/3)*55))});
$('ledColor').onchange=()=>document.querySelectorAll('.cpart.led').forEach(p=>p.style.setProperty('--led',$('ledColor').value));
function readCircuit(){return circuitParts.map(p=>({type:p.dataset.type,left:p.style.left,top:p.style.top}))}
function restoreCircuit(data){circuitParts.forEach(p=>p.remove());circuitParts=[];data.forEach(p=>makeCircuitPart(p.type,parseFloat(p.left)||20,parseFloat(p.top)||20))}
$('runCircuit').onclick=()=>{const types=circuitParts.map(p=>p.dataset.type),powered=$('circuitPower').checked,ok=powered&&types.includes('led')&&types.includes('resistor')&&(types.includes('button')||types.includes('switch'));document.querySelectorAll('.cpart.led').forEach(p=>p.classList.toggle('on',ok));$('circuitStatus').textContent=ok?'SIMULATED: LED ON':'CHECK COMPONENTS';toast(ok?'Demo running: LED illuminated.':'Add an LED, resistor and push button, then enable supply.')};
$('resetCircuit').onclick=()=>{circuitParts.forEach(p=>p.remove());circuitParts=[];$('circuitStatus').textContent='READY';toast('Circuit board reset.')};
makeCircuitPart('led',270,45);makeCircuitPart('resistor',365,120);makeCircuitPart('button',455,205);
// Additional visual components for circuit-learning layouts

// Coding lessons and safe preview
const examples={
 html:'<!doctype html>\n<html>\n<body>\n  <h1>Welcome to HB STUDIO!</h1>\n  <p>My first web page.</p>\n</body>\n</html>',
 css:'body {\n  font-family: Arial;\n  background: #17122b;\n  color: white;\n  text-align: center;\n  padding: 40px;\n}\nh1 { color: #b79cff; }',
 js:'document.body.innerHTML = `<main style=\"font-family:Arial;text-align:center;padding:40px\"><h1>HB STUDIO</h1><button id=\"hello\">Click me</button><p id=\"msg\"></p></main>`;\ndocument.querySelector(\"#hello\").onclick=()=>document.querySelector(\"#msg\").textContent=\"Keep creating!\";',
 python:'# Python basics\nname = \"HB STUDIO\"\nprint(\"Hello, \" + name)\n\nfor number in range(1, 4):\n    print(number)\n\n# Try changing the name or numbers.'
};
let language='html';
function setLanguage(l){language=l;document.querySelectorAll('.lang-tab').forEach(b=>b.classList.toggle('active',b.dataset.lang===l));$('editorLabel').textContent=l.toUpperCase()+' EDITOR';$('codeEditor').value=examples[l];$('codeOutput').textContent=l==='python'?'Python lesson ready. Press Run to execute it.':'Lesson loaded. Press Run to see your result.';if(l!=='python')runCode();else $('livePreview').srcdoc='<main style="font:16px Arial;padding:24px;color:#222"><h2>Python lesson</h2><p>Write Python in the editor, then press Run. Output appears below the editor.</p></main>'}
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

// Unlimited quiz engine: question pool is shuffled; answer order is shuffled independently.
const questionPool=[
 {q:'What does HTML describe?',a:['Page structure','Page colour only','Computer hardware','Internet speed'],c:0,e:'HTML describes the structure and meaning of web content.'},
 {q:'Which CSS property changes text colour?',a:['color','font-size','padding','display'],c:0,e:'The color property sets the foreground text colour.'},
 {q:'Which keyword declares a block-scoped variable in JavaScript?',a:['let','print','define','echo'],c:0,e:'let declares a block-scoped variable.'},
 {q:'What does a function help you do?',a:['Reuse a block of code','Increase screen brightness','Store electricity','Change a monitor'],c:0,e:'Functions package reusable instructions.'},
 {q:'Which component limits current in a simple LED learning circuit?',a:['Resistor','Buzzer','Switch','Motor'],c:0,e:'A resistor can limit current; real circuit values must be calculated safely.'},
 {q:'What is the usual unit of electrical resistance?',a:['Ohm','Volt','Watt','Ampere'],c:0,e:'Resistance is measured in ohms (Ω).'},
 {q:"Which tool changes an object’s position in 3D?",a:['Move/translate','Colour picker','Export','Rename'],c:0,e:'Translate controls move an object along axes.'},
 {q:'What does scaling a 3D model do?',a:['Changes its size','Changes its file name','Turns off lighting','Deletes the model'],c:0,e:'Scale changes the dimensions of an object.'},
 {q:'Which HTML element creates a hyperlink?',a:['a','p','h1','img'],c:0,e:'The anchor element, written as a, creates links.'},
 {q:'Which CSS property adds space inside an element border?',a:['padding','margin','opacity','position'],c:0,e:'Padding is the inner space between content and border.'},
 {q:'Which JavaScript method selects an element by CSS selector?',a:['querySelector','getColour','makeElement','selectCSS'],c:0,e:'document.querySelector() finds the first matching element.'},
 {q:'What does console.log() do?',a:['Writes a message to the console','Creates a web page','Styles a button','Exports a model'],c:0,e:'console.log() prints values to the developer console.'},
 {q:'Which Python function displays output?',a:['print()','showHTML()','console()','writePage()'],c:0,e:'Python uses print() to display output.'},
 {q:'What is a Python list used for?',a:['Storing an ordered collection','Styling a page','Rotating a 3D camera','Connecting to Wi-Fi'],c:0,e:'A list stores an ordered sequence of values.'},
 {q:'What does an if statement do?',a:['Runs code when a condition is true','Repeats forever automatically','Creates an image','Renames a file'],c:0,e:'if lets a program make a decision based on a condition.'},
 {q:'What does a loop do?',a:['Repeats instructions','Changes font colour','Exports a circuit','Opens a browser tab'],c:0,e:'Loops repeat a block of code.'},
 {q:'What does a diode mainly allow in a basic circuit model?',a:['Current in one direction','Unlimited current both ways','Mechanical rotation','Sound recording'],c:0,e:'A diode is designed to conduct primarily in one direction.'},
 {q:'What does a potentiometer provide?',a:['Adjustable resistance','Light emission','Sound output','Temperature display'],c:0,e:'A potentiometer is an adjustable resistor.'},
 {q:'What is a breadboard used for?',a:['Building temporary circuit layouts','Printing documents','Cooling a processor','Measuring distance'],c:0,e:'A breadboard lets learners prototype circuits without soldering.'},
 {q:'What does a browser iframe provide?',a:['An embedded page area','A battery supply','A 3D material','A resistor value'],c:0,e:'An iframe embeds another browsing context in a page.'},
 {q:'Which file usually contains page styling?',a:['styles.css','index.html','app.js','README.txt'],c:0,e:'CSS files commonly hold the visual styles.'},
 {q:'Which file commonly contains JavaScript behaviour in this project?',a:['app.js','styles.css','index.html','photo.png'],c:0,e:'app.js contains the interactive application logic.'},
 {q:'What does GLB commonly store?',a:['A 3D scene or model','A spreadsheet formula','A website password','A quiz score only'],c:0,e:'GLB is a binary container format for 3D scenes.'},
 {q:'What does a sensor do in an electronic project?',a:['Measures or detects a condition','Always supplies power','Replaces every resistor','Stores a web page'],c:0,e:'Sensors detect conditions such as light, temperature or distance.'}
];
let qi=0,score=0,answered=false,best=Number(localStorage.getItem('hbQuizBest')||0),quizDeck=[],currentQuestion=null;
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function nextQuizQuestion(){if(!quizDeck.length)quizDeck=shuffle([...questionPool]);const base=quizDeck.pop();const order=shuffle(base.a.map((answer,index)=>({answer,index})));currentQuestion={q:base.q,a:order.map(x=>x.answer),c:order.findIndex(x=>x.index===base.c),e:base.e};return currentQuestion}
function showQuestion(){answered=false;const q=nextQuizQuestion();$('quizProgress').textContent=`QUESTION ${qi+1} · UNLIMITED`; $('quizScore').textContent='BEST SCORE: '+best;$('quizQuestion').textContent=q.q;$('quizFeedback').textContent='Choose an answer to continue.';$('nextQuestion').disabled=true;$('nextQuestion').textContent='Next question';$('quizAnswers').innerHTML='';q.a.forEach((a,i)=>{const b=document.createElement('button');b.textContent=a;b.onclick=()=>answer(i,b);$('quizAnswers').append(b)})}
function answer(i,btn){if(answered)return;answered=true;const q=currentQuestion;[...$('quizAnswers').children].forEach((b,j)=>{b.disabled=true;if(j===q.c)b.classList.add('correct')});if(i===q.c)score++;else btn.classList.add('wrong');$('quizFeedback').textContent=(i===q.c?'Correct. ':'Not quite. ')+q.e;$('nextQuestion').disabled=false;best=Math.max(best,score);localStorage.setItem('hbQuizBest',best);$('quizScore').textContent='BEST STREAK: '+score+' · BEST: '+best}
$('nextQuestion').onclick=()=>{qi++;showQuestion()};showQuestion();

// render
function animate(){requestAnimationFrame(animate);orbit.update();renderer.render(scene,camera)}animate();


// HB STUDIO — PHASE 3: subtle live pointer lighting (desktop only)
(()=>{
  if(window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const aura=document.createElement('div');
  aura.className='hb-pointer-aura';
  aura.setAttribute('aria-hidden','true');
  document.body.appendChild(aura);
  let raf=0,lastX=0,lastY=0;
  const glowTargets='.tool-panel,.metric,.quiz-card,.project-row,.editor-panel,.preview-panel,.feature-card';
  window.addEventListener('pointermove',event=>{
    lastX=event.clientX;lastY=event.clientY;
    if(raf)return;
    raf=requestAnimationFrame(()=>{
      document.documentElement.style.setProperty('--hb-x',lastX+'px');
      document.documentElement.style.setProperty('--hb-y',lastY+'px');
      document.body.classList.add('hb-pointer-active');
      const target=event.target.closest?.(glowTargets);
      if(target){
        const r=target.getBoundingClientRect();
        target.style.setProperty('--hb-card-x',(lastX-r.left)+'px');
        target.style.setProperty('--hb-card-y',(lastY-r.top)+'px');
      }
      raf=0;
    });
  },{passive:true});
  window.addEventListener('pointerleave',()=>document.body.classList.remove('hb-pointer-active'));
})();


// HB STUDIO — ULTIMATE: quick-jump command palette, scroll progress and ambient particles
(()=>{
 const sections=[...document.querySelectorAll('main section[id]')].map(s=>({id:s.id,name:s.querySelector('h2')?.textContent||s.id,tag:s.querySelector('.eyebrow')?.textContent||'EXPLORE'}));
 const backdrop=document.getElementById('hbCommandBackdrop'),input=document.getElementById('hbCommandInput'),results=document.getElementById('hbCommandResults');
 const open=()=>{backdrop.hidden=false;input.value='';render('');setTimeout(()=>input.focus(),30)};
 const close=()=>{backdrop.hidden=true};
 function render(query){const q=query.trim().toLowerCase();const matches=sections.filter(s=>(s.name+' '+s.tag+' '+s.id).toLowerCase().includes(q));results.innerHTML='';
  matches.forEach(s=>{const b=document.createElement('button');const name=document.createElement('span');name.textContent=s.name;const tag=document.createElement('small');tag.textContent=s.tag;b.append(name,tag);b.onclick=()=>{close();document.getElementById(s.id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});};results.appendChild(b)});
  if(!matches.length){const empty=document.createElement('p');empty.textContent='No matching destination. Try “3D”, “coding” or “quiz”.';empty.style.color='#aaa4c2';results.appendChild(empty)}
 }
 input.addEventListener('input',()=>render(input.value));
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open()}if(e.key==='Escape'&&!backdrop.hidden)close()});
 backdrop.addEventListener('click',e=>{if(e.target===backdrop)close()});
 const bar=document.getElementById('hbScrollProgress');
 let ticking=false;window.addEventListener('scroll',()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{const max=document.documentElement.scrollHeight-innerHeight;bar.style.width=(max>0?scrollY/max*100:0)+'%';ticking=false})},{passive:true});
 // Lightweight decorative particle network; disabled on touch and reduced-motion devices.
 const canvas=document.getElementById('hbParticleField'),ctx=canvas.getContext('2d');
 if(!matchMedia('(pointer: coarse)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&ctx){
  let w=0,h=0,points=[],frame=0;
  const resize=()=>{w=canvas.width=Math.floor(innerWidth*devicePixelRatio);h=canvas.height=Math.floor(innerHeight*devicePixelRatio);canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';points=Array.from({length:Math.min(58,Math.floor(innerWidth/24))},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.18*devicePixelRatio,vy:(Math.random()-.5)*.18*devicePixelRatio}))};
  resize();addEventListener('resize',resize,{passive:true});
  const draw=()=>{ctx.clearRect(0,0,w,h);for(let i=0;i<points.length;i++){const p=points[i];p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>w)p.vx*=-1;if(p.y<0||p.y>h)p.vy*=-1;ctx.fillStyle='rgba(164,139,250,.55)';ctx.fillRect(p.x,p.y,2*devicePixelRatio,2*devicePixelRatio);for(let k=i+1;k<points.length;k++){const b=points[k],dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy),limit=125*devicePixelRatio;if(d<limit){ctx.strokeStyle='rgba(103,232,249,'+(1-d/limit)*.13+')';ctx.lineWidth=devicePixelRatio;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}}frame=requestAnimationFrame(draw)};
  draw();document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame)}else{cancelAnimationFrame(frame);draw()}});
 }
})();


// HB STUDIO — PHASE 6: theme worlds, scroll-to-top HUD and gentle section reveals
(()=>{
 const themes=['aurora','plasma','matrix','solar'];let active=0;
 const themeBtn=document.getElementById('hbThemeToggle'),topBtn=document.getElementById('hbTopButton');
 try{const saved=localStorage.getItem('hbStudioTheme');if(themes.includes(saved))active=themes.indexOf(saved)}catch{}
 const applyTheme=()=>{document.body.dataset.hbTheme=themes[active];const labels={aurora:'AURORA',plasma:'PLASMA',matrix:'MATRIX',solar:'SOLAR'};themeBtn.innerHTML='◈ <span>'+labels[themes[active]]+'</span>';themeBtn.setAttribute('aria-label','Change theme. Current theme: '+labels[themes[active]])};
 applyTheme();
 themeBtn.addEventListener('click',()=>{active=(active+1)%themes.length;applyTheme();try{localStorage.setItem('hbStudioTheme',themes[active])}catch{}});
 const updateTop=()=>topBtn.classList.toggle('is-visible',scrollY>420);
 addEventListener('scroll',updateTop,{passive:true});updateTop();
 topBtn.addEventListener('click',()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
 const targets=document.querySelectorAll('main .section,main .hero,footer');
 if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('hb-visible');observer.unobserve(entry.target)}}),{threshold:.08});
  targets.forEach(el=>{el.classList.add('hb-reveal');observer.observe(el)});
 }else targets.forEach(el=>el.classList.add('hb-visible'));
})();


// HB STUDIO — FREE CREATOR TOOLBOX: browser-local creative utilities
(()=>{
 const $id=id=>document.getElementById(id);
 const file=$id('compressFile'),quality=$id('compressQuality'),compress=$id('compressImage'),info=$id('compressInfo'),download=$id('downloadCompressed');
 let selectedImage=null,compressedUrl=null;
 if(file){
  file.addEventListener('change',()=>{selectedImage=file.files?.[0]||null;compress.disabled=!selectedImage;download.hidden=true;if(compressedUrl){URL.revokeObjectURL(compressedUrl);compressedUrl=null}if(selectedImage){info.textContent=selectedImage.name+' · '+(selectedImage.size/1024).toFixed(1)+' KB · '+(selectedImage.type||'image file')}else info.textContent='Choose an image to begin.'});
  quality.addEventListener('input',()=>{$id('compressQualityOut').textContent=quality.value+'%'});
  compress.addEventListener('click',async()=>{if(!selectedImage)return;compress.disabled=true;info.textContent='Processing locally in your browser…';try{const bitmap=await createImageBitmap(selectedImage);const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;const ctx=canvas.getContext('2d');ctx.drawImage(bitmap,0,0);bitmap.close();const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',Number(quality.value)/100));if(!blob)throw Error('Could not encode this image.');if(compressedUrl)URL.revokeObjectURL(compressedUrl);compressedUrl=URL.createObjectURL(blob);download.href=compressedUrl;download.hidden=false;download.download=(selectedImage.name.replace(/\.[^.]+$/,'')||'image')+'-compressed.jpg';const before=selectedImage.size,after=blob.size,saved=before?Math.max(0,(1-after/before)*100):0;info.textContent='Original: '+(before/1024).toFixed(1)+' KB · Compressed: '+(after/1024).toFixed(1)+' KB · '+(after<before?saved.toFixed(1)+'% smaller':'This format/quality did not reduce the file size.');}catch(e){info.textContent='Could not compress this file. Try another image format.'}finally{compress.disabled=false}});
 }
 const c1=$id('gradientOne'),c2=$id('gradientTwo'),angle=$id('gradientAngle'),preview=$id('gradientPreview'),code=$id('gradientCode');
 function updateGradient(){if(!preview)return;const value='linear-gradient('+angle.value+'deg, '+c1.value+', '+c2.value+')';preview.style.background=value;code.textContent='background: '+value+';';$id('gradientAngleOut').textContent=angle.value+'°'}
 [c1,c2,angle].forEach(el=>el?.addEventListener('input',updateGradient));updateGradient();
 $id('copyGradient')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(code.textContent);toast('Gradient CSS copied!')}catch{toast('Clipboard unavailable. Select and copy the CSS text.')}});
 let palette=[];
 function makePalette(){palette=Array.from({length:5},()=>{const h=Math.floor(Math.random()*360),s=55+Math.floor(Math.random()*30),l=38+Math.floor(Math.random()*30);return 'hsl('+h+' '+s+'% '+l+'%)'});const holder=$id('paletteSwatches');holder.innerHTML='';palette.forEach(color=>{const sw=document.createElement('button');sw.type='button';sw.className='palette-swatch';sw.style.background=color;sw.textContent=color;sw.title='Click to copy '+color;sw.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(color);$id('paletteInfo').textContent=color+' copied.'}catch{$id('paletteInfo').textContent=color}});holder.appendChild(sw)});$id('paletteInfo').textContent='New palette generated. Click a swatch to copy its colour.'}
 $id('newPalette')?.addEventListener('click',makePalette);$id('copyPalette')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(palette.join('\n'));$id('paletteInfo').textContent='All five colour values copied.'}catch{$id('paletteInfo').textContent=palette.join(' · ')}});makePalette();
 const words=$id('wordInput');function countWords(){if(!words)return;const text=words.value.trim(),wordList=text?text.split(/\s+/):[],sentences=text?text.split(/[.!?]+/).filter(s=>s.trim()).length:0;$id('wordCount').textContent=wordList.length;$id('charCount').textContent=words.value.length;$id('sentenceCount').textContent=sentences;$id('readTime').textContent=(wordList.length?Math.max(1,Math.ceil(wordList.length/200)):0)+' min'}
 words?.addEventListener('input',countWords);$id('clearWords')?.addEventListener('click',()=>{words.value='';countWords();words.focus()});countWords();
})();


// HB STUDIO QR CODE FORGE — STATIC BY DEFAULT
// QRCode.js encodes the supplied content directly into the downloaded image.
// No short URL, tracking redirect, hosted QR service, or expiry timer is used.
// HB STUDIO BIG UPDATE: QR Forge, Focus Reactor and Favicon Lab
(()=>{
 const $=id=>document.getElementById(id);
 const qrBtn=$('makeQR'),qrText=$('qrText'),qrStage=$('qrStage'),qrDownload=$('downloadQR');
 const qrDark=$('qrDark'),qrLight=$('qrLight'),qrLogoInput=$('qrLogo');
 let qrLogoImage=null,qrGenerated=false;
 const drawQR=()=>{
  if(!qrStage)return;
  const source=qrStage.querySelector('canvas')||qrStage.querySelector('img');
  if(!source)return;
  const size=600,output=document.createElement('canvas');output.width=size;output.height=size;
  const ctx=output.getContext('2d');ctx.fillStyle=qrLight?.value||'#ffffff';ctx.fillRect(0,0,size,size);
  ctx.imageSmoothingEnabled=false;ctx.drawImage(source,0,0,size,size);
  if(qrLogoImage){
   const logoSize=size*0.19,pad=size*0.025,x=(size-logoSize)/2,y=(size-logoSize)/2;
   ctx.fillStyle='#ffffff';ctx.beginPath();ctx.roundRect(x-pad,y-pad,logoSize+pad*2,logoSize+pad*2,size*0.025);ctx.fill();
   const ratio=Math.min(logoSize/qrLogoImage.width,logoSize/qrLogoImage.height),w=qrLogoImage.width*ratio,h=qrLogoImage.height*ratio;
   ctx.drawImage(qrLogoImage,(size-w)/2,(size-h)/2,w,h);
  }
  qrStage.querySelectorAll('.qr-composite-preview').forEach(el=>el.remove());
  const preview=document.createElement('img');preview.className='qr-composite-preview';preview.alt='Generated static QR code';preview.src=output.toDataURL('image/png');preview.style.cssText='width:220px;height:220px;image-rendering:pixelated;display:block;margin:auto';
  qrStage.innerHTML='';qrStage.appendChild(preview);qrStage.dataset.qrPng=preview.src;
  qrDownload.disabled=false;qrGenerated=true;
 };
 const generateQR=()=>{
  const value=qrText?.value.trim();if(!value){toast('Enter a link or message first.');return}
  if(!window.QRCode){toast('QR engine is still loading. Try again in a moment.');return}
  qrBtn.disabled=true;qrBtn.textContent='Generating…';
  try{
   qrStage.innerHTML='';
   new QRCode(qrStage,{text:value,width:600,height:600,colorDark:qrDark?.value||'#111111',colorLight:qrLight?.value||'#ffffff',correctLevel:QRCode.CorrectLevel.H});
   const wait=()=>{if(qrStage.querySelector('canvas')||qrStage.querySelector('img')){drawQR();qrBtn.textContent='Regenerate QR';qrBtn.disabled=false}else requestAnimationFrame(wait)};
   requestAnimationFrame(wait);
  }catch{qrStage.textContent='Could not generate this QR.';qrBtn.textContent='Try again';qrBtn.disabled=false}
 };
 if(qrBtn){qrBtn.addEventListener('click',()=>{
  if(window.QRCode){generateQR();return}
  qrBtn.disabled=true;qrBtn.textContent='Loading QR engine…';
  let script=document.querySelector('script[data-hb-qrcode]');
  if(!script){script=document.createElement('script');script.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';script.dataset.hbQrcode='1';document.head.appendChild(script)}
  script.addEventListener('load',generateQR,{once:true});
  script.addEventListener('error',()=>{qrBtn.disabled=false;qrBtn.textContent='Try again';toast('QR engine could not load. Check your connection.')},{once:true});
 })}
 qrLogoInput?.addEventListener('change',()=>{
  const file=qrLogoInput.files?.[0];if(!file)return;
  if(!file.type.startsWith('image/')){toast('Choose an image file.');return}
  const reader=new FileReader();reader.onload=()=>{const image=new Image();image.onload=()=>{qrLogoImage=image;if(qrGenerated)generateQR();toast('Logo added. Generate your QR again to preview it.')};image.src=reader.result};reader.readAsDataURL(file);
 });
 [qrDark,qrLight].forEach(input=>input?.addEventListener('input',()=>{if(qrText?.value.trim()&&qrGenerated)generateQR()}));
 qrDownload?.addEventListener('click',()=>{const url=qrStage.dataset.qrPng;if(!url)return;const a=document.createElement('a');a.href=url;a.download='hb-studio-static-qr.png';a.click()});
 let duration=1500,remaining=duration,timer=null;const clock=$('focusClock'),status=$('focusStatus'),start=$('focusStart');const paint=()=>{if(clock)clock.textContent=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0')};const stop=()=>{clearInterval(timer);timer=null;if(start)start.textContent='Resume'};
 document.querySelectorAll('[data-focus]').forEach(b=>b.addEventListener('click',()=>{stop();duration=Number(b.dataset.focus)*60;remaining=duration;paint();status.textContent='Timer set. Press Start when ready.';start.textContent='Start'}));start?.addEventListener('click',()=>{if(timer){stop();status.textContent='Paused. Resume whenever you like.';return}if(remaining<=0)remaining=duration;start.textContent='Pause';status.textContent='Focus session in progress.';timer=setInterval(()=>{remaining--;paint();if(remaining<=0){stop();status.textContent='Session complete. Take a short break!';start.textContent='Start again';toast('Focus session complete!')}},1000)});$('focusReset')?.addEventListener('click',()=>{stop();remaining=duration;paint();status.textContent='Timer reset.';start.textContent='Start'});paint();
 const canvas=$('faviconCanvas'),ctx=canvas?.getContext('2d');function drawIcon(){if(!ctx)return;const label=$('faviconText').value.trim().slice(0,3)||'HB';ctx.clearRect(0,0,256,256);ctx.fillStyle=$('faviconBg').value;ctx.beginPath();ctx.roundRect(0,0,256,256,48);ctx.fill();ctx.fillStyle=$('faviconFg').value;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 '+(label.length>2?94:122)+'px Arial';ctx.fillText(label,128,133)}['faviconText','faviconBg','faviconFg'].forEach(id=>$(id)?.addEventListener('input',drawIcon));drawIcon();$('downloadFavicon')?.addEventListener('click',()=>{const a=document.createElement('a');a.download='hb-studio-favicon.png';a.href=canvas.toDataURL('image/png');a.click()});
})();


// HB STUDIO BIG UPDATE 2: Markdown Studio and WCAG Contrast Checker
(()=>{
 const $=id=>document.getElementById(id);const md=$('mdInput'),preview=$('mdPreview');
 const escapeHTML=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function renderMarkdown(){if(!md||!preview)return;let source=escapeHTML(md.value);source=source.replace(/^### (.+)$/gm,'<h3>$1</h3>').replace(/^## (.+)$/gm,'<h2>$1</h2>').replace(/^# (.+)$/gm,'<h1>$1</h1>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\[(.+?)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');source=source.split('\n').map(line=>/^<h[1-3]>/.test(line)?line:line.trim()?'<p>'+line+'</p>':'').join('');preview.innerHTML=source||'<span style="opacity:.6">Your formatted preview appears here…</span>'}
 md?.addEventListener('input',renderMarkdown);renderMarkdown();
 function download(name,type,data){const blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 $('downloadMD')?.addEventListener('click',()=>download('hb-studio-notes.md','text/markdown;charset=utf-8',md.value));$('downloadHTML')?.addEventListener('click',()=>download('hb-studio-notes.html','text/html;charset=utf-8','<!doctype html><meta charset="utf-8"><title>My Notes</title><main>'+preview.innerHTML+'</main>'));
 const textColor=$('contrastText'),bgColor=$('contrastBg');function luminance(hex){const rgb=hex.match(/[a-f0-9]{2}/gi).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]}
 function checkContrast(){if(!textColor||!bgColor)return;const a=luminance(textColor.value),b=luminance(bgColor.value),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);$('contrastSample').style.color=textColor.value;$('contrastSample').style.background=bgColor.value;$('contrastRatio').textContent=ratio.toFixed(2)+':1';const normal=ratio>=4.5,large=ratio>=3,aaa=ratio>=7;$('contrastGrade').textContent=aaa?'AAA — excellent':normal?'AA — pass':large?'Large text only — AA':'Needs stronger contrast';$('contrastAdvice').textContent=aaa?'Passes WCAG AA and AAA for normal text.':normal?'Passes WCAG AA for normal text.':large?'Use larger/bolder text only, or improve contrast.':'Increase the difference between the text and background colours.'}
 [textColor,bgColor].forEach(el=>el?.addEventListener('input',checkContrast));checkContrast();
})();


// HB STUDIO — CREATOR PRO SUITE: arcade, local site builder, photo and video FX
(()=>{
 const $=id=>document.getElementById(id);
 const safeText=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 // Arcade game: target hunt + memory sequence
 let gameTimer=null,gameRemaining=30,gameScore=0,gameRunning=false,gameBest=Number(localStorage.getItem('hbGameBest')||0),memoryPattern=[],memoryInput=[],memoryBusy=false;
 $('gameBest').textContent=gameBest;
 function gameFinish(){clearInterval(gameTimer);gameTimer=null;gameRunning=false;$('gameStatus').textContent='Round complete! Final score: '+gameScore+'. Play again to beat your best.';$('gameStart').disabled=false;$('gameStart').textContent='↻ Play again';$('gameArena').innerHTML='<span>ROUND COMPLETE · '+gameScore+' POINTS</span>';gameBest=Math.max(gameBest,gameScore);localStorage.setItem('hbGameBest',gameBest);$('gameBest').textContent=gameBest}
 function setGameScore(n){gameScore=n;$('gameScore').textContent=n;gameBest=Math.max(gameBest,n);$('gameBest').textContent=gameBest;localStorage.setItem('hbGameBest',gameBest)}
 function targetRound(){const arena=$('gameArena');arena.innerHTML='';const target=document.createElement('button');target.className='game-target';target.setAttribute('aria-label','Tap target');const place=()=>{target.style.left=Math.random()*Math.max(0,arena.clientWidth-46)+'px';target.style.top=Math.random()*Math.max(0,arena.clientHeight-46)+'px'};target.onclick=()=>{if(!gameRunning)return;setGameScore(gameScore+1);place()};arena.append(target);place()}
 function memoryRound(){const arena=$('gameArena');arena.innerHTML='';memoryPattern=Array.from({length:4},()=>Math.floor(Math.random()*4));memoryInput=[];const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(2,86px);gap:10px';const pads=[];for(let i=0;i<4;i++){const b=document.createElement('button');b.textContent=String(i+1);b.style.cssText='height:76px;border:1px solid #67e8f9;border-radius:12px;background:#19152e;color:white;font-size:1.5rem';b.onclick=()=>{if(!gameRunning||memoryBusy)return;memoryInput.push(i);b.style.background='#327d91';setTimeout(()=>b.style.background='#19152e',180);if(memoryInput.length===memoryPattern.length){if(memoryInput.every((v,k)=>v===memoryPattern[k])){setGameScore(gameScore+1);memoryBusy=true;$('gameStatus').textContent='Perfect sequence! Next round…';setTimeout(()=>{memoryBusy=false;memoryRound()},500)}else{$('gameStatus').textContent='Sequence missed. Try the next pattern.';memoryBusy=true;setTimeout(()=>{memoryBusy=false;memoryRound()},650)}}};pads.push(b);grid.append(b)}arena.append(grid);$('gameStatus').textContent='Watch the sequence: '+memoryPattern.map(x=>x+1).join(' · ');memoryBusy=true;memoryPattern.forEach((n,k)=>setTimeout(()=>{pads[n].style.background='#327d91';setTimeout(()=>pads[n].style.background='#19152e',240)},k*520+350));setTimeout(()=>{memoryBusy=false;$('gameStatus').textContent='Repeat the four-number sequence.'},memoryPattern.length*520+500)}
 $('gameStart').onclick=()=>{clearInterval(gameTimer);gameRemaining=Number($('gameLength').value);gameScore=0;setGameScore(0);gameRunning=true;memoryBusy=false;$('gameTime').textContent=gameRemaining;$('gameStart').disabled=true;$('gameStart').textContent='Game running…';$('gameStatus').textContent='Game on!';if($('gameMode').value==='memory')memoryRound();else targetRound();gameTimer=setInterval(()=>{gameRemaining--;$('gameTime').textContent=gameRemaining;if(gameRemaining<=0)gameFinish()},1000)};
 // Local template-assisted website builder. User content is escaped before insertion.
 let generatedSite='';
 $('siteGenerate').onclick=()=>{const prompt=$('sitePrompt').value.trim();if(!prompt){$('siteStatus').textContent='Describe your website idea first.';return}const title=(prompt.match(/(?:called|named|for)\s+([\w -]{2,36})/i)?.[1]||prompt.split(/[,.!?]/)[0].slice(0,34)||'My Creative Website').trim();const style=$('siteStyle').value;const themes={neon:['#08091b','#67e8f9','#a78bfa'],minimal:['#f4f5f7','#202534','#667085'],sunset:['#1d1026','#ffb36b','#ff6b9d']};const [bg,accent,accent2]=themes[style];const safeTitle=safeText(title),safePrompt=safeText(prompt);generatedSite='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+safeTitle+'</title><style>*{box-sizing:border-box}body{margin:0;font:16px/1.6 system-ui;background:'+bg+';color:'+(style==='minimal'?'#202534':'#f8f7ff')+'}header{padding:24px 8%;display:flex;justify-content:space-between;border-bottom:1px solid '+accent+'55}a{color:'+accent+';text-decoration:none;margin-left:18px}.hero{padding:80px 8%;max-width:950px;margin:auto}.tag{color:'+accent+';letter-spacing:3px;font-size:12px}h1{font-size:clamp(38px,8vw,76px);line-height:1.05;margin:18px 0}p{max-width:680px;opacity:.82}.btn{display:inline-block;margin-top:20px;padding:12px 20px;border-radius:30px;background:'+accent+';color:#111;font-weight:700}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:16px;padding:0 8% 70px}.card{padding:24px;border:1px solid '+accent2+'77;border-radius:16px;background:'+accent2+'12}</style><header><b>'+safeTitle+'</b><nav><a href="#about">About</a><a href="#work">Explore</a></nav></header><main class="hero"><div class="tag">WELCOME TO THE NEXT LEVEL</div><h1>'+safeTitle+'</h1><p>'+safePrompt+'</p><a class="btn" href="#work">Explore now ↗</a></main><section class="cards" id="work"><article class="card"><h2>Discover</h2><p>Explore ideas, stories and new possibilities.</p></article><article class="card"><h2>Create</h2><p>Turn your imagination into something real.</p></article><article class="card"><h2>Connect</h2><p>Build a community around what you love.</p></article></section></html>';$('sitePreview').srcdoc=generatedSite;$('siteDownload').disabled=false;$('siteStatus').textContent='Starter site generated locally. Edit the prompt and generate again to explore another direction.'};
 $('siteDownload').onclick=()=>{if(!generatedSite)return;const blob=new Blob([generatedSite],{type:'text/html'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='hb-studio-generated-site.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),1200)};
 // Photo FX: draw source and apply canvas filters for actual PNG export.
 const photoCanvas=$('photoCanvas'),pctx=photoCanvas.getContext('2d');let photoImage=null;
 function photoRender(){if(!photoImage)return;const w=photoCanvas.width,h=photoCanvas.height,scale=Math.min(w/photoImage.width,h/photoImage.height);pctx.clearRect(0,0,w,h);pctx.save();pctx.filter='brightness('+ $('photoBright').value+'%) contrast('+ $('photoContrast').value+'%) saturate('+ $('photoSat').value+'%)';const f=$('photoFilter').value;if(f==='vivid')pctx.filter+=' saturate(155%) contrast(112%)';if(f==='cinema')pctx.filter+=' saturate(78%) contrast(125%) sepia(12%)';if(f==='dream')pctx.filter+=' saturate(125%) brightness(108%) blur(.35px)';if(f==='mono')pctx.filter+=' grayscale(100%) contrast(112%)';if(f==='retro')pctx.filter+=' sepia(48%) saturate(120%) contrast(105%)';const dw=photoImage.width*scale,dh=photoImage.height*scale;pctx.drawImage(photoImage,(w-dw)/2,(h-dh)/2,dw,dh);pctx.restore();$('photoCanvas').parentElement.classList.add('has-image')}
 $('photoFile').onchange=()=>{const f=$('photoFile').files?.[0];if(!f)return;if(!f.type.startsWith('image/')){$('photoStatus').textContent='Please choose an image file.';return}const url=URL.createObjectURL(f),img=new Image();img.onload=()=>{photoImage=img;photoRender();$('photoExport').disabled=false;$('photoStatus').textContent='Photo loaded. Adjust the effects, then export PNG.';URL.revokeObjectURL(url)};img.onerror=()=>{$('photoStatus').textContent='Could not open this image.';URL.revokeObjectURL(url)};img.src=url};
 [['photoBright','photoBrightOut'],['photoContrast','photoContrastOut'],['photoSat','photoSatOut']].forEach(([id,out])=>$(id).addEventListener('input',()=>{$(out).textContent=$(id).value+'%';photoRender()}));$('photoFilter').onchange=photoRender;
 $('photoExport').onclick=()=>{if(!photoImage)return;const a=document.createElement('a');a.download='hb-studio-edited-photo.png';a.href=photoCanvas.toDataURL('image/png');a.click();$('photoStatus').textContent='Edited PNG exported.'};
 // Video FX render: capture filtered frames to WebM, applying fade transitions; audio is intentionally omitted.
 const video=$('videoPreview');let videoUrl=null,renderStop=false,renderStream=null;
 const filterMap={none:'none',vivid:'saturate(1.5) contrast(1.12)',cinema:'saturate(.78) contrast(1.25) sepia(.12)',mono:'grayscale(1) contrast(1.12)',retro:'sepia(.48) saturate(1.2) contrast(1.05)'};
 $('videoFile').onchange=()=>{const f=$('videoFile').files?.[0];if(!f)return;if(videoUrl)URL.revokeObjectURL(videoUrl);videoUrl=URL.createObjectURL(f);video.src=videoUrl;video.onloadedmetadata=()=>{$('videoStart').max=video.duration;$('videoEnd').value=video.duration.toFixed(1);$('videoEnd').max=video.duration;$('videoExport').disabled=false;$('videoStatus').textContent='Video ready. Set the trim range and effects, then render.'}};
 function applyVideoPreview(){video.style.filter=filterMap[$('videoFilter').value];video.playbackRate=Number($('videoSpeed').value)}$('videoFilter').onchange=applyVideoPreview;$('videoSpeed').onchange=applyVideoPreview;
 $('videoExport').onclick=async()=>{if(!video.src||!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){$('videoStatus').textContent='This browser does not support WebM recording. Try a recent desktop browser.';return}const start=Math.max(0,Number($('videoStart').value)||0),end=Math.min(video.duration,Number($('videoEnd').value)||video.duration);if(end<=start){$('videoStatus').textContent='End time must be after start time.';return}renderStop=false;$('videoExport').disabled=true;$('videoStop').disabled=false;const canvas=document.createElement('canvas');canvas.width=video.videoWidth||1280;canvas.height=video.videoHeight||720;const ctx=canvas.getContext('2d');renderStream=canvas.captureStream(30);let recorder;try{recorder=new MediaRecorder(renderStream,{mimeType:'video/webm'});}catch{$('videoStatus').textContent='WebM export is not supported in this browser.';$('videoExport').disabled=false;$('videoStop').disabled=true;return}const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.onstop=()=>{renderStream.getTracks().forEach(t=>t.stop());renderStream=null;const blob=new Blob(chunks,{type:'video/webm'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='hb-studio-edited-video.webm';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);$('videoStatus').textContent='Render complete! WebM downloaded (video only, no audio).';$('videoExport').disabled=false;$('videoStop').disabled=true};const chosenFilter=filterMap[$('videoFilter').value],fade=$('videoFade').value,speed=Number($('videoSpeed').value),duration=(end-start)/speed;video.pause();video.currentTime=start;await new Promise(resolve=>{if(Math.abs(video.currentTime-start)<.05)resolve();else video.onseeked=resolve});video.playbackRate=speed;await video.play().catch(()=>{});recorder.start();let raf=0;const draw=()=>{if(renderStop||video.currentTime>=end||video.ended){cancelAnimationFrame(raf);video.pause();if(recorder.state==='recording')recorder.stop();return}const progress=Math.max(0,Math.min(1,(video.currentTime-start)/(end-start)));let alpha=1;if((fade==='in'||fade==='both')&&progress<.12)alpha=Math.min(alpha,progress/.12);if((fade==='out'||fade==='both')&&progress>.88)alpha=Math.min(alpha,(1-progress)/.12);ctx.save();ctx.globalAlpha=Math.max(0,alpha);ctx.filter=chosenFilter;ctx.drawImage(video,0,0,canvas.width,canvas.height);ctx.restore();$('videoStatus').textContent='Rendering… '+Math.min(100,Math.round(progress*100))+'%';raf=requestAnimationFrame(draw)};draw();$('videoStop').onclick=()=>{renderStop=true;video.pause();if(recorder.state==='recording')recorder.stop()};};
})();


// Download a standalone playable mini-game built from the Game Forge settings.
(()=>{const button=document.getElementById('gameBuildDownload');if(!button)return;button.addEventListener('click',()=>{const title=(document.getElementById('gameTitle').value||'My Mini Game').trim().slice(0,36);const mode=document.getElementById('gameMode').value;const safe=title.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));const game=mode==='memory'?`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safe}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#090914;color:white;font:18px system-ui}.box{text-align:center;padding:24px}h1{color:#67e8f9}button{padding:20px;margin:8px;border:1px solid #67e8f9;border-radius:12px;background:#201a3b;color:white;font-size:24px;cursor:pointer}.lit{background:#287f91}</style><main class="box"><h1>${safe}</h1><p>Repeat the sequence. Score: <b id="score">0</b></p><div id="pads"></div><p id="status">Press Start</p><button id="start">Start</button></main><script>let seq=[],input=[],score=0,busy=false;const pads=document.getElementById('pads'),status=document.getElementById('status');for(let i=0;i<4;i++){let b=document.createElement('button');b.textContent=i+1;b.onclick=()=>{if(busy)return;input.push(i);if(input.length===seq.length){if(input.every((v,k)=>v===seq[k])){score++;document.getElementById('score').textContent=score;status.textContent='Correct! Start next round.'}else status.textContent='Not quite. Try again!';busy=true}};pads.append(b)}document.getElementById('start').onclick=()=>{seq=Array.from({length:4},()=>Math.floor(Math.random()*4));input=[];busy=true;status.textContent='Watch: '+seq.map(x=>x+1).join(' · ');setTimeout(()=>{busy=false;status.textContent='Repeat the sequence'},1800)};</script>`: `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safe}</title><style>body{margin:0;min-height:100vh;background:radial-gradient(circle,#262052,#090914 70%);color:white;font:18px system-ui;text-align:center}.wrap{padding:30px}h1{color:#67e8f9}.target{width:60px;height:60px;border:0;border-radius:50%;background:radial-gradient(circle,#fff,#67e8f9 35%,#7654e8 70%);box-shadow:0 0 25px #67e8f9;position:absolute;cursor:pointer}</style><div class="wrap"><h1>${safe}</h1><p>Score: <b id="score">0</b> · Time: <b id="time">30</b></p><button id="start">Start game</button><p>Tap the glowing target as many times as you can!</p></div><script>let score=0,time=30,timer;const t=document.createElement('button');t.className='target';t.hidden=true;document.body.append(t);function move(){t.style.left=Math.random()*(innerWidth-70)+'px';t.style.top=(100+Math.random()*(innerHeight-170))+'px'}t.onclick=()=>{score++;document.getElementById('score').textContent=score;move()};document.getElementById('start').onclick=()=>{clearInterval(timer);score=0;time=30;document.getElementById('score').textContent=0;document.getElementById('time').textContent=30;t.hidden=false;move();timer=setInterval(()=>{time--;document.getElementById('time').textContent=time;if(time<=0){clearInterval(timer);t.hidden=true;alert('Time up! Your score: '+score)}},1000)};</script>`;const blob=new Blob([game],{type:'text/html'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);});})();

// FUTURECORE: live Mission Control dashboard
(()=>{const clock=document.getElementById('missionClock'),date=document.getElementById('missionDate'),uptime=document.getElementById('missionUptime');if(!clock||!date||!uptime)return;const started=Date.now();const pad=n=>String(n).padStart(2,'0');function tick(){const now=new Date();clock.textContent=[pad(now.getHours()),pad(now.getMinutes()),pad(now.getSeconds())].join(':');date.textContent=now.toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'});const elapsed=Math.floor((Date.now()-started)/1000),hours=Math.floor(elapsed/3600),minutes=Math.floor(elapsed%3600/60),seconds=elapsed%60;uptime.textContent=hours?pad(hours)+':'+pad(minutes)+':'+pad(seconds):pad(minutes)+':'+pad(seconds)}tick();setInterval(tick,1000)})();


// PWA install flow: show the control only in a browser, never inside the installed app.
let hbInstallPrompt=null;
const hbInstallButton=document.getElementById('installApp');
if(hbInstallButton){
 const isStandalone=window.matchMedia('(display-mode: standalone)').matches||window.matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
 const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
 const isSafari=isIOS&&/safari/i.test(navigator.userAgent)&&!/crios|fxios|edgios|opios/i.test(navigator.userAgent);
 if(isStandalone){hbInstallButton.hidden=true;}
 else{
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();hbInstallPrompt=event;hbInstallButton.hidden=false;});
  if(isSafari)hbInstallButton.hidden=false;
  hbInstallButton.addEventListener('click',async()=>{
   if(hbInstallPrompt){hbInstallPrompt.prompt();const choice=await hbInstallPrompt.userChoice;hbInstallPrompt=null;if(choice?.outcome==='accepted')hbInstallButton.hidden=true;return}
   if(isSafari)toast('To install HB STUDIO: tap Share, then choose “Add to Home Screen”.');
   else toast('To install HB STUDIO, use your browser menu and choose “Install app” or “Add to Home Screen”.');
  });
  window.addEventListener('appinstalled',()=>{hbInstallPrompt=null;hbInstallButton.hidden=true;});
 }
}
if('serviceWorker' in navigator && location.protocol==='https:'){
 window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(err=>console.warn('Offline app setup unavailable:',err)));
}


// HB STUDIO — PREMIUM MOTION ENGINE
(()=>{
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const topbar=document.querySelector('.topbar');
 const updateTopbar=()=>topbar?.classList.toggle('hb-scrolled',window.scrollY>24);
 updateTopbar();window.addEventListener('scroll',updateTopbar,{passive:true});
 document.querySelectorAll('.hero,.category-launch-head,.category-tile,.hb-engage,.section-heading,.tool-panel,.feature-card,.metric,.quiz-card,.project-row,.promo-frame,.learning-card,.impact-card').forEach((el,index)=>{
  if(el.closest('.hb-intro'))return;
  el.classList.add('hb-reveal');
  if(el.matches('.category-tile,.metric,.feature-card'))el.style.setProperty('--hb-reveal-delay',(index%5)*75+'ms');
 });
 const revealItems=[...document.querySelectorAll('.hb-reveal')];
 if(reduce||!('IntersectionObserver'in window)){revealItems.forEach(el=>el.classList.add('hb-visible'))}
 else{
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('hb-visible');observer.unobserve(entry.target)}
  }),{threshold:.12,rootMargin:'0px 0px -45px 0px'});
  revealItems.forEach(el=>observer.observe(el));
 }
 if(!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  document.querySelectorAll('.category-tile,.feature-card,.tool-panel,.metric,.quiz-card,.promo-frame').forEach(card=>{
   card.classList.add('hb-premium-card');
   card.addEventListener('pointermove',event=>{
    const r=card.getBoundingClientRect(),x=(event.clientX-r.left)/r.width,y=(event.clientY-r.top)/r.height;
    card.style.setProperty('--hb-tilt-x',(x*100)+'%');card.style.setProperty('--hb-tilt-y',(y*100)+'%');
    if(card.matches('.category-tile'))card.style.transform='perspective(900px) rotateX('+((.5-y)*5)+'deg) rotateY('+((x-.5)*6)+'deg) translateY(-5px)';
   });
   card.addEventListener('pointerleave',()=>{card.style.removeProperty('transform');card.style.removeProperty('--hb-tilt-x');card.style.removeProperty('--hb-tilt-y')});
  });
 }
 document.querySelectorAll('main>section').forEach(section=>section.classList.add('hb-page-enter'));
})();


// HB STUDIO — HELP DESK, FEEDBACK EXPORT AND LIVE CONNECTION STATUS
(()=>{
 const open=document.getElementById('hbSupportOpen'),panel=document.getElementById('hbSupportPanel'),close=document.getElementById('hbSupportClose');
 const message=document.getElementById('hbFeedbackText'),kind=document.getElementById('hbFeedbackType'),note=document.getElementById('hbSupportNote'),download=document.getElementById('hbFeedbackDownload');
 const setPanel=show=>{if(!panel)return;panel.hidden=!show;if(show)message?.focus()};
 open?.addEventListener('click',()=>setPanel(panel.hidden));
 close?.addEventListener('click',()=>{setPanel(false);open?.focus()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel&&!panel.hidden){setPanel(false);open?.focus()}});
 document.getElementById('hbSupportFaq')?.addEventListener('click',()=>setPanel(false));
 download?.addEventListener('click',()=>{
  const text=message?.value.trim()||'';
  if(!text){if(note)note.textContent='Please write a short message before downloading.';message?.focus();return}
  const report='HB STUDIO — USER FEEDBACK\nCategory: '+(kind?.value||'General feedback')+'\nDate: '+new Date().toLocaleString()+'\n\n'+text+'\n\nCreated by Himsikhar Baruah.';
  const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='hb-studio-feedback.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  if(note)note.textContent='Feedback file downloaded. You can share it with the HB STUDIO creator. Nothing was sent automatically.';
 });
 const status=document.getElementById('hbConnectionStatus');
 const update=()=>{if(!status)return;const online=navigator.onLine;status.classList.toggle('is-offline',!online);status.querySelector('span').textContent=online?'BROWSER ONLINE':'OFFLINE · LIMITED FEATURES'};
 window.addEventListener('online',update);window.addEventListener('offline',update);update();
})();

 
// HB STUDIO — QUICK SEARCH ACCESS + KEYBOARD RESULT NAVIGATION
(()=>{
 const input=document.getElementById('hbCommandInput');
 const results=document.getElementById('hbCommandResults');
 const backdrop=document.getElementById('hbCommandBackdrop');
 const trigger=document.getElementById('hbSearchButton');
 if(!input||!results||!backdrop||!trigger)return;
 trigger.addEventListener('click',()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true})));
 let active=0;
 const getItems=()=>[...results.querySelectorAll('button')];
 const mark=()=>{
  const items=getItems();
  if(!items.length)return;
  active=(active+items.length)%items.length;
  items.forEach((item,index)=>{
   item.classList.toggle('is-keyboard-active',index===active);
   item.setAttribute('aria-selected',String(index===active));
  });
  items[active].scrollIntoView({block:'nearest'});
 };
 input.addEventListener('input',()=>{active=0;requestAnimationFrame(mark)});
 input.addEventListener('keydown',event=>{
  const items=getItems();
  if(event.key==='ArrowDown'&&items.length){event.preventDefault();active++;mark()}
  else if(event.key==='ArrowUp'&&items.length){event.preventDefault();active--;mark()}
  else if(event.key==='Enter'&&items.length){event.preventDefault();items[active]?.click()}
 });
 results.addEventListener('mousemove',event=>{
  const item=event.target.closest('button');
  if(!item)return;
  const index=getItems().indexOf(item);
  if(index>=0){active=index;mark()}
 });
})();
