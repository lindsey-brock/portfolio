// Public access is limited to the offline portfolio prototypes.
const previewPaths=Object.freeze({website:'previews/website.json',connect:'previews/connect.json',installer:'previews/installer.json'});
// Presentation fixes for the archived offline demos stored outside the repository.
const previewPresentation={
 connect:[
  [".quick-item{display:flex;align-items:center;gap:12px;", ".quick-item{display:flex;align-items:center;gap:8px;"],
  ["padding:12px 14px;cursor:pointer}.quick-item:hover", "padding:12px 8px;cursor:pointer}.quick-item:hover"],
  [".quick-icon{width:38px;height:38px;", ".quick-icon{width:32px;height:32px;"],
  [".quick-text{display:grid;min-width:0}", ".quick-text{display:grid;min-width:0;overflow-wrap:anywhere}"],
  ["label:\"Automazioni\"", "label:\"Scenari\""],
  ["Automazioni attive", "Scenari attivi"],
  [" automazioni attive su ", " scenari attivi su "],
  ["Nuova automazione", "Nuovo scenario"],
  ["Modifica automazione", "Modifica scenario"],
  ["Salva automazione", "Salva scenario"]
 ],
 installer:[
  ["['automations','Automazioni']", "['automations','Scenari']"],
  ["dashboardAccordion('Cosa può controllare il cliente',", "dashboardAccordion('Controlli',"],
  ["dashboardAccordion('Cosa vede il cliente',displays+group('readings')", "dashboardAccordion('Visualizzazione stato impianto',displays+group('readings')"],
  ["dashboardAccordion('Cosa vede il cliente',dashboardPointsByRoom(points)", "dashboardAccordion(({hvac:'Visualizzazione stato set point',lighting:'Visualizzazione stato luci'}[clientSection]??'Cosa vede il cliente'),dashboardPointsByRoom(points)"],
  ["Automazione salvata.", "Scenario salvato."],
  ["Crea automazione", "Crea scenario"],
  ["Nuova automazione", "Nuovo scenario"],
  [" automazioni attive su ", " scenari attivi su "],
  ["Automazione · ", "Scenario · "],
  ["Automazione disattivata", "Scenario disattivato"],
  ["Automazione attivata", "Scenario attivato"],
  ["quali automazioni il cliente", "quali scenari il cliente"],
  [".overview-status strong{display:block}", ".overview-status>div{min-width:0;overflow-wrap:anywhere}\n .overview-status strong{display:block}"]
 ]
};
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
  const html=(previewPresentation[view]??[]).reduce((markup,[before,after])=>markup.replaceAll(before,after),data.html);
  return json(res,200,{html});
 }catch{return json(res,503,{error:'Interactive preview storage temporarily unavailable.'});}
};
