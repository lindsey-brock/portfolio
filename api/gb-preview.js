// Public access is limited to the offline portfolio prototypes.
const previewPaths=Object.freeze({website:'previews/website.json',connect:'previews/connect.json',installer:'previews/installer.json'});
function json(res,status,body){res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(body));}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store, max-age=0');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
 if(req.method!=='GET')return json(res,405,{error:'Method not allowed.'});
 const query=new URL(req.url,'https://localhost').searchParams,view=query.get('view');
 if(!Object.hasOwn(previewPaths,view)||query.getAll('view').length!==1||[...query.keys()].some(k=>k!=='view'))return json(res,404,{error:'Preview not found.'});
 const url=process.env.SUPABASE_URL?.trim().replace(/\/$/,''),key=process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
 if(!url||!key)return json(res,503,{error:'Preview storage is not configured.'});
 try{
  const result=await fetch(url+'/storage/v1/object/authenticated/portfolio-private/'+previewPaths[view],{headers:{Authorization:'Bearer '+key,apikey:key},cache:'no-store'});
  if(!result.ok)return json(res,result.status===404?404:503,{error:'Interactive preview unavailable.'});
  const data=await result.json();
  if(typeof data.html!=='string'||data.html.length>8_000_000||!/^<!doctype html>/i.test(data.html))return json(res,503,{error:'Invalid interactive preview.'});
  return json(res,200,{html:data.html});
 }catch{return json(res,503,{error:'Interactive preview storage temporarily unavailable.'});}
};
