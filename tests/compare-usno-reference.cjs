const fs=require('node:fs');
const parseCsv=s=>{const [h,...ls]=s.trim().split(/\r?\n/);const keys=h.split(',');return ls.map(line=>{const a=line.split(',');return Object.fromEntries(keys.map((k,i)=>[k,a[i]]));});};
const usno=JSON.parse(fs.readFileSync('USNO_Reference_Results.json','utf8'));
const baseline=parseCsv(fs.readFileSync('SunCalc_Candidate_Results.csv','utf8'));
const byKey=new Map(usno.map(x=>[[x.location,x.date].join('|'),x]));
const parseClock=s=>{if(!s)return null;const m=String(s).match(/([+-]?\d+)d\s*(\d{1,2}):(\d{2})/);if(m)return Number(m[1])*1440+Number(m[2])*60+Number(m[3]);const t=String(s).match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);return t?Number(t[1])*60+Number(t[2])+(Number(t[3]||0)/60):null;};
const reports=[];
for(const row of baseline){const key=[row.location,row.date_local].join('|');const ref=byKey.get(key);if(!ref)continue;const rise=/sunrise/i.test(row.event);const usnoTime=rise?ref.rise:ref.set;const app=parseClock(row.app_local_time);const sun=parseClock(row.suncalc_local_time);const usnoMin=parseClock(usnoTime);const event=rise?'sunrise':'sunset';
 reports.push({location:row.location,date:row.date_local,utc_offset_hours:row.utc_offset_hours,event,app_minutes:app,suncalc_minutes:sun,usno_minutes:usnoMin,app_status:row.app_status,suncalc_status:row.suncalc_status,usno_status:ref.error?'request_error':(usnoMin===null?'unavailable':'available'),app_minus_usno_min:app===null||usnoMin===null?'':Number((app-usnoMin).toFixed(3)),suncalc_minus_usno_min:sun===null||usnoMin===null?'':Number((sun-usnoMin).toFixed(3))});}
const locations=[...new Set(reports.map(x=>x.location))];const summary=[];
for(const location of locations){for(const event of ['sunrise','sunset']){const a=reports.filter(x=>x.location===location&&x.event===event);for(const engine of ['app','suncalc']){const key=engine+'_minus_usno_min';const both=a.filter(x=>x[key]!=='' );const diffs=both.map(x=>Math.abs(x[key]));summary.push({location,event,engine,total:a.length,comparable:both.length,unavailable:a.length-both.length,over_1_min:diffs.filter(x=>x>1).length,max_abs_min:diffs.length?Number(Math.max(...diffs).toFixed(3)):null,mean_abs_min:diffs.length?Number((diffs.reduce((p,c)=>p+c,0)/diffs.length).toFixed(3)):null});}}}
const toCsv=arr=>{if(!arr.length)return '';const keys=Object.keys(arr[0]);const q=v=>v===null||v===undefined?'':'\"'+String(v).replaceAll('\"','\"\"')+'\"';return [keys.join(','),...arr.map(x=>keys.map(k=>q(x[k])).join(','))].join('\n')+'\n';};
fs.writeFileSync('USNO_Comparison_Detail.csv',toCsv(reports));fs.writeFileSync('USNO_Comparison_Summary.csv',toCsv(summary));
const total={rows:reports.length,summary,usno_missing:usno.filter(x=>!x.error&&(!x.rise||!x.set)).map(x=>({location:x.location,date:x.date,rise:x.rise,set:x.set,raw_sundata:x.raw_sundata}))};
fs.writeFileSync('USNO_Comparison_Report.json',JSON.stringify(total,null,2)+'\n');
console.log(JSON.stringify(total,null,2));