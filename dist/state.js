import {defaultDraft,seedRequests,services,categories} from './data.js';
export const STORAGE_KEY='evg-prototype-v1';
export const freshState=()=>({version:1,authenticated:false,personType:'individual',draft:null,requests:seedRequests(),accessible:false});
export function restoreState(raw){
  try {const s=JSON.parse(raw);if(s?.version!==1)return freshState();return {...freshState(),authenticated:s.authenticated===true,personType:s.personType==='business'?'business':'individual',accessible:s.accessible===true,draft:s.draft&&typeof s.draft==='object'?{...defaultDraft(),...s.draft,step:Math.max(1,Math.min(6,Number(s.draft.step)||1))}:null,requests:Array.isArray(s.requests)?s.requests.filter(r=>r&&typeof r.id==='string'&&typeof r.title==='string'):seedRequests()};}catch{return freshState();}
}
export function fee(draft){
  if(draft.format==='digital')return {extract:0,apostille:0,delivery:0,commission:0,total:0};
  const delivery=draft.delivery==='pickup'?0:294;
  const subtotal=51+delivery;
  const commission=Math.round(subtotal*0.02*100)/100;
  return {extract:0,apostille:51,delivery,commission,total:Math.round((subtotal+commission)*100)/100};
}
export function filterServices({q='',category=[],price=[]}={}){
  const terms=q.toLocaleLowerCase('uk').trim().split(/\s+/).filter(Boolean);
  return services.filter(s=>terms.every(t=>(s.title+' '+s.description+' '+(s.short||'')).toLocaleLowerCase('uk').includes(t))&&(!category.length||category.includes(s.category))&&(!price.length||price.includes(s.paid?'paid':'free')));
}
export function parseCatalog(search=''){
  const p=new URLSearchParams(search);return {q:p.get('q')||'',category:p.getAll('category').filter(x=>categories.some(c=>c.id===x)),price:p.getAll('price').filter(x=>['free','paid'].includes(x)),page:Math.max(1,parseInt(p.get('page'),10)||1)};
}
export function validateStep(step,d){
  if(step===2){if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))return 'Вкажіть коректну електронну пошту.';if(!/^\+380\d{9}$/.test(d.phone.replace(/[\s()-]/g,'')))return 'Вкажіть телефон у форматі +380 та 9 цифр.';if(!d.city.trim())return 'Вкажіть населений пункт народження.';if(d.nameChanged==='yes'&&!d.previousName.trim())return 'Вкажіть попереднє ПІБ.';}
  if(step===3&&d.format==='paper'){if(d.delivery!=='pickup'&&!d.deliveryConsent)return 'Підтвердьте згоду на доставку.';if(d.delivery==='courier'&&!d.address.trim())return 'Вкажіть адресу доставки.';}
  if(step===4&&!d.confirmation)return 'Підтвердьте правильність даних.';
  if(step===5&&!d.signed)return 'Оберіть спосіб і виконайте демонстраційне підписання.';
  return '';
}
export function createRequest(draft,id,now=new Date()){
  return {id,number:'ДЕМО-'+now.getFullYear()+'-'+id.slice(-6).toUpperCase(),title:services[0].title,status:draft.format==='digital'?'ready':'pending',format:draft.format,delivery:draft.format==='digital'?'digital':draft.delivery,created:now.toISOString().slice(0,10),updated:now.toISOString().slice(0,10),total:fee(draft).total,archive:false};
}
