// Content and media live in a dedicated private storage bucket, never in Git.
const crypto=require('node:crypto');
const bucket='portfolio-private';
const cookieName='gb_study_session';
const lifetime=60*60;
const hash=s=>crypto.createHash('sha256').update(s).digest();
const eq=(a,b)=>typeof a==='string'&&typeof b==='string'&&crypto.timingSafeEqual(hash(a),hash(b));
const signature=(value,key)=>crypto.createHmac('sha256',key).update('gb-study-v1:'+value).digest('base64url');
const cookie=(req)=>(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1);
function authorized(req,pw){const parts=(cookie(req)||'').split('.');return parts.length===3&&/^\d+$/.test(parts[0])&&Number(parts[0])>Date.now()/1000&&Number(parts[0])<=Date.now()/1000+lifetime&&/^[a-f0-9]{32}$/.test(parts[1])&&eq(parts[2],signature(parts[0]+'.'+parts[1],pw));}
function json(res,status,body){res.statusCode=status;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(body));}
const assetPath=s=>typeof s==='string'&&/^media\/[a-zA-Z0-9_-]+\.(?:webp|png|jpg|jpeg|gif|avif)$/.test(s);
const contentType=path=>({webp:'image/webp',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',avif:'image/avif'})[path.split('.').at(-1)];
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store, max-age=0');
 res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
 res.setHeader('X-Content-Type-Options','nosniff');
 const pw=process.env.GB_CASE_STUDY_PASSWORD||'',url=process.env.SUPABASE_URL?.replace(/\/$/,''),key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 try{
  const query=new URL(req.url,'https://localhost').searchParams;
  const preview=query.get('preview'),asset=query.get('asset');
  // Only the two explicitly approved, simulated previews are public. The storage bucket stays private.
  const previewPaths={website:'previews/website.json',connect:'previews/connect.json'};
  if(preview!==null){
   if(req.method!=='GET')return json(res,405,{error:'Method not allowed.'});
   if(!Object.hasOwn(previewPaths,preview)||asset!==null||query.getAll('preview').length!==1||[...query.keys()].some(k=>k!=='preview'))return json(res,404,{error:'Not found.'});
   if(!url||!key)return json(res,503,{error:'Interactive preview storage is not configured yet.'});
   const result=await fetch(url+'/storage/v1/object/authenticated/'+bucket+'/'+previewPaths[preview],{headers:{Authorization:'Bearer '+key,apikey:key},cache:'no-store'});
   if(!result.ok)return json(res,result.status===404?404:503,{error:'Interactive preview is not available yet.'});
   const data=await result.json();
   if(typeof data.html!=='string'||data.html.length>8_000_000||!/^<!doctype html>/i.test(data.html))return json(res,503,{error:'Interactive preview is invalid.'});
   return json(res,200,{html:data.html});
  }
  if(pw.length<20||!url||!key)return json(res,503,{error:'Private case study access is not configured yet.'});
  if(req.method==='POST'){
   const origin=req.headers.origin;
   if(!origin||new URL(origin).host!==req.headers.host)return json(res,403,{error:'Invalid request.'});
   const body=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
   if(typeof body.password!=='string'||body.password.length>512||!eq(body.password,pw))return json(res,401,{error:'Incorrect password.'});
   const value=Math.floor(Date.now()/1000+lifetime)+'.'+crypto.randomBytes(16).toString('hex');
   res.setHeader('Set-Cookie',cookieName+'='+value+'.'+signature(value,pw)+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+lifetime);
   return json(res,200,{ok:true});
  }
  if(req.method!=='GET')return json(res,405,{error:'Method not allowed.'});
  if(!authorized(req,pw))return json(res,401,{error:'Password required.'});
  if(asset!==null&&!assetPath(asset))return json(res,404,{error:'Not found.'});
  const path=asset||'case-study.json';
  const result=await fetch(url+'/storage/v1/object/authenticated/'+bucket+'/'+path,{headers:{Authorization:'Bearer '+key,apikey:key},cache:'no-store'});
  if(!result.ok)return json(res,result.status===404?404:503,{error:asset?'Media unavailable.':'Private case study content is not available yet.'});
  if(asset){res.statusCode=200;res.setHeader('Content-Type',contentType(asset));return res.end(Buffer.from(await result.arrayBuffer()));}
  const project=await result.json();
  if(project.id!=='gb-system-case-study'||!Array.isArray(project.slides)||!Array.isArray(project.tags))return json(res,503,{error:'Private case study content is invalid.'});
  const media={};function scan(v){if(typeof v==='string'&&v.startsWith('private:')&&assetPath(v.slice(8)))media[v]='/api/gb-study?asset='+encodeURIComponent(v.slice(8));else if(v&&typeof v==='object')Object.values(v).forEach(scan)}scan(project);
  return json(res,200,{projects:[project],media});
 }catch{return json(res,503,{error:'Private case study temporarily unavailable.'});}
};
