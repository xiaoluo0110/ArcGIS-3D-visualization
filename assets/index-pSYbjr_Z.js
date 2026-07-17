import{l as ze,_ as hn,o as mn,m as yn,a as wn,c as mt,w as Re,u as Ge,r as W,b as ve,d as ae,e as I,f as Xe,q as pe,g as Oe,F as yt,h as wt,L as bn,M as gn,i as bt,t as De,n as En,p as Sn,E as Rn,N as gt}from"./index-KPTzmcoZ.js";import{w as vn}from"./waitForMapView-tLU6yz8E.js";function Mt(e,t){return function(){return e.apply(t,arguments)}}const{toString:On}=Object.prototype,{getPrototypeOf:me}=Object,{iterator:xe,toStringTag:jt}=Symbol,je=(({hasOwnProperty:e})=>(t,r)=>e.call(t,r))(Object.prototype),Pe=(e,t)=>{let r=e;const n=[];for(;r!=null&&r!==Object.prototype;){if(n.indexOf(r)!==-1)return!1;if(n.push(r),je(r,t))return!0;r=me(r)}return!1},_n=(e,t)=>e!=null&&Pe(e,t)?e[t]:void 0,st=(e=>t=>{const r=On.call(t);return e[r]||(e[r]=r.slice(8,-1).toLowerCase())})(Object.create(null)),J=e=>(e=e.toLowerCase(),t=>st(t)===e),Ve=e=>t=>typeof t===e,{isArray:ce}=Array,ye=Ve("undefined");function we(e){return e!==null&&!ye(e)&&e.constructor!==null&&!ye(e.constructor)&&q(e.constructor.isBuffer)&&e.constructor.isBuffer(e)}const Bt=J("ArrayBuffer");function Pn(e){let t;return typeof ArrayBuffer<"u"&&ArrayBuffer.isView?t=ArrayBuffer.isView(e):t=e&&e.buffer&&Bt(e.buffer),t}const xn=Ve("string"),q=Ve("function"),qt=Ve("number"),be=e=>e!==null&&typeof e=="object",Tn=e=>e===!0||e===!1,Ue=e=>{if(!be(e))return!1;const t=me(e);return(t===null||t===Object.prototype||me(t)===null)&&!Pe(e,jt)&&!Pe(e,xe)},Cn=e=>{if(!be(e)||we(e))return!1;try{return Object.keys(e).length===0&&Object.getPrototypeOf(e)===Object.prototype}catch{return!1}},An=J("Date"),Nn=J("File"),kn=e=>!!(e&&typeof e.uri<"u"),Dn=e=>e&&typeof e.getParts<"u",Ln=J("Blob"),Un=J("FileList"),Fn=e=>be(e)&&q(e.pipe);function Mn(){return typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof globalThis<"u"?globalThis:{}}const Et=Mn(),St=typeof Et.FormData<"u"?Et.FormData:void 0,jn=e=>{if(!e)return!1;if(St&&e instanceof St)return!0;const t=me(e);if(!t||t===Object.prototype||!q(e.append))return!1;const r=st(e);return r==="formdata"||r==="object"&&q(e.toString)&&e.toString()==="[object FormData]"},Bn=J("URLSearchParams"),[qn,In,$n,Hn]=["ReadableStream","Request","Response","Headers"].map(J),zn=e=>e.trim?e.trim():e.replace(/^[\s\uFEFF\xA0]+|[\s\uFEFF\xA0]+$/g,"");function Te(e,t,{allOwnKeys:r=!1}={}){if(e===null||typeof e>"u")return;let n,o;if(typeof e!="object"&&(e=[e]),ce(e))for(n=0,o=e.length;n<o;n++)t.call(null,e[n],n,e);else{if(we(e))return;const s=r?Object.getOwnPropertyNames(e):Object.keys(e),a=s.length;let i;for(n=0;n<a;n++)i=s[n],t.call(null,e[i],i,e)}}function It(e,t){if(we(e))return null;t=t.toLowerCase();const r=Object.keys(e);let n=r.length,o;for(;n-- >0;)if(o=r[n],t===o.toLowerCase())return o;return null}const ie=typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:globalThis,$t=e=>!ye(e)&&e!==ie;function tt(...e){const{caseless:t,skipUndefined:r}=$t(this)&&this||{},n={},o=(s,a)=>{if(a==="__proto__"||a==="constructor"||a==="prototype")return;const i=t&&typeof a=="string"&&It(n,a)||a,c=je(n,i)?n[i]:void 0;Ue(c)&&Ue(s)?n[i]=tt(c,s):Ue(s)?n[i]=tt({},s):ce(s)?n[i]=s.slice():(!r||!ye(s))&&(n[i]=s)};for(let s=0,a=e.length;s<a;s++){const i=e[s];if(!i||we(i)||(Te(i,o),typeof i!="object"||ce(i)))continue;const c=Object.getOwnPropertySymbols(i);for(let u=0;u<c.length;u++){const d=c[u];nr.call(i,d)&&o(i[d],d)}}return n}const Vn=(e,t,r,{allOwnKeys:n}={})=>(Te(t,(o,s)=>{r&&q(o)?Object.defineProperty(e,s,{__proto__:null,value:Mt(o,r),writable:!0,enumerable:!0,configurable:!0}):Object.defineProperty(e,s,{__proto__:null,value:o,writable:!0,enumerable:!0,configurable:!0})},{allOwnKeys:n}),e),Wn=e=>(e.charCodeAt(0)===65279&&(e=e.slice(1)),e),Jn=(e,t,r,n)=>{e.prototype=Object.create(t.prototype,n),Object.defineProperty(e.prototype,"constructor",{__proto__:null,value:e,writable:!0,enumerable:!1,configurable:!0}),Object.defineProperty(e,"super",{__proto__:null,value:t.prototype}),r&&Object.assign(e.prototype,r)},Kn=(e,t,r,n)=>{let o,s,a;const i={};if(t=t||{},e==null)return t;do{for(o=Object.getOwnPropertyNames(e),s=o.length;s-- >0;)a=o[s],(!n||n(a,e,t))&&!i[a]&&(t[a]=e[a],i[a]=!0);e=r!==!1&&me(e)}while(e&&(!r||r(e,t))&&e!==Object.prototype);return t},Gn=(e,t,r)=>{e=String(e),(r===void 0||r>e.length)&&(r=e.length),r-=t.length;const n=e.indexOf(t,r);return n!==-1&&n===r},Xn=e=>{if(!e)return null;if(ce(e))return e;let t=e.length;if(!qt(t))return null;const r=new Array(t);for(;t-- >0;)r[t]=e[t];return r},Qn=(e=>t=>e&&t instanceof e)(typeof Uint8Array<"u"&&me(Uint8Array)),Yn=(e,t)=>{const n=(e&&e[xe]).call(e);let o;for(;(o=n.next())&&!o.done;){const s=o.value;t.call(e,s[0],s[1])}},Zn=(e,t)=>{let r;const n=[];for(;(r=e.exec(t))!==null;)n.push(r);return n},er=J("HTMLFormElement"),tr=e=>e.toLowerCase().replace(/[-_\s]([a-z\d])(\w*)/g,function(r,n,o){return n.toUpperCase()+o}),{propertyIsEnumerable:nr}=Object.prototype,rr=J("RegExp"),Ht=(e,t)=>{const r=Object.getOwnPropertyDescriptors(e),n={};Te(r,(o,s)=>{let a;(a=t(o,s,e))!==!1&&(n[s]=a||o)}),Object.defineProperties(e,n)},or=e=>{Ht(e,(t,r)=>{if(q(e)&&["arguments","caller","callee"].includes(r))return!1;const n=e[r];if(q(n)){if(t.enumerable=!1,"writable"in t){t.writable=!1;return}t.set||(t.set=()=>{throw Error("Can not rewrite read-only method '"+r+"'")})}})},sr=(e,t)=>{const r={},n=o=>{o.forEach(s=>{r[s]=!0})};return ce(e)?n(e):n(String(e).split(t)),r},ar=()=>{},ir=(e,t)=>e!=null&&Number.isFinite(e=+e)?e:t;function lr(e){return!!(e&&q(e.append)&&e[jt]==="FormData"&&e[xe])}const cr=e=>{const t=new WeakSet,r=n=>{if(be(n)){if(t.has(n))return;if(we(n))return n;if(!("toJSON"in n)){t.add(n);const o=ce(n)?[]:{};return Te(n,(s,a)=>{const i=r(s);!ye(i)&&(o[a]=i)}),t.delete(n),o}}return n};return r(e)},ur=J("AsyncFunction"),dr=e=>e&&(be(e)||q(e))&&q(e.then)&&q(e.catch),zt=((e,t)=>e?setImmediate:t?((r,n)=>(ie.addEventListener("message",({source:o,data:s})=>{o===ie&&s===r&&n.length&&n.shift()()},!1),o=>{n.push(o),ie.postMessage(r,"*")}))(`axios@${Math.random()}`,[]):r=>setTimeout(r))(typeof setImmediate=="function",q(ie.postMessage)),fr=typeof queueMicrotask<"u"?queueMicrotask.bind(ie):typeof process<"u"&&process.nextTick||zt,Vt=e=>e!=null&&q(e[xe]),pr=e=>e!=null&&Pe(e,xe)&&Vt(e),l={isArray:ce,isArrayBuffer:Bt,isBuffer:we,isFormData:jn,isArrayBufferView:Pn,isString:xn,isNumber:qt,isBoolean:Tn,isObject:be,isPlainObject:Ue,isEmptyObject:Cn,isReadableStream:qn,isRequest:In,isResponse:$n,isHeaders:Hn,isUndefined:ye,isDate:An,isFile:Nn,isReactNativeBlob:kn,isReactNative:Dn,isBlob:Ln,isRegExp:rr,isFunction:q,isStream:Fn,isURLSearchParams:Bn,isTypedArray:Qn,isFileList:Un,forEach:Te,merge:tt,extend:Vn,trim:zn,stripBOM:Wn,inherits:Jn,toFlatObject:Kn,kindOf:st,kindOfTest:J,endsWith:Gn,toArray:Xn,forEachEntry:Yn,matchAll:Zn,isHTMLForm:er,hasOwnProperty:je,hasOwnProp:je,hasOwnInPrototypeChain:Pe,getSafeProp:_n,reduceDescriptors:Ht,freezeMethods:or,toObjectSet:sr,toCamelCase:tr,noop:ar,toFiniteNumber:ir,findKey:It,global:ie,isContextDefined:$t,isSpecCompliantForm:lr,toJSONObject:cr,isAsyncFn:ur,isThenable:dr,setImmediate:zt,asap:fr,isIterable:Vt,isSafeIterable:pr},hr=l.toObjectSet(["age","authorization","content-length","content-type","etag","expires","from","host","if-modified-since","if-unmodified-since","last-modified","location","max-forwards","proxy-authorization","referer","retry-after","user-agent"]),mr=e=>{const t={};let r,n,o;return e&&e.split(`
`).forEach(function(a){o=a.indexOf(":"),r=a.substring(0,o).trim().toLowerCase(),n=a.substring(o+1).trim(),!(!r||t[r]&&hr[r])&&(r==="set-cookie"?t[r]?t[r].push(n):t[r]=[n]:t[r]=t[r]?t[r]+", "+n:n)}),t};function yr(e){let t=0,r=e.length;for(;t<r;){const n=e.charCodeAt(t);if(n!==9&&n!==32)break;t+=1}for(;r>t;){const n=e.charCodeAt(r-1);if(n!==9&&n!==32)break;r-=1}return t===0&&r===e.length?e:e.slice(t,r)}const wr=new RegExp("[\\u0000-\\u0008\\u000a-\\u001f\\u007f]+","g"),br=new RegExp("[^\\u0009\\u0020-\\u007e\\u0080-\\u00ff]+","g");function at(e,t){return l.isArray(e)?e.map(r=>at(r,t)):yr(String(e).replace(t,""))}const gr=e=>at(e,wr),Er=e=>at(e,br);function Wt(e){const t=Object.create(null);return l.forEach(e.toJSON(),(r,n)=>{t[n]=Er(r)}),t}const Rt=Symbol("internals");function _e(e){return e&&String(e).trim().toLowerCase()}function Fe(e){return e===!1||e==null?e:l.isArray(e)?e.map(Fe):gr(String(e))}function Sr(e){const t=Object.create(null),r=/([^\s,;=]+)\s*(?:=\s*([^,;]+))?/g;let n;for(;n=r.exec(e);)t[n[1]]=n[2];return t}const Rr=e=>/^[-_a-zA-Z0-9^`|~,!#$%&'*+.]+$/.test(e.trim());function Qe(e,t,r,n,o){if(l.isFunction(n))return n.call(this,t,r);if(o&&(t=r),!!l.isString(t)){if(l.isString(n))return t.indexOf(n)!==-1;if(l.isRegExp(n))return n.test(t)}}function vr(e){return e.trim().toLowerCase().replace(/([a-z\d])(\w*)/g,(t,r,n)=>r.toUpperCase()+n)}function Or(e,t){const r=l.toCamelCase(" "+t);["get","set","has"].forEach(n=>{Object.defineProperty(e,n+r,{__proto__:null,value:function(o,s,a){return this[n].call(this,t,o,s,a)},configurable:!0})})}let B=class{constructor(t){t&&this.set(t)}set(t,r,n){const o=this;function s(i,c,u){const d=_e(c);if(!d)return;const p=l.findKey(o,d);(!p||o[p]===void 0||u===!0||u===void 0&&o[p]!==!1)&&(o[p||c]=Fe(i))}const a=(i,c)=>l.forEach(i,(u,d)=>s(u,d,c));if(l.isPlainObject(t)||t instanceof this.constructor)a(t,r);else if(l.isString(t)&&(t=t.trim())&&!Rr(t))a(mr(t),r);else if(l.isObject(t)&&l.isSafeIterable(t)){let i=Object.create(null),c,u;for(const d of t){if(!l.isArray(d))throw new TypeError("Object iterator must return a key-value pair");u=d[0],l.hasOwnProp(i,u)?(c=i[u],i[u]=l.isArray(c)?[...c,d[1]]:[c,d[1]]):i[u]=d[1]}a(i,r)}else t!=null&&s(r,t,n);return this}get(t,r){if(t=_e(t),t){const n=l.findKey(this,t);if(n){const o=this[n];if(!r)return o;if(r===!0)return Sr(o);if(l.isFunction(r))return r.call(this,o,n);if(l.isRegExp(r))return r.exec(o);throw new TypeError("parser must be boolean|regexp|function")}}}has(t,r){if(t=_e(t),t){const n=l.findKey(this,t);return!!(n&&this[n]!==void 0&&(!r||Qe(this,this[n],n,r)))}return!1}delete(t,r){const n=this;let o=!1;function s(a){if(a=_e(a),a){const i=l.findKey(n,a);i&&(!r||Qe(n,n[i],i,r))&&(delete n[i],o=!0)}}return l.isArray(t)?t.forEach(s):s(t),o}clear(t){const r=Object.keys(this);let n=r.length,o=!1;for(;n--;){const s=r[n];(!t||Qe(this,this[s],s,t,!0))&&(delete this[s],o=!0)}return o}normalize(t){const r=this,n={};return l.forEach(this,(o,s)=>{const a=l.findKey(n,s);if(a){r[a]=Fe(o),delete r[s];return}const i=t?vr(s):String(s).trim();i!==s&&delete r[s],r[i]=Fe(o),n[i]=!0}),this}concat(...t){return this.constructor.concat(this,...t)}toJSON(t){const r=Object.create(null);return l.forEach(this,(n,o)=>{n!=null&&n!==!1&&(r[o]=t&&l.isArray(n)?n.join(", "):n)}),r}[Symbol.iterator](){return Object.entries(this.toJSON())[Symbol.iterator]()}toString(){return Object.entries(this.toJSON()).map(([t,r])=>t+": "+r).join(`
`)}getSetCookie(){return this.get("set-cookie")||[]}get[Symbol.toStringTag](){return"AxiosHeaders"}static from(t){return t instanceof this?t:new this(t)}static concat(t,...r){const n=new this(t);return r.forEach(o=>n.set(o)),n}static accessor(t){const n=(this[Rt]=this[Rt]={accessors:{}}).accessors,o=this.prototype;function s(a){const i=_e(a);n[i]||(Or(o,a),n[i]=!0)}return l.isArray(t)?t.forEach(s):s(t),this}};B.accessor(["Content-Type","Content-Length","Accept","Accept-Encoding","User-Agent","Authorization"]);l.reduceDescriptors(B.prototype,({value:e},t)=>{let r=t[0].toUpperCase()+t.slice(1);return{get:()=>e,set(n){this[r]=n}}});l.freezeMethods(B);const _r="[REDACTED ****]";function Pr(e){if(l.hasOwnProp(e,"toJSON"))return!0;let t=Object.getPrototypeOf(e);for(;t&&t!==Object.prototype;){if(l.hasOwnProp(t,"toJSON"))return!0;t=Object.getPrototypeOf(t)}return!1}function xr(e,t){const r=new Set(t.map(s=>String(s).toLowerCase())),n=[],o=s=>{if(s===null||typeof s!="object"||l.isBuffer(s))return s;if(n.indexOf(s)!==-1)return;s instanceof B&&(s=s.toJSON()),n.push(s);let a;if(l.isArray(s))a=[],s.forEach((i,c)=>{const u=o(i);l.isUndefined(u)||(a[c]=u)});else{if(!l.isPlainObject(s)&&Pr(s))return n.pop(),s;a=Object.create(null);for(const[i,c]of Object.entries(s)){const u=r.has(i.toLowerCase())?_r:o(c);l.isUndefined(u)||(a[i]=u)}}return n.pop(),a};return o(e)}let m=class Jt extends Error{static from(t,r,n,o,s,a){const i=new Jt(t.message,r||t.code,n,o,s);return Object.defineProperty(i,"cause",{__proto__:null,value:t,writable:!0,enumerable:!1,configurable:!0}),i.name=t.name,t.status!=null&&i.status==null&&(i.status=t.status),a&&Object.assign(i,a),i}constructor(t,r,n,o,s){super(t),Object.defineProperty(this,"message",{__proto__:null,value:t,enumerable:!0,writable:!0,configurable:!0}),this.name="AxiosError",this.isAxiosError=!0,r&&(this.code=r),n&&(this.config=n),o&&(this.request=o),s&&(this.response=s,this.status=s.status)}toJSON(){const t=this.config,r=t&&l.hasOwnProp(t,"redact")?t.redact:void 0,n=l.isArray(r)&&r.length>0?xr(t,r):l.toJSONObject(t);return{message:this.message,name:this.name,description:this.description,number:this.number,fileName:this.fileName,lineNumber:this.lineNumber,columnNumber:this.columnNumber,stack:this.stack,config:n,code:this.code,status:this.status}}};m.ERR_BAD_OPTION_VALUE="ERR_BAD_OPTION_VALUE";m.ERR_BAD_OPTION="ERR_BAD_OPTION";m.ECONNABORTED="ECONNABORTED";m.ETIMEDOUT="ETIMEDOUT";m.ECONNREFUSED="ECONNREFUSED";m.ERR_NETWORK="ERR_NETWORK";m.ERR_FR_TOO_MANY_REDIRECTS="ERR_FR_TOO_MANY_REDIRECTS";m.ERR_DEPRECATED="ERR_DEPRECATED";m.ERR_BAD_RESPONSE="ERR_BAD_RESPONSE";m.ERR_BAD_REQUEST="ERR_BAD_REQUEST";m.ERR_CANCELED="ERR_CANCELED";m.ERR_NOT_SUPPORT="ERR_NOT_SUPPORT";m.ERR_INVALID_URL="ERR_INVALID_URL";m.ERR_FORM_DATA_DEPTH_EXCEEDED="ERR_FORM_DATA_DEPTH_EXCEEDED";const Tr=null,Kt=100;function nt(e){return l.isPlainObject(e)||l.isArray(e)}function Gt(e){return l.endsWith(e,"[]")?e.slice(0,-2):e}function Ye(e,t,r){return e?e.concat(t).map(function(o,s){return o=Gt(o),!r&&s?"["+o+"]":o}).join(r?".":""):t}function Cr(e){return l.isArray(e)&&!e.some(nt)}const Ar=l.toFlatObject(l,{},null,function(t){return/^is[A-Z]/.test(t)});function We(e,t,r){if(!l.isObject(e))throw new TypeError("target must be an object");t=t||new FormData,r=l.toFlatObject(r,{metaTokens:!0,dots:!1,indexes:!1},!1,function(S,v){return!l.isUndefined(v[S])});const n=r.metaTokens,o=r.visitor||P,s=r.dots,a=r.indexes,i=r.Blob||typeof Blob<"u"&&Blob,c=r.maxDepth===void 0?Kt:r.maxDepth,u=i&&l.isSpecCompliantForm(t),d=[];if(!l.isFunction(o))throw new TypeError("visitor must be a function");function p(h){if(h===null)return"";if(l.isDate(h))return h.toISOString();if(l.isBoolean(h))return h.toString();if(!u&&l.isBlob(h))throw new m("Blob is not supported. Use a Buffer instead.");if(l.isArrayBuffer(h)||l.isTypedArray(h)){if(u&&typeof i=="function")return new i([h]);if(typeof Buffer<"u")return Buffer.from(h);throw new m("Blob is not supported. Use a Buffer instead.",m.ERR_NOT_SUPPORT)}return h}function w(h){if(h>c)throw new m("Object is too deeply nested ("+h+" levels). Max depth: "+c,m.ERR_FORM_DATA_DEPTH_EXCEEDED)}function b(h,S){if(c===1/0)return JSON.stringify(h);const v=[];return JSON.stringify(h,function(L,T){if(!l.isObject(T))return T;for(;v.length&&v[v.length-1]!==this;)v.pop();return v.push(T),w(S+v.length-1),T})}function P(h,S,v){let _=h;if(l.isReactNative(t)&&l.isReactNativeBlob(h))return t.append(Ye(v,S,s),p(h)),!1;if(h&&!v&&typeof h=="object"){if(l.endsWith(S,"{}"))S=n?S:S.slice(0,-2),h=b(h,1);else if(l.isArray(h)&&Cr(h)||(l.isFileList(h)||l.endsWith(S,"[]"))&&(_=l.toArray(h)))return S=Gt(S),_.forEach(function(T,K){!(l.isUndefined(T)||T===null)&&t.append(a===!0?Ye([S],K,s):a===null?S:S+"[]",p(T))}),!1}return nt(h)?!0:(t.append(Ye(v,S,s),p(h)),!1)}const x=Object.assign(Ar,{defaultVisitor:P,convertValue:p,isVisitable:nt});function E(h,S,v=0){if(!l.isUndefined(h)){if(w(v),d.indexOf(h)!==-1)throw new Error("Circular reference detected in "+S.join("."));d.push(h),l.forEach(h,function(L,T){(!(l.isUndefined(L)||L===null)&&o.call(t,L,l.isString(T)?T.trim():T,S,x))===!0&&E(L,S?S.concat(T):[T],v+1)}),d.pop()}}if(!l.isObject(e))throw new TypeError("data must be an object");return E(e),t}function vt(e){const t={"!":"%21","'":"%27","(":"%28",")":"%29","~":"%7E","%20":"+"};return encodeURIComponent(e).replace(/[!'()~]|%20/g,function(n){return t[n]})}function it(e,t){this._pairs=[],e&&We(e,this,t)}const Xt=it.prototype;Xt.append=function(t,r){this._pairs.push([t,r])};Xt.toString=function(t){const r=t?n=>t.call(this,n,vt):vt;return this._pairs.map(function(o){return r(o[0])+"="+r(o[1])},"").join("&")};function Nr(e){return encodeURIComponent(e).replace(/%3A/gi,":").replace(/%24/g,"$").replace(/%2C/gi,",").replace(/%20/g,"+")}function Qt(e,t,r){if(!t)return e;e=e||"";const n=l.isFunction(r)?{serialize:r}:r,o=l.getSafeProp(n,"encode")||Nr,s=l.getSafeProp(n,"serialize");let a;if(s?a=s(t,n):a=l.isURLSearchParams(t)?t.toString():new it(t,n).toString(o),a){const i=e.indexOf("#");i!==-1&&(e=e.slice(0,i)),e+=(e.indexOf("?")===-1?"?":"&")+a}return e}class Ot{constructor(){this.handlers=[]}use(t,r,n){return this.handlers.push({fulfilled:t,rejected:r,synchronous:n?n.synchronous:!1,runWhen:n?n.runWhen:null}),this.handlers.length-1}eject(t){this.handlers[t]&&(this.handlers[t]=null)}clear(){this.handlers&&(this.handlers=[])}forEach(t){l.forEach(this.handlers,function(n){n!==null&&t(n)})}}const lt={silentJSONParsing:!0,forcedJSONParsing:!0,clarifyTimeoutError:!1,legacyInterceptorReqResOrdering:!0,advertiseZstdAcceptEncoding:!1,validateStatusUndefinedResolves:!0},kr=typeof URLSearchParams<"u"?URLSearchParams:it,Dr=typeof FormData<"u"?FormData:null,Lr=typeof Blob<"u"?Blob:null,Ur={isBrowser:!0,classes:{URLSearchParams:kr,FormData:Dr,Blob:Lr},protocols:["http","https","file","blob","url","data"]},ct=typeof window<"u"&&typeof document<"u",rt=typeof navigator=="object"&&navigator||void 0,Fr=ct&&(!rt||["ReactNative","NativeScript","NS"].indexOf(rt.product)<0),Mr=typeof WorkerGlobalScope<"u"&&self instanceof WorkerGlobalScope&&typeof self.importScripts=="function",jr=ct&&window.location.href||"http://localhost",Br=Object.freeze(Object.defineProperty({__proto__:null,hasBrowserEnv:ct,hasStandardBrowserEnv:Fr,hasStandardBrowserWebWorkerEnv:Mr,navigator:rt,origin:jr},Symbol.toStringTag,{value:"Module"})),M={...Br,...Ur};function qr(e,t){return We(e,new M.classes.URLSearchParams,{visitor:function(r,n,o,s){return M.isNode&&l.isBuffer(r)?(this.append(n,r.toString("base64")),!1):s.defaultVisitor.apply(this,arguments)},...t})}const _t=Kt;function Yt(e){if(e>_t)throw new m("FormData field is too deeply nested ("+e+" levels). Max depth: "+_t,m.ERR_FORM_DATA_DEPTH_EXCEEDED)}function Ir(e){const t=[],r=/\w+|\[(\w*)]/g;let n;for(;(n=r.exec(e))!==null;)Yt(t.length),t.push(n[0]==="[]"?"":n[1]||n[0]);return t}function $r(e){const t={},r=Object.keys(e);let n;const o=r.length;let s;for(n=0;n<o;n++)s=r[n],t[s]=e[s];return t}function Zt(e){function t(r,n,o,s){Yt(s);let a=r[s++];if(a==="__proto__")return!0;const i=Number.isFinite(+a),c=s>=r.length;return a=!a&&l.isArray(o)?o.length:a,c?(l.hasOwnProp(o,a)?o[a]=l.isArray(o[a])?o[a].concat(n):[o[a],n]:o[a]=n,!i):((!l.hasOwnProp(o,a)||!l.isObject(o[a]))&&(o[a]=[]),t(r,n,o[a],s)&&l.isArray(o[a])&&(o[a]=$r(o[a])),!i)}if(l.isFormData(e)&&l.isFunction(e.entries)){const r={};return l.forEachEntry(e,(n,o)=>{t(Ir(n),o,r,0)}),r}return null}const he=(e,t)=>e!=null&&l.hasOwnProp(e,t)?e[t]:void 0;function Hr(e,t,r){if(l.isString(e))try{return(t||JSON.parse)(e),l.trim(e)}catch(n){if(n.name!=="SyntaxError")throw n}return(r||JSON.stringify)(e)}const Ce={transitional:lt,adapter:["xhr","http","fetch"],transformRequest:[function(t,r){const n=r.getContentType()||"",o=n.indexOf("application/json")>-1,s=l.isObject(t);if(s&&l.isHTMLForm(t)&&(t=new FormData(t)),l.isFormData(t))return o?JSON.stringify(Zt(t)):t;if(l.isArrayBuffer(t)||l.isBuffer(t)||l.isStream(t)||l.isFile(t)||l.isBlob(t)||l.isReadableStream(t))return t;if(l.isArrayBufferView(t))return t.buffer;if(l.isURLSearchParams(t))return r.setContentType("application/x-www-form-urlencoded;charset=utf-8",!1),t.toString();let i;if(s){const c=he(this,"formSerializer");if(n.indexOf("application/x-www-form-urlencoded")>-1)return qr(t,c).toString();if((i=l.isFileList(t))||n.indexOf("multipart/form-data")>-1){const u=he(this,"env"),d=u&&u.FormData;return We(i?{"files[]":t}:t,d&&new d,c)}}return s||o?(r.setContentType("application/json",!1),Hr(t)):t}],transformResponse:[function(t){const r=he(this,"transitional")||Ce.transitional,n=r&&r.forcedJSONParsing,o=he(this,"responseType"),s=o==="json";if(l.isResponse(t)||l.isReadableStream(t))return t;if(t&&l.isString(t)&&(n&&!o||s)){const i=!(r&&r.silentJSONParsing)&&s;try{return JSON.parse(t,he(this,"parseReviver"))}catch(c){if(i)throw c.name==="SyntaxError"?m.from(c,m.ERR_BAD_RESPONSE,this,null,he(this,"response")):c}}return t}],timeout:0,xsrfCookieName:"XSRF-TOKEN",xsrfHeaderName:"X-XSRF-TOKEN",maxContentLength:-1,maxBodyLength:-1,env:{FormData:M.classes.FormData,Blob:M.classes.Blob},validateStatus:function(t){return t>=200&&t<300},headers:{common:{Accept:"application/json, text/plain, */*","Content-Type":void 0}}};l.forEach(["delete","get","head","post","put","patch","query"],e=>{Ce.headers[e]={}});function Ze(e,t){const r=this||Ce,n=t||r,o=B.from(n.headers);let s=n.data;return l.forEach(e,function(i){s=i.call(r,s,o.normalize(),t?t.status:void 0)}),o.normalize(),s}function en(e){return!!(e&&e.__CANCEL__)}let Ae=class extends m{constructor(t,r,n){super(t??"canceled",m.ERR_CANCELED,r,n),this.name="CanceledError",this.__CANCEL__=!0}};function tn(e,t,r){const n=r.config.validateStatus;!r.status||!n||n(r.status)?e(r):t(new m("Request failed with status code "+r.status,r.status>=400&&r.status<500?m.ERR_BAD_REQUEST:m.ERR_BAD_RESPONSE,r.config,r.request,r))}function zr(e){const t=/^([-+\w]{1,25}):(?:\/\/)?/.exec(e);return t&&t[1]||""}function Vr(e,t){e=e||10;const r=new Array(e),n=new Array(e);let o=0,s=0,a;return t=t!==void 0?t:1e3,function(c){const u=Date.now(),d=n[s];a||(a=u),r[o]=c,n[o]=u;let p=s,w=0;for(;p!==o;)w+=r[p++],p=p%e;if(o=(o+1)%e,o===s&&(s=(s+1)%e),u-a<t)return;const b=d&&u-d;return b?Math.round(w*1e3/b):void 0}}function Wr(e,t){let r=0,n=1e3/t,o,s;const a=(u,d=Date.now())=>{r=d,o=null,s&&(clearTimeout(s),s=null),e(...u)};return[(...u)=>{const d=Date.now(),p=d-r;p>=n?a(u,d):(o=u,s||(s=setTimeout(()=>{s=null,a(o)},n-p)))},()=>o&&a(o)]}const Be=(e,t,r=3)=>{let n=0;const o=Vr(50,250);return Wr(s=>{if(!s||typeof s.loaded!="number")return;const a=s.loaded,i=s.lengthComputable?s.total:void 0,c=i!=null?Math.min(a,i):a,u=Math.max(0,c-n),d=o(u);n=Math.max(n,c);const p={loaded:c,total:i,progress:i?c/i:void 0,bytes:u,rate:d||void 0,estimated:d&&i?(i-c)/d:void 0,event:s,lengthComputable:i!=null,[t?"download":"upload"]:!0};e(p)},r)},Pt=(e,t)=>{const r=e!=null;return[n=>t[0]({lengthComputable:r,total:e,loaded:n}),t[1]]},xt=e=>(...t)=>l.asap(()=>e(...t)),Jr=M.hasStandardBrowserEnv?((e,t)=>r=>(r=new URL(r,M.origin),e.protocol===r.protocol&&e.host===r.host&&(t||e.port===r.port)))(new URL(M.origin),M.navigator&&/(msie|trident)/i.test(M.navigator.userAgent)):()=>!0,Kr=M.hasStandardBrowserEnv?{write(e,t,r,n,o,s,a){if(typeof document>"u")return;const i=[`${e}=${encodeURIComponent(t)}`];l.isNumber(r)&&i.push(`expires=${new Date(r).toUTCString()}`),l.isString(n)&&i.push(`path=${n}`),l.isString(o)&&i.push(`domain=${o}`),s===!0&&i.push("secure"),l.isString(a)&&i.push(`SameSite=${a}`),document.cookie=i.join("; ")},read(e){if(typeof document>"u")return null;const t=document.cookie.split(";");for(let r=0;r<t.length;r++){const n=t[r].replace(/^\s+/,""),o=n.indexOf("=");if(o!==-1&&n.slice(0,o)===e)try{return decodeURIComponent(n.slice(o+1))}catch{return n.slice(o+1)}}return null},remove(e){this.write(e,"",Date.now()-864e5,"/")}}:{write(){},read(){return null},remove(){}};function Gr(e){return typeof e!="string"?!1:/^([a-z][a-z\d+\-.]*:)?\/\//i.test(e)}function Xr(e,t){return t?e.replace(/\/?\/$/,"")+"/"+t.replace(/^\/+/,""):e}const Qr=/^https?:(?!\/\/)/i,Yr=/[\t\n\r]/g;function Zr(e){let t=0;for(;t<e.length&&e.charCodeAt(t)<=32;)t++;return e.slice(t)}function eo(e){return Zr(e).replace(Yr,"")}function Tt(e,t){if(typeof e=="string"&&Qr.test(eo(e)))throw new m('Invalid URL: missing "//" after protocol',m.ERR_INVALID_URL,t)}function nn(e,t,r,n){Tt(t,n);let o=!Gr(t);return e&&(o||r===!1)?(Tt(e,n),Xr(e,t)):t}const Ct=e=>e instanceof B?{...e}:e;function ue(e,t){e=e||{},t=t||{};const r=Object.create(null);Object.defineProperty(r,"hasOwnProperty",{__proto__:null,value:Object.prototype.hasOwnProperty,enumerable:!1,writable:!0,configurable:!0});function n(d,p,w,b){return l.isPlainObject(d)&&l.isPlainObject(p)?l.merge.call({caseless:b},d,p):l.isPlainObject(p)?l.merge({},p):l.isArray(p)?p.slice():p}function o(d,p,w,b){if(l.isUndefined(p)){if(!l.isUndefined(d))return n(void 0,d,w,b)}else return n(d,p,w,b)}function s(d,p){if(!l.isUndefined(p))return n(void 0,p)}function a(d,p){if(l.isUndefined(p)){if(!l.isUndefined(d))return n(void 0,d)}else return n(void 0,p)}function i(d){const p=l.hasOwnProp(t,"transitional")?t.transitional:void 0;if(!l.isUndefined(p))if(l.isPlainObject(p)){if(l.hasOwnProp(p,d))return p[d]}else return;const w=l.hasOwnProp(e,"transitional")?e.transitional:void 0;if(l.isPlainObject(w)&&l.hasOwnProp(w,d))return w[d]}function c(d,p,w){if(l.hasOwnProp(t,w))return n(d,p);if(l.hasOwnProp(e,w))return n(void 0,d)}const u={url:s,method:s,data:s,baseURL:a,transformRequest:a,transformResponse:a,paramsSerializer:a,timeout:a,timeoutMessage:a,withCredentials:a,withXSRFToken:a,adapter:a,responseType:a,xsrfCookieName:a,xsrfHeaderName:a,onUploadProgress:a,onDownloadProgress:a,decompress:a,maxContentLength:a,maxBodyLength:a,beforeRedirect:a,transport:a,httpAgent:a,httpsAgent:a,cancelToken:a,socketPath:a,allowedSocketPaths:a,responseEncoding:a,validateStatus:c,headers:(d,p,w)=>o(Ct(d),Ct(p),w,!0)};return l.forEach(Object.keys({...e,...t}),function(p){if(p==="__proto__"||p==="constructor"||p==="prototype")return;const w=l.hasOwnProp(u,p)?u[p]:o,b=l.hasOwnProp(e,p)?e[p]:void 0,P=l.hasOwnProp(t,p)?t[p]:void 0,x=w(b,P,p);l.isUndefined(x)&&w!==c||(r[p]=x)}),l.hasOwnProp(t,"validateStatus")&&l.isUndefined(t.validateStatus)&&i("validateStatusUndefinedResolves")===!1&&(l.hasOwnProp(e,"validateStatus")?r.validateStatus=n(void 0,e.validateStatus):delete r.validateStatus),r}const to=["content-type","content-length"];function no(e,t,r){if(r!=="content-only"){e.set(t);return}Object.entries(t||{}).forEach(([n,o])=>{to.includes(n.toLowerCase())&&e.set(n,o)})}const ro=e=>encodeURIComponent(e).replace(/%([0-9A-F]{2})/gi,(t,r)=>String.fromCharCode(parseInt(r,16)));function rn(e){const t=ue({},e),r=w=>l.hasOwnProp(t,w)?t[w]:void 0,n=r("data");let o=r("withXSRFToken");const s=r("xsrfHeaderName"),a=r("xsrfCookieName");let i=r("headers");const c=r("auth"),u=r("baseURL"),d=r("allowAbsoluteUrls"),p=r("url");if(t.headers=i=B.from(i),t.url=Qt(nn(u,p,d,t),r("params"),r("paramsSerializer")),c){const w=l.getSafeProp(c,"username")||"",b=l.getSafeProp(c,"password")||"";try{i.set("Authorization","Basic "+btoa(w+":"+(b?ro(b):"")))}catch(P){throw m.from(P,m.ERR_BAD_OPTION_VALUE,e)}}if(l.isFormData(n)&&(M.hasStandardBrowserEnv||M.hasStandardBrowserWebWorkerEnv||l.isReactNative(n)?i.setContentType(void 0):l.isFunction(n.getHeaders)&&no(i,n.getHeaders(),r("formDataHeaderPolicy"))),M.hasStandardBrowserEnv&&(l.isFunction(o)&&(o=o(t)),o===!0||o==null&&Jr(t.url))){const b=s&&a&&Kr.read(a);b&&i.set(s,b)}return t}const oo=typeof XMLHttpRequest<"u",so=oo&&function(e){return new Promise(function(r,n){const o=rn(e);let s=o.data;const a=B.from(o.headers).normalize();let{responseType:i,onUploadProgress:c,onDownloadProgress:u}=o,d,p,w,b,P;function x(){b&&b(),P&&P(),o.cancelToken&&o.cancelToken.unsubscribe(d),o.signal&&o.signal.removeEventListener("abort",d)}let E=new XMLHttpRequest;E.open(o.method.toUpperCase(),o.url,!0),E.timeout=o.timeout;function h(){if(!E)return;const v=B.from("getAllResponseHeaders"in E&&E.getAllResponseHeaders()),L={data:!i||i==="text"||i==="json"?E.responseText:E.response,status:E.status,statusText:E.statusText,headers:v,config:e,request:E};tn(function(K){r(K),x()},function(K){n(K),x()},L),E=null}"onloadend"in E?E.onloadend=h:E.onreadystatechange=function(){!E||E.readyState!==4||E.status===0&&!(E.responseURL&&E.responseURL.startsWith("file:"))||setTimeout(h)},E.onabort=function(){E&&(n(new m("Request aborted",m.ECONNABORTED,e,E)),x(),E=null)},E.onerror=function(_){const L=_&&_.message?_.message:"Network Error",T=new m(L,m.ERR_NETWORK,e,E);T.event=_||null,n(T),x(),E=null},E.ontimeout=function(){let _=o.timeout?"timeout of "+o.timeout+"ms exceeded":"timeout exceeded";const L=o.transitional||lt;o.timeoutErrorMessage&&(_=o.timeoutErrorMessage),n(new m(_,L.clarifyTimeoutError?m.ETIMEDOUT:m.ECONNABORTED,e,E)),x(),E=null},s===void 0&&a.setContentType(null),"setRequestHeader"in E&&l.forEach(Wt(a),function(_,L){E.setRequestHeader(L,_)}),l.isUndefined(o.withCredentials)||(E.withCredentials=!!o.withCredentials),i&&i!=="json"&&(E.responseType=o.responseType),u&&([w,P]=Be(u,!0),E.addEventListener("progress",w)),c&&E.upload&&([p,b]=Be(c),E.upload.addEventListener("progress",p),E.upload.addEventListener("loadend",b)),(o.cancelToken||o.signal)&&(d=v=>{E&&(n(!v||v.type?new Ae(null,e,E):v),E.abort(),x(),E=null)},o.cancelToken&&o.cancelToken.subscribe(d),o.signal&&(o.signal.aborted?d():o.signal.addEventListener("abort",d)));const S=zr(o.url);if(S&&!M.protocols.includes(S)){n(new m("Unsupported protocol "+S+":",m.ERR_BAD_REQUEST,e)),x();return}E.send(s||null)})},ao=(e,t)=>{if(e=e?e.filter(Boolean):[],!t&&!e.length)return;const r=new AbortController;let n=!1;const o=function(c){if(!n){n=!0,a();const u=c instanceof Error?c:this.reason;r.abort(u instanceof m?u:new Ae(u instanceof Error?u.message:u))}};let s=t&&setTimeout(()=>{s=null,o(new m(`timeout of ${t}ms exceeded`,m.ETIMEDOUT))},t);const a=()=>{e&&(s&&clearTimeout(s),s=null,e.forEach(c=>{c.unsubscribe?c.unsubscribe(o):c.removeEventListener("abort",o)}),e=null)};e.forEach(c=>c.addEventListener("abort",o,{once:!0}));const{signal:i}=r;return i.unsubscribe=()=>l.asap(a),i},io=function*(e,t){let r=e.byteLength;if(r<t){yield e;return}let n=0,o;for(;n<r;)o=n+t,yield e.slice(n,o),n=o},lo=async function*(e,t){for await(const r of co(e))yield*io(r,t)},co=async function*(e){if(e[Symbol.asyncIterator]){yield*e;return}const t=e.getReader();try{for(;;){const{done:r,value:n}=await t.read();if(r)break;yield n}}finally{await t.cancel()}},At=(e,t,r,n)=>{const o=lo(e,t);let s=0,a,i=c=>{a||(a=!0,n&&n(c))};return new ReadableStream({async pull(c){try{const{done:u,value:d}=await o.next();if(u){i(),c.close();return}let p=d.byteLength;if(r){let w=s+=p;r(w)}c.enqueue(new Uint8Array(d))}catch(u){throw i(u),u}},cancel(c){return i(c),o.return()}},{highWaterMark:2})},qe=e=>e>=48&&e<=57||e>=65&&e<=70||e>=97&&e<=102,uo=(e,t,r)=>t+2<r&&qe(e.charCodeAt(t+1))&&qe(e.charCodeAt(t+2));function fo(e){if(!e||typeof e!="string"||!e.startsWith("data:"))return 0;const t=e.indexOf(",");if(t<0)return 0;const r=e.slice(5,t),n=e.slice(t+1);if(/;base64/i.test(r)){let a=n.length;const i=n.length;for(let b=0;b<i;b++)if(n.charCodeAt(b)===37&&b+2<i){const P=n.charCodeAt(b+1),x=n.charCodeAt(b+2);qe(P)&&qe(x)&&(a-=2,b+=2)}let c=0,u=i-1;const d=b=>b>=2&&n.charCodeAt(b-2)===37&&n.charCodeAt(b-1)===51&&(n.charCodeAt(b)===68||n.charCodeAt(b)===100);u>=0&&(n.charCodeAt(u)===61?(c++,u--):d(u)&&(c++,u-=3)),c===1&&u>=0&&(n.charCodeAt(u)===61||d(u))&&c++;const w=Math.floor(a/4)*3-(c||0);return w>0?w:0}let s=0;for(let a=0,i=n.length;a<i;a++){const c=n.charCodeAt(a);if(c===37&&uo(n,a,i))s+=1,a+=2;else if(c<128)s+=1;else if(c<2048)s+=2;else if(c>=55296&&c<=56319&&a+1<i){const u=n.charCodeAt(a+1);u>=56320&&u<=57343?(s+=4,a++):s+=3}else s+=3}return s}const ut="1.18.1",Nt=64*1024,{isFunction:Le}=l,po=e=>encodeURIComponent(e).replace(/%([0-9A-F]{2})/gi,(t,r)=>String.fromCharCode(parseInt(r,16))),kt=e=>{if(!l.isString(e))return e;try{return decodeURIComponent(e)}catch{return e}},Dt=(e,...t)=>{try{return!!e(...t)}catch{return!1}},ho=e=>{const t=e.indexOf("://");let r=e;return t!==-1&&(r=r.slice(t+3)),r.includes("@")||r.includes(":")},mo=e=>{const t=l.global!==void 0&&l.global!==null?l.global:globalThis,{ReadableStream:r,TextEncoder:n}=t;e=l.merge.call({skipUndefined:!0},{Request:t.Request,Response:t.Response},e);const{fetch:o,Request:s,Response:a}=e,i=o?Le(o):typeof fetch=="function",c=Le(s),u=Le(a);if(!i)return!1;const d=i&&Le(r),p=i&&(typeof n=="function"?(h=>S=>h.encode(S))(new n):async h=>new Uint8Array(await new s(h).arrayBuffer())),w=c&&d&&Dt(()=>{let h=!1;const S=new s(M.origin,{body:new r,method:"POST",get duplex(){return h=!0,"half"}}),v=S.headers.has("Content-Type");return S.body!=null&&S.body.cancel(),h&&!v}),b=u&&d&&Dt(()=>l.isReadableStream(new a("").body)),P={stream:b&&(h=>h.body)};i&&["text","arrayBuffer","blob","formData","stream"].forEach(h=>{!P[h]&&(P[h]=(S,v)=>{let _=S&&S[h];if(_)return _.call(S);throw new m(`Response type '${h}' is not supported`,m.ERR_NOT_SUPPORT,v)})});const x=async h=>{if(h==null)return 0;if(l.isBlob(h))return h.size;if(l.isSpecCompliantForm(h))return(await new s(M.origin,{method:"POST",body:h}).arrayBuffer()).byteLength;if(l.isArrayBufferView(h)||l.isArrayBuffer(h))return h.byteLength;if(l.isURLSearchParams(h)&&(h=h+""),l.isString(h))return(await p(h)).byteLength},E=async(h,S)=>{const v=l.toFiniteNumber(h.getContentLength());return v??x(S)};return async h=>{let{url:S,method:v,data:_,signal:L,cancelToken:T,timeout:K,onDownloadProgress:te,onUploadProgress:ge,responseType:G,headers:X,withCredentials:de="same-origin",fetchOptions:Ne,maxContentLength:$,maxBodyLength:fe}=rn(h);const ne=l.isNumber($)&&$>-1,Ee=l.isNumber(fe)&&fe>-1,Ke=f=>l.hasOwnProp(h,f)?h[f]:void 0;let ke=o||fetch;G=G?(G+"").toLowerCase():"text";let z=ao([L,T&&T.toAbortSignal()],K),k=null;const Y=z&&z.unsubscribe&&(()=>{z.unsubscribe()});let ee,re=null;const y=()=>new m("Request body larger than maxBodyLength limit",m.ERR_BAD_REQUEST,h,k);try{let f;const O=Ke("auth");if(O){const g=l.getSafeProp(O,"username")||"",F=l.getSafeProp(O,"password")||"";f={username:g,password:F}}if(ho(S)){const g=new URL(S,M.origin);if(!f&&(g.username||g.password)){const F=kt(g.username),V=kt(g.password);f={username:F,password:V}}(g.username||g.password)&&(g.username="",g.password="",S=g.href)}if(f&&(X.delete("authorization"),X.set("Authorization","Basic "+btoa(po((f.username||"")+":"+(f.password||""))))),ne&&typeof S=="string"&&S.startsWith("data:")&&fo(S)>$)throw new m("maxContentLength size of "+$+" exceeded",m.ERR_BAD_RESPONSE,h,k);if(Ee&&v!=="get"&&v!=="head"){const g=await x(_);if(typeof g=="number"&&isFinite(g)&&(ee=g,g>fe))throw y()}const A=Ee&&(l.isReadableStream(_)||l.isStream(_)),Q=(g,F,V)=>At(g,Nt,se=>{if(Ee&&se>fe)throw re=y();F&&F(se)},V);if(w&&v!=="get"&&v!=="head"&&(ge||A)){if(ee=ee??await E(X,_),ee!==0||A){let g=new s(S,{method:"POST",body:_,duplex:"half"}),F;if(l.isFormData(_)&&(F=g.headers.get("content-type"))&&X.setContentType(F),g.body){const[V,se]=ge&&Pt(ee,Be(xt(ge)))||[];_=Q(g.body,V,se)}}}else if(A&&!c&&d&&v!=="get"&&v!=="head")_=Q(_);else if(A&&c&&!w&&v!=="get"&&v!=="head")throw new m("Stream request bodies are not supported by the current fetch implementation",m.ERR_NOT_SUPPORT,h,k);l.isString(de)||(de=de?"include":"omit");const Z=c&&"credentials"in s.prototype;if(l.isFormData(_)){const g=X.getContentType();g&&/^multipart\/form-data/i.test(g)&&!/boundary=/i.test(g)&&X.delete("content-type")}X.set("User-Agent","axios/"+ut,!1);const oe={...Ne,signal:z,method:v.toUpperCase(),headers:Wt(X.normalize()),body:_,duplex:"half",credentials:Z?de:void 0};k=c&&new s(S,oe);let C=await(c?ke(k,Ne):ke(S,oe));const H=B.from(C.headers);if(ne){const g=l.toFiniteNumber(H.getContentLength());if(g!=null&&g>$)throw new m("maxContentLength size of "+$+" exceeded",m.ERR_BAD_RESPONSE,h,k)}const N=b&&(G==="stream"||G==="response");if(b&&C.body&&(te||ne||N&&Y)){const g={};["status","statusText","headers"].forEach(Se=>{g[Se]=C[Se]});const F=l.toFiniteNumber(H.getContentLength()),[V,se]=te&&Pt(F,Be(xt(te),!0))||[];let ht=0;const pn=Se=>{if(ne&&(ht=Se,ht>$))throw new m("maxContentLength size of "+$+" exceeded",m.ERR_BAD_RESPONSE,h,k);V&&V(Se)};C=new a(At(C.body,Nt,pn,()=>{se&&se(),Y&&Y()}),g)}G=G||"text";let R=await P[l.findKey(P,G)||"text"](C,h);if(ne&&!b&&!N){let g;if(R!=null&&(typeof R.byteLength=="number"?g=R.byteLength:typeof R.size=="number"?g=R.size:typeof R=="string"&&(g=typeof n=="function"?new n().encode(R).byteLength:R.length)),typeof g=="number"&&g>$)throw new m("maxContentLength size of "+$+" exceeded",m.ERR_BAD_RESPONSE,h,k)}return!N&&Y&&Y(),await new Promise((g,F)=>{tn(g,F,{data:R,headers:B.from(C.headers),status:C.status,statusText:C.statusText,config:h,request:k})})}catch(f){if(Y&&Y(),z&&z.aborted&&z.reason instanceof m){const O=z.reason;throw O.config=h,k&&(O.request=k),f!==O&&Object.defineProperty(O,"cause",{__proto__:null,value:f,writable:!0,enumerable:!1,configurable:!0}),O}if(re)throw k&&!re.request&&(re.request=k),re;if(f instanceof m)throw k&&!f.request&&(f.request=k),f;if(f&&f.name==="TypeError"&&/Load failed|fetch/i.test(f.message)){const O=new m("Network Error",m.ERR_NETWORK,h,k,f&&f.response);throw Object.defineProperty(O,"cause",{__proto__:null,value:f.cause||f,writable:!0,enumerable:!1,configurable:!0}),O}throw m.from(f,f&&f.code,h,k,f&&f.response)}}},yo=new Map,on=e=>{let t=e&&e.env||{};const{fetch:r,Request:n,Response:o}=t,s=[n,o,r];let a=s.length,i=a,c,u,d=yo;for(;i--;)c=s[i],u=d.get(c),u===void 0&&d.set(c,u=i?new Map:mo(t)),d=u;return u};on();const dt={http:Tr,xhr:so,fetch:{get:on}};l.forEach(dt,(e,t)=>{if(e){try{Object.defineProperty(e,"name",{__proto__:null,value:t})}catch{}Object.defineProperty(e,"adapterName",{__proto__:null,value:t})}});const Lt=e=>`- ${e}`,wo=e=>l.isFunction(e)||e===null||e===!1;function bo(e,t){e=l.isArray(e)?e:[e];const{length:r}=e;let n,o;const s={};for(let a=0;a<r;a++){n=e[a];let i;if(o=n,!wo(n)&&(o=dt[(i=String(n)).toLowerCase()],o===void 0))throw new m(`Unknown adapter '${i}'`);if(o&&(l.isFunction(o)||(o=o.get(t))))break;s[i||"#"+a]=o}if(!o){const a=Object.entries(s).map(([c,u])=>`adapter ${c} `+(u===!1?"is not supported by the environment":"is not available in the build"));let i=r?a.length>1?`since :
`+a.map(Lt).join(`
`):" "+Lt(a[0]):"as no adapter specified";throw new m("There is no suitable adapter to dispatch the request "+i,m.ERR_NOT_SUPPORT)}return o}const sn={getAdapter:bo,adapters:dt};function et(e){if(e.cancelToken&&e.cancelToken.throwIfRequested(),e.signal&&e.signal.aborted)throw new Ae(null,e)}function Ut(e){return et(e),e.headers=B.from(e.headers),e.data=Ze.call(e,e.transformRequest),["post","put","patch"].indexOf(e.method)!==-1&&e.headers.setContentType("application/x-www-form-urlencoded",!1),sn.getAdapter(e.adapter||Ce.adapter,e)(e).then(function(n){et(e),e.response=n;try{n.data=Ze.call(e,e.transformResponse,n)}finally{delete e.response}return n.headers=B.from(n.headers),n},function(n){if(!en(n)&&(et(e),n&&n.response)){e.response=n.response;try{n.response.data=Ze.call(e,e.transformResponse,n.response)}finally{delete e.response}n.response.headers=B.from(n.response.headers)}return Promise.reject(n)})}const Je={};["object","boolean","number","function","string","symbol"].forEach((e,t)=>{Je[e]=function(n){return typeof n===e||"a"+(t<1?"n ":" ")+e}});const Ft={};Je.transitional=function(t,r,n){function o(s,a){return"[Axios v"+ut+"] Transitional option '"+s+"'"+a+(n?". "+n:"")}return(s,a,i)=>{if(t===!1)throw new m(o(a," has been removed"+(r?" in "+r:"")),m.ERR_DEPRECATED);return r&&!Ft[a]&&(Ft[a]=!0,console.warn(o(a," has been deprecated since v"+r+" and will be removed in the near future"))),t?t(s,a,i):!0}};Je.spelling=function(t){return(r,n)=>(console.warn(`${n} is likely a misspelling of ${t}`),!0)};function go(e,t,r){if(typeof e!="object"||e===null)throw new m("options must be an object",m.ERR_BAD_OPTION_VALUE);const n=Object.keys(e);let o=n.length;for(;o-- >0;){const s=n[o],a=Object.prototype.hasOwnProperty.call(t,s)?t[s]:void 0;if(a){const i=e[s],c=i===void 0||a(i,s,e);if(c!==!0)throw new m("option "+s+" must be "+c,m.ERR_BAD_OPTION_VALUE);continue}if(r!==!0)throw new m("Unknown option "+s,m.ERR_BAD_OPTION)}}const Me={assertOptions:go,validators:Je},j=Me.validators;let le=class{constructor(t){this.defaults=t||{},this.interceptors={request:new Ot,response:new Ot}}async request(t,r){try{return await this._request(t,r)}catch(n){if(n instanceof Error){let o={};Error.captureStackTrace?Error.captureStackTrace(o):o=new Error;const s=(()=>{if(!o.stack)return"";const a=o.stack.indexOf(`
`);return a===-1?"":o.stack.slice(a+1)})();try{if(!n.stack)n.stack=s;else if(s){const a=s.indexOf(`
`),i=a===-1?-1:s.indexOf(`
`,a+1),c=i===-1?"":s.slice(i+1);String(n.stack).endsWith(c)||(n.stack+=`
`+s)}}catch{}}throw n}}_request(t,r){typeof t=="string"?(r=r||{},r.url=t):r=t||{},r=ue(this.defaults,r);const{transitional:n,paramsSerializer:o,headers:s}=r;n!==void 0&&Me.assertOptions(n,{silentJSONParsing:j.transitional(j.boolean),forcedJSONParsing:j.transitional(j.boolean),clarifyTimeoutError:j.transitional(j.boolean),legacyInterceptorReqResOrdering:j.transitional(j.boolean),advertiseZstdAcceptEncoding:j.transitional(j.boolean),validateStatusUndefinedResolves:j.transitional(j.boolean)},!1),o!=null&&(l.isFunction(o)?r.paramsSerializer={serialize:o}:Me.assertOptions(o,{encode:j.function,serialize:j.function},!0)),r.allowAbsoluteUrls!==void 0||(this.defaults.allowAbsoluteUrls!==void 0?r.allowAbsoluteUrls=this.defaults.allowAbsoluteUrls:r.allowAbsoluteUrls=!0),Me.assertOptions(r,{baseUrl:j.spelling("baseURL"),withXsrfToken:j.spelling("withXSRFToken")},!0),r.method=(r.method||this.defaults.method||"get").toLowerCase();let a=s&&l.merge(s.common,s[r.method]);s&&l.forEach(["delete","get","head","post","put","patch","query","common"],P=>{delete s[P]}),r.headers=B.concat(a,s);const i=[];let c=!0;this.interceptors.request.forEach(function(x){if(typeof x.runWhen=="function"&&x.runWhen(r)===!1)return;c=c&&x.synchronous;const E=r.transitional||lt;E&&E.legacyInterceptorReqResOrdering?i.unshift(x.fulfilled,x.rejected):i.push(x.fulfilled,x.rejected)});const u=[];this.interceptors.response.forEach(function(x){u.push(x.fulfilled,x.rejected)});let d,p=0,w;if(!c){const P=[Ut.bind(this),void 0];for(P.unshift(...i),P.push(...u),w=P.length,d=Promise.resolve(r);p<w;)d=d.then(P[p++],P[p++]);return d}w=i.length;let b=r;for(;p<w;){const P=i[p++],x=i[p++];try{b=P(b)}catch(E){x.call(this,E);break}}try{d=Ut.call(this,b)}catch(P){return Promise.reject(P)}for(p=0,w=u.length;p<w;)d=d.then(u[p++],u[p++]);return d}getUri(t){t=ue(this.defaults,t);const r=nn(t.baseURL,t.url,t.allowAbsoluteUrls,t);return Qt(r,t.params,t.paramsSerializer)}};l.forEach(["delete","get","head","options"],function(t){le.prototype[t]=function(r,n){return this.request(ue(n||{},{method:t,url:r,data:n&&l.hasOwnProp(n,"data")?n.data:void 0}))}});l.forEach(["post","put","patch","query"],function(t){function r(n){return function(s,a,i){return this.request(ue(i||{},{method:t,headers:n?{"Content-Type":"multipart/form-data"}:{},url:s,data:a}))}}le.prototype[t]=r(),t!=="query"&&(le.prototype[t+"Form"]=r(!0))});let Eo=class an{constructor(t){if(typeof t!="function")throw new TypeError("executor must be a function.");let r;this.promise=new Promise(function(s){r=s});const n=this;this.promise.then(o=>{if(!n._listeners)return;let s=n._listeners.length;for(;s-- >0;)n._listeners[s](o);n._listeners=null}),this.promise.then=o=>{let s;const a=new Promise(i=>{n.subscribe(i),s=i}).then(o);return a.cancel=function(){n.unsubscribe(s)},a},t(function(s,a,i){n.reason||(n.reason=new Ae(s,a,i),r(n.reason))})}throwIfRequested(){if(this.reason)throw this.reason}subscribe(t){if(this.reason){t(this.reason);return}this._listeners?this._listeners.push(t):this._listeners=[t]}unsubscribe(t){if(!this._listeners)return;const r=this._listeners.indexOf(t);r!==-1&&this._listeners.splice(r,1)}toAbortSignal(){const t=new AbortController,r=n=>{t.abort(n)};return this.subscribe(r),t.signal.unsubscribe=()=>this.unsubscribe(r),t.signal}static source(){let t;return{token:new an(function(o){t=o}),cancel:t}}};function So(e){return function(r){return e.apply(null,r)}}function Ro(e){return l.isObject(e)&&e.isAxiosError===!0}const ot={Continue:100,SwitchingProtocols:101,Processing:102,EarlyHints:103,Ok:200,Created:201,Accepted:202,NonAuthoritativeInformation:203,NoContent:204,ResetContent:205,PartialContent:206,MultiStatus:207,AlreadyReported:208,ImUsed:226,MultipleChoices:300,MovedPermanently:301,Found:302,SeeOther:303,NotModified:304,UseProxy:305,Unused:306,TemporaryRedirect:307,PermanentRedirect:308,BadRequest:400,Unauthorized:401,PaymentRequired:402,Forbidden:403,NotFound:404,MethodNotAllowed:405,NotAcceptable:406,ProxyAuthenticationRequired:407,RequestTimeout:408,Conflict:409,Gone:410,LengthRequired:411,PreconditionFailed:412,PayloadTooLarge:413,UriTooLong:414,UnsupportedMediaType:415,RangeNotSatisfiable:416,ExpectationFailed:417,ImATeapot:418,MisdirectedRequest:421,UnprocessableEntity:422,Locked:423,FailedDependency:424,TooEarly:425,UpgradeRequired:426,PreconditionRequired:428,TooManyRequests:429,RequestHeaderFieldsTooLarge:431,UnavailableForLegalReasons:451,InternalServerError:500,NotImplemented:501,BadGateway:502,ServiceUnavailable:503,GatewayTimeout:504,HttpVersionNotSupported:505,VariantAlsoNegotiates:506,InsufficientStorage:507,LoopDetected:508,NotExtended:510,NetworkAuthenticationRequired:511,WebServerIsDown:521,ConnectionTimedOut:522,OriginIsUnreachable:523,TimeoutOccurred:524,SslHandshakeFailed:525,InvalidSslCertificate:526};Object.entries(ot).forEach(([e,t])=>{ot[t]=e});function ln(e){const t=new le(e),r=Mt(le.prototype.request,t);return l.extend(r,le.prototype,t,{allOwnKeys:!0}),l.extend(r,t,null,{allOwnKeys:!0}),r.create=function(o){return ln(ue(e,o))},r}const D=ln(Ce);D.Axios=le;D.CanceledError=Ae;D.CancelToken=Eo;D.isCancel=en;D.VERSION=ut;D.toFormData=We;D.AxiosError=m;D.Cancel=D.CanceledError;D.all=function(t){return Promise.all(t)};D.spread=So;D.isAxiosError=Ro;D.mergeConfig=ue;D.AxiosHeaders=B;D.formToJSON=e=>Zt(l.isHTMLForm(e)?new FormData(e):e);D.getAdapter=sn.getAdapter;D.HttpStatusCode=ot;D.default=D;const{Axios:Yo,AxiosError:Zo,CanceledError:es,isCancel:ts,CancelToken:ns,VERSION:rs,all:os,Cancel:ss,isAxiosError:as,spread:is,toFormData:ls,AxiosHeaders:cs,HttpStatusCode:us,formToJSON:ds,getAdapter:fs,mergeConfig:ps,create:hs}=D,cn=()=>"a8402d14d0ccfca93c24bdd6dcf34e03";function vo(e,t="福州市"){return D.get("/amap-rest/v3/assistant/inputtips",{params:{keywords:e,datatype:"all",output:"json",city:t,key:cn()}}).then(r=>r.data)}function ft(){return cn()}var Ie=3.141592653589793*3e3/180,U=3.141592653589793,$e=6378245,He=.006693421622965943,Oo=function(n,o){var n=+n,o=+o,s=n-.0065,a=o-.006,i=Math.sqrt(s*s+a*a)-2e-5*Math.sin(a*Ie),c=Math.atan2(a,s)-3e-6*Math.cos(s*Ie),u=i*Math.cos(c),d=i*Math.sin(c);return[u,d]},_o=function(o,n){var n=+n,o=+o,s=Math.sqrt(o*o+n*n)+2e-5*Math.sin(n*Ie),a=Math.atan2(n,o)+3e-6*Math.cos(o*Ie),i=s*Math.cos(a)+.0065,c=s*Math.sin(a)+.006;return[i,c]},Po=function(o,n){var n=+n,o=+o;if(fn(o,n))return[o,n];var s=un(o-105,n-35),a=dn(o-105,n-35),i=n/180*U,c=Math.sin(i);c=1-He*c*c;var u=Math.sqrt(c);s=s*180/($e*(1-He)/(c*u)*U),a=a*180/($e/u*Math.cos(i)*U);var d=n+s,p=o+a;return[p,d]},xo=function(o,n){var n=+n,o=+o;if(fn(o,n))return[o,n];var s=un(o-105,n-35),a=dn(o-105,n-35),i=n/180*U,c=Math.sin(i);c=1-He*c*c;var u=Math.sqrt(c);s=s*180/($e*(1-He)/(c*u)*U),a=a*180/($e/u*Math.cos(i)*U);var d=n+s,p=o+a;return[o*2-p,n*2-d]},un=function(o,n){var n=+n,o=+o,s=-100+2*o+3*n+.2*n*n+.1*o*n+.2*Math.sqrt(Math.abs(o));return s+=(20*Math.sin(6*o*U)+20*Math.sin(2*o*U))*2/3,s+=(20*Math.sin(n*U)+40*Math.sin(n/3*U))*2/3,s+=(160*Math.sin(n/12*U)+320*Math.sin(n*U/30))*2/3,s},dn=function(o,n){var n=+n,o=+o,s=300+o+2*n+.1*o*o+.1*o*n+.1*Math.sqrt(Math.abs(o));return s+=(20*Math.sin(6*o*U)+20*Math.sin(2*o*U))*2/3,s+=(20*Math.sin(o*U)+40*Math.sin(o/3*U))*2/3,s+=(150*Math.sin(o/12*U)+300*Math.sin(o/30*U))*2/3,s},fn=function(o,n){var n=+n,o=+o;return!(o>73.66&&o<135.05&&n>3.86&&n<53.55)};const pt={bd09togcj02:Oo,gcj02tobd09:_o,wgs84togcj02:Po,gcj02towgs84:xo};async function To(){const[e,t]=await ze(["esri/Graphic","esri/layers/GraphicsLayer"]);return{Graphic:e,GraphicsLayer:t}}class Co{constructor(t,r){this.view=t,this.apiKey=r||ft(),this.layer=null,this.wayPointsCoords=[]}async search(t,r){const n=t.join(","),o=r.join(","),s=`/amap-rest/v4/direction/bicycling?key=${this.apiKey}&origin=${n}&destination=${o}`,a=await fetch(s).then(i=>i.json());return(a==null?void 0:a.errmsg)==="OK"&&await this.drawPath(a.data),a}async drawPath(t){const{Graphic:r,GraphicsLayer:n}=await To(),o=t.paths[0];this.layer&&(this.layer.removeAll(),this.view.map.remove(this.layer)),this.layer=new n({id:"widget-routePlan-bike"});let s=[];const a=[];o.steps.forEach(i=>{const c=[];i.polyline.split(";").forEach(u=>{const[d,p]=u.split(",").map(parseFloat),w=pt.gcj02towgs84(d,p);a.push(w),c.push(w)}),s.length>0&&c[0]!=s&&c.unshift(s),s=c[c.length-1],this.layer.add(new r({geometry:{type:"polyline",paths:[c],spatialReference:{wkid:4326}},symbol:{type:"simple-line",color:"#1bac2e",width:4,join:"round",style:"dash"},attributes:{...i}}))}),this.wayPointsCoords=a,this.view.map.add(this.layer)}clear(){this.layer&&(this.view.map.remove(this.layer),this.layer=null)}}async function Ao(){const[e,t]=await ze(["esri/Graphic","esri/layers/GraphicsLayer"]);return{Graphic:e,GraphicsLayer:t}}class No{constructor(t,r){this.view=t,this.apiKey=r??ft(),this.layer=null,this.wayPointsCoords=[]}async search(t,r){const n=t.join(","),o=r.join(","),s=`/amap-rest/v3/direction/walking?key=${this.apiKey}&origin=${n}&destination=${o}`,a=await fetch(s).then(i=>i.json());return((a==null?void 0:a.info)==="ok"||(a==null?void 0:a.status)==="1")&&await this.drawPath(a.route),a}async drawPath(t){const{Graphic:r,GraphicsLayer:n}=await Ao(),o=t.paths[0];this.layer&&(this.layer.removeAll(),this.view.map.remove(this.layer)),this.layer=new n({id:"widget-routePlan-walking"});let s=[];const a=[];o.steps.forEach(i=>{const c=[];i.polyline.split(";").forEach(u=>{const[d,p]=u.split(",").map(parseFloat),w=pt.gcj02towgs84(d,p);a.push(w),c.push(w)}),s.length>0&&c[0]!=s&&c.unshift(s),s=c[c.length-1],this.layer.add(new r({geometry:{type:"polyline",paths:[c],spatialReference:{wkid:4326}},symbol:{type:"simple-line",color:"#1bac2e",width:4},attributes:{...i}}))}),this.wayPointsCoords=a,this.view.map.add(this.layer)}clear(){this.layer&&(this.view.map.remove(this.layer),this.layer=null)}}async function ko(){const[e,t]=await ze(["esri/Graphic","esri/layers/GraphicsLayer"]);return{Graphic:e,GraphicsLayer:t}}class Do{constructor(t,r){this.view=t,this.apiKey=r??ft(),this.colorMapping={畅通:"#1bac2e",拥堵:"#e94b37",缓行:"#ffa700",未知:"#adadad"},this.layer=null,this.wayPointsCoords=[]}async search(t,r,n){const o=t.join(","),s=r.join(",");let a="";n&&n.length>0&&(a=n.map(u=>u.join(",")).join(";"));const i=`/amap-rest/v3/direction/driving?key=${this.apiKey}&origin=${o}&destination=${s}&waypoints=${a}`,c=await fetch(i).then(u=>u.json());return(c==null?void 0:c.info)==="OK"&&await this.drawPath(c.route),c}async drawPath(t){const{Graphic:r,GraphicsLayer:n}=await ko(),o=t.paths[0];this.layer&&(this.layer.removeAll(),this.view.map.remove(this.layer)),this.layer=new n({id:"widget-routePlan-driving"});let s=[];const a=[];o.steps.forEach(i=>{i.tmcs.forEach(c=>{const u=[];c.polyline.split(";").forEach(d=>{const[p,w]=d.split(",").map(parseFloat),b=pt.gcj02towgs84(p,w);a.push(b),u.push(b)}),s.length>0&&u[0]!=s&&u.unshift(s),s=u[u.length-1],this.layer.add(new r({geometry:{type:"polyline",paths:[u],spatialReference:{wkid:4326}},symbol:{type:"simple-line",color:this.colorMapping[c.status]||"#adadad",width:4},attributes:{...c}}))})}),this.wayPointsCoords=a,this.view.map.add(this.layer)}clear(){this.layer&&(this.view.map.remove(this.layer),this.layer=null)}}const Lo=e=>({type:"FeatureCollection",features:[{type:"Feature",geometry:{type:"LineString",coordinates:e},properties:{}}]}),Uo=(e,t)=>{const r=JSON.stringify(e,null,2),n=new Blob([r],{type:"application/json"}),o=URL.createObjectURL(n),s=document.createElement("a");s.href=o,s.download=t,s.click(),URL.revokeObjectURL(o)},Fo=`<!--\r
 * @Author: luobr\r
 * @Date: 2024-07-01 15:40:02\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-07-17 20:20:00\r
 * @Description: 高德路径规划（步行/骑行/驾车）— 迁自 vue3witharcgis 并适配 esri-loader\r
-->\r
<template>\r
  <WidgetShell title="高德路径规划" position="left-top" :max-width="420" :source="source">\r
    <p class="hint">\r
      国内路网步行 / 骑行 / 驾车规划（高德 Web 服务）。需配置\r
      <code>VITE_AMAP_KEY</code>；与「路径规划」模块（ArcGIS 公开示例）互补。\r
    </p>\r
\r
    <el-tabs v-model="selectedTabs" type="border-card" class="tabs">\r
      <el-tab-pane\r
        v-for="item in tabs"\r
        :key="item.name"\r
        :label="item.label"\r
        :name="item.name"\r
      >\r
        <label class="field">\r
          <span>起点</span>\r
          <el-autocomplete\r
            v-model="startPlace"\r
            clearable\r
            placeholder="输入起点"\r
            :fetch-suggestions="querySearch1"\r
            @select="handleSelect1"\r
            @clear="clearStartPlace"\r
            value-key="value"\r
          />\r
        </label>\r
\r
        <div v-if="selectedTabs === '2'" class="waypoint-block">\r
          <div class="waypoint-head">\r
            <span>途经点</span>\r
            <el-button size="small" type="primary" :icon="Plus" @click="addWaypoint">\r
              添加\r
            </el-button>\r
          </div>\r
          <div v-for="(wp, index) in waypoints" :key="index" class="waypoint-row">\r
            <el-autocomplete\r
              v-model="wp.value"\r
              :fetch-suggestions="querySearch"\r
              :placeholder="'途经点 ' + (index + 1)"\r
              value-key="value"\r
              @select="(item) => handleSelectWaypoint(index, item)"\r
              @clear="clearWaypoint(index)"\r
            />\r
            <el-button type="danger" :icon="Delete" @click="removeWaypoint(index)" />\r
          </div>\r
        </div>\r
\r
        <label class="field">\r
          <span>终点</span>\r
          <el-autocomplete\r
            v-model="endPlace"\r
            clearable\r
            placeholder="输入终点"\r
            :fetch-suggestions="querySearch2"\r
            value-key="value"\r
            @select="handleSelect2"\r
            @clear="clearEndPlace"\r
          />\r
        </label>\r
\r
        <p class="meta">\r
          距离：{{ item.distance || 0 }} 米 · 耗时：{{ secondsToHMS(item.time) }}\r
        </p>\r
      </el-tab-pane>\r
    </el-tabs>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button type="button" class="theme-btn theme-btn--ghost" :disabled="!mapReady" @click="clearTo(selectedTabs)">\r
          重置\r
        </button>\r
        <button type="button" class="theme-btn theme-btn--ghost" :disabled="!mapReady" @click="exportTo(selectedTabs)">\r
          导出\r
        </button>\r
        <button type="button" class="theme-btn theme-btn--primary" :disabled="!mapReady || planning" @click="goTo(selectedTabs)">\r
          {{ planning ? '规划中…' : '到这儿去' }}\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { ref, reactive, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { ElMessage, ElMessageBox } from 'element-plus'\r
import { Delete, Plus } from '@element-plus/icons-vue'\r
import { loadModules } from 'esri-loader'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import { getAmapInputTips } from '@/api/amap.js'\r
import Bicycling from './js/Bicycling.js'\r
import Walking from './js/Walking.js'\r
import Driving from './js/Driving.js'\r
import { createGeoJSON, downloadJSON } from './js/exportGeoJSON.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'routePlan' })\r
\r
let view = null\r
let driving = null\r
let walking = null\r
let bicycling = null\r
\r
const mapReady = ref(false)\r
const planning = ref(false)\r
const statusText = ref('')\r
const statusType = ref('info')\r
const selectedTabs = ref('0')\r
const tabs = reactive([\r
  { label: '步行', name: '0', distance: 0, time: 0 },\r
  { label: '骑行', name: '1', distance: 0, time: 0 },\r
  { label: '驾车', name: '2', distance: 0, time: 0 },\r
])\r
\r
const startPlace = ref('')\r
const endPlace = ref('')\r
let startNode = {}\r
let endNode = {}\r
const queryformList1 = ref([])\r
const queryformList2 = ref([])\r
const waypoints = ref([])\r
const waypointsArr = ref([])\r
const waypointsData = {\r
  0: { wayPointsCoords: [] },\r
  1: { wayPointsCoords: [] },\r
  2: { wayPointsCoords: [] },\r
}\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function secondsToHMS(seconds) {\r
  const s = Number(seconds) || 0\r
  if (s >= 3600) {\r
    const hours = Math.floor(s / 3600)\r
    const minutes = Math.floor((s % 3600) / 60)\r
    return \`\${hours}时 \${minutes}分\`\r
  }\r
  if (s >= 60) return \`\${Math.floor(s / 60)}分 \${s % 60}秒\`\r
  return \`\${s}秒\`\r
}\r
\r
function convertStringToCoordinates(str) {\r
  if (typeof str === 'string') {\r
    if (!str || str === '[]') return []\r
    const parts = str.split(',').map((coord) => parseFloat(coord.trim()))\r
    return parts.length >= 2 && parts.every((n) => Number.isFinite(n))\r
      ? [parts[0], parts[1]]\r
      : []\r
  }\r
  if (str && typeof str === 'object' && Number.isFinite(str.lng) && Number.isFinite(str.lat)) {\r
    return [str.lng, str.lat]\r
  }\r
  return []\r
}\r
\r
function filterValue(originalArray) {\r
  return (originalArray || [])\r
    .map(({ name, location, ...rest }) => ({\r
      value: name,\r
      location: convertStringToCoordinates(location),\r
      ...rest,\r
    }))\r
    .filter((item) => item.value && item.location?.length === 2)\r
}\r
\r
async function tipSearch(keywords, listRef) {\r
  if (!keywords?.trim()) return []\r
  try {\r
    const result = await getAmapInputTips(keywords)\r
    if (result.info === 'OK' && result.status === '1') {\r
      const list = filterValue(result.tips)\r
      listRef.value = list\r
      return list.length ? list : [{ value: '无匹配数据', location: [] }]\r
    }\r
  } catch (err) {\r
    console.error('[routePlan] tips', err)\r
  }\r
  return [{ value: '无匹配数据', location: [] }]\r
}\r
\r
function querySearch1(keywords, callback) {\r
  tipSearch(keywords, queryformList1).then(callback)\r
}\r
function querySearch2(keywords, callback) {\r
  tipSearch(keywords, queryformList2).then(callback)\r
}\r
function querySearch(keywords, callback) {\r
  tipSearch(keywords, waypointsArr).then(callback)\r
}\r
\r
function handleSelect1(item) {\r
  if (!item?.location?.length) {\r
    startNode = {}\r
    return\r
  }\r
  startPlace.value = item.value\r
  startNode = { ...item }\r
}\r
function handleSelect2(item) {\r
  if (!item?.location?.length) {\r
    endNode = {}\r
    return\r
  }\r
  endPlace.value = item.value\r
  endNode = { ...item }\r
}\r
function clearStartPlace() {\r
  startPlace.value = ''\r
  startNode = {}\r
}\r
function clearEndPlace() {\r
  endPlace.value = ''\r
  endNode = {}\r
}\r
function addWaypoint() {\r
  waypoints.value.push({ value: '' })\r
}\r
function removeWaypoint(index) {\r
  waypoints.value.splice(index, 1)\r
}\r
function handleSelectWaypoint(index, item) {\r
  if (!item?.location?.length) return\r
  waypoints.value[index] = { ...item }\r
}\r
function clearWaypoint(index) {\r
  waypoints.value[index] = { value: '' }\r
}\r
\r
function removePlugin(value) {\r
  if (value === '0') walking?.clear()\r
  else if (value === '1') bicycling?.clear()\r
  else if (value === '2') driving?.clear()\r
  else {\r
    walking?.clear()\r
    bicycling?.clear()\r
    driving?.clear()\r
  }\r
}\r
\r
async function zoomToRouteCoords(coords) {\r
  if (!view || !coords?.length) return\r
  try {\r
    const [Polyline] = await loadModules(['esri/geometry/Polyline'])\r
    const line = new Polyline({\r
      paths: [coords],\r
      spatialReference: { wkid: 4326 },\r
    })\r
    const extent = line.extent?.expand?.(1.4) || line.extent\r
    if (extent) await view.goTo(extent)\r
  } catch (err) {\r
    console.warn('[routePlan] zoom', err)\r
  }\r
}\r
\r
function clearTo(value) {\r
  const idx = Number(value)\r
  tabs[idx].time = 0\r
  tabs[idx].distance = 0\r
  waypointsData[idx].wayPointsCoords = []\r
  removePlugin(value)\r
  setStatus('已重置当前模式路线')\r
}\r
\r
function exportTo(tab) {\r
  const coordinates = waypointsData[tab]?.wayPointsCoords\r
  if (!coordinates?.length) {\r
    ElMessage.warning('暂无路线坐标可导出')\r
    return\r
  }\r
  downloadJSON(createGeoJSON(coordinates), 'waypoints.geojson')\r
  setStatus('已导出 GeoJSON', 'ok')\r
}\r
\r
async function goTo(value) {\r
  if (!startPlace.value || !endPlace.value) {\r
    ElMessageBox.alert('请选择起点和终点', '提示')\r
    return\r
  }\r
  if (!startNode?.location?.length || !endNode?.location?.length) {\r
    ElMessageBox.alert('请从联想列表中选择有效起终点', '提示')\r
    return\r
  }\r
  planning.value = true\r
  setStatus('正在请求高德路径规划…')\r
  try {\r
    const idx = Number(value)\r
    if (value === '0') {\r
      walking?.clear()\r
      const result = await walking.search(startNode.location, endNode.location)\r
      const ok =\r
        String(result?.info || '').toLowerCase() === 'ok' || result?.status === '1'\r
      if (ok && result?.route?.paths?.[0]) {\r
        tabs[idx].distance = Number(result.route.paths[0].distance) || 0\r
        tabs[idx].time = Number(result.route.paths[0].duration) || 0\r
        waypointsData[0].wayPointsCoords = walking.wayPointsCoords\r
        await zoomToRouteCoords(walking.wayPointsCoords)\r
        setStatus('步行路线已绘制', 'ok')\r
      } else {\r
        setStatus(\`步行规划失败：\${result?.info || result?.infocode || '未知'}\`, 'error')\r
      }\r
    } else if (value === '1') {\r
      bicycling?.clear()\r
      const result = await bicycling.search(startNode.location, endNode.location)\r
      if (result?.errmsg === 'OK' && result?.data?.paths?.[0]) {\r
        tabs[idx].distance = Number(result.data.paths[0].distance) || 0\r
        tabs[idx].time = Number(result.data.paths[0].duration) || 0\r
        waypointsData[1].wayPointsCoords = bicycling.wayPointsCoords\r
        await zoomToRouteCoords(bicycling.wayPointsCoords)\r
        setStatus('骑行路线已绘制', 'ok')\r
      } else {\r
        setStatus(\`骑行规划失败：\${result?.errdetail || result?.errmsg || '未知'}\`, 'error')\r
      }\r
    } else if (value === '2') {\r
      driving?.clear()\r
      const waypointCoords = waypoints.value\r
        .filter((item) => item.location?.length === 2)\r
        .map((item) => item.location)\r
      const result = await driving.search(\r
        startNode.location,\r
        endNode.location,\r
        waypointCoords\r
      )\r
      if (result?.info === 'OK' && result?.route?.paths?.[0]) {\r
        tabs[idx].distance = Number(result.route.paths[0].distance) || 0\r
        tabs[idx].time = Number(result.route.paths[0].duration) || 0\r
        waypointsData[2].wayPointsCoords = driving.wayPointsCoords\r
        await zoomToRouteCoords(driving.wayPointsCoords)\r
        setStatus('驾车路线已绘制', 'ok')\r
      } else {\r
        setStatus(\`驾车规划失败：\${result?.info || result?.infocode || '检查 Key'}\`, 'error')\r
      }\r
    }\r
  } catch (err) {\r
    console.error('[routePlan]', err)\r
    setStatus(\`规划失败：\${err?.message || err}\`, 'error')\r
  } finally {\r
    planning.value = false\r
  }\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    driving = new Driving(view)\r
    walking = new Walking(view)\r
    bicycling = new Bicycling(view)\r
    mapReady.value = true\r
    setStatus('地图就绪。请选择起终点后规划')\r
  } catch (err) {\r
    console.error('[routePlan]', err)\r
    setStatus('地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  removePlugin()\r
  view = null\r
})\r
<\/script>\r
\r
<style scoped lang="scss">\r
.hint {\r
  margin: 0 0 10px;\r
  font-size: 12px;\r
  line-height: 1.5;\r
  color: var(--color-text-secondary);\r
  code {\r
    font-size: 11px;\r
  }\r
}\r
.tabs {\r
  --el-bg-color: transparent;\r
  border-radius: 8px;\r
  margin-bottom: 8px;\r
}\r
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
  margin-bottom: 10px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  text-align: left;\r
}\r
.waypoint-block {\r
  margin-bottom: 10px;\r
}\r
.waypoint-head {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  margin-bottom: 8px;\r
  font-size: 12px;\r
  font-weight: 600;\r
}\r
.waypoint-row {\r
  display: flex;\r
  gap: 8px;\r
  margin-bottom: 8px;\r
}\r
.meta {\r
  margin: 0;\r
  font-size: 12px;\r
  color: var(--color-text-secondary);\r
}\r
.status {\r
  margin: 8px 0 0;\r
  font-size: 12px;\r
  &.ok {\r
    color: #2da44e;\r
  }\r
  &.error {\r
    color: #cf222e;\r
  }\r
}\r
.actions {\r
  display: flex;\r
  gap: 8px;\r
}\r
.theme-btn {\r
  flex: 1;\r
  height: 34px;\r
  border-radius: 999px;\r
  border: 1px solid transparent;\r
  font-size: 13px;\r
  font-weight: 600;\r
  cursor: pointer;\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
}\r
.theme-btn--ghost {\r
  color: var(--color-text);\r
  background: transparent;\r
  border-color: var(--border-color);\r
}\r
.theme-btn--primary {\r
  color: #fff;\r
  background: var(--color-accent-strong, #409eff);\r
  border-color: var(--color-accent-strong, #409eff);\r
}\r
</style>\r
`,Mo={class:"field"},jo={key:0,class:"waypoint-block"},Bo={class:"waypoint-head"},qo={class:"field"},Io={class:"meta"},$o={class:"actions"},Ho=["disabled"],zo=["disabled"],Vo=["disabled"],Wo=Object.assign({name:"routePlan"},{__name:"index",setup(e){let t=null,r=null,n=null,o=null;const s=W(!1),a=W(!1),i=W(""),c=W("info"),u=W("0"),d=Sn([{label:"步行",name:"0",distance:0,time:0},{label:"骑行",name:"1",distance:0,time:0},{label:"驾车",name:"2",distance:0,time:0}]),p=W(""),w=W("");let b={},P={};const x=W([]),E=W([]),h=W([]),S=W([]),v={0:{wayPointsCoords:[]},1:{wayPointsCoords:[]},2:{wayPointsCoords:[]}};function _(y,f="info"){i.value=y,c.value=f}function L(y){const f=Number(y)||0;if(f>=3600){const O=Math.floor(f/3600),A=Math.floor(f%3600/60);return`${O}时 ${A}分`}return f>=60?`${Math.floor(f/60)}分 ${f%60}秒`:`${f}秒`}function T(y){if(typeof y=="string"){if(!y||y==="[]")return[];const f=y.split(",").map(O=>parseFloat(O.trim()));return f.length>=2&&f.every(O=>Number.isFinite(O))?[f[0],f[1]]:[]}return y&&typeof y=="object"&&Number.isFinite(y.lng)&&Number.isFinite(y.lat)?[y.lng,y.lat]:[]}function K(y){return(y||[]).map(({name:f,location:O,...A})=>({value:f,location:T(O),...A})).filter(f=>{var O;return f.value&&((O=f.location)==null?void 0:O.length)===2})}async function te(y,f){if(!(y!=null&&y.trim()))return[];try{const O=await vo(y);if(O.info==="OK"&&O.status==="1"){const A=K(O.tips);return f.value=A,A.length?A:[{value:"无匹配数据",location:[]}]}}catch(O){console.error("[routePlan] tips",O)}return[{value:"无匹配数据",location:[]}]}function ge(y,f){te(y,x).then(f)}function G(y,f){te(y,E).then(f)}function X(y,f){te(y,S).then(f)}function de(y){var f;if(!((f=y==null?void 0:y.location)!=null&&f.length)){b={};return}p.value=y.value,b={...y}}function Ne(y){var f;if(!((f=y==null?void 0:y.location)!=null&&f.length)){P={};return}w.value=y.value,P={...y}}function $(){p.value="",b={}}function fe(){w.value="",P={}}function ne(){h.value.push({value:""})}function Ee(y){h.value.splice(y,1)}function Ke(y,f){var O;(O=f==null?void 0:f.location)!=null&&O.length&&(h.value[y]={...f})}function ke(y){h.value[y]={value:""}}function z(y){y==="0"?n==null||n.clear():y==="1"?o==null||o.clear():(y==="2"||(n==null||n.clear(),o==null||o.clear()),r==null||r.clear())}async function k(y){var f,O;if(!(!t||!(y!=null&&y.length)))try{const[A]=await ze(["esri/geometry/Polyline"]),Q=new A({paths:[y],spatialReference:{wkid:4326}}),Z=((O=(f=Q.extent)==null?void 0:f.expand)==null?void 0:O.call(f,1.4))||Q.extent;Z&&await t.goTo(Z)}catch(A){console.warn("[routePlan] zoom",A)}}function Y(y){const f=Number(y);d[f].time=0,d[f].distance=0,v[f].wayPointsCoords=[],z(y),_("已重置当前模式路线")}function ee(y){var O;const f=(O=v[y])==null?void 0:O.wayPointsCoords;if(!(f!=null&&f.length)){Rn.warning("暂无路线坐标可导出");return}Uo(Lo(f),"waypoints.geojson"),_("已导出 GeoJSON","ok")}async function re(y){var f,O,A,Q,Z,oe,C,H;if(!p.value||!w.value){gt.alert("请选择起点和终点","提示");return}if(!((f=b==null?void 0:b.location)!=null&&f.length)||!((O=P==null?void 0:P.location)!=null&&O.length)){gt.alert("请从联想列表中选择有效起终点","提示");return}a.value=!0,_("正在请求高德路径规划…");try{const N=Number(y);if(y==="0"){n==null||n.clear();const R=await n.search(b.location,P.location);(String((R==null?void 0:R.info)||"").toLowerCase()==="ok"||(R==null?void 0:R.status)==="1")&&((Q=(A=R==null?void 0:R.route)==null?void 0:A.paths)!=null&&Q[0])?(d[N].distance=Number(R.route.paths[0].distance)||0,d[N].time=Number(R.route.paths[0].duration)||0,v[0].wayPointsCoords=n.wayPointsCoords,await k(n.wayPointsCoords),_("步行路线已绘制","ok")):_(`步行规划失败：${(R==null?void 0:R.info)||(R==null?void 0:R.infocode)||"未知"}`,"error")}else if(y==="1"){o==null||o.clear();const R=await o.search(b.location,P.location);(R==null?void 0:R.errmsg)==="OK"&&((oe=(Z=R==null?void 0:R.data)==null?void 0:Z.paths)!=null&&oe[0])?(d[N].distance=Number(R.data.paths[0].distance)||0,d[N].time=Number(R.data.paths[0].duration)||0,v[1].wayPointsCoords=o.wayPointsCoords,await k(o.wayPointsCoords),_("骑行路线已绘制","ok")):_(`骑行规划失败：${(R==null?void 0:R.errdetail)||(R==null?void 0:R.errmsg)||"未知"}`,"error")}else if(y==="2"){r==null||r.clear();const R=h.value.filter(F=>{var V;return((V=F.location)==null?void 0:V.length)===2}).map(F=>F.location),g=await r.search(b.location,P.location,R);(g==null?void 0:g.info)==="OK"&&((H=(C=g==null?void 0:g.route)==null?void 0:C.paths)!=null&&H[0])?(d[N].distance=Number(g.route.paths[0].distance)||0,d[N].time=Number(g.route.paths[0].duration)||0,v[2].wayPointsCoords=r.wayPointsCoords,await k(r.wayPointsCoords),_("驾车路线已绘制","ok")):_(`驾车规划失败：${(g==null?void 0:g.info)||(g==null?void 0:g.infocode)||"检查 Key"}`,"error")}}catch(N){console.error("[routePlan]",N),_(`规划失败：${(N==null?void 0:N.message)||N}`,"error")}finally{a.value=!1}}return mn(async()=>{try{const y=await vn();t=yn(y.view),r=new Do(t),n=new No(t),o=new Co(t),s.value=!0,_("地图就绪。请选择起终点后规划")}catch(y){console.error("[routePlan]",y),_("地图未就绪","error")}}),wn(()=>{z(),t=null}),(y,f)=>{const O=ve("el-autocomplete"),A=ve("el-button"),Q=ve("el-tab-pane"),Z=ve("el-tabs"),oe=ve("WidgetShell");return ae(),mt(oe,{title:"高德路径规划",position:"left-top","max-width":420,source:Ge(Fo)},{footer:Re(()=>[I("div",$o,[I("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!s.value,onClick:f[3]||(f[3]=C=>Y(u.value))}," 重置 ",8,Ho),I("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!s.value,onClick:f[4]||(f[4]=C=>ee(u.value))}," 导出 ",8,zo),I("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!s.value||a.value,onClick:f[5]||(f[5]=C=>re(u.value))},De(a.value?"规划中…":"到这儿去"),9,Vo)])]),default:Re(()=>[f[10]||(f[10]=I("p",{class:"hint"},[Xe(" 国内路网步行 / 骑行 / 驾车规划（高德 Web 服务）。需配置 "),I("code",null,"VITE_AMAP_KEY"),Xe("；与「路径规划」模块（ArcGIS 公开示例）互补。 ")],-1)),pe(Z,{modelValue:u.value,"onUpdate:modelValue":f[2]||(f[2]=C=>u.value=C),type:"border-card",class:"tabs"},{default:Re(()=>[(ae(!0),Oe(yt,null,wt(d,C=>(ae(),mt(Q,{key:C.name,label:C.label,name:C.name},{default:Re(()=>[I("label",Mo,[f[6]||(f[6]=I("span",null,"起点",-1)),pe(O,{modelValue:p.value,"onUpdate:modelValue":f[0]||(f[0]=H=>p.value=H),clearable:"",placeholder:"输入起点","fetch-suggestions":ge,onSelect:de,onClear:$,"value-key":"value"},null,8,["modelValue"])]),u.value==="2"?(ae(),Oe("div",jo,[I("div",Bo,[f[8]||(f[8]=I("span",null,"途经点",-1)),pe(A,{size:"small",type:"primary",icon:Ge(bn),onClick:ne},{default:Re(()=>[...f[7]||(f[7]=[Xe(" 添加 ",-1)])]),_:1},8,["icon"])]),(ae(!0),Oe(yt,null,wt(h.value,(H,N)=>(ae(),Oe("div",{key:N,class:"waypoint-row"},[pe(O,{modelValue:H.value,"onUpdate:modelValue":R=>H.value=R,"fetch-suggestions":X,placeholder:"途经点 "+(N+1),"value-key":"value",onSelect:R=>Ke(N,R),onClear:R=>ke(N)},null,8,["modelValue","onUpdate:modelValue","placeholder","onSelect","onClear"]),pe(A,{type:"danger",icon:Ge(gn),onClick:R=>Ee(N)},null,8,["icon","onClick"])]))),128))])):bt("",!0),I("label",qo,[f[9]||(f[9]=I("span",null,"终点",-1)),pe(O,{modelValue:w.value,"onUpdate:modelValue":f[1]||(f[1]=H=>w.value=H),clearable:"",placeholder:"输入终点","fetch-suggestions":G,"value-key":"value",onSelect:Ne,onClear:fe},null,8,["modelValue"])]),I("p",Io," 距离："+De(C.distance||0)+" 米 · 耗时："+De(L(C.time)),1)]),_:2},1032,["label","name"]))),128))]),_:1},8,["modelValue"]),i.value?(ae(),Oe("p",{key:0,class:En(["status",c.value])},De(i.value),3)):bt("",!0)]),_:1},8,["source"])}}}),ms=hn(Wo,[["__scopeId","data-v-9912c696"]]);export{ms as default};
