const fs=require('node:fs');
const refs=JSON.parse(fs.readFileSync('USNO_Reference_Results.json','utf8'));
const csv=fs.readFileSync('Candidate_Integrated_SolarData.csv','utf8').trim().split(/\r?\n/);
const h=csv.shift().split(',');const ix=Object.fromEntries(h.map((x,i)=>[x,i]));
const appRows=csv.map(line=>{const a=line.split(',');return Object.fromEntries(h.map((k,i)=>[k,a[i]]));}).filter(r=>r.method==='Egypt'&&r.event==='asr');
const appMap=new Map(appRows.map(r=>[[r.location,r.date].join('|'),r]));
const parseClock=s=>{if(!s)return null;const m=String(s).match(/^(\d{1,2}):(\d{2})$/);return m?Number(m[1])*60+Number(m[2]):null;};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let calls=0;
async function sunAt(ms,lat,lon){const d=new Date(ms);const date=d.toISOString().slice(0,10);const time=d.toISOString().slice(11,19)+'.0';const url=new URL('https://aa.usno.navy.mil/api/celnav');url.searchParams.set('date',date);url.searchParams.set('time',time);url.searchParams.set('coords',lat+', '+lon);let j=null,last='';for(let k=0;k<3;k++){try{const res=await fetch(url);if(!res.ok)throw Error('HTTP '+res.status);j=await res.json();if(j.error)throw Error(JSON.stringify(j.error));break;}catch(e){last=String(e);await sleep(1000*(k+1));}}calls++;if(!j)throw Error(last);const sun=j?.properties?.data?.find(x=>x.object==='Sun');return sun?{hc:sun.almanac_data.hc,dec:sun.almanac_data.dec}:null;}
const results=[];
for(const ref of refs){const app=appMap.get([ref.location,ref.date].join('|'));if(!app)continue;const appMinutes=app.local_minutes===''?null:Number(app.local_minutes);const transit=parseClock(ref.raw_sundata?.find(x=>x.phen==='Upper Transit')?.time);if(transit===null){results.push({location:ref.location,date:ref.date,status:'no_transit_reference',app_minutes:appMinutes});continue;}
const localStart=Date.parse(ref.date+'T00:00:00Z');const transitMs=localStart+(transit-ref.tz*60)*60000;const first=await sunAt(transitMs,ref.lat,ref.lon);await sleep(180);
if(!first){results.push({location:ref.location,date:ref.date,status:'sun_not_listed_at_transit',app_minutes:appMinutes});continue;}
const phi=ref.lat*Math.PI/180,dec=first.dec*Math.PI/180;const target=Math.atan(1/(1+Math.tan(Math.abs(phi-dec))))*180/Math.PI;
let lo=transitMs,hi=transitMs+12*3600000;let low=first.hc;const last=await sunAt(hi,ref.lat,ref.lon);await sleep(180);const high=last?last.hc:-90;
if(low<target){results.push({location:ref.location,date:ref.date,status:'no_asr_crossing',app_minutes:appMinutes,target_altitude_deg:target,transit_hc_deg:low,end_hc_deg:high});continue;}
if(high>=target){results.push({location:ref.location,date:ref.date,status:'no_descending_crossing_in_12h',app_minutes:appMinutes,target_altitude_deg:target,transit_hc_deg:low,end_hc_deg:high});continue;}
for(let n=0;n<10;n++){const mid=(lo+hi)/2;const v=await sunAt(mid,ref.lat,ref.lon);await sleep(180);const alt=v?v.hc:-90;if(alt>=target)lo=mid;else hi=mid;}
const lv=await sunAt(lo,ref.lat,ref.lon);await sleep(180);const hv=await sunAt(hi,ref.lat,ref.lon);await sleep(180);const la=lv?lv.hc:-90,ha=hv?hv.hc:-90;const frac=(target-la)/(ha-la);const root=lo+(hi-lo)*Math.max(0,Math.min(1,frac));const refLocal=(root-localStart)/60000+ref.tz*60;const diff=appMinutes===null?null:appMinutes-refLocal;
results.push({location:ref.location,date:ref.date,status:'reference_available',app_minutes:appMinutes,usno_asr_local_minutes:Number(refLocal.toFixed(4)),signed_app_minus_usno_min:diff===null?null:Number(diff.toFixed(3)),abs_difference_min:diff===null?null:Number(Math.abs(diff).toFixed(3)),target_altitude_deg:Number(target.toFixed(6)),usno_declination_deg:Number(first.dec.toFixed(6))});
await sleep(180);
}
const q=v=>v===null||v===undefined?'':'\"'+String(v).replaceAll('\"','\"\"')+'\"';const keys=Object.keys(results[0]||{});const out=[keys.join(','),...results.map(r=>keys.map(k=>q(r[k])).join(','))];fs.writeFileSync('USNO_Asr_Detail.csv',out.join('\n')+'\n');
const valid=results.filter(x=>x.status==='reference_available'&&x.abs_difference_min!==null);const summary={cases:results.length,reference_available:results.filter(x=>x.status==='reference_available').length,app_unavailable:results.filter(x=>x.app_minutes===null).length,other_status:results.filter(x=>x.status!=='reference_available').map(x=>({location:x.location,date:x.date,status:x.status})),over_1_min:valid.filter(x=>x.abs_difference_min>1).length,max_abs_min:valid.length?Math.max(...valid.map(x=>x.abs_difference_min)):null,mean_abs_min:valid.length?Number((valid.reduce((s,x)=>s+x.abs_difference_min,0)/valid.length).toFixed(3)):null,api_calls:calls};
fs.writeFileSync('USNO_Asr_Summary.json',JSON.stringify({summary,results},null,2)+'\n');console.log(JSON.stringify(summary,null,2));