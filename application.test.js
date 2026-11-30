import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import {webcrypto} from 'node:crypto';
import * as data from './dist/data.js';
import * as model from './dist/state.js';

// Run the real app handlers with a small DOM and queued hash-history events.
const source=readFileSync(new URL('./dist/app.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'');
function appSession({draft=null,path='/services'}={}){
  const listeners=()=>({handlers:new Map(),addEventListener(type,fn){const list=this.handlers.get(type)||[];list.push(fn);this.handlers.set(type,list);},emit(type,event={}){for(const fn of this.handlers.get(type)||[])fn(event);}});
  const element=()=>({...listeners(),innerHTML:'',textContent:'',hidden:false,classList:{toggle(){}},focus(){},setAttribute(){},scrollIntoView(){}});
  const app=element(),modal=element(),toast=element(),form={id:'application-form'};
  modal.open=false;modal.showModal=()=>{modal.open=true;};modal.close=()=>{modal.open=false;};
  const nodes={'#app':app,'#modal':modal,'#announcer':element(),'#toast':toast,'#content':element(),'#form-error':element()};
  const document={...listeners(),body:element(),querySelector:s=>nodes[s]||null,activeElement:element()};
  const window={...listeners(),scrollTo(){},scrollY:0};
  let stored=JSON.stringify({...model.freshState(),authenticated:true,draft});
  let storageFailure=false,index=0;
  const entries=[{hash:'#'+path,state:null}],queue=[];
  const location={get hash(){return entries[index].hash;},set hash(value){const hash=value.startsWith('#')?value:'#'+value;if(hash===this.hash)return;entries.splice(index+1);entries.push({hash,state:null});index++;queue.push(()=>window.emit('hashchange'));}};
  const history={get state(){return entries[index].state;},replaceState(state,title,url){entries[index].state=state;if(url)entries[index].hash=url;},go(delta){const next=index+delta;if(next<0||next>=entries.length||next===index)return;index=next;queue.push(()=>window.emit('hashchange'));}};
  const context=createContext({...data,...model,document,window,location,history,structuredClone,URLSearchParams,Intl,Date,crypto:webcrypto,setTimeout(){return 1;},clearTimeout(){},localStorage:{getItem:()=>stored,setItem(key,value){if(storageFailure)throw new Error('Storage unavailable');stored=value;}}});
  runInContext(source,context);
  function flush(){let count=0;while(queue.length){assert.ok(++count<30,'History event loop');queue.shift()();}}
  function click(action){const target={setAttribute(){},dataset:{action},closest:s=>s==='[data-action]'?target:null};document.emit('click',{target,button:0,preventDefault(){}});flush();}
  function link(path){const anchor={target:'',hasAttribute:()=>false,getAttribute:()=>'#'+path};document.emit('click',{target:{closest:s=>s==='a[href^="#/"]'?anchor:null},button:0,preventDefault(){}});flush();}
  return {app,modal,toast,location,link,click,history,
    read:()=>JSON.parse(stored),
    failStorage(){storageFailure=true;},
    enter(){link('/application');},
    edit(name,value){document.emit('input',{target:{name,value,type:'text',closest:s=>s==='#application-form'?form:null}});},
    submit(){document.emit('submit',{target:form,preventDefault(){}});flush();},
    back(){history.go(-1);flush();},forward(){history.go(1);flush();},
    changeHash(path){location.hash=path;flush();},
    escape(){modal.emit('cancel');modal.close();},
    unload(){const event={preventDefault(){this.prevented=true;}};window.emit('beforeunload',event);return event;}
  };
}

for(let step=1;step<=6;step++)test(`step ${step}: exit button removed; navigation waits for a draft decision`,()=>{
  const session=appSession({draft:{...data.defaultDraft(),step}});
  session.enter();
  assert.doesNotMatch(session.app.innerHTML,/Зберегти чернетку та вийти/);
  session.link('/services/criminal-record');
  assert.equal(session.location.hash,'#/application');
  assert.equal(session.modal.open,true);
  assert.match(session.modal.innerHTML,/Дані не збережено/);
  assert.match(session.modal.innerHTML,/Зберегти чернетку/);
  assert.match(session.modal.innerHTML,/Видалити дані/);
});

test('save preserves current fields and step across reload, then visits the requested destination',()=>{
  const session=appSession();session.enter();session.submit();session.edit('email','saved@example.test');
  session.click('accessibility'); // Other persistence must not accidentally save the working form.
  assert.equal(session.read().draft,null);
  session.link('/requests?tab=drafts');session.click('save-application');
  assert.equal(session.location.hash,'#/requests?tab=drafts');
  assert.equal(session.modal.open,false);
  assert.equal(session.read().draft.step,2);
  assert.equal(session.read().draft.email,'saved@example.test');
  const reload=appSession({draft:session.read().draft,path:'/application'});
  assert.match(reload.app.innerHTML,/saved@example.test/);
});

test('discard removes an existing saved draft and its edits from memory and storage',()=>{
  const session=appSession({draft:{...data.defaultDraft(),step:2,email:'old@example.test'}});
  session.enter();session.edit('email','new@example.test');session.link('/requests?tab=drafts');session.click('discard-application');
  assert.equal(session.read().draft,null);
  assert.equal(session.location.hash,'#/requests?tab=drafts');
  assert.match(session.app.innerHTML,/Чернеток поки немає/);
  session.enter();session.link('/services');session.click('save-application');
  assert.notEqual(session.read().draft.email,'new@example.test');
});

test('closing the dialog or pressing Escape keeps the working form and prompts again',()=>{
  const session=appSession({draft:{...data.defaultDraft(),step:2}});session.enter();session.edit('email','working@example.test');
  session.link('/');session.click('close-modal');
  assert.equal(session.location.hash,'#/application');
  session.link('/services');session.escape();
  assert.equal(session.location.hash,'#/application');
  session.link('/requests');session.click('save-application');
  assert.equal(session.read().draft.email,'working@example.test');
  assert.equal(session.location.hash,'#/requests');
});

test('browser Back restores the form until confirmation, preserving Back and Forward history',()=>{
  const session=appSession();session.enter();session.back();
  assert.equal(session.location.hash,'#/application');assert.equal(session.modal.open,true);
  session.escape();session.back();session.click('save-application');
  assert.equal(session.location.hash,'#/services');assert.equal(session.modal.open,false);
  session.forward();assert.equal(session.location.hash,'#/application');
  session.back();session.click('discard-application');assert.equal(session.location.hash,'#/services');
  assert.equal(session.read().draft,null);
});

test('direct hash changes and Forward navigation also require a decision',()=>{
  const session=appSession();session.enter();session.changeHash('/unavailable/map');
  assert.equal(session.location.hash,'#/application');assert.equal(session.modal.open,true);
  session.escape();session.forward();assert.equal(session.modal.open,true);
  session.click('discard-application');assert.equal(session.location.hash,'#/unavailable/map');
});

test('previous/next steps keep edits in memory without an exit prompt or implicit save',()=>{
  const session=appSession();session.enter();session.submit();session.edit('email','step@example.test');session.click('previous-step');
  assert.equal(session.modal.open,false);assert.equal(session.read().draft,null);
  session.submit();assert.match(session.app.innerHTML,/step@example.test/);
});

test('submitting a signed request clears its draft without opening the exit dialog',()=>{
  const session=appSession({draft:{...data.defaultDraft(),step:6,format:'digital',signed:true}});session.enter();session.submit();
  assert.match(session.location.hash,/^#\/success\?id=/);
  assert.equal(session.modal.open,false);assert.equal(session.read().draft,null);
  assert.equal(session.read().requests[0].status,'ready');
});

test('storage failure keeps the form open and allows retry instead of losing edits',()=>{
  const session=appSession();session.enter();session.link('/services');session.failStorage();session.click('save-application');
  assert.equal(session.location.hash,'#/application');assert.equal(session.modal.open,true);
  assert.equal(session.read().draft,null);assert.match(session.toast.textContent,/Не вдалося зберегти/);
});

test('closing or reloading a tab requests the native browser warning only during editing',()=>{
  const session=appSession();assert.equal(session.unload().prevented,undefined);
  session.enter();assert.equal(session.unload().prevented,true);
  session.link('/services');session.click('discard-application');assert.equal(session.unload().prevented,undefined);
});
