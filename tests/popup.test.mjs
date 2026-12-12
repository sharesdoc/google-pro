import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const key="gpp.settings.v1";
const html=readFileSync(new URL("../extension/popup.html",import.meta.url),"utf8");
// A small DOM test double: checks the actual popup module, not Chrome rendering/CSP.
function makeEnvironment(){
  let activeElement=null;
  class Element{
    constructor(tag="div"){this.tagName=tag;this.dataset={};this.children=[];this.listeners={};this.textContent="";this.disabled=false;this.hidden=false;this.open=false;this.validity={badInput:false};this._value="";}
    set value(v){this._value=v;this.validity.badInput=false;}
    get value(){return this._value;}
    append(...items){this.children.push(...items);}
    setAttribute(name,value){this[name]=value;}
    addEventListener(name,fn){this.listeners[name]=fn;}
    focus(){activeElement=this;}
    showModal(){this.open=true;}
    close(){this.open=false;}
    fire(name){if(name==="click"&&this.disabled)return;this.listeners[name]?.({target:this,preventDefault(){}});}
  }
  const elements=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
  const translations=[...html.matchAll(/data-i18n="([^"]+)"/g)].map(m=>{const el=new Element();el.dataset.i18n=m[1];return el;});
  const doc={documentElement:{lang:"en"},getElementById:id=>elements[id],createElement:tag=>new Element(tag),querySelectorAll(){const walk=e=>[e,...e.children.flatMap(walk)];return [...translations,...walk(elements["service-list"]).filter(e=>e.dataset.i18n)];}};
  const data={},faults={get:false,set:false,remove:false},calls=[];
  const area={async get(k){calls.push(["get",k]);if(faults.get)throw Error();return Object.hasOwn(data,k)?{[k]:JSON.parse(JSON.stringify(data[k]))}:{};},async set(v){calls.push(["set",v]);if(faults.set)throw Error();Object.assign(data,JSON.parse(JSON.stringify(v)));},async remove(k){calls.push(["remove",k]);if(faults.remove)throw Error();delete data[k];}};
  return {doc,elements,data,faults,calls,area,focused:()=>activeElement};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
let seq=0;
async function setup(){const e=makeEnvironment();Object.defineProperty(globalThis,"document",{value:e.doc,configurable:true});Object.defineProperty(globalThis,"navigator",{value:{language:"en-US"},configurable:true});Object.defineProperty(globalThis,"chrome",{value:{storage:{local:e.area}},configurable:true});await import(`../extension/popup.js?test=${++seq}`);await flush();return e;}
async function fire(el,event){el.fire(event);await flush();}
test("popup initial state and fixed safe links (mock DOM)",async()=>{const e=await setup(),x=e.elements;assert.equal(x.language.disabled,false);assert.equal(x["renewal-status"].textContent,"No date saved.");assert.equal(x.status.textContent,"");assert.equal(x["service-list"].children.length,5);for(const link of x["service-list"].children){assert.equal(link.target,"_blank");assert.equal(link.rel,"noopener noreferrer");assert.match(link.href,/^https:\/\/(?:one|myaccount|play)\.google\.com\//);}assert.deepEqual(e.data,{});});
test("actual popup handlers: date, language, persistence and cancel (mock DOM)",async()=>{const e=await setup(),x=e.elements;x.renewal.value="2027-01-31";await fire(x.renewal,"input");assert.equal(x.status.textContent,"Changes not saved.");x.language.value="zh";await fire(x.language,"change");assert.equal(e.doc.documentElement.lang,"zh-CN");assert.equal(x.renewal.value,"2027-01-31");await fire(x.save,"click");assert.equal(x.status.textContent,"已保存到本地。");assert.deepEqual(e.data[key],{schemaVersion:1,language:"zh",renewalDate:"2027-01-31"});await fire(x.clear,"click");assert.equal(x["confirm-dialog"].open,true);assert.equal(e.focused(),x.cancel);await fire(x["confirm-dialog"],"cancel");assert.equal(x["confirm-dialog"].open,false);assert.equal(e.focused(),x.clear);assert.equal(e.data[key].renewalDate,"2027-01-31");});
test("clear resets partial date and restores focus (mock DOM)",async()=>{const e=await setup(),x=e.elements;x.renewal.value="";x.renewal.validity.badInput=true;await fire(x.renewal,"input");assert.equal(x.save.disabled,true);assert.equal(x.status.textContent,"Choose a valid date.");await fire(x.clear,"click");await fire(x.confirm,"click");assert.equal(x.renewal.validity.badInput,false);assert.equal(x.status.textContent,"Local settings cleared.");assert.equal(e.focused(),x.clear);assert.deepEqual(e.data,{});});
test("clear failure preserves display language; retry reloads (mock DOM)",async()=>{const e=await setup(),x=e.elements;x.language.value="zh";await fire(x.language,"change");e.faults.remove=true;await fire(x.clear,"click");await fire(x.confirm,"click");assert.equal(e.doc.documentElement.lang,"zh-CN");assert.equal(x.status.textContent,"清除失败，请重试或重读。");assert.equal(x.language.disabled,true);assert.equal(x.retry.hidden,false);assert.equal(e.focused(),x.clear);e.faults.remove=false;await fire(x.retry,"click");assert.equal(x.language.disabled,false);assert.equal(x.language.value,"zh");});
test("failed write preserves draft; discard reloads actual data (mock DOM)",async()=>{const e=await setup(),x=e.elements;x.renewal.value="2027-01-31";await fire(x.renewal,"input");e.faults.set=true;await fire(x.save,"click");assert.equal(x.status.textContent,"Save failed. The previous record has not been confirmed changed.");assert.equal(x.renewal.value,"2027-01-31");x.renewal.value="";x.renewal.validity.badInput=true;await fire(x.renewal,"input");assert.equal(x.status.textContent,"Choose a valid date.");e.faults.set=false;await fire(x.discard,"click");assert.equal(x.renewal.validity.badInput,false);assert.equal(x.renewal.value,"");assert.equal(x.status.textContent,"");});
