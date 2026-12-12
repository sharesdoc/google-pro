import {createStorage} from "./modules/storage.mjs";
import {createController} from "./modules/controller.mjs";
import {translate,defaultLanguage} from "./modules/i18n.mjs";
import {isValidDate,daysUntil} from "./modules/date.mjs";
import {getServiceUrl} from "./modules/services.mjs";
const byId=id=>document.getElementById(id);
const ids=["plans","account","membership","subscriptions","orders"];
const errors={E_READ:"errorRead",E_SCHEMA:"errorSchema",E_VERSION:"errorVersion",E_WRITE:"errorWrite",E_CLEAR:"errorClear",E_DATE:"errorDate",E_LANGUAGE:"errorLanguage",E_I18N:"errorI18n",E_SERVICE:"errorService"};
let lang=defaultLanguage(navigator.language);
let restoreClearFocus=false;
function writeText(el,value){if(el.textContent!==value)el.textContent=value;}
function t(key,days){const r=translate(lang,key,days);return r.ok?r.value:translate(lang,"errorI18n").value;}
for(const id of ids){const r=getServiceUrl(id);if(!r.ok)continue;const a=document.createElement("a"),labels=document.createElement("span"),strong=document.createElement("strong"),small=document.createElement("small"),arrow=document.createElement("span");a.className=id==="plans"?"action primary":"action";a.href=r.value;a.target="_blank";a.rel="noopener noreferrer";strong.dataset.i18n=id;small.dataset.i18n=id+"Hint";arrow.textContent="↗";arrow.setAttribute("aria-hidden","true");labels.append(strong,small);a.append(labels,arrow);byId("service-list").append(a);}
function render(s){
  lang=s.language;document.documentElement.lang=lang==="zh"?"zh-CN":"en";
  for(const el of document.querySelectorAll("[data-i18n]"))writeText(el,t(el.dataset.i18n));
  const language=byId("language"),date=byId("renewal"),dialog=byId("confirm-dialog");
  const editable=!!s.confirmedSnapshot&&["READY","WRITE_ERROR"].includes(s.status),active=["LOADING","SAVING","CLEARING","CONFIRM_CLEAR"].includes(s.status);
  const confirmed=s.confirmedSnapshot?.settings.renewalDate||"",dirty=s.invalidDate||s.draftDate!==confirmed,valid=!s.invalidDate&&(!s.draftDate||isValidDate(s.draftDate));
  language.value=lang;language.disabled=!editable;if(!s.invalidDate&&(date.value!==s.draftDate||date.validity.badInput))date.value=s.draftDate;date.disabled=!editable;byId("save").disabled=!editable||!dirty||!valid;
  byId("clear").disabled=active;byId("retry").hidden=!["READ_ERROR","WRITE_ERROR","CLEAR_ERROR"].includes(s.status);byId("discard").hidden=s.status!=="WRITE_ERROR";
  const r=confirmed?daysUntil(confirmed):null;writeText(byId("renewal-status"),!s.confirmedSnapshot?"":!r?t("noDate"):!r.ok?t("errorDate"):r.value<0?t("datePast"):r.value===0?t("dateToday"):t("dateFuture",r.value));
  const status=editable&&!valid?t("errorDate"):s.lastError?t(errors[s.lastError]||"errorRead"):s.status==="LOADING"?t("loading"):s.message==="saving"||s.message==="clearing"?t(s.message):editable&&dirty?t("unsaved"):s.message?t(s.message):"";
  writeText(byId("status"),status);byId("status").dataset.error=String(!!s.lastError||!valid);
  if(s.status==="CONFIRM_CLEAR"&&!dialog.open){dialog.showModal();byId("cancel").focus();}
  else if(s.status!=="CONFIRM_CLEAR"&&dialog.open){dialog.close();restoreClearFocus=true;}
  if(restoreClearFocus&&!active){restoreClearFocus=false;byId("clear").focus();}
}
const controller=createController(createStorage(globalThis.chrome?.storage?.local),navigator.language,render);
byId("language").addEventListener("change",e=>{void controller.setLanguage(e.target.value);});
byId("renewal").addEventListener("input",e=>controller.draftDate(e.target.value,e.target.validity.badInput));
byId("save").addEventListener("click",()=>{void controller.saveDate();});
byId("clear").addEventListener("click",()=>controller.requestClear());
byId("cancel").addEventListener("click",()=>controller.cancelClear());
byId("confirm").addEventListener("click",()=>{void controller.confirmClear();});
byId("confirm-dialog").addEventListener("cancel",e=>{e.preventDefault();controller.cancelClear();});
byId("retry").addEventListener("click",()=>{void controller.retry();});
byId("discard").addEventListener("click",()=>{void controller.discard();});
void controller.init();
