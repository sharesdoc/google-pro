import {ok,fail} from "./result.mjs";
import {isValidDate} from "./date.mjs";
export function defaultSettings(){return {schemaVersion:1,language:null,renewalDate:null};}

export function validateSettings(v){if(!v||typeof v!=="object"||Array.isArray(v)||!Object.hasOwn(v,"schemaVersion"))return fail("E_SCHEMA");if(v.schemaVersion!==1)return fail("E_VERSION");if(Object.keys(v).sort().join(",")!=="language,renewalDate,schemaVersion"||!(v.language===null||v.language==="zh"||v.language==="en")||!(v.renewalDate===null||isValidDate(v.renewalDate)))return fail("E_SCHEMA");return ok({schemaVersion:1,language:v.language,renewalDate:v.renewalDate});}

export function createStorage(area){const key="gpp.settings.v1";
  async function load(){try{const data=await area.get(key);if(!data||typeof data!=="object"||Array.isArray(data))return fail("E_READ");if(!Object.hasOwn(data,key))return ok({exists:false,settings:defaultSettings()});const r=validateSettings(data[key]);return r.ok?ok({exists:true,settings:r.value}):r;}catch{return fail("E_READ");}}
  async function update(field,value){const old=await load();if(!old.ok)return old;const settings={...old.value.settings,[field]:value};try{await area.set({[key]:settings});return ok({exists:true,settings});}catch{return fail("E_WRITE");}}
  return Object.freeze({load,async setLanguage(v){return v==="zh"||v==="en"?update("language",v):fail("E_LANGUAGE");},async setRenewalDate(v){return v===null||isValidDate(v)?update("renewalDate",v):fail("E_DATE");},async clearSettings(){try{await area.remove(key);}catch{return fail("E_CLEAR");}try{const after=await area.get(key);if(!after||typeof after!=="object"||Array.isArray(after))return fail("E_READ");return Object.hasOwn(after,key)?fail("E_CLEAR"):ok({exists:false,settings:defaultSettings()});}catch{return fail("E_READ");}}});
}
