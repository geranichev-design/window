import {chromium} from 'playwright';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {freshState,STORAGE_KEY} from '../dist/state.js';
import {defaultDraft} from '../dist/data.js';
const out=fileURLToPath(new URL('../output/accessibility/',import.meta.url));
mkdirSync(out,{recursive:true});
const base=process.env.A11Y_BASE_URL||'http://127.0.0.1:4173/';
const baseline=process.argv.includes('--baseline');
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser=await chromium.launch({headless:true,...(existsSync(chrome)?{executablePath:chrome}:{})});
const axe=readFileSync(new URL('../node_modules/axe-core/axe.min.js',import.meta.url),'utf8');
const cases=[['home','/'],['catalog','/services'],['catalog-page-2','/services?page=2'],['service','/services/criminal-record'],['login','/login'],...Array.from({length:6},(_,i)=>['application-'+(i+1),'/application',i+1]),['requests','/requests'],['drafts','/requests?tab=drafts'],['delivery','/requests/demo-delivery'],['digital','/requests/demo-digital'],['payment','/requests/demo-payment'],['success','/success?id=demo-payment'],['correspondence','/correspondence'],['unavailable','/unavailable/map'],['accessibility','/accessibility'],['extract-text','/documents/extract?id=demo-digital'],['receipt-text','/documents/receipt?id=demo-payment']];
const records=[];
try{
 for(const width of [1440,320])for(const accessible of [false,true])for(const [name,path,step] of cases){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const seed={...freshState(),authenticated:true,accessible,draft:{...defaultDraft(),step:step||2}};
  await page.addInitScript(({key,seed})=>localStorage.setItem(key,JSON.stringify(seed)),{key:STORAGE_KEY,seed});
  await page.goto(base+'#'+path);await page.locator('#content').waitFor();await page.evaluate(()=>document.fonts.ready);
  await page.addScriptTag({content:axe});
  const result=await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}}));
  const overflow=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,items:[...document.querySelectorAll('body *')].filter(el=>{const r=el.getBoundingClientRect();return r.width&&r.right>innerWidth+1&&getComputedStyle(el).position!=='absolute';}).slice(0,8).map(el=>({tag:el.tagName,class:el.className,right:el.getBoundingClientRect().right}))}));
  records.push({name,path,width,accessible,errors,overflow,violations:result.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary,html:n.html}))})),incomplete:result.incomplete.map(v=>({id:v.id,count:v.nodes.length}))});
  if(['home','application-2'].includes(name)&&accessible)await page.screenshot({path:out+`${baseline?'before':'after'}-${name}-${width}.png`,fullPage:true});
  process.stdout.write(`${name} ${width} ${accessible?'mode':'default'}: ${result.violations.length} rules, overflow ${overflow.scrollWidth>width+1}\n`);
  await page.close();
 }
}finally{await browser.close();}
const file=out+(baseline?'baseline.json':'audit.json');writeFileSync(file,JSON.stringify({created:new Date().toISOString(),standard:'WCAG 2.1 A/AA (automated subset), EN 301 549 chapter 9',axeVersion:JSON.parse(readFileSync(new URL('../node_modules/axe-core/package.json',import.meta.url))).version,cases:records},null,2));
const violations=records.reduce((n,r)=>n+r.violations.length,0),overflows=records.filter(r=>r.overflow.scrollWidth>r.width+1).length;
console.log(JSON.stringify({file,cases:records.length,violations,overflows,errors:records.flatMap(r=>r.errors).length}));
if(!baseline&&(violations||overflows||records.some(r=>r.errors.length)))process.exitCode=1;
