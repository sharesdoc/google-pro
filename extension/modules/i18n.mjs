import {ok,fail} from "./result.mjs";
import zh from "../locales/zh.mjs";
import en from "../locales/en.mjs";
export function defaultLanguage(v){return typeof v==="string"&&/^zh(?:-|$)/i.test(v)?"zh":"en";}

export function translate(language,key,days){if(language!=="zh"&&language!=="en")return fail("E_I18N");const dict=language==="zh"?zh:en;if(!Object.hasOwn(dict,key)||typeof dict[key]!=="string")return fail("E_I18N");if(dict[key].includes("{days}"))return Number.isSafeInteger(days)&&days>=0?ok(dict[key].replace("{days}",String(days))):fail("E_I18N");return ok(dict[key]);}
