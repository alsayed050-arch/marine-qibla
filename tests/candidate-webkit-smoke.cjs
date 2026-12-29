const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { webkit } = require('playwright');
const root = process.cwd();
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.webmanifest':'application/manifest+json', '.png':'image/png', '.otf':'font/otf', '.ttf':'font/ttf' };
const server = http.createServer((req,res)=>{
  const pathname = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\\/+/, '');
  const file = path.resolve(root, relative);
  if (!file.startsWith(root + path.sep) && file !== path.join(root,'index.html')) { res.writeHead(403).end(); return; }
  fs.readFile(file,(err,data)=>{
    if(err){res.writeHead(404).end('Not found');return;}
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(data);
  });
});
(async()=>{
  await new Promise(resolve=>server.listen(4174,'127.0.0.1',resolve));
  const browser = await webkit.launch({headless:true});
  try {
    const context = await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
    const page = await context.newPage();
    const pageErrors=[];
    page.on('pageerror',e=>pageErrors.push(e.message));
    const failed=[];
    page.on('requestfailed',r=>failed.push(r.url()+': '+r.failure()?.errorText));
    await page.goto('http://127.0.0.1:4174/',{waitUntil:'networkidle'});
    if ((await page.title()) !== 'Marine Qibla') throw new Error('App title did not load');
    await page.locator('#lat').fill('3.141');
    await page.locator('#lon').fill('101.687');
    await page.locator('#calc').click();
    await page.locator('#heading').fill('90');
    const qibla = await page.locator('#qibla').innerText();
    const gps = await page.locator('#gpsSummary').innerText();
    if (!/\\d/.test(qibla) || !gps.includes('3.141')) throw new Error('Manual position/Qibla calculation failed: '+JSON.stringify({qibla,gps}));
    await page.locator('#utcOffset').fill('8');
    await page.locator('#utcOffset').dispatchEvent('change');
    await page.locator('#prayerMethod').selectOption('jakim');
    await page.waitForFunction(()=>document.querySelector('#pt-dhuhr').textContent !== '—:—');
    const prayer = await page.locator('#pt-dhuhr').innerText();
    if (!/^\\d{2}:\\d{2}$/.test(prayer)) throw new Error('Dhuhr time not rendered: '+prayer);
    const layout = await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
    if(layout.document>layout.viewport || layout.body>layout.viewport) throw new Error('Horizontal overflow on narrow viewport: '+JSON.stringify(layout));
    if(pageErrors.length) throw new Error('Browser page errors: '+pageErrors.join(' | '));
    console.log(JSON.stringify({status:'PASS',engine:'WebKit',viewport:'390x844',mobileEmulation:true,manualQibla:'PASS',prayerMethod:'JAKIM',dhuhr:prayer,horizontalOverflow:'NONE',layout,pageErrors,failedRequests:failed},null,2));
    await context.close();
  } finally {
    await browser.close();
    await new Promise(resolve=>server.close(resolve));
  }
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
