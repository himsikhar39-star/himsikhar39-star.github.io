/* HB STUDIO — GRAPHIC DESIGN CANVAS
   Local-first poster, thumbnail and social graphic creator. */
(()=>{'use strict';
 const $=id=>document.getElementById(id);
 const canvas=$('hbDesignCanvas');if(!canvas)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const fields={format:$('hbDesignFormat'),title:$('hbDesignTitle'),subtitle:$('hbDesignSubtitle'),tag:$('hbDesignTag'),bg:$('hbDesignBg'),accent:$('hbDesignAccent'),style:$('hbDesignStyle')};
 const status=$('hbDesignStatus'),dimensions=$('hbDesignDimensions');
 const sizes={square:[1200,1200],landscape:[1200,675],story:[1080,1920]};
 const defaults={format:'square',title:'MAKE YOUR IDEAS REAL',subtitle:'Create something extraordinary.',tag:'HB STUDIO · CREATIVE LAB',bg:'#10152c',accent:'#67e8f9',style:'aurora'};
 let backgroundImage=null,syncTimer=null,designTouched=false;
 function syncVault(){if(!designTouched||!window.HBProjectVault?.upsert)return;const c=config();window.HBProjectVault.upsert('creator-studio-main',{name:c.title||'Untitled graphic design',category:'Design',description:'Graphic design canvas · '+c.format+' format · '+c.style+' style',content:'HB GRAPHIC DESIGN CANVAS\n\nTitle: '+c.title+'\nSupporting text: '+c.subtitle+'\nLabel: '+c.tag+'\nFormat: '+c.format+'\nBackground: '+c.bg+'\nAccent: '+c.accent+'\nStyle: '+c.style+'\n\nNote: Canvas settings are saved here. Uploaded background images are not embedded in the Vault entry; add them again in Creator Studio if needed.'})}
 const storageKey='hbCreatorCanvasV1';
 const rounded=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r)};
 const wrap=(text,maxWidth,font)=>{ctx.font=font;const words=String(text||'').split(/\s+/),lines=[];let line='';for(const word of words){const test=line?line+' '+word:word;if(line&&ctx.measureText(test).width>maxWidth){lines.push(line);line=word}else line=test}if(line)lines.push(line);return lines};
 function draw(){
  const [w,h]=sizes[fields.format.value]||sizes.square;canvas.width=w;canvas.height=h;dimensions.textContent=w+' × '+h;
  ctx.fillStyle=fields.bg.value;ctx.fillRect(0,0,w,h);
  if(backgroundImage){const scale=Math.max(w/backgroundImage.width,h/backgroundImage.height),iw=backgroundImage.width*scale,ih=backgroundImage.height*scale;ctx.save();ctx.globalAlpha=.38;ctx.drawImage(backgroundImage,(w-iw)/2,(h-ih)/2,iw,ih);ctx.restore();ctx.fillStyle=fields.bg.value+'99';ctx.fillRect(0,0,w,h)}
  const accent=fields.accent.value,style=fields.style.value;
  if(style==='aurora'){const g=ctx.createRadialGradient(w*.78,h*.18,10,w*.78,h*.18,w*.75);g.addColorStop(0,accent+'88');g.addColorStop(1,fields.bg.value+'00');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);const g2=ctx.createRadialGradient(w*.08,h*.88,0,w*.08,h*.88,w*.58);g2.addColorStop(0,'#8b5cf655');g2.addColorStop(1,'#8b5cf600');ctx.fillStyle=g2;ctx.fillRect(0,0,w,h)}
  if(style==='grid'){ctx.save();ctx.strokeStyle=accent+'22';ctx.lineWidth=1;for(let x=0;x<w;x+=48){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}for(let y=0;y<h;y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}ctx.restore()}
  if(style==='orbit'){ctx.save();ctx.strokeStyle=accent+'55';ctx.lineWidth=Math.max(2,w*.002);[.18,.28,.39].forEach(r=>{ctx.beginPath();ctx.arc(w*.82,h*.24,w*r,0,Math.PI*2);ctx.stroke()});ctx.restore()}
  const margin=w*.085,tagY=h*.13,titleSize=Math.round(Math.min(w,h)*(fields.format.value==='story'?.105:.105)),lineHeight=titleSize*1.12;
  ctx.fillStyle=accent;ctx.font='800 '+Math.round(Math.min(w,h)*.023)+'px Arial';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText((fields.tag.value||'HB STUDIO').toUpperCase().slice(0,36),margin,tagY);
  ctx.fillStyle=accent;rounded(margin,tagY+Math.min(w,h)*.045,Math.min(w*.16,130),Math.max(5,w*.006),8);ctx.fill();
  const title=wrap(fields.title.value||'YOUR TITLE',w-margin*2,'900 '+titleSize+'px Arial');
  let titleY=fields.format.value==='story'?h*.39:fields.format.value==='landscape'?h*.46:h*.43;
  const maxLines=fields.format.value==='story'?5:4;
  title.slice(0,maxLines).forEach((line,i)=>{ctx.fillStyle='#ffffff';ctx.font='900 '+titleSize+'px Arial';ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.shadowColor=accent+'55';ctx.shadowBlur=style==='minimal'?0:22;ctx.fillText(line,margin,titleY+i*lineHeight,w-margin*2);ctx.shadowBlur=0});
  const subY=titleY+Math.min(title.length,maxLines)*lineHeight+Math.min(w,h)*.045;
  const subSize=Math.round(Math.min(w,h)*.035),subLines=wrap(fields.subtitle.value||'',w*.78,'500 '+subSize+'px Arial');
  ctx.fillStyle='#d9e3f4';ctx.font='500 '+subSize+'px Arial';ctx.textBaseline='alphabetic';subLines.slice(0,4).forEach((line,i)=>ctx.fillText(line,margin,subY+i*subSize*1.55,w*.82));
  ctx.fillStyle='#ffffff99';ctx.font='700 '+Math.round(Math.min(w,h)*.018)+'px Arial';ctx.fillText('IMAGINE  ·  CREATE  ·  INNOVATE',margin,h-margin*.55);
  ctx.fillStyle=accent;ctx.fillRect(margin,h-margin*.34,w-margin*2,Math.max(3,w*.003));
  if(style==='minimal'){ctx.strokeStyle=accent+'88';ctx.lineWidth=3;ctx.strokeRect(margin*.55,margin*.55,w-margin*1.1,h-margin*1.1)}
 }
 const templates={
  neon:{format:'square',title:'LAUNCH YOUR NEXT IDEA',subtitle:'A new creative project starts here.',tag:'HB STUDIO · CREATOR LAB',bg:'#0b1020',accent:'#67e8f9',style:'aurora'},
  study:{format:'story',title:'LEARN SOMETHING NEW',subtitle:'Small steps. Big progress.',tag:'HB STUDIO · LEARNING ARENA',bg:'#111827',accent:'#a78bfa',style:'grid'},
  event:{format:'landscape',title:'YOU ARE INVITED',subtitle:'A moment to learn, create and connect.',tag:'HB STUDIO · EVENT',bg:'#15102a',accent:'#f0abfc',style:'orbit'},
  planet:{format:'square',title:'MAKE A POSITIVE IMPACT',subtitle:'Think responsibly. Start with one useful idea.',tag:'HB STUDIO · COMMUNITY & PLANET',bg:'#0b1b18',accent:'#4ade80',style:'grid'},
  portfolio:{format:'landscape',title:'MY CREATIVE PORTFOLIO',subtitle:'Selected ideas, projects and experiments.',tag:'DESIGN · BUILD · INNOVATE',bg:'#111827',accent:'#fbbf24',style:'minimal'}
 };
 $('hbDesignTemplate').addEventListener('change',()=>{const t=templates[$('hbDesignTemplate').value];if(!t)return;Object.entries(t).forEach(([key,value])=>{if(fields[key])fields[key].value=value});designTouched=true;draw();clearTimeout(syncTimer);syncTimer=setTimeout(syncVault,250);status.textContent='Template applied. Customise the text and colours, then save your artwork to Vault.'});
 function config(){return Object.fromEntries(Object.entries(fields).map(([key,el])=>[key,el.value]))}
 Object.values(fields).forEach(el=>el.addEventListener('input',()=>{designTouched=true;draw();clearTimeout(syncTimer);syncTimer=setTimeout(syncVault,500)}));
 $('hbDesignImage').addEventListener('change',()=>{const file=$('hbDesignImage').files?.[0];backgroundImage=null;if(!file){draw();return}if(!file.type.startsWith('image/')){status.textContent='Please choose an image file.';return}if(file.size>12*1024*1024){status.textContent='Please choose an image smaller than 12 MB.';return}const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{backgroundImage=img;URL.revokeObjectURL(url);draw();designTouched=true;clearTimeout(syncTimer);syncTimer=setTimeout(syncVault,350);status.textContent='Background image added. It stays on this device.'};img.onerror=()=>{URL.revokeObjectURL(url);status.textContent='Could not open that image.'};img.src=url});
 $('hbDesignExport').addEventListener('click',()=>{try{draw();canvas.toBlob(blob=>{if(!blob){status.textContent='PNG export failed. Try again.';return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='hb-studio-design-'+fields.format.value+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);status.textContent='High-resolution PNG exported successfully.'},'image/png')}catch{status.textContent='Could not export this design.'}});
 $('hbDesignSaveVault').addEventListener('click',()=>{try{draw();const data=canvas.toDataURL('image/jpeg',.82);const title=(fields.title.value||'HB Creator Studio artwork').trim().slice(0,70);const saved=window.HBProjectVault?.saveGeneratedImage(title,'Created in HB Creator Studio · '+fields.format.value+' format · '+(fields.style.value||'custom')+' style',data);status.textContent=saved?'Artwork saved to HB PROJECT VAULT.':'Could not save artwork. Open the Vault or check available browser storage.'}catch{status.textContent='Could not save artwork. Try exporting the PNG instead.'}});
 $('hbDesignSave').addEventListener('click',()=>{try{localStorage.setItem(storageKey,JSON.stringify(config()));designTouched=true;syncVault();status.textContent='Design settings saved on this device and linked to Project Vault. Background images are not included.'}catch{status.textContent='Could not save settings. Device storage may be full.'}});
 $('hbDesignReset').addEventListener('click',()=>{Object.entries(defaults).forEach(([key,value])=>fields[key].value=value);designTouched=true;backgroundImage=null;$('hbDesignImage').value='';try{localStorage.removeItem(storageKey)}catch{}draw();status.textContent='Design settings reset.'});
 try{const saved=JSON.parse(localStorage.getItem(storageKey)||'null');if(saved&&typeof saved==='object')Object.entries(defaults).forEach(([key,value])=>{if(typeof saved[key]==='string'&&fields[key])fields[key].value=saved[key]})}catch{}
 draw();
})();