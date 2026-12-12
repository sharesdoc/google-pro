import {ok,fail} from "./result.mjs";
const urls=Object.freeze({
  "plans": "https://one.google.com/plans",
  "account": "https://myaccount.google.com/",
  "membership": "https://one.google.com/settings",
  "subscriptions": "https://play.google.com/store/account/subscriptions",
  "orders": "https://play.google.com/store/account/orderhistory"
});
export function getServiceUrl(id){return typeof id==="string"&&Object.hasOwn(urls,id)?ok(urls[id]):fail("E_SERVICE");}
