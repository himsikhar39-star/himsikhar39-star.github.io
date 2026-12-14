// HB STUDIO My Project Workspace — project records stay in this browser.
(()=>{'use strict';
 const $=id=>document.getElementById(id),key='hbProjectLogV1';
 let projects=[];try{const parsed=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(parsed))projects=parsed}catch{}
 const list=$('projectLogList'),form=$('projectLogForm');
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function persist(){try{localStorage.setItem(key,JSON.stringify(projects));render()}catch{$('projectLogProgress').textContent='Browser storage is full or unavailable. Export your records and remove older entries.'}}
 function render(){
  if(!list)return;list.replaceChildren();
  const total=projects.length,done=projects.filter(p=>p.stage==='Completed').length;
  $('projectLogCount').textContent=total+' project'+(total===1?'':'s');
  $('projectLogProgress').textContent=total?done+' completed · '+(total-done)+' in progress':'Start by recording an idea.';
  if(!total){const empty=document.createElement('p');empty.className='project-log-empty';empty.textContent='Your project space is ready. Save your first idea above.';list.append(empty);return}
  projects.slice().reverse().forEach(p=>{
   const card=document.createElement('article');card.className='project-log-card';
   const top=document.createElement('div');top.className='project-log-card-top';
   const title=document.createElement('h4');title.textContent=p.name;
   const badge=document.createElement('span');badge.className='project-log-badge';badge.textContent=p.stage;
   top.append(title,badge);
   const meta=document.createElement('p');meta.className='project-log-meta';meta.textContent=p.category+' · Saved '+new Date(p.created).toLocaleDateString();
   const desc=document.createElement('p');desc.className='project-log-description';desc.textContent=p.description||'No description added yet.';
   const controls=document.createElement('div');controls.className='project-log-controls';
   const stage=document.createElement('select');stage.setAttribute('aria-label','Update project stage');
   ['Idea','Planning','Building','Testing','Completed'].forEach(s=>{const o=document.createElement('option');o.value=s;o.textContent='Stage: '+s;o.selected=s===p.stage;stage.append(o)});
   stage.addEventListener('change',()=>{const found=projects.find(x=>x.id===p.id);if(found){found.stage=stage.value;persist()}});
   const remove=document.createElement('button');remove.type='button';remove.className='button secondary';remove.textContent='Remove';remove.addEventListener('click',()=>{if(confirm('Remove this project from this device?')){projects=projects.filter(x=>x.id!==p.id);persist()}});
   controls.append(stage,remove);card.append(top,meta,desc,controls);list.append(card);
  });
 }
 form?.addEventListener('submit',e=>{e.preventDefault();const name=$('projectLogName').value.trim();if(!name)return;projects.push({id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),name,category:$('projectLogCategory').value,stage:$('projectLogStage').value,description:$('projectLogDescription').value.trim(),created:new Date().toISOString()});form.reset();persist()});
 $('projectLogExport')?.addEventListener('click',()=>{const blob=new Blob([JSON.stringify({app:'HB STUDIO',exportedAt:new Date().toISOString(),projects},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='hb-studio-projects-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)});
 $('projectLogClear')?.addEventListener('click',()=>{if(projects.length&&confirm('Clear every saved project from this browser? Export a backup first if you need one.')){projects=[];persist()}});
 render();
})();