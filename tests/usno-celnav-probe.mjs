const url=new URL('https://aa.usno.navy.mil/api/celnav');
url.searchParams.set('date','2026-01-15');url.searchParams.set('time','05:23:00.0');url.searchParams.set('coords','3.141, 101.687');
const r=await fetch(url);if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();console.log(JSON.stringify(j,null,2));