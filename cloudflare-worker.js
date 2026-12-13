/* Cloudflare Worker starter for HB STUDIO AI.
 * Add OPENAI_API_KEY only after configuring Cloudflare rate limits.
 * Never put provider secrets in frontend files or GitHub.
 */
const SITE_ORIGIN = "https://himsikhar39-star.github.io";
const cors = {
  "Access-Control-Allow-Origin": SITE_ORIGIN,
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
};
function json(data, status=200) {
  return new Response(JSON.stringify(data), {status, headers:{...cors,"Content-Type":"application/json"}});
}
export default {
 async fetch(request, env) {
  const origin=request.headers.get("Origin");
  if(origin && origin!==SITE_ORIGIN) return new Response("Forbidden",{status:403});
  const url=new URL(request.url);
  if(request.method==="OPTIONS") return new Response(null,{headers:cors});
  if(url.pathname==="/health" && request.method==="GET") return json({ok:true,service:"HB AI backend"});
  if(!env.OPENAI_API_KEY) return json({error:"Backend is missing its OPENAI_API_KEY secret."},500);
  if(request.method!=="POST") return json({error:"Method not allowed."},405);
  let body;
  try { body=await request.json(); } catch { return json({error:"Invalid JSON request."},400); }
  if(url.pathname==="/chat") {
   if(!Array.isArray(body.messages) || !body.messages.length) return json({error:"Send a conversation in messages."},400);
   const messages=body.messages.slice(-20).map(m=>({role:m.role==="assistant"?"assistant":"user",content:String(m.content||"").slice(0,12000)}));
   const upstream=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"Authorization":"Bearer "+env.OPENAI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:env.OPENAI_CHAT_MODEL||"gpt-4.1-mini",messages,temperature:0.7})});
   const data=await upstream.json().catch(()=>({}));
   if(!upstream.ok) return json({error:data.error?.message||"Chat provider request failed."},upstream.status);
   return json({reply:data.choices?.[0]?.message?.content||""});
  }
  if(url.pathname==="/image") {
   const prompt=String(body.prompt||"").trim().slice(0,3000);
   if(!prompt) return json({error:"Add an image prompt."},400);
   const allowed=["1024x1024","1536x1024","1024x1536"];
   const size=allowed.includes(body.size)?body.size:"1024x1024";
   const upstream=await fetch("https://api.openai.com/v1/images/generations",{method:"POST",headers:{"Authorization":"Bearer "+env.OPENAI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:env.OPENAI_IMAGE_MODEL||"gpt-image-1",prompt,size,n:1})});
   const data=await upstream.json().catch(()=>({}));
   if(!upstream.ok) return json({error:data.error?.message||"Image provider request failed."},upstream.status);
   return json({image:data.data?.[0]?.b64_json||null});
  }
  if(url.pathname==="/video") return json({error:"Video generation is not configured. Connect a video-generation provider and add its server-side integration first."},501);
  return json({error:"Route not found."},404);
 }
};