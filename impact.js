// HB STUDIO Innovation Hub: private, device-local study planner and eco checklist.
(()=>{'use strict';
 const $=id=>document.getElementById(id);
 const taskKey='hbStudyTasksV1',ecoKey='hbEcoActionsV1';
 let tasks=[];try{tasks=JSON.parse(localStorage.getItem(taskKey)||'[]');if(!Array.isArray(tasks))tasks=[]}catch{tasks=[]}
 const list=$('studyTaskList'),form=$('studyTaskForm'),input=$('studyTaskInput');
 function saveTasks(){localStorage.setItem(taskKey,JSON.stringify(tasks));renderTasks()}
 function renderTasks(){if(!list)return;list.replaceChildren();tasks.forEach((task,index)=>{const row=document.createElement('div');row.className='study-task'+(task.done?' done':'');const check=document.createElement('input');check.type='checkbox';check.checked=!!task.done;check.setAttribute('aria-label','Mark task complete');check.addEventListener('change',()=>{tasks[index].done=check.checked;saveTasks()});const label=document.createElement('span');label.textContent=task.text;const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';remove.addEventListener('click',()=>{tasks.splice(index,1);saveTasks()});row.append(check,label,remove);list.append(row)});const completed=tasks.filter(t=>t.done).length;if($('studyTaskSummary'))$('studyTaskSummary').textContent=tasks.length?completed+' of '+tasks.length+' tasks completed. Saved on this device.':'No tasks yet. Add your first study task.'}
 form?.addEventListener('submit',e=>{e.preventDefault();const text=input.value.trim();if(!text)return;tasks.push({text,done:false});input.value='';saveTasks()});renderTasks();
 let eco={};try{eco=JSON.parse(localStorage.getItem(ecoKey)||'{}')}catch{}
 const boxes=[...document.querySelectorAll('[data-eco]')];
 function renderEco(){let count=0;boxes.forEach(box=>{box.checked=!!eco[box.dataset.eco];if(box.checked)count++});if($('ecoProgress'))$('ecoProgress').textContent=count+' of '+boxes.length+' actions completed';if($('ecoProgressBar'))$('ecoProgressBar').style.width=(boxes.length?count/boxes.length*100:0)+'%'}
 boxes.forEach(box=>box.addEventListener('change',()=>{eco[box.dataset.eco]=box.checked;localStorage.setItem(ecoKey,JSON.stringify(eco));renderEco()}));renderEco();
})();