const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const root = process.cwd();
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.webmanifest':'application/manifest+json', '.png':'image/png', '.otf':'font/otf', '.ttf':'font/ttf' };
const server = http.createServer((req,res)=>{
  const pathname = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const file = path.resolve(root, relative);
  if (!file.startsWith(root + path.sep) && file !== path.join(root,'index.html')) { res.writeHead(403).end(); return; }
  fs.readFile(file,(err,data)=>{
    if(err){res.writeHead(404).end('Not found');return;}
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(data);
  });
});
(async()=>{
  await new Promise(resolve=>server.listen(4173,'127.0.0.1',resolve));
  const browser = await chromium.launch({headless:true});
  try {
    const context = await browser.newContext({viewport:{width:412,height:915},serviceWorkers:'allow'});
    const page = await context.newPage();
    const pageErrors=[];
    page.on('pageerror',e=>pageErrors.push(e.message));
    const failed=[];
    page.on('requestfailed',r=>failed.push(r.url()+': '+r.failure()?.errorText));
    await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
    if ((await page.title()) !== 'Marine Qibla') throw new Error('App title did not load');
    await page.locator('#lat').fill('3.141');
    await page.locator('#lon').fill('101.687');
    await page.locator('#calc').click();
    await page.locator('#heading').fill('90');
    const qibla = await page.locator('#qibla').innerText();
    const gps = await page.locator('#gpsSummary').innerText();
    if (!/\d/.test(qibla) || !gps.includes('3.141')) throw new Error('Manual position/Qibla calculation failed: '+JSON.stringify({qibla,gps}));
    await page.locator('#utcOffset').fill('8');
    await page.locator('#utcOffset').dispatchEvent('change');
    await page.locator('#prayerMethod').selectOption('jakim');
    await page.waitForFunction(()=>document.querySelector('#pt-dhuhr').textContent !== '—:—');
    const prayer = await page.locator('#pt-dhuhr').innerText();
    if (!/^\d{2}:\d{2}$/.test(prayer)) throw new Error('Dhuhr time not rendered: '+prayer);
    await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{timeout:10000}).catch(()=>{});
    const cacheState = await page.evaluate(async()=>{
      const keys=await caches.keys();
      const cache=await caches.open('marine-qibla-mqval001-suncalc-candidate-v2');
      const urls=await cache.keys();
      return {keys,urls:urls.map(x=>new URL(x.url).pathname)};
    });
    if(!cacheState.keys.includes('marine-qibla-mqval001-suncalc-candidate-v2')) throw new Error('Candidate service-worker cache was not created');
    for(const asset of ['/index.html','/vendor/suncalc-solar.js','/manifest.webmanifest']) {
      if(!cacheState.urls.some(u=>u.endsWith(asset))) throw new Error('Missing precached asset '+asset);
    }
    await context.setOffline(true);
    await page.reload({waitUntil:'domcontentloaded'});
    if((await page.title())!=='Marine Qibla') throw new Error('App did not reload offline');
    const offlineEngine=await page.evaluate(()=>typeof window.MarineSunCalc?.getTimes==='function');
    if(!offlineEngine) throw new Error('Solar engine unavailable after offline reload');
    if(pageErrors.length) throw new Error('Browser page errors: '+pageErrors.join(' | '));
    console.log(JSON.stringify({status:'PASS',viewport:'412x915',manualQibla:'PASS',prayerMethod:'JAKIM',dhuhr:prayer,serviceWorkerCache:cacheState.keys,precached:cacheState.urls,offlineReload:'PASS',offlineSolarEngine:'PASS',pageErrors,failedRequests:failed},null,2));
    await context.close();
  } finally {
    await browser.close();
    await new Promise(resolve=>server.close(resolve));
  }
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
