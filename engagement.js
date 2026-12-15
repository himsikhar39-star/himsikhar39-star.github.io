(()=>{'use strict';
const missions=[
{icon:'⚡',title:'Invent something useful',text:'Think of one small problem at school or at home and design a simple digital solution.',href:'?category=technology'},
{icon:'🌍',title:'Make a planet-friendly idea',text:'Create a simple idea that could help your neighbourhood reduce waste or save resources.',href:'?category=impact'},
{icon:'🎮',title:'Design a mini game',text:'Imagine a game that teaches someone a new skill. Give it a goal, a challenge and a reward.',href:'?category=creative'},
{icon:'🧠',title:'Learn one surprising thing',text:'Explore a science or space topic, then explain what you learned in your own words.',href:'?category=knowledge'},
{icon:'💡',title:'Build a tiny website',text:'Turn an idea into a one-page website with a clear purpose and a helpful feature.',href:'?category=technology'},
{icon:'📅',title:'Organise a big idea',text:'Break a project into three small steps and decide what you can finish first.',href:'?category=productivity'}
];
const $=id=>document.getElementById(id);
let last=-1;
function nextMission(){let n=Math.floor(Math.random()*missions.length);if(missions.length>1&&n===last)n=(n+1)%missions.length;last=n;const m=missions[n];$('hbChallengeIndex').textContent='MISSION '+String(n+1).padStart(2,'0');$('hbChallengeIcon').textContent=m.icon;$('hbChallengeTitle').textContent=m.title;$('hbChallengeText').textContent=m.text;$('hbChallengeGo').href=m.href;const card=$('hbEngage');card?.classList.remove('hb-engage-refresh');void card?.offsetWidth;card?.classList.add('hb-engage-refresh')}
$('hbNewChallenge')?.addEventListener('click',nextMission);
$('hbShareStudio')?.addEventListener('click',async()=>{const data={title:'HB STUDIO',text:'Explore HB STUDIO — a creative space to learn, build, organise and make useful digital projects.',url:'https://himsikhar39-star.github.io/'};const status=$('hbShareStatus');try{if(navigator.share){await navigator.share(data);status.textContent='Thanks for sharing!'}else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(data.url);status.textContent='Website link copied! Share it with a friend.'}else{status.textContent='Copy this link: himsikhar39-star.github.io'}}catch(e){if(e.name!=='AbortError')status.textContent='You can share: himsikhar39-star.github.io'}});
nextMission();
})();