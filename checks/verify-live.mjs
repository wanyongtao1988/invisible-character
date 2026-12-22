import {chromium,webkit} from 'playwright';
const base=new URL(process.env.SHIPSITE_URL), engine=process.env.SHIPSITE_BROWSER;
const browser=await ({chromium,webkit})[engine].launch();
const downloads=[],controls=[],overflow=[],consoleErrors=[],failedRequests=[];
function check(name,ok,detail){controls.push({name,ok,detail});if(!ok)process.exitCode=1}
try{for(const mobile of [false,true]){
const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile});
if(mobile)await p.addInitScript(()=>{delete Navigator.prototype.gpu});
p.setDefaultTimeout(10000);
p.on('console',m=>{if(m.type()==='error'&&!/\[Report Only\]|delivered in report-only mode/i.test(m.text()))consoleErrors.push(m.text())});p.on('pageerror',e=>consoleErrors.push(e.message));
p.on('requestfailed',r=>{if(new URL(r.url()).origin===base.origin)failedRequests.push(r.url()+' '+r.failure()?.errorText)});p.on('response',r=>{if(r.status()>=400&&new URL(r.url()).origin===base.origin)failedRequests.push(r.url()+' '+r.status())});
async function width(){if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))overflow.push(p.url())}
for(const path of ['/','/privacy/','/cookies/','/terms/','/contact/']){
await p.goto(new URL(path,base).href,{waitUntil:'networkidle'});await width();
if(path==='/'){
const input=p.locator('#paste'),source=p.locator('.selection input'),summary=p.locator('.alternatives summary'),verdict=p.locator('.verdict');
for(const hex of ['3164','2800','200B']){
if(hex!=='3164'){await summary.click();await p.selectOption('.loop select',hex);await summary.press('Enter')}
const char=String.fromCodePoint(parseInt(hex,16));check('target',await source.inputValue()===char,hex);
await p.click('[data-tool-run]');await p.getByText(/^(Copied|Automatic copy was blocked)/).first().waitFor();check('copy',await p.locator('[data-tool-run]').innerText()==='Copied'||await source.evaluate(e=>e.selectionEnd-e.selectionStart===1),hex);
await p.click('.alternatives button');check('manual',await source.evaluate(e=>e.selectionEnd-e.selectionStart===1),hex);
await input.fill(char);await verdict.waitFor();await p.waitForTimeout(300);check('match',await verdict.locator('h2').innerText()==='Match'&&(await verdict.innerText()).includes('U+'+hex),hex);await width();
if(!mobile)for(const selector of ['#paste','[data-tool-run]','.verdict','.alternatives']){const box=await p.locator(selector).boundingBox();check(selector,box.y>=0&&box.y+box.height<=900,JSON.stringify(box))}
await input.fill(char+'😀');check('extra', (await verdict.innerText()).includes('U+1F600')&&(await verdict.innerText()).includes('position 2'),hex);
await input.fill('Hello world! '.repeat(400));await verdict.waitFor();check('page of text',(await verdict.innerText()).includes('5200'),hex);await width();
await p.click('.pasteLabel button');check('clear',await input.inputValue()===''&&!await verdict.count(),hex)
await p.click('[data-shipsite-example]');await verdict.waitFor();check('example',await input.inputValue()===char+' '&&(await verdict.innerText()).includes('U+0020')&&(await verdict.innerText()).includes('position 2'),hex);await p.click('.pasteLabel button');
}
}else if(path==='/contact/'&&!mobile){await p.fill('[name=message]','QA: checking the reply form for a blank character report. No reply needed.');await p.fill('[name=email]','test@example.org');const response=p.waitForResponse(r=>r.url().endsWith('/api/_site/contact'));await p.click('[data-shipsite-contact] button');const r=await response;await p.getByText('Message received and stored.').waitFor();check('contact',r.status()===201,'stored '+r.status())}
}
for(const route of ['/blank-space-text/','/invisible-name/']){
await p.goto(new URL(route,base).href,{waitUntil:'networkidle'});
const n=route.includes('blank')?40:1;
if(n===40)await p.fill('#length','40');
await p.click('.alternatives summary');await p.selectOption('.loop select','2800');await p.click('.alternatives summary');
const sample='\u2800'.repeat(n);
check('selection',await p.inputValue('.selection input')===sample,route);
await p.click('[data-tool-run]');await p.getByText(/^(Copied|Automatic copy was blocked)/).first().waitFor();
await p.click('.alternatives button');await p.fill('[data-tool-input=paste]',sample);await p.waitForSelector('.verdict');check('match',(await p.innerText('.verdict')).includes(route.includes('blank-space')?'Exact match':'Match'),route);await width();await p.click('.pasteLabel button');
}
await p.goto(new URL('/remove-invisible-characters/',base).href,{waitUntil:'networkidle'});
const raw=Array.from({length:80},(_,i)=>'Item '+i+'\tAB\u200BCD — designer 👩‍💻\u00a0team, U+200B').join('\n'), expected=raw.replaceAll('\u200B','');
await p.fill('#original',raw);await p.waitForSelector('#cleaned');await width();
check('clean',await p.inputValue('#original')===raw&&await p.inputValue('#cleaned')===expected&&(await p.innerText('.verdict')).includes('Removed: 80'),expected.length+' units');
const bottom=await p.locator('a[download]').evaluate(e=>e.getBoundingClientRect().bottom+scrollY);check('result placement',mobile||bottom<=900,String(bottom));
await p.click('[data-tool-run]');await p.waitForTimeout(400);
check('clean copy',(await p.innerText('[data-tool-output]')).includes('Copied')||await p.locator('#cleaned').evaluate(e=>e.selectionEnd-e.selectionStart===e.value.length),'clipboard or manual selection');
const [file]=await Promise.all([p.waitForEvent('download'),p.click('a[download]')]);const data=await (await import('node:fs/promises')).readFile(await file.path());const ok=data.equals(Buffer.from(expected))&&file.suggestedFilename()==='cleaned.txt';downloads.push({name:'cleaned.txt',type:'text/plain',ok,bytes:data.length});check('download',ok,String(data.length));
await p.fill('#original','\u200B');check('empty output',!await p.locator('#cleaned').count(),'only zero width');await p.fill('#original','AB');check('edit',await p.inputValue('#cleaned')==='AB','unchanged');await p.click('.clearText');check('clear source',!await p.inputValue('#original')&&!await p.locator('#cleaned').count(),'reset');
await p.close();
}}catch(e){check('browser flow',false,e.message.slice(0,350))}finally{await browser.close()}
if(overflow.length||consoleErrors.length||failedRequests.length)process.exitCode=1;
console.log('VERIFY_LIVE '+JSON.stringify({controls,downloads,overflow,consoleErrors,failedRequests}));