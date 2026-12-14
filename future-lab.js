(() => {
'use strict';
const root=document.getElementById('futureLab');
if(!root||root.dataset.ready)return;
root.dataset.ready='1';
const scenarios={
 city:{title:'A smarter, greener city',description:'How might a city improve daily life while respecting people and the environment?',benefits:['More convenient access to shared services','Potentially cleaner public spaces and transport','Better planning when communities help shape decisions'],trade:'Smart infrastructure can require investment, maintenance and data. A design should work for people without smartphones and avoid collecting unnecessary personal information.'},
 energy:{title:'A resilient clean-energy network',description:'How might a community use cleaner energy while keeping power dependable and affordable?',benefits:['Lower pollution when clean sources replace fossil fuels','More options for local energy resilience','Opportunities to teach energy literacy'],trade:'Storage, grid upgrades, land use and material supply all matter. Weather-dependent generation needs careful planning and reliable backup.'},
 transport:{title:'Inclusive future transport',description:'How could people reach school, work and essential services more easily?',benefits:['Improved access for people with different mobility needs','Potentially fewer private-car journeys','More connected neighbourhoods'],trade:'Routes must serve less-connected areas too. Construction, maintenance, fares, safety and accessibility need real community input.'},
 homes:{title:'Comfortable, resilient homes',description:'How might homes stay comfortable while using energy and water thoughtfully?',benefits:['Potentially lower resource use','Better preparation for local weather challenges','Healthier and more comfortable indoor spaces'],trade:'Upfront costs, repairs, local climate, building rules and access for renters all affect whether a design is fair and practical.'},
 ocean:{title:'A responsible ocean-watch network',description:'How could people learn about ocean conditions and support conservation?',benefits:['Earlier awareness of environmental changes','Useful information for education and research','More public understanding of marine ecosystems'],trade:'Monitoring can be expensive and data can be incomplete. Wildlife disturbance, device waste and local knowledge must be considered.'},
 space:{title:'A sustainable space habitat',description:'What systems would people need for a safe, resource-conscious research habitat?',benefits:['Learning about closed-loop resource systems','New research questions in materials and life support','Ideas that may inspire resource efficiency on Earth'],trade:'Radiation, isolation, supply limits, health and extreme engineering challenges make this a research concept—not a practical build plan.'},
 publicai:{title:'Responsible AI for public services',description:'How could digital assistance make public information easier to understand without excluding people?',benefits:['Clearer access to common information','Support for multiple languages and formats','More time for staff to handle complex cases'],trade:'AI can make mistakes or reflect bias. Human review, privacy, accessibility, transparency and a non-digital alternative are essential.'}
};
let selected='city',lastBrief='';
const $=id=>root.querySelector('#'+id);
const escapeHTML=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const fields=['futureName','futurePeople','futureIdea','futureGreen','futureAccess','futureCost','futurePrivacy','futureRisk'];
function updateScenario(){
 const item=scenarios[selected];
 $('futureScenarioTitle').textContent=item.title;
 $('futureScenarioDescription').textContent=item.description;
 root.querySelectorAll('.future-scenario').forEach(btn=>{const active=btn.dataset.scenario===selected;btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',String(active));});
}
root.querySelectorAll('.future-scenario').forEach(btn=>btn.addEventListener('click',()=>{if(!scenarios[btn.dataset.scenario])return;selected=btn.dataset.scenario;updateScenario();$('futureStatus').textContent='Scenario selected. Adjust your priorities and generate a new concept.';}));
[['futureGreen','futureGreenOut'],['futureAccess','futureAccessOut'],['futureCost','futureCostOut'],['futurePrivacy','futurePrivacyOut']].forEach(([input,out])=>$(input).addEventListener('input',()=>{$(out).textContent=Math.max(1,Math.min(5,Number($(input).value)||1))+' / 5';}));
function tradeoff(values){
 const labels=[['Environmental care',values.green],['Accessibility',values.access],['Affordability',values.cost],['Privacy & safety',values.privacy]];
 const high=labels.filter(x=>x[1]>=4).map(x=>x[0].toLowerCase());
 const low=labels.filter(x=>x[1]<=2).map(x=>x[0].toLowerCase());
 let text=high.length?'Your strongest stated priorities are '+high.join(', ')+'. ':'';
 text+=low.length?'Give extra attention to '+low.join(', ')+'. ':'Your priorities are relatively balanced.';
 if(values.cost>=4&&values.green>=4)text+='Look for options that are both resource-conscious and affordable over their full life cycle.';
 if(values.privacy<=2)text+=' Add clear limits on data collection and meaningful human oversight.';
 if(values.access<=2)text+=' Test the idea with people who may otherwise be excluded.';
 return text;
}
function generate(event){
 event.preventDefault();
 const name=$('futureName').value.trim(),idea=$('futureIdea').value.trim();
 if(!name){$('futureStatus').textContent='Please give your concept a name.';$('futureName').focus();return;}
 if(!idea){$('futureStatus').textContent='Add a short description of your idea first.';$('futureIdea').focus();return;}
 const v={green:Number($('futureGreen').value),access:Number($('futureAccess').value),cost:Number($('futureCost').value),privacy:Number($('futurePrivacy').value)};
 Object.keys(v).forEach(k=>v[k]=Math.max(1,Math.min(5,Number.isFinite(v[k])?v[k]:1)));
 const item=scenarios[selected],people=$('futurePeople').value,risk=$('futureRisk').value.trim()||'The concept needs further research, testing and feedback from the people affected.';
 const html='<div class="future-result-head"><div><span class="future-kicker">YOUR FUTURE CONCEPT / '+escapeHTML(selected.toUpperCase())+'</span><h3>'+escapeHTML(name)+'</h3><p>Educational concept brief · Not a validated design</p></div><span class="future-step">DRAFT GENERATED</span></div><div class="future-result-grid"><article class="future-result-card"><b>THE IDEA</b><p>'+escapeHTML(idea)+'</p></article><article class="future-result-card"><b>WHO IT SHOULD BENEFIT</b><p>'+escapeHTML(people)+'</p></article><article class="future-result-card"><b>POSSIBLE OPPORTUNITIES</b><ul>'+item.benefits.map(x=>'<li>'+escapeHTML(x)+'</li>').join('')+'</ul></article><article class="future-result-card"><b>PRIORITY SETTINGS</b><p>Environmental care: '+v.green+'/5<br>Accessibility: '+v.access+'/5<br>Affordability: '+v.cost+'/5<br>Privacy & safety: '+v.privacy+'/5</p></article></div><div class="future-tradeoffs"><b>TRADE-OFF SCANNER / THINK CRITICALLY</b><p>'+escapeHTML(tradeoff(v))+' '+escapeHTML(item.trade)+'</p><p><strong>Your identified limitation:</strong> '+escapeHTML(risk)+'</p></div><div class="future-result-card" style="margin-top:10px"><b>RECOMMENDED NEXT LEARNING STEPS</b><ul><li>Find trustworthy sources about the technology and the problem.</li><li>Ask people with different needs what would make the idea useful and fair.</li><li>Compare at least two alternatives, including a simpler low-cost option.</li><li>List what evidence would be needed before claiming the idea works.</li></ul></div><div class="future-output-actions"><button type="button" class="button primary" id="futureCopy">Copy concept</button><button type="button" class="button secondary" id="futureDownload">Download .txt</button></div>';
 $('futureOutput').innerHTML=html;
 lastBrief='HB FUTURE LAB — '+name+'\nScenario: '+item.title+'\nWho benefits: '+people+'\nIdea: '+idea+'\nPriorities (1–5): Environment '+v.green+', Accessibility '+v.access+', Affordability '+v.cost+', Privacy & safety '+v.privacy+'\nPossible opportunities: '+item.benefits.join('; ')+'\nTrade-offs: '+tradeoff(v)+' '+item.trade+'\nIdentified limitation: '+risk+'\nNext steps: research reliable sources; seek diverse feedback; compare alternatives; identify evidence needed.\n\nEducational concept only. Not a prediction, engineering simulation or validated design.';
 $('futureCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(lastBrief);$('futureStatus').textContent='Concept copied.';}catch(e){$('futureStatus').textContent='Copy is unavailable in this browser. Use Download .txt instead.';}});
 $('futureDownload').addEventListener('click',()=>{const blob=new Blob([lastBrief],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='hb-future-lab-concept.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('futureStatus').textContent='Concept file prepared.';});
 $('futureStatus').textContent='Concept generated. Review the trade-offs before presenting the idea.';
}
$('futureDesignForm').addEventListener('submit',generate);
$('futureReset').addEventListener('click',()=>{$('futureDesignForm').reset();$('futureName').value='Tomorrow City';[['futureGreen','futureGreenOut'],['futureAccess','futureAccessOut'],['futureCost','futureCostOut'],['futurePrivacy','futurePrivacyOut']].forEach(([a,b])=>$(b).textContent=$(a).value+' / 5');$('futureOutput').innerHTML='<div class="future-empty"><span>✧</span><h3>Your future concept will appear here</h3><p>Set your priorities, describe your idea and generate a concept brief with possible benefits and trade-offs.</p></div>';$('futureStatus').textContent='Design reset. Your selected scenario is still '+scenarios[selected].title+'.';});
updateScenario();
})();
