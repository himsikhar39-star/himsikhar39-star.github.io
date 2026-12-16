/* HB STUDIO category routing */
(()=>{
 const categories={
  technology:{title:"Technology & Innovation",accent:"#67e8f9",eyebrow:"BUILD · CODE · INVENT",description:"Explore hands-on technology spaces, from 3D design and coding to circuits, AI and invention.",sections:["studio","circuits","coding","hbAiSection","inventionWorkshop","futureLab","siteAuditLab"]},
  ai:{title:"HB AI",accent:"#67e8f9",eyebrow:"ASK · LEARN · CREATE",description:"Your dedicated AI workspace. Ask questions, explore ideas, get coding help and learn with HB AI.",sections:["hbAiSection"]},
  knowledge:{title:"World Knowledge",accent:"#a78bfa",eyebrow:"DISCOVER · UNDERSTAND · GROW",description:"Explore the world through science, nature, space, practical learning and interactive knowledge.",sections:["world","learn","learningArena","globalKnowledge"]},
  creative:{title:"Creative Laboratory",accent:"#f0abfc",eyebrow:"IMAGINE · DESIGN · CREATE",description:"Turn ideas into visuals and useful creations with the creator toolbox and showcase spaces.",sections:["promo","toolbox"]},
  productivity:{title:"Productivity Centre",accent:"#fbbf24",eyebrow:"FOCUS · ORGANISE · FINISH",description:"Plan projects, build better habits and keep your ideas moving forward.",sections:["dashboard","mission","commandDeck","studioSuite","collaborationHub"]},
  impact:{title:"Community & Planet",accent:"#4ade80",eyebrow:"CARE · CONTRIBUTE · IMPROVE",description:"Explore ways to support communities, understand environmental challenges and design positive ideas.",sections:["communityImpact","impact"]}
 };
 const params=new URLSearchParams(location.search);
 const key=params.get("category");
 const selected=categories[key];
 const head=document.getElementById("categoryPageHead");
 const nav=document.getElementById("mainNav");
 if(selected){
  document.body.classList.add("category-mode");
  document.title=selected.title+" | HB STUDIO";
  document.querySelectorAll("main>section").forEach(section=>{
   const visible=selected.sections.includes(section.id);
   section.dataset.categoryVisible=visible?"true":"false";
   section.hidden=!visible;
  });
  const count=selected.sections.length;
  head.style.setProperty("--category-accent",selected.accent);
  head.innerHTML='<div class="category-page-topline"><a class="category-back" href="/#categories">← All categories</a><span class="category-page-count">'+String(count).padStart(2,"0")+' SPACES IN THIS WORLD</span></div><div class="eyebrow">'+selected.eyebrow+'</div><h1>'+selected.title.split(" ").slice(0,-1).join(" ")+' <span>'+selected.title.split(" ").slice(-1)+'</span></h1><p>'+selected.description+'</p>';
  const home=nav?.querySelector(".nav-home"); if(home)home.href="/";
  const categoriesLink=nav?.querySelector(".nav-categories"); if(categoriesLink)categoriesLink.href="/#categories";
  window.scrollTo(0,0);
 }else{document.body.classList.add("launchpad-mode");}
 if(!selected&&key){
  history.replaceState(null,"",location.pathname+"#categories");
 }
 document.querySelectorAll(".category-tile").forEach(tile=>{
  tile.addEventListener("click",()=>{tile.setAttribute("aria-label","Open "+tile.querySelector("strong").textContent)});
 });
})();
