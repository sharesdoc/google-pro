import {ok,fail} from "./result.mjs";
export function isValidDate(value){if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value.startsWith("0000"))return false;const d=new Date(value+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;}

export function daysUntil(value,now=new Date()){if(!isValidDate(value)||!(now instanceof Date)||!Number.isFinite(now.getTime()))return fail("E_DATE");const today=new Date(0);today.setUTCFullYear(now.getFullYear(),now.getMonth(),now.getDate());today.setUTCHours(0,0,0,0);return ok(Math.round((Date.parse(value+"T00:00:00Z")-today.getTime())/86400000));}
