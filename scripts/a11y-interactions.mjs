import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {freshState,STORAGE_KEY} from '../dist/state.js';
import {defaultDraft} from '../dist/data.js';

const base=process.env.A11Y_BASE_URL||'http://127.0.0.1:4173/';
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser=await chromium.launch({headless:true,...(existsSync(chrome)?{executablePath:chrome}:{})});
const axe=readFileSync(new URL('../node_modules/axe-core/axe.min.js',import.meta.url),'utf8');
const records=[];
async function test(name,run){
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{await run(page,context);assert.deepEqual(errors,[]);records.push({name,passed:true});console.log('PASS '+name);}
 catch(e){records.push({name,passed:false,error:e.message});console.log('FAIL '+name+': '+e.message);}
 finally{await context.close();}
}
async function visit(page,path='/',options={}){
 const seed={...freshState(),authenticated:true,accessible:!!options.accessible,draft:{...defaultDraft(),...options.draft}};
 await page.addInitScript(({key,seed})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));},{key:STORAGE_KEY,seed});
 await page.goto(base+'#'+path);await page.locator('#content').waitFor();await page.evaluate(()=>document.fonts.ready);
}
async function focusIs(page,selector){assert.equal(await page.locator(selector).evaluate(el=>el===document.activeElement),true,'Focus: '+selector);}
async function scan(page,selector='document'){
 await page.addScriptTag({content:axe});
 const violations=await page.evaluate(async selector=>(await axe.run(selector==='document'?document:document.querySelector(selector),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}})).violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),selector);
 assert.deepEqual(violations,[]);
}
async function reflow(page){
 const result=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
 assert.ok(result.scrollWidth<=result.width+1,'Horizontal overflow: '+JSON.stringify(result));
}
try{
 await test('Skip link is first; Enter moves focus to main',async page=>{
  await visit(page);await page.keyboard.press('Tab');await focusIs(page,'.skip-link');await page.keyboard.press('Enter');await focusIs(page,'#content');
 });
 await test('Eye is keyboard operated, preserves fields and persists the preference',async page=>{
  await visit(page);await page.locator('#correspondence-form [name=name]').fill('ТЕСТ');
  const eye=page.locator('[data-action=accessibility]');await eye.focus();await page.keyboard.press('Space');
  assert.equal(await eye.getAttribute('aria-pressed'),'true');assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('accessible')),true);
  assert.equal(await page.locator('#correspondence-form [name=name]').inputValue(),'ТЕСТ');await focusIs(page,'[data-action=accessibility]');
  await page.reload();assert.equal(await eye.getAttribute('aria-pressed'),'true');
  await eye.focus();await page.keyboard.press('Enter');assert.equal(await eye.getAttribute('aria-pressed'),'false');
 });
 await test('Mobile menu contains focus, blocks background and closes on Escape',async page=>{
  await page.setViewportSize({width:320,height:740});await visit(page,'/',{accessible:true});
  await page.locator('[data-action=menu]').focus();await page.keyboard.press('Enter');
  assert.equal(await page.locator('#content').evaluate(el=>el.inert),true);
  assert.equal(await page.locator('.footer').evaluate(el=>el.inert),true);await scan(page,'header');
  for(let i=0;i<14;i++){await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>!!document.activeElement.closest('#app>header')),true);}
  await page.keyboard.press('Escape');await focusIs(page,'[data-action=menu]');
  assert.equal(await page.locator('#mobile-menu').getAttribute('hidden'),'');assert.equal(await page.locator('#content').evaluate(el=>el.inert),false);
 });
 await test('Mobile filters and sort dialogs trap focus and return it after apply',async page=>{
  await page.setViewportSize({width:320,height:740});await visit(page,'/requests',{accessible:true});
  const trigger=page.locator('[data-action=open-request-filters]');await trigger.focus();await page.keyboard.press('Enter');await scan(page);
  for(let i=0;i<12;i++){await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>!!document.activeElement.closest('dialog')),true,'Focus escaped dialog');}
  await page.keyboard.press('Escape');await focusIs(page,'[data-action=open-request-filters]');
  await trigger.click();await page.locator('#request-filters-dialog [name=status]').selectOption('completed');await page.locator('[data-action=apply-request-filters]').click();
  await focusIs(page,'[data-action=open-request-filters]');assert.ok((await trigger.innerText()).includes('1'),'Filter count is announced');
  await page.locator('[data-action=open-request-sort]').click();await scan(page);
  await page.locator('#request-sort-dialog [name=order]').last().check();await page.locator('[data-action=apply-request-sort]').click();await focusIs(page,'[data-action=open-request-sort]');
 });
 await test('Correspondence validates on submit, associates every error and announces results',async page=>{
  await visit(page,'/correspondence');const form=page.locator('#correspondence-form');
  assert.equal(await form.locator('[aria-invalid]').count(),0);assert.equal(await form.locator('[name=date]').inputValue(),'');
  await form.locator('[type=submit]').click();assert.equal(await form.locator('[aria-invalid=true]').count(),4);await focusIs(page,'#correspondence-form [name=name]');
  for(const field of await form.locator('[aria-invalid=true]').all())assert.ok(await field.getAttribute('aria-describedby'));
  await form.locator('[name=name]').fill('ТЕСТ');assert.equal(await form.locator('[aria-invalid=true]').count(),3);
  await page.locator('[data-action=correspondent][data-type=individual]').click();assert.equal(await form.locator('[aria-invalid]').count(),0);
  assert.equal(await page.locator('[data-type=individual]').getAttribute('aria-pressed'),'true');
  await form.locator('[name=code]').fill('123');await form.locator('[name=number]').fill('ТЕСТ-1');await form.locator('[name=date]').fill('2026-01-01');await form.locator('[type=submit]').click();
  await focusIs(page,'#correspondence-form [name=code]');assert.ok((await form.locator('.field-error').innerText()).includes('10 цифр'));
  await form.locator('[name=code]').fill('1234567890');await form.locator('[type=submit]').click();assert.equal(await page.locator('#correspondence-result').isVisible(),true);await scan(page);
 });
 await test('Application validation focuses the invalid field and preserves focus on choice redraw',async page=>{
  await visit(page,'/application',{draft:{step:2,email:'bad'}});await page.locator('#application-form [type=submit]').click();
  await focusIs(page,'[name=email]');assert.equal(await page.locator('[name=email]').getAttribute('aria-invalid'),'true');await scan(page);
  await page.locator('[name=email]').fill('demo@example.com');await page.locator('[name=nameChanged][value=yes]').check();await focusIs(page,'[name=nameChanged][value=yes]');
  assert.equal(await page.locator('[name=previousName]').isVisible(),true);await page.locator('[name=previousName]').fill('ТЕСТ');
  await page.locator('#application-form [type=submit]').click();assert.equal(await page.locator('#application-form h2').innerText(),'Спосіб отримання');
  await page.locator('[data-action=previous-step]').click();await page.locator('[data-action=previous-step]').click();await focusIs(page,'#content');assert.equal(await page.locator('#application-form h2').innerText(),'Мета запиту');
 });
 await test('Exit dialog is named, Escape keeps edits and restores the clicked back link',async page=>{
  await visit(page,'/application',{draft:{step:2}});const back='.back-heading a';await page.locator(back).click();await scan(page);
  assert.equal(await page.getByRole('dialog',{name:'Дані не збережено'}).isVisible(),true);
  await page.keyboard.press('Escape');await focusIs(page,back);assert.equal(await page.locator('[name=email]').inputValue(),'demo@example.com');
 });
 await test('Signature providers expose real text buttons and return focus after signing',async page=>{
  await visit(page,'/application',{draft:{step:5,confirmation:true}});
  const provider=page.locator('[data-action=sign]').last();const method=await provider.getAttribute('data-method');await provider.click();await scan(page);
  await page.locator('[data-action=confirm-sign]').click();await focusIs(page,`[data-action=sign][data-method="${method}"]`);
 });
 await test('Catalog checkboxes retain keyboard focus after URL filter changes',async page=>{
  await visit(page,'/services');const allCount=await page.locator('.catalog-top p').innerText();const category=page.locator('.catalog-layout>.filter-sidebar [name=category][value=documents]');await category.focus();await page.keyboard.press('Space');
  await page.waitForURL(/category=documents/);await page.waitForFunction(text=>document.querySelector('.catalog-top p').textContent!==text,allCount);await focusIs(page,'.catalog-layout>.filter-sidebar [name=category][value=documents]');await page.keyboard.press('Space');
  await page.waitForURL(url=>!url.hash.includes('category='));await page.waitForFunction(text=>document.querySelector('.catalog-top p').textContent===text,allCount);await focusIs(page,'.catalog-layout>.filter-sidebar [name=category][value=documents]');
 });
 await test('HTML alternatives expose extract fields and are linked from documents',async page=>{
  await visit(page,'/requests/demo-digital');await page.getByRole('link',{name:'Текстова версія витягу',exact:true}).click();
  await page.waitForURL(/documents\/extract/);assert.ok((await page.locator('.reading-data').innerText()).includes('ТЕСТОВИЙ'));
  assert.equal(await page.locator('dl dl').count(),0);await scan(page);
 });
 await test('Key text, placeholder and control border colors meet contrast thresholds',async page=>{
  for(const accessible of [false,true]){
   await visit(page,'/correspondence');await page.locator('body').evaluate((el,value)=>el.classList.toggle('accessible',value),accessible);
   const colors=await page.evaluate(()=>{
    const field=document.querySelector('#correspondence-form [name=name]'),style=getComputedStyle(field);
    return {text:style.color,placeholder:getComputedStyle(field,'::placeholder').color,border:style.borderColor,background:style.backgroundColor};
   });
   const luminance=rgb=>rgb.match(/[\d.]+/g).slice(0,3).map(Number).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((v,n,i)=>v+n*[.2126,.7152,.0722][i],0);
   const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
   assert.ok(contrast(colors.text,colors.background)>=4.5);assert.ok(contrast(colors.placeholder,colors.background)>=4.5);assert.ok(contrast(colors.border,colors.background)>=3);
  }
 });
 await test('Short zoom viewport leaves focused fields visible and menu usable',async page=>{
  await page.setViewportSize({width:320,height:256});await visit(page,'/application',{accessible:true,draft:{step:2}});await reflow(page);
  await page.locator('[name=email]').focus();await page.locator('[name=email]').scrollIntoViewIfNeeded();
  const bounds=await page.locator('[name=email]').boundingBox();assert.ok(bounds.y>=0&&bounds.y+bounds.height<=256);
  assert.equal(await page.locator('#app>header').evaluate(el=>getComputedStyle(el).position),'relative');
  await page.locator('[data-action=menu]').click();assert.equal(await page.locator('#mobile-menu').isVisible(),true);await page.keyboard.press('Escape');await focusIs(page,'[data-action=menu]');
 });
 await test('Desktop navigation reflows when only the text is doubled',async page=>{
  await visit(page,'/services');await page.addStyleTag({content:'html{font-size:200%!important}'});await reflow(page);
  const links=await page.locator('.nav a').all();for(const link of links)assert.ok((await link.boundingBox()).width<=1440);
 });
 for(const accessible of [false,true])for(const path of ['/','/services','/requests','/application','/login','/success?id=demo-payment']){
  await test(`Text resize and spacing reflow: ${path}, mode=${accessible}`,async page=>{
   await page.setViewportSize({width:320,height:900});await visit(page,path,{accessible,draft:{step:2}});
   await page.addStyleTag({content:'html{font-size:200%!important}'});await reflow(page);
   await page.addStyleTag({content:'*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}'});await reflow(page);
  });
 }
 await test('Reduced motion and OS forced colors retain semantic controls',async page=>{
  await page.emulateMedia({reducedMotion:'reduce',forcedColors:'active',colorScheme:'dark'});await page.setViewportSize({width:320,height:740});await visit(page,'/application');
  assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'auto');
  assert.equal(await page.locator('.access-button span').isVisible(),true);assert.equal(await page.locator('[data-action=menu]').evaluate(el=>getComputedStyle(el,'::after').content),'"☰"');
  assert.equal(await page.getByRole('radio').count()>0,true);await page.getByRole('radio').first().focus();
  assert.notEqual(await page.getByRole('radio').first().evaluate(el=>getComputedStyle(el).outlineStyle),'none');
 });
}finally{await browser.close();}
const out=new URL('../output/accessibility/',import.meta.url);mkdirSync(out,{recursive:true});
writeFileSync(new URL('interactions.json',out),JSON.stringify({created:new Date().toISOString(),cases:records},null,2));
console.log(JSON.stringify({cases:records.length,passed:records.filter(r=>r.passed).length,failed:records.filter(r=>!r.passed).length}));
if(records.some(r=>!r.passed))process.exitCode=1;
