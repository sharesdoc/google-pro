import {isValidDate} from "./date.mjs";
import {defaultLanguage} from "./i18n.mjs";
export function createController(storage,browserLanguage,notify){
  const fallback=defaultLanguage(browserLanguage);
  let lastKnownLanguage=fallback;
  let state={status:"LOADING",confirmedSnapshot:null,draftDate:"",invalidDate:false,pendingLanguage:null,previousState:null,lastError:null,message:null,failedAction:null};
  const editable=()=>!!state.confirmedSnapshot&&["READY","WRITE_ERROR"].includes(state.status);
  const busy=()=>["LOADING","SAVING","CLEARING","CONFIRM_CLEAR"].includes(state.status);
  const getState=()=>({...state,confirmedSnapshot:state.confirmedSnapshot?{exists:state.confirmedSnapshot.exists,settings:{...state.confirmedSnapshot.settings}}:null,language:state.confirmedSnapshot?(state.confirmedSnapshot.settings.language||fallback):lastKnownLanguage});
  const patch=x=>{state={...state,...x};if(state.confirmedSnapshot)lastKnownLanguage=state.confirmedSnapshot.settings.language||fallback;notify(getState());};
  const accept=(snapshot,message=null)=>patch({status:"READY",confirmedSnapshot:snapshot,draftDate:snapshot.settings.renewalDate||"",invalidDate:false,pendingLanguage:null,lastError:null,failedAction:null,previousState:null,message});
  let reading=false;
  async function init(){if(reading||["SAVING","CLEARING","CONFIRM_CLEAR"].includes(state.status))return;reading=true;patch({status:"LOADING",lastError:null,message:null,failedAction:null,pendingLanguage:null});const r=await storage.load();reading=false;if(r.ok)accept(r.value);else patch({status:"READ_ERROR",confirmedSnapshot:null,draftDate:"",invalidDate:false,lastError:r.code});}
  async function saveDate(){if(!editable())return;const v=state.draftDate||null;if(state.invalidDate||(v!==null&&!isValidDate(v))){patch({lastError:"E_DATE",message:null});return;}if(v===state.confirmedSnapshot.settings.renewalDate)return;patch({status:"SAVING",lastError:null,message:"saving",pendingLanguage:null,failedAction:null});const r=await storage.setRenewalDate(v);if(r.ok)accept(r.value,"saved");else patch({status:"WRITE_ERROR",lastError:r.code,message:null,failedAction:"date"});}
  async function setLanguage(v){if(!editable())return;if(v!=="zh"&&v!=="en"){patch({lastError:"E_LANGUAGE",message:null});return;}const draft=state.draftDate,invalid=state.invalidDate,dirty=invalid||draft!==(state.confirmedSnapshot.settings.renewalDate||"");patch({status:"SAVING",pendingLanguage:v,lastError:null,message:"saving",failedAction:null});const r=await storage.setLanguage(v);if(r.ok)patch({status:"READY",confirmedSnapshot:r.value,draftDate:dirty?draft:(r.value.settings.renewalDate||""),invalidDate:dirty&&invalid,pendingLanguage:null,lastError:null,failedAction:null,message:"saved"});else patch({status:"WRITE_ERROR",lastError:r.code,message:null,failedAction:"language"});}
  function draftDate(v,invalid=false){if(!editable())return;patch({draftDate:typeof v==="string"?v:"",invalidDate:!!invalid||typeof v!=="string",message:null,lastError:state.status==="WRITE_ERROR"?state.lastError:null});}
  function requestClear(){if(!busy())patch({previousState:state.status,status:"CONFIRM_CLEAR"});}
  function cancelClear(){if(state.status==="CONFIRM_CLEAR")patch({status:state.previousState||"READY",previousState:null});}
  async function confirmClear(){if(state.status!=="CONFIRM_CLEAR")return;patch({status:"CLEARING",lastError:null,message:"clearing",failedAction:null,previousState:null});const r=await storage.clearSettings();if(r.ok)accept(r.value,"cleared");else patch({status:r.code==="E_READ"?"READ_ERROR":"CLEAR_ERROR",confirmedSnapshot:null,draftDate:"",invalidDate:false,lastError:r.code,message:null});}
  async function retry(){if(state.status==="READ_ERROR"||state.status==="CLEAR_ERROR")return init();if(state.status==="WRITE_ERROR"){if(state.failedAction==="date"){if(!state.invalidDate&&state.draftDate===(state.confirmedSnapshot.settings.renewalDate||""))return init();return saveDate();}if(state.failedAction==="language")return setLanguage(state.pendingLanguage);}}
  async function discard(){if(state.status==="WRITE_ERROR")return init();}
  return Object.freeze({init,getState,draftDate,saveDate,setLanguage,requestClear,cancelClear,confirmClear,retry,discard});
}
