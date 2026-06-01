import{c as d,j as l}from"./index-CEinSFQV.js";/**
 * @license lucide-react v0.408.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b=d("ChevronDown",[["path",{d:"m6 9 6 6 6-6",key:"qrunsl"}]]);/**
 * @license lucide-react v0.408.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y=d("ChevronUp",[["path",{d:"m18 15-6-6-6 6",key:"153udz"}]]),i={},p=(i==null?void 0:i.VITE_API_URL)??"";async function t(s,e,o){const n=await fetch(`${p}${e}`,{method:s,headers:{"Content-Type":"application/json"},body:o?JSON.stringify(o):void 0}),r=await n.json();if(!n.ok){const a=new Error(r.error||"Request failed");throw a.status=n.status,a.data=r,a}return r}const w=s=>t("GET",`/api/session/${s}`),f=s=>t("POST","/api/session/begin",{session_id:s}),h=(s,e)=>t("POST","/api/session/answer",{session_id:s,...e}),m=s=>t("POST","/api/session/report",{session_id:s}),x=(s,e,o)=>t("POST","/api/session/email",{session_id:s,email:e,reportData:o}),c={easy:"bg-blue-500/20 text-blue-400 border border-blue-500/30",medium:"bg-yellow-500/20 text-yellow-400 border border-yellow-500/30",hard:"bg-red-500/20 text-red-400 border border-red-500/30"};function g({difficulty:s}){const e=(s||"easy").toLowerCase(),o=c[e]??c.easy,n=e.charAt(0).toUpperCase()+e.slice(1);return l.jsx("span",{className:`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${o}`,children:n})}export{y as C,g as D,b as a,f as b,m as c,x as d,w as g,h as s};
