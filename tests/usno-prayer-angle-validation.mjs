const fs=require('node:fs');
const refs=JSON.parse(fs.readFileSync('USNO_Reference_Results.json','utf8'));
const csv=fs.readFileSync('Candidate_Integrated_SolarData.csv','utf8').trim().split(/\r?\n/);
const header=csv.shift().split(',');
const rows=csv.map(line=>{const a=line.split(',');return Object.fromEntries(header.map((k,i)=>[k,a[i]]));});
const methods={Egypt:{fajr:19.5,isha:17.5},MWL:{fajr:18,isha:17},UmmAlQura:{fajr:18.5,isha:null},Karachi:{fajr:18,isha:18},JAKIM:{fajr:18,isha:18}};
const dates=['2026-01-15','2026-03-15','2026-06-15','2026-09-15','2026-12-15'];
const selected=refs.filter(r=>dates.includes(r.date));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let calls=0;
async function sunAt(ms,lat,lon){
 const d=new Date(ms),url=new URL('https://aa.usno.navy.mil/api/celnav');
 url.searchParams.set('date',d.toISOString().slice(0,10));
 url.searchParams.set('time',d.toISOString().slice(11,19)+'.0');
 url.searchParams.set('coords',lat+', '+lon);
 let data=null,last='';
 for(let n=0;n<3;n++){try{const res=await fetch(url,{headers:{'User-Agent':'MarineQibla-MQVAL001-prayer-angle-validation/1.0'}});if(!res.ok)throw Error('HTTP '+res.status);data=await res.json();if(data.error)throw Error(JSON.stringify(data.error));break;}catch(e){last=String(e);await sleep(800*(n+1));}}
 calls++;if(!data)throw Error(last);
 const sun=data?.properties?.data?.find(x=>x.object==='Sun');
 return sun?Number(sun.almanac_data.hc):null;
}
const appMap=new Map(rows.map(r=>[[r.location,r.date,r.method,r.event].join('|'),r]));
const tasks=new Map();
for(const ref of selected){
 for(const [method,p] of Object.entries(methods)){
  for(const event of ['fajr','isha']){
   const angle=p[event];if(angle===null)continue;
   const app=appMap.get([ref.location,ref.date,method,event].join('|'));
   if(!app||app.local_minutes==='')continue;
   const key=[ref.location,ref.date,event,angle].join('|');
   if(!tasks.has(key))tasks.set(key,{ref,event,angle,appMinutes:Number(app.local_minutes),methods:[]});
   tasks.get(key).methods.push(method);
  }
 }
}
const results=[],failures=[];
for(const t of tasks.values()){
 const {ref,event,angle,appMinutes,methods:used}=t;
 const target=-angle;
 const utcGuess=Date.parse(ref.date+'T00:00:00Z')+(appMinutes-ref.tz*60)*60000;
 const before=await sunAt(utcGuess-20*60000,ref.lat,ref.lon);await sleep(180);
 const after=await sunAt(utcGuess+20*60000,ref.lat,ref.lon);await sleep(180);
 const rising=event==='fajr';
 let lo=utcGuess-20*60000,hi=utcGuess+20*60000;
 const bracketed=before!==null&&after!==null&&(rising?before<target&&after>=target:before>=target&&after<target);
 if(!bracketed){
  const row={location:ref.location,date:ref.date,event,angle_deg:angle,methods:used.join(';'),status:'no_usno_crossing_in_40min_bracket',app_local_minutes:appMinutes,before_altitude_deg:before,after_altitude_deg:after};
  results.push(row);failures.push(row);continue;
 }
 for(let n=0;n<8;n++){
  const mid=(lo+hi)/2,alt=await sunAt(mid,ref.lat,ref.lon);await sleep(180);
  if(alt===null){failures.push({location:ref.location,date:ref.date,event,angle_deg:angle,status:'missing_usno_altitude_during_bisection'});break;}
  if(rising?(alt<target):(alt>=target))lo=mid;else hi=mid;
 }
 const a=await sunAt(lo,ref.lat,ref.lon);await sleep(180);
 const b=await sunAt(hi,ref.lat,ref.lon);await sleep(180);
 if(a===null||b===null){continue;}
 const frac=Math.max(0,Math.min(1,(target-a)/(b-a)));
 const root=lo+(hi-lo)*frac;
 const usnoLocal=(root-Date.parse(ref.date+'T00:00:00Z'))/60000+ref.tz*60;
 const diff=appMinutes-usnoLocal;
 const row={location:ref.location,date:ref.date,event,angle_deg:angle,methods:used.join(';'),status:'compared',app_local_minutes:Number(appMinutes.toFixed(4)),usno_local_minutes:Number(usnoLocal.toFixed(4)),signed_difference_min:Number(diff.toFixed(3)),abs_difference_min:Number(Math.abs(diff).toFixed(3)),bracket_width_seconds:((hi-lo)/1000)};
 results.push(row);
 if(Math.abs(diff)>1)failures.push(row);
 await sleep(180);
}
const byEvent={};
for(const event of ['fajr','isha']){
 const a=results.filter(r=>r.event===event&&r.status==='compared');
 byEvent[event]={cases:a.length,over_1_min:a.filter(r=>r.abs_difference_min>1).length,max_abs_min:a.length?Math.max(...a.map(r=>r.abs_difference_min)):null,mean_abs_min:a.length?Number((a.reduce((s,r)=>s+r.abs_difference_min,0)/a.length).toFixed(3)):null};
}
const summary={selected_location_date_cases:selected.length,unique_angle_event_checks:results.length,byEvent,api_calls:calls,failures};
const q=v=>v==null?'':'"'+String(v).replaceAll('"','""')+'"';
const keys=Object.keys(results[0]||{});
fs.writeFileSync('USNO_Prayer_Angle_Detail.csv',[keys.join(','),...results.map(r=>keys.map(k=>q(r[k])).join(','))].join('\n')+'\n');
fs.writeFileSync('USNO_Prayer_Angle_Summary.json',JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify(summary,null,2));
if(failures.length||selected.length!==30||results.length===0)process.exitCode=1;
