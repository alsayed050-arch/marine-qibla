const fs = require('node:fs');
(async () => {
const rows = fs.readFileSync('SunCalc_Candidate_Results.csv','utf8').trim().split(/\r?\n/);
const header = rows.shift().split(',');
const idx = Object.fromEntries(header.map((x,i)=>[x,i]));
const cases = new Map();
for (const line of rows) { const c=line.split(','); const key=[c[idx.location],c[idx.latitude_deg],c[idx.longitude_deg],c[idx.date_local],c[idx.utc_offset_hours]].join('|'); if(!cases.has(key)) cases.set(key,{location:c[idx.location],lat:Number(c[idx.latitude_deg]),lon:Number(c[idx.longitude_deg]),date:c[idx.date_local],tz:Number(c[idx.utc_offset_hours])}); }
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); const results=[];
for (const c of cases.values()) {
 const url=new URL('https://aa.usno.navy.mil/api/rstt/oneday'); url.searchParams.set('date',c.date); url.searchParams.set('coords',c.lat+', '+c.lon); url.searchParams.set('tz',String(c.tz)); url.searchParams.set('ID','MQVAL001');
 let data=null,error=''; for(let attempt=0;attempt<3;attempt++){try{const res=await fetch(url,{headers:{'User-Agent':'MarineQibla-MQVAL001-validation/1.0'}});if(!res.ok)throw new Error('HTTP '+res.status);data=await res.json();if(data.error)throw new Error(JSON.stringify(data.error));break;}catch(e){error=String(e);await sleep(1000*(attempt+1));}}
 if(!data) results.push({...c,error}); else {const sd=data?.properties?.data?.sundata??[];const rise=sd.find(x=>/rise/i.test(x.phen||''))?.time??null;const set=sd.find(x=>/set/i.test(x.phen||''))?.time??null;results.push({...c,apiVersion:data.apiversion||'',rise,set,raw_sundata:sd});}
 await sleep(250);
}
fs.writeFileSync('USNO_Reference_Results.json',JSON.stringify(results,null,2)+'\n');
const csv=['location,latitude_deg,longitude_deg,date_local,utc_offset_hours,usno_sunrise,usno_sunset,status'];
for(const r of results){const q=v=>v==null?'':'\"'+String(v).replaceAll('\"','\"\"')+'\"';csv.push([q(r.location),r.lat,r.lon,r.date,r.tz,q(r.rise),q(r.set),q(r.error||'ok')].join(','));}
fs.writeFileSync('USNO_Reference_Results.csv',csv.join('\n')+'\n');
const failed=results.filter(x=>x.error);const missing=results.filter(x=>!x.error&&(!x.rise||!x.set));
console.log(JSON.stringify({total:results.length,successful:results.length-failed.length,failed:failed.length,missingRiseOrSet:missing.length,results},null,2));
if(failed.length)process.exitCode=1;
})();
